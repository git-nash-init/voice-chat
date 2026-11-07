// Not "use cache": SiteHeader reads cookies() for logged-in state, which
// can't happen inside a cached function even behind Suspense.

import Link from "next/link";
import { notFound } from "next/navigation";
import { AssetPlaceholder } from "@/components/AssetPlaceholder";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CHARACTERS, getCharacter } from "@/lib/characters";

export async function generateStaticParams() {
  return CHARACTERS.map((c) => ({ slug: c.slug }));
}

export default async function CharacterProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const character = getCharacter(slug);
  if (!character) notFound();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="jaali-bg-light absolute inset-0 -z-10" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2">
            <AssetPlaceholder
              src={`/assets/characters/${character.slug}/hero.webp`}
              alt={character.name}
              label={`CH-HR-${character.slug} · 2400×1350`}
              ratio="16/9"
              priority
              className="rounded-2xl md:order-2"
            />
            <div>
              <p className="mb-3 text-sm font-medium tracking-wide text-accent-strong uppercase">
                {character.tagline}
              </p>
              <h1 className="font-display text-4xl text-ink md:text-5xl">
                {character.name}
                <span className="ml-3 text-2xl font-normal text-ink/50">
                  {character.age}
                </span>
              </h1>
              <p className="mt-6 max-w-md text-ink/70">{character.bio}</p>

              <div className="mt-8">
                {character.voiceAvailable ? (
                  <Link
                    href="/call"
                    className="inline-block rounded-full bg-accent px-7 py-3 font-medium text-paper transition hover:bg-accent-strong"
                  >
                    Start a conversation
                  </Link>
                ) : (
                  <div className="max-w-sm rounded-xl border border-ember-900/10 bg-paper-deep p-4 text-sm text-ink/60">
                    <p className="font-medium text-ink">
                      {character.name}&apos;s voice isn&apos;t connected yet.
                    </p>
                    <p className="mt-1">
                      Only Saanvi has a working voice demo right now.{" "}
                      <Link href="/call" className="text-accent-strong underline">
                        Try her instead
                      </Link>
                      .
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-2xl text-ink">
            More companions
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {CHARACTERS.filter((c) => c.slug !== character.slug).map((c) => (
              <Link
                key={c.slug}
                href={`/characters/${c.slug}`}
                className="group overflow-hidden rounded-xl border border-ember-900/10 transition hover:border-accent/40"
              >
                <AssetPlaceholder
                  src={`/assets/characters/${c.slug}/avatar.webp`}
                  alt={c.name}
                  label={`CH-AV-${c.slug} · 512×512`}
                  ratio="1/1"
                />
                <div className="p-3">
                  <p className="font-display text-ink">{c.name}</p>
                  <p className="text-xs text-ink/50">{c.tagline}</p>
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
