import Link from "next/link";
import { signOutAction } from "@/app/login/actions";
import { createClient } from "@/lib/supabase/server";

// Isolated in its own component (not inline in SiteHeader) so it can sit
// behind a <Suspense> boundary -- this is the only genuinely per-request
// part of the header, everything else can stay static/cached.
export async function AuthStatus() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <>
        <Link
          href="/login"
          className="rounded-full px-4 py-2 text-sm font-medium text-ink/70 transition hover:text-ink"
        >
          Log in
        </Link>
        <Link
          href="/login?mode=register"
          className="rounded-full bg-ember-900 px-5 py-2 text-sm font-medium text-paper transition hover:bg-ember-800"
        >
          Get started
        </Link>
      </>
    );
  }

  const displayName = (user.user_metadata?.display_name as string) || user.email;

  return (
    <>
      <Link href="/dashboard" className="text-sm font-medium text-ink/70 hover:text-ink">
        {displayName}
      </Link>
      <form action={signOutAction}>
        <button
          type="submit"
          className="rounded-full border border-ember-900/15 px-4 py-2 text-sm font-medium text-ink/70 transition hover:bg-paper-deep"
        >
          Log out
        </button>
      </form>
    </>
  );
}

export function AuthStatusSkeleton() {
  return <div className="h-9 w-32 animate-pulse rounded-full bg-ember-900/5" />;
}
