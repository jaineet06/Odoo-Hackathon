import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Reveal } from "@/components/landing/Reveal.jsx";
import { cn } from "@/lib/utils.js";

const tiers = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    blurb: "Solo explorers validating their next adventure.",
    features: ["1 active trip", "Core itinerary & packing", "Public share links", "Email support"],
    cta: "Start free",
    href: "/register",
    featured: false,
  },
  {
    name: "Traveloop Plus",
    price: "$12",
    cadence: "per month",
    blurb: "Small groups who want polish without enterprise bloat.",
    features: [
      "Unlimited trips",
      "Advanced budgets & exports",
      "Priority roadmap input",
      "Concierge onboarding",
    ],
    cta: "Get Plus",
    href: "/register",
    featured: true,
  },
  {
    name: "Teams",
    price: "Let’s talk",
    cadence: "custom",
    blurb: "Hackathons, agencies, and travel collectives at scale.",
    features: ["Shared workspace", "Reviewer seats", "SLA & audit trail", "Dedicated success"],
    cta: "Contact",
    href: "/register",
    featured: false,
  },
];

export function LandingPricing() {
  return (
    <section id="pricing" className="relative px-4 py-20 md:py-28" aria-labelledby="pricing-heading">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand dark:text-brand-light">
            Pricing
          </p>
          <h2 id="pricing-heading" className="font-display mt-3 text-3xl font-semibold text-ink dark:text-white md:text-4xl">
            Transparent tiers — no surprises at checkout
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-soft md:text-lg">
            Start free, upgrade when your trips deserve even smoother edges.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {tiers.map((tier) => (
            <motion.div
              key={tier.name}
              className={cn(
                "relative flex flex-col rounded-3xl border p-8 transition will-change-transform",
                tier.featured
                  ? "border-brand/40 bg-gradient-to-b from-white to-brand/5 shadow-xl shadow-brand/15 dark:border-brand-light/30 dark:from-zinc-900 dark:to-brand/10 lg:-translate-y-2 lg:scale-[1.03]"
                  : "border-stone-200/90 bg-white/80 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-zinc-900/60",
              )}
              whileHover={{ y: tier.featured ? -8 : -4 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              {tier.featured ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-4 py-1 text-xs font-semibold text-white shadow-md dark:bg-brand-light dark:text-zinc-950">
                  Recommended
                </span>
              ) : null}
              <h3 className="font-display text-xl font-semibold text-ink dark:text-white">{tier.name}</h3>
              <p className="mt-3 text-sm text-muted-soft">{tier.blurb}</p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl font-semibold text-ink dark:text-white">{tier.price}</span>
                <span className="text-sm text-muted-soft">/ {tier.cadence}</span>
              </div>
              <ul className="mt-8 flex-1 space-y-3 text-sm text-muted-soft">
                {tier.features.map((f) => (
                  <li key={f} className="flex gap-3 text-ink dark:text-zinc-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand dark:text-brand-light" aria-hidden />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                size="lg"
                className={cn("mt-10 w-full", tier.featured ? "shadow-lg shadow-brand/25" : "")}
                variant={tier.featured ? "default" : "outline"}
              >
                <Link to={tier.href}>{tier.cta}</Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
