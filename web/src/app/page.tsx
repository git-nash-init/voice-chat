"use cache";
// Entire page is static content (no per-user data yet), so it's fully
// cacheable under Next 16's Cache Components model -- resolves the
// "blocking route" dev advisory.

import { AssetPlaceholder } from "@/components/AssetPlaceholder";
import { SiteHeader } from "@/components/SiteHeader";
import { CHARACTER_TEASERS } from "@/lib/characters";

const FEATURES = [
  {
    id: "FT-01",
    file: "feature-01.webp",
    title: "Hindi, English, Hinglish",
    body: "Talk the way you actually talk -- switch between languages mid-sentence and be understood.",
  },
  {
    id: "FT-02",
    file: "feature-02.webp",
    title: "Real conversation, not a queue",
    body: "Interrupt mid-sentence like a real call. No waiting for a reply to finish before you can speak.",
  },
  {
    id: "FT-03",
    file: "feature-03.webp",
    title: "Remembers what you tell it",
    body: "You control what's remembered -- view it, or delete it, any time, from your account.",
  },
  {
    id: "FT-04",
    file: "feature-04.webp",
    title: "Built on open models",
    body: "No mandatory paid AI vendor behind the scenes. Self-hosted, auditable, and built to be transparent about what it is.",
  },
];

export default async function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="jaali-bg-light absolute inset-0 -z-10" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
            <div>
              <p className="mb-4 text-sm font-medium tracking-wide text-accent-strong uppercase">
                18+ &middot; India &middot; AI companion, clearly labelled
              </p>
              <h1 className="font-display text-4xl leading-tight text-ink md:text-6xl">
                A voice that actually listens back.
              </h1>
              <p className="mt-6 max-w-md text-lg text-ink/70">
                Natural, low-latency voice conversation in Hindi, English or a
                mix of both -- with a companion who remembers, and who you can
                interrupt like a real person.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  className="rounded-full bg-accent px-7 py-3 font-medium text-paper transition hover:bg-accent-strong"
                >
                  Start a conversation
                </button>
                <span className="text-sm text-ink/50">
                  Free to try &middot; no card required
                </span>
              </div>
              <p className="mt-10 max-w-md text-xs text-ink/40">
                You&apos;re always talking to an AI, not a person. We&apos;ll
                remind you periodically during longer conversations.
              </p>
            </div>
            <AssetPlaceholder
              src="/assets/landing/hero-desktop.webp"
              alt="A warm, lamp-lit illustration introducing the companion experience"
              label="LD-HD · 2400×1350"
              ratio="16/9"
              priority
              className="rounded-2xl"
            />
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="font-display text-3xl text-ink md:text-4xl">
            Built to be talked to, not typed at
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.id} className="flex flex-col gap-4">
                <AssetPlaceholder
                  src={`/assets/landing/features/${f.file}`}
                  alt={f.title}
                  label={`${f.id} · 1200×900`}
                  ratio="4/3"
                  className="rounded-xl"
                />
                <h3 className="font-medium text-ink">{f.title}</h3>
                <p className="text-sm text-ink/60">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Characters */}
        <section className="bg-ember-900 py-20 text-paper">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-3xl md:text-4xl">
                Four companions, four personalities
              </h2>
              <p className="hidden max-w-xs text-sm text-gold-soft md:block">
                Each one has her own voice and way of talking -- configured,
                not hardcoded, so more can join later.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CHARACTER_TEASERS.map((c) => (
                <div
                  key={c.slug}
                  className="group overflow-hidden rounded-xl border border-gold/10"
                >
                  <AssetPlaceholder
                    src={`/assets/characters/${c.slug}/portrait.webp`}
                    alt={c.name}
                    label={`CH-PT-${c.slug} · 1200×1500`}
                    ratio="4/5"
                  />
                  <div className="p-4">
                    <p className="font-display text-lg">
                      {c.name}
                      <span className="ml-2 text-sm font-normal text-gold-soft">
                        {c.age}
                      </span>
                    </p>
                    <p className="text-sm text-gold-soft">{c.tagline}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-gold-soft/70">
              Character profiles and full discovery coming next -- this build
              is the landing page only.
            </p>
          </div>
        </section>

        {/* Trust / disclosure strip */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-8 text-sm text-ink/70 sm:grid-cols-3">
            <div>
              <p className="font-medium text-ink">Always disclosed</p>
              <p className="mt-1">
                Every conversation starts with a clear AI disclosure, repeated
                periodically in longer sessions.
              </p>
            </div>
            <div>
              <p className="font-medium text-ink">Your data, your control</p>
              <p className="mt-1">
                Delete anything it remembers, or your whole account, any time
                -- including from backups.
              </p>
            </div>
            <div>
              <p className="font-medium text-ink">18+, non-explicit</p>
              <p className="mt-1">
                This is a companion product, not a dating or adult platform.
                India only at launch.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ember-900/10 bg-paper-deep">
        <div className="mx-auto max-w-6xl px-6 py-10 text-xs text-ink/50">
          <p>
            AI companion platform. 18+ only. Not a substitute for
            professional mental health support -- if you&apos;re in crisis,
            contact Tele-MANAS (14416) or emergency services (112).
          </p>
          <p className="mt-2">&copy; {new Date().getFullYear()} &mdash; built on open-source models.</p>
        </div>
      </footer>
    </>
  );
}
