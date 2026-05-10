import { motion } from "framer-motion";
import { CalendarRange, CreditCard, Globe2, ListChecks, Share2, Signal } from "lucide-react";
import { Reveal } from "@/components/landing/Reveal.jsx";

const features = [
  {
    title: "Drag-and-drop itinerary",
    desc: "Reorder cities and stops on a clear, living timeline — built for real-world pacing.",
    icon: CalendarRange,
  },
  {
    title: "Budget that breathes",
    desc: "Category insights and stop-level spend so surprises stay small and scenic.",
    icon: CreditCard,
  },
  {
    title: "Activity discovery",
    desc: "Search curated experiences and pin them where they belong in your route.",
    icon: Globe2,
  },
  {
    title: "Packing with polish",
    desc: "Checklists by category and smart bulk actions — departure day stays relaxed.",
    icon: ListChecks,
  },
  {
    title: "Shareable stories",
    desc: "Public itineraries with terracotta accents; friends can view or copy in one tap.",
    icon: Share2,
  },
  {
    title: "Reliable & fast",
    desc: "Optimistic UI, resilient saves, and a product surface that feels expensive.",
    icon: Signal,
  },
];

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export function LandingFeatures() {
  return (
    <section id="features" className="relative px-4 py-20 md:py-28" aria-labelledby="features-heading">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand dark:text-brand-light">
            Product
          </p>
          <h2
            id="features-heading"
            className="font-display mt-3 text-3xl font-semibold text-ink dark:text-white md:text-4xl"
          >
            Everything in one rhythmic flow
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-soft md:text-lg">
            A cohesive toolkit that replaces scattered notes, spreadsheets, and half-finished screenshots.
          </p>
        </Reveal>

        <motion.ul
          className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {features.map((f) => (
            <motion.li key={f.title} variants={item} transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}>
              <div className="landing-gradient-border group h-full transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="landing-gradient-inner flex h-full flex-col p-6">
                  <motion.span
                    className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand transition-colors group-hover:bg-brand/15 dark:bg-brand/20 dark:text-brand-light"
                    whileHover={{ rotate: [0, -6, 6, 0], scale: 1.05 }}
                    transition={{ duration: 0.45 }}
                  >
                    <f.icon className="h-6 w-6" aria-hidden />
                  </motion.span>
                  <h3 className="font-display text-lg font-semibold text-ink dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-soft">{f.desc}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
