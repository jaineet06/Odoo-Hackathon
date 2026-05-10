import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/landing/Reveal.jsx";
import { cn } from "@/lib/utils.js";

const faqs = [
  {
    q: "Is Traveloop really free to start?",
    a: "Yes — create trips, itineraries, and share links on the Starter plan. Upgrade only when you want advanced budgets and team workflows.",
  },
  {
    q: "Can I collaborate with friends?",
    a: "Share a public itinerary instantly. Team seats for private collaboration are on the roadmap — Teams tier gets early access.",
  },
  {
    q: "Does it work on mobile?",
    a: "The experience is fully responsive. Plan on desktop, glance on the road from your phone without losing context.",
  },
  {
    q: "How do you handle my data?",
    a: "We store only what powers your trips — and we never sell personal itineraries. Enterprise customers can talk SLAs with us directly.",
  },
];

export function LandingFAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="relative px-4 py-20 md:py-28" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-3xl">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-coral">FAQ</p>
          <h2 id="faq-heading" className="font-display mt-3 text-3xl font-semibold text-ink dark:text-white md:text-4xl">
            Answers, without the jargon
          </h2>
        </Reveal>

        <ul className="mt-12 space-y-3">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white/70 dark:border-white/10 dark:bg-zinc-900/50">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-ink transition hover:bg-white/80 dark:text-white dark:hover:bg-zinc-800/50"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                >
                  {item.q}
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-muted-soft transition-transform duration-300",
                      isOpen && "rotate-180",
                    )}
                    aria-hidden
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.25, 0.1, 0.25, 1] }}
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-muted-soft md:text-base">{item.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
