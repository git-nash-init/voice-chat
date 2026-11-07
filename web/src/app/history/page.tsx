import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import { DeleteButton } from "./DeleteButton";

// Genuinely dynamic: reads cookies()/auth on every request, per-user data.
export const instant = false;

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/history");

  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, started_at, ended_at, mode, characters(display_name)")
    .eq("user_id", user.id)
    .order("started_at", { ascending: false });

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 py-16">
          <p className="text-sm font-medium text-accent-strong uppercase">History</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Your conversations</h1>

          {conversations && conversations.length > 0 ? (
            <ul className="mt-8 divide-y divide-ember-900/10">
              {conversations.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-4">
                  <Link href={`/history/${c.id}`} className="group">
                    <p className="font-medium text-ink group-hover:text-accent-strong">
                      {c.characters?.display_name ?? "Unknown"}
                    </p>
                    <p className="text-sm text-ink/50">
                      {new Date(c.started_at).toLocaleString()} &middot; {c.mode}
                      {!c.ended_at && " · in progress"}
                    </p>
                  </Link>
                  <DeleteButton conversationId={c.id} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-sm text-ink/50">
              No conversations yet --{" "}
              <Link href="/call" className="text-accent-strong underline">
                start one
              </Link>
              .
            </p>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
