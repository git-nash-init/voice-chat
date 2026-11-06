export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ember-900/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <span className="font-display text-xl tracking-wide text-ink">
          saanvi<span className="text-accent">.</span>
        </span>
        <nav className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex">
          <span className="cursor-default">Characters</span>
          <span className="cursor-default">How it works</span>
          <span className="cursor-default">Plans</span>
        </nav>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="rounded-full px-4 py-2 text-sm font-medium text-ink/70 transition hover:text-ink"
          >
            Log in
          </button>
          <button
            type="button"
            className="rounded-full bg-ember-900 px-5 py-2 text-sm font-medium text-paper transition hover:bg-ember-800"
          >
            Get started
          </button>
        </div>
      </div>
    </header>
  );
}
