"use cache";

export async function SiteFooter() {
  return (
    <footer className="border-t border-ember-900/10 bg-paper-deep">
      <div className="mx-auto max-w-6xl px-6 py-10 text-xs text-ink/50">
        <p>
          AI companion platform. 18+ only. Not a substitute for professional
          mental health support -- if you&apos;re in crisis, contact
          Tele-MANAS (14416) or emergency services (112).
        </p>
        <p className="mt-2">
          &copy; {new Date().getFullYear()} &mdash; built on open-source
          models.
        </p>
      </div>
    </footer>
  );
}
