import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { AnimatedBlobs } from "@/components/landing/AnimatedBlobs.jsx";
import { HeroMockup } from "@/components/landing/HeroMockup.jsx";

export function LandingHero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden px-4 pb-20 pt-8 md:pb-28 md:pt-12"
      aria-labelledby="hero-heading"
    >
      <AnimatedBlobs />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-10">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand shadow-sm dark:border-white/10 dark:bg-zinc-900/70 dark:text-brand-light"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Plan trips like a product team
          </motion.div>

          <motion.h1
            id="hero-heading"
            className="font-display mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-ink dark:text-white md:text-5xl lg:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
          >
            The calm command center for{" "}
            <span className="bg-gradient-to-r from-brand via-brand-light to-coral bg-clip-text text-transparent">
              unforgettable trips
            </span>
            .
          </motion.h1>

          <motion.p
            className="mt-5 max-w-xl text-lg leading-relaxed text-muted-soft md:text-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
          >
            Build itineraries, budgets, and packing lists in one beautiful workspace — then share a polished trip
            story in seconds.
          </motion.p>

          <motion.div
            className="mt-10 flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Button asChild size="lg" className="shadow-lg shadow-brand/20">
              <Link to="/register">Get started</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-stone-300 bg-white/90 text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand/10 hover:text-brand dark:border-white/20 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-brand-light/60 dark:hover:bg-brand-light/20 dark:hover:text-brand-light"
            >
              <a href="#features">Explore</a>
            </Button>
          </motion.div>

          <motion.p
            className="mt-8 text-sm text-muted-soft"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
          >
            Free to start · No credit card · Built for explorers &amp; small teams
          </motion.p>
        </div>

        <div className="relative flex justify-center lg:justify-end">
          <div
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-tr from-brand/10 via-transparent to-coral/10 blur-2xl dark:from-brand/20"
            aria-hidden
          />
          <HeroMockup />
        </div>
      </div>
    </section>
  );
}
