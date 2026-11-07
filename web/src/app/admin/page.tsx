import { redirect } from "next/navigation";
import { CharacterToggle } from "@/app/admin/CharacterToggle";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Genuinely dynamic: reads cookies()/auth on every request, admin-gated,
// never meant to be statically prerendered.
export const instant = false;

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  // Re-verified here server-side -- not just a hidden UI element. RLS backs
  // this up independently too (characters_admin_*, audit_log_admin_select).
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();
  if (!profile?.is_admin) redirect("/dashboard");

  const [{ data: characters }, { data: auditLog }] = await Promise.all([
    supabase.from("characters").select("id, slug, display_name, is_active").order("slug"),
    supabase
      .from("audit_log")
      .select("id, action, target_table, target_id, occurred_at, detail")
      .order("occurred_at", { ascending: false })
      .limit(20),
  ]);

  const admin = createAdminClient();
  const userList = admin ? (await admin.auth.admin.listUsers()).data.users : null;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-6 py-16">
          <p className="text-sm font-medium text-accent-strong uppercase">Admin</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Admin dashboard</h1>

          <h2 className="mt-10 font-display text-xl text-ink">Characters</h2>
          <ul className="mt-4 divide-y divide-ember-900/10">
            {characters?.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-ink">{c.display_name}</p>
                  <p className="text-xs text-ink/40">{c.slug}</p>
                </div>
                <CharacterToggle characterId={c.id} isActive={c.is_active} />
              </li>
            ))}
          </ul>

          <h2 className="mt-10 font-display text-xl text-ink">Users</h2>
          {userList ? (
            <ul className="mt-4 divide-y divide-ember-900/10">
              {userList.map((u) => (
                <li key={u.id} className="py-3">
                  <p className="text-sm text-ink">{u.email}</p>
                  <p className="text-xs text-ink/40">
                    Joined {u.created_at ? new Date(u.created_at).toLocaleDateString() : "--"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/50">
              Not available -- SUPABASE_SERVICE_ROLE_KEY isn&apos;t configured in
              web/.env.local (see that file&apos;s comment for where to get it).
            </p>
          )}

          <h2 className="mt-10 font-display text-xl text-ink">Audit log</h2>
          {auditLog && auditLog.length > 0 ? (
            <ul className="mt-4 divide-y divide-ember-900/10 text-sm">
              {auditLog.map((entry) => (
                <li key={entry.id} className="py-3">
                  <p className="text-ink">{entry.action}</p>
                  <p className="text-xs text-ink/40">
                    {entry.target_table ?? "--"} &middot;{" "}
                    {new Date(entry.occurred_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/50">
              No audit entries yet -- nothing writes to this table yet (service-role
              writes are intentional, not built in this pass).
            </p>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
