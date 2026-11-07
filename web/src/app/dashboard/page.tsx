import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/server";

// Genuinely dynamic: reads cookies()/auth on every request, per-user data.
export const instant = false;

function startOfMonthIso() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const [{ data: profile }, { data: conversations }, { count: usageCount }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).single(),
    supabase
      .from("conversations")
      .select("id, started_at, ended_at, characters(display_name)")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(3),
    supabase
      .from("usage_events")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("occurred_at", startOfMonthIso()),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-6 py-16">
          <p className="text-sm font-medium text-accent-strong uppercase">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl text-ink">
            Welcome back{profile?.display_name ? `, ${profile.display_name}` : ""}
          </h1>
          <p className="mt-1 text-ink/60">{usageCount ?? 0} activity events this month.</p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/call"
              className="rounded-full bg-accent px-6 py-3 font-medium text-paper transition hover:bg-accent-strong"
            >
              Start a conversation
            </Link>
            <Link
              href="/history"
              className="rounded-full border border-ember-900/15 px-6 py-3 font-medium text-ink/70 transition hover:bg-paper-deep"
            >
              View history
            </Link>
          </div>

          <h2 className="mt-12 font-display text-xl text-ink">Recent conversations</h2>
          {conversations && conversations.length > 0 ? (
            <ul className="mt-4 divide-y divide-ember-900/10">
              {conversations.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium text-ink">
                      {c.characters?.display_name ?? "Unknown"}
                    </p>
                    <p className="text-sm text-ink/50">
                      {new Date(c.started_at).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs text-ink/40">
                    {c.ended_at ? "Ended" : "In progress"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/50">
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
