"use server";

import { createClient } from "@/lib/supabase/server";

export async function createConversationAction(characterSlug: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in.", conversationId: null };

  const { data: character } = await supabase
    .from("characters")
    .select("id")
    .eq("slug", characterSlug)
    .single();
  if (!character) return { error: "Unknown character.", conversationId: null };

  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, character_id: character.id, mode: "voice" })
    .select("id")
    .single();

  if (error) return { error: error.message, conversationId: null };
  return { error: null, conversationId: data.id };
}

export async function appendMessageAction(
  conversationId: string,
  role: "user" | "assistant" | "system",
  content: string | null,
  heardFully: boolean | null = null
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, role, content, heard_fully: heardFully });
  if (error) return { error: error.message };
  return { error: null };
}

export async function endConversationAction(conversationId: string, durationSeconds: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error: convError } = await supabase
    .from("conversations")
    .update({ ended_at: new Date().toISOString() })
    .eq("id", conversationId)
    .eq("user_id", user.id);
  if (convError) return { error: convError.message };

  const { error: usageError } = await supabase.from("usage_events").insert({
    user_id: user.id,
    conversation_id: conversationId,
    event_type: "voice_minute",
    metadata: { duration_seconds: durationSeconds },
  });
  if (usageError) return { error: usageError.message };

  return { error: null };
}
