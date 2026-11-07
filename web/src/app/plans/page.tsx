// Not "use cache": SiteHeader reads cookies() for logged-in state, which
// can't happen inside a cached function even behind Suspense.

import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

// Display only -- no payment integration in the first release (PRD.md). Pricing
// itself is an open question for the owner (PRD.md "Open questions"), not decided
// yet, so this intentionally shows "TBD" rather than invented numbers.
const PLANS = [
  {
    slug: "free",
    name: "Free",
    price: "₹0",
    period: "always",
    description: "Try voice and text conversation with no commitment.",
    features: [
      "Limited voice minutes per day",
      "Unlimited text chat",
      "One character at a time",
      "Memory, viewable and deletable",
    ],
    cta: "Current plan",
  },
  {
    slug: "plus",
    name: "Plus",
    price: "TBD",
    period: "per month",
    description: "For regular conversations, once pricing is finalized.",
    features: [
      "More voice minutes per day",
      "Priority during busy periods",
      "All characters",
      "Longer memory retention",
    ],
    cta: "Not yet available",
    disabled: true,
  },
];

export default async function PlansPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-6 py-16 text-center">
          <p className="mb-3 text-sm font-medium tracking-wide text-accent-strong uppercase">
            Plans
          </p>
          <h1 className="font-display text-3xl text-ink md:text-4xl">
            Simple, usage-based access
          </h1>
          <p className="mx-auto mt-3 max-w-md text-ink/60">
            No payment is processed in this build -- pricing for the Plus tier
            hasn&apos;t been finalized yet, shown honestly as TBD rather than a
            guess.
          </p>
        </section>

        <section className="mx-auto grid max-w-4xl gap-6 px-6 pb-20 sm:grid-cols-2">
          {PLANS.map((plan) => (
            <div
              key={plan.slug}
              className="rounded-2xl border border-ember-900/10 bg-paper-deep p-8 text-left"
            >
              <h2 className="font-display text-xl text-ink">{plan.name}</h2>
              <p className="mt-2">
                <span className="font-display text-3xl text-ink">
                  {plan.price}
                </span>
                <span className="ml-1 text-sm text-ink/50">
                  {plan.period}
                </span>
              </p>
              <p className="mt-3 text-sm text-ink/60">{plan.description}</p>
              <ul className="mt-6 space-y-2 text-sm text-ink/70">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-1 text-accent">&bull;</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={plan.disabled}
                className="mt-8 w-full rounded-full bg-ember-900 px-6 py-3 text-sm font-medium text-paper transition hover:bg-ember-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </section>

        <section className="mx-auto max-w-4xl px-6 pb-20 text-center text-sm text-ink/50">
          <p>
            No account system exists yet either --{" "}
            <Link href="/call" className="text-accent-strong underline">
              try the voice demo
            </Link>{" "}
            without signing up.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
