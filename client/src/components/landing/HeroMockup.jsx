import { motion } from "framer-motion";
import { Calendar, MapPin, Sparkles, TrendingUp } from "lucide-react";

/**
 * CSS-only dashboard preview — no remote images.
 */
export function HeroMockup() {
  return (
    <motion.div
      className="relative w-full max-w-lg"
      initial={{ opacity: 0, y: 24, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1], delay: 0.15 }}
      style={{ transformStyle: "preserve-3d" }}
    >
      <div className="glass-panel relative overflow-hidden rounded-3xl border border-white/60 p-1 shadow-glass dark:border-white/10">
        <div className="rounded-[22px] bg-white/90 p-5 dark:bg-zinc-900/90">
          <div className="flex items-center justify-between border-b border-stone-200/80 pb-4 dark:border-white/10">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-soft">Active trip</p>
              <p className="mt-1 font-display text-lg font-semibold text-ink dark:text-zinc-100">
                Coastal India · 9 days
              </p>
            </div>
            <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand dark:bg-brand/20">
              Live
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            {[
              { city: "Goa", days: "3 stops", hue: "from-brand/20 to-brand-light/10" },
              { city: "Kochi", days: "2 stops", hue: "from-coral/15 to-amber-warm/10" },
              { city: "Munnar", days: "4 stops", hue: "from-brand-light/15 to-brand/10" },
            ].map((row) => (
              <div
                key={row.city}
                className={`flex items-center justify-between rounded-2xl bg-gradient-to-r ${row.hue} px-4 py-3 dark:opacity-90`}
              >
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-brand dark:text-brand-light" />
                  <div>
                    <p className="text-sm font-semibold text-ink dark:text-zinc-100">{row.city}</p>
                    <p className="text-xs text-muted-soft">{row.days}</p>
                  </div>
                </div>
                <Calendar className="h-4 w-4 text-muted-soft" />
              </div>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-stone-200/70 bg-page/80 p-4 dark:border-white/10 dark:bg-zinc-950/50">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-soft">
                <TrendingUp className="h-3.5 w-3.5" />
                Budget
              </div>
              <p className="mt-2 font-display text-2xl font-semibold text-ink dark:text-white">₹48.2k</p>
              <p className="text-xs text-muted-soft">On track · 12%</p>
            </div>
            <div className="rounded-2xl border border-stone-200/70 bg-page/80 p-4 dark:border-white/10 dark:bg-zinc-950/50">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-soft">
                <Sparkles className="h-3.5 w-3.5" />
                Next up
              </div>
              <p className="mt-2 text-sm font-semibold text-ink dark:text-zinc-100">Sunset cruise</p>
              <p className="text-xs text-muted-soft">Tomorrow · 5:30 PM</p>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        className="absolute -right-4 -top-4 hidden h-14 w-14 rounded-2xl bg-white/80 shadow-lg dark:bg-zinc-800/90 sm:flex sm:items-center sm:justify-center"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      >
        <PlaneIcon />
      </motion.div>
    </motion.div>
  );
}

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 text-brand" fill="currentColor" aria-hidden>
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}
