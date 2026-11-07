import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/server";

// Genuinely dynamic: reads cookies()/auth on every request, per-user data.
export const instant = false;

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/history/${id}`);

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, started_at, ended_at, characters(display_name)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!conversation) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("id, role, content, created_at, heard_fully")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-2xl px-6 py-16">
          <Link href="/history" className="text-sm text-ink/50 hover:text-ink">
            &larr; Back to history
          </Link>
          <h1 className="mt-4 font-display text-2xl text-ink">
            {conversation.characters?.display_name ?? "Unknown"}
          </h1>
          <p className="text-sm text-ink/50">
            {new Date(conversation.started_at).toLocaleString()}
          </p>

          <div className="mt-8 space-y-4">
            {messages && messages.length > 0 ? (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl p-4 ${
                    m.role === "assistant"
                      ? "bg-ember-900 text-paper"
                      : "border border-ember-900/10 bg-paper-deep text-ink"
                  }`}
                >
                  <p className="text-xs opacity-60">
                    {m.role} &middot; {new Date(m.created_at).toLocaleTimeString()}
                  </p>
                  <p className="mt-1">{m.content ?? "(not recorded)"}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-ink/50">No transcript recorded for this call.</p>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
