import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export function ComingSoon({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="mb-3 text-sm font-medium tracking-wide text-accent-strong uppercase">
          Coming next
        </p>
        <h1 className="font-display text-3xl text-ink md:text-4xl">{title}</h1>
        <p className="mt-4 max-w-md text-ink/60">{body}</p>
        <div className="mt-8 flex items-center gap-4">
          <Link
            href="/call"
            className="rounded-full bg-accent px-6 py-3 font-medium text-paper transition hover:bg-accent-strong"
          >
            Try the voice demo instead
          </Link>
          <Link href="/" className="text-sm text-ink/60 hover:text-ink">
            Back home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
