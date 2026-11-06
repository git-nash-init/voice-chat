import Link from "next/link";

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
        </div>
      </div>
    </header>
  );
}
