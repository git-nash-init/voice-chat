import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import {
  DeleteAccountButton,
  DeleteMemoryButton,
  DisplayNameForm,
  ExportButton,
} from "./AccountControls";

// Genuinely dynamic: reads cookies()/auth on every request, per-user data.
export const instant = false;

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const [{ data: profile }, { data: memories }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, consent_version, consent_at, created_at")
      .eq("id", user.id)
      .single(),
    supabase
      .from("memories")
      .select("id, content, source, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-2xl px-6 py-16">
          <p className="text-sm font-medium text-accent-strong uppercase">Account</p>
          <h1 className="mt-2 font-display text-3xl text-ink">{user.email}</h1>

          <div className="mt-8">
            <DisplayNameForm currentName={profile?.display_name ?? null} />
          </div>

          <div className="mt-10 rounded-xl border border-ember-900/10 bg-paper-deep p-4 text-sm text-ink/60">
            <p className="font-medium text-ink">Consent</p>
            <p className="mt-1">
              Version {profile?.consent_version ?? "unknown"}, given{" "}
              {profile?.consent_at ? new Date(profile.consent_at).toLocaleDateString() : "unknown"}.
            </p>
          </div>

          <h2 className="mt-10 font-display text-xl text-ink">What it remembers</h2>
          {memories && memories.length > 0 ? (
            <ul className="mt-4 divide-y divide-ember-900/10">
              {memories.map((m) => (
                <li key={m.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-ink">{m.content}</p>
                    <p className="text-xs text-ink/40">
                      {m.source} &middot; {new Date(m.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <DeleteMemoryButton memoryId={m.id} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/50">Nothing remembered yet.</p>
          )}

          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-ember-900/10 pt-8">
            <ExportButton />
            <DeleteAccountButton />
          </div>
          <p className="mt-3 text-xs text-ink/40">
            Deleting your account blocks login immediately. Full data purge, including
            backups, happens within 30 days.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
