"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false };

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  return { supabase, user, isAdmin: profile?.is_admin ?? false };
}

export async function toggleCharacterActiveAction(characterId: string, nextActive: boolean) {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { error: "Admin access required." };

  const { error } = await supabase
    .from("characters")
    .update({ is_active: nextActive })
    .eq("id", characterId);

  if (error) return { error: error.message };
  revalidatePath("/admin");
  return { error: null };
}
