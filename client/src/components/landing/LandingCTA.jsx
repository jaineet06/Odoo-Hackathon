import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";

export function LandingCTA() {
  return (
    <section className="px-4 pb-6 md:pb-10" aria-labelledby="cta-heading">
      <motion.div
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] px-6 py-14 text-center md:px-12 md:py-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55 }}
      >
        <div
          className="absolute inset-0 bg-gradient-to-br from-brand-deep via-brand to-brand-light opacity-95 dark:opacity-100"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-white/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-coral/30 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Ship the demo
          </span>
          <h2 id="cta-heading" className="font-display mt-5 text-3xl font-semibold text-white md:text-4xl">
            Ready for a landing page that feels funded?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">
            Create your workspace in seconds — bring the itinerary, we’ll bring the calm, fast UI.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="group bg-white text-brand hover:bg-stone-100 dark:bg-white dark:text-brand-deep"
            >
              <Link to="/register" className="gap-2">
                Get started free
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="border border-white/30 text-white hover:bg-white/10">
              <a href="#features">Tour features</a>
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
