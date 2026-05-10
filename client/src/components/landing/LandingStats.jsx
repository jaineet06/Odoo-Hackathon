import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Reveal } from "@/components/landing/Reveal.jsx";

const stats = [
  { end: 12000, suffix: "+", label: "Travelers planning calmer trips" },
  { end: 89, suffix: "+", label: "Curated cities to explore" },
  { end: 98, suffix: "%", label: "Would recommend Traveloop" },
];

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function StatBlock({ end, suffix, label }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const done = useRef(false);

  useEffect(() => {
    if (!isInView || done.current) return;
    done.current = true;
    let raf;
    const duration = 1.8;
    const t0 = performance.now();

    const tick = (now) => {
      const elapsed = (now - t0) / 1000;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(t);
      setValue(Math.round(end * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setValue(end);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, end]);

  const display = `${value.toLocaleString()}${suffix}`;

  return (
    <div ref={ref} className="text-center">
      <p className="font-display text-4xl font-semibold tracking-tight text-ink tabular-nums dark:text-white md:text-5xl">
        {display}
      </p>
      <p className="mt-2 text-sm text-muted-soft md:text-base">{label}</p>
    </div>
  );
}

export function LandingStats() {
  return (
    <section id="stats" className="px-4 py-16 md:py-20">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-stone-200/80 bg-gradient-to-br from-white/90 via-page to-brand/5 p-10 shadow-glass dark:border-white/10 dark:from-zinc-900/90 dark:via-zinc-950 dark:to-brand/10 md:p-14">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand dark:text-brand-light">
            Momentum
          </p>
          <h2 className="font-display mt-3 text-2xl font-semibold text-ink dark:text-white md:text-3xl">
            Loved by explorers who hate messy planning
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {stats.map((s) => (
            <StatBlock key={s.label} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}
