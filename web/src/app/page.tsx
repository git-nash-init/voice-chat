// No longer "use cache": SiteHeader reads cookies() (via AuthStatus) to show
// logged-in state, and that can't happen inside a cached function even behind
// a Suspense boundary -- Next 16 rejects the whole route at build time if it
// tries. The static content below is still fast; it's just not
// edge-cached-as-a-whole-document anymore.

import Link from "next/link";
import { AssetPlaceholder } from "@/components/AssetPlaceholder";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CHARACTERS } from "@/lib/characters";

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
                <Link
                  href="/call"
                  className="rounded-full bg-accent px-7 py-3 font-medium text-paper transition hover:bg-accent-strong"
                >
                  Start a conversation
                </Link>
                <span className="text-sm text-ink/50">
                  Free to try &middot; no login required yet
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
        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20 scroll-mt-20">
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
              {CHARACTERS.map((c) => (
                <Link
                  key={c.slug}
                  href={`/characters/${c.slug}`}
                  className="group overflow-hidden rounded-xl border border-gold/10 transition hover:border-gold/30"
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
                </Link>
              ))}
            </div>
            <p className="mt-6 text-xs text-gold-soft/70">
              Only Saanvi has a working voice demo right now -- the others are
              previews.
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

      <SiteFooter />
    </>
  );
}
