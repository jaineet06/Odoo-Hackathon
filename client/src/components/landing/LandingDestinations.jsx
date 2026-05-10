import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import api, { unwrap } from "@/lib/api.js";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { Reveal } from "@/components/landing/Reveal.jsx";
import { cn } from "@/lib/utils.js";

/**
 * Optional live destinations from API — fails silently when offline.
 */
export function LandingDestinations() {
  const [cities, setCities] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await unwrap(api.get("/cities", { params: { limit: 6, sort: "popularity" } }));
        if (!cancelled) setCities(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setCities([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && (!cities || cities.length === 0)) return null;

  return (
    <section className="px-4 py-12 md:py-16" aria-label="Popular destinations">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand dark:text-brand-light">
            Signal
          </p>
          <h2 className="font-display mt-3 text-2xl font-semibold text-ink dark:text-white md:text-3xl">
            Trending destinations
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-soft">Powered by your catalog — refreshed on load.</p>
        </Reveal>

        <div className="mt-10 flex gap-5 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="min-w-[280px] shrink-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white/60 dark:border-white/10 dark:bg-zinc-900/40"
                >
                  <Skeleton className="h-36 w-full rounded-none" />
                  <div className="space-y-2 p-5">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              ))
            : cities.map((c, i) => (
                <motion.article
                  key={c.id}
                  className="group min-w-[280px] shrink-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white/70 shadow-sm transition hover:-translate-y-1 hover:shadow-card-hover dark:border-white/10 dark:bg-zinc-900/60"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.45 }}
                >
                  <div
                    className="relative h-36 bg-gradient-to-br from-brand/30 via-brand-light/20 to-coral/25"
                    style={
                      c.imageUrl
                        ? { backgroundImage: `url(${c.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
                        : undefined
                    }
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-80 transition group-hover:opacity-90" />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[11px] font-semibold text-ink dark:bg-zinc-950/90 dark:text-white">
                      <MapPin className="h-3 w-3 text-brand" aria-hidden />
                      Live
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-semibold text-ink dark:text-white">{c.name}</h3>
                    <p className="text-sm text-muted-soft">{c.country}</p>
                    <div className="mt-3 flex gap-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <span
                          key={idx}
                          className={cn(
                            "h-1.5 w-6 rounded-full",
                            idx < Math.min(5, Math.round(Number(c.costIndex) || 3)) ? "bg-brand-light" : "bg-stone-200 dark:bg-zinc-700",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </motion.article>
              ))}
        </div>
      </div>
    </section>
  );
}
