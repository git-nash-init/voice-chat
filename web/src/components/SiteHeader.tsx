import Link from "next/link";
import { Suspense } from "react";
import { isDemo } from "@/lib/demo";
import { AuthStatus, AuthStatusSkeleton } from "./AuthStatus";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ember-900/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-xl tracking-wide text-ink">
          saanvi<span className="text-accent">.</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex">
          <Link href="/characters" className="transition hover:text-ink">
            Characters
          </Link>
          <Link href="/#how-it-works" className="transition hover:text-ink">
            How it works
          </Link>
          <Link href="/plans" className="transition hover:text-ink">
            Plans
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          {isDemo && (
            <span
              title="Sample account -- nothing you change here is saved"
              className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium tracking-wide text-accent-strong uppercase"
            >
              Demo data
            </span>
          )}
          <Suspense fallback={<AuthStatusSkeleton />}>
            <AuthStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
