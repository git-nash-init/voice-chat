"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function updateDisplayNameAction(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const displayName = String(formData.get("displayName") || "").trim();
  if (!displayName) return { error: "Name can't be empty." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/account");
  return { error: null };
}

export async function deleteMemoryAction(memoryId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("memories")
    .delete()
    .eq("id", memoryId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/account");
  return { error: null };
}

export async function exportDataAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in.", data: null };

  const [profile, conversations, messages, memories] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("conversations").select("*").eq("user_id", user.id),
    supabase
      .from("messages")
      .select("*, conversations!inner(user_id)")
      .eq("conversations.user_id", user.id),
    supabase.from("memories").select("*").eq("user_id", user.id),
  ]);

  return {
    error: null,
    data: {
      exported_at: new Date().toISOString(),
      account: { email: user.email, id: user.id },
      profile: profile.data,
      conversations: conversations.data,
      messages: messages.data,
      memories: memories.data,
    },
  };
}

// 30-day erasure window, per the owner's explicit decision (see
// TECHNICAL_DECISION_LOG.md). This marks the account for erasure immediately
// (soft-delete, blocks login) and force-signs-out every session right away;
// the actual hard-delete purge across all tables + backups needs a scheduled
// job (pg_cron / Edge Function), which is NOT implemented by this action --
// flagged as a follow-up, not silently assumed done.
export async function deleteAccountAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({ deleted_at: new Date().toISOString(), is_active: false })
    .eq("id", user.id);

  if (error) return { error: error.message };

  const admin = createAdminClient();
  if (admin) {
    await admin.auth.admin.signOut(user.id, "global");
  }
  // else: SUPABASE_SERVICE_ROLE_KEY isn't configured, so other active
  // sessions for this user aren't force-closed -- this session's own
  // sign-out below still happens.

  await supabase.auth.signOut();
  redirect("/");
}
