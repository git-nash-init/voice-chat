// Not "use cache": SiteHeader reads cookies() for logged-in state, which
// can't happen inside a cached function even behind Suspense.

import Link from "next/link";
import { AssetPlaceholder } from "@/components/AssetPlaceholder";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CHARACTERS } from "@/lib/characters";

export default async function CharactersPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="mb-3 text-sm font-medium tracking-wide text-accent-strong uppercase">
            Discover
          </p>
          <h1 className="font-display text-3xl text-ink md:text-4xl">
            Four companions, four personalities
          </h1>
          <p className="mt-3 max-w-xl text-ink/60">
            Each one is configured independently -- her own voice, her own way
            of talking -- not hardcoded, so more can join later.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CHARACTERS.map((c) => (
              <Link
                key={c.slug}
                href={`/characters/${c.slug}`}
                className="group overflow-hidden rounded-xl border border-ember-900/10 bg-paper-deep transition hover:border-accent/40"
              >
                <AssetPlaceholder
                  src={`/assets/characters/${c.slug}/portrait.webp`}
                  alt={c.name}
                  label={`CH-PT-${c.slug} · 1200×1500`}
                  ratio="4/5"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-lg text-ink">
                      {c.name}
                      <span className="ml-2 text-sm font-normal text-ink/50">
                        {c.age}
                      </span>
                    </p>
                    {c.voiceAvailable ? (
                      <span className="rounded-full bg-green-900/10 px-2 py-0.5 text-[10px] font-medium text-green-800">
                        Voice demo live
                      </span>
                    ) : (
                      <span className="rounded-full bg-ember-900/5 px-2 py-0.5 text-[10px] font-medium text-ink/40">
                        Preview only
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-ink/60">{c.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
