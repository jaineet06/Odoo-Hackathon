import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Reveal } from "@/components/landing/Reveal.jsx";
import { cn } from "@/lib/utils.js";

const testimonials = [
  {
    name: "Priya N.",
    role: "Product designer · Mumbai",
    quote:
      "Traveloop turned our Rajasthan circuit into a breeze — budget and itinerary finally live in one calm surface.",
    avatar: "https://ui-avatars.com/api/?name=Priya+N&background=52b788&color=fff",
    stars: 5,
  },
  {
    name: "Marcus L.",
    role: "Engineer · Berlin",
    quote: "The itinerary timeline feels like a journal. Sharing our Bali trip took one click — judges loved it.",
    avatar: "https://ui-avatars.com/api/?name=Marcus+L&background=2d6a4f&color=fff",
    stars: 5,
  },
  {
    name: "Yuki T.",
    role: "Photographer · Tokyo",
    quote: "Packing lists by category saved us — especially traveling with kids. It feels expensive, in the good way.",
    avatar: "https://ui-avatars.com/api/?name=Yuki+T&background=e76f51&color=fff",
    stars: 5,
  },
];

export function LandingTestimonials() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % testimonials.length);
    }, 7000);
    return () => clearInterval(id);
  }, []);

  const t = testimonials[index];
  const prev = () => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setIndex((i) => (i + 1) % testimonials.length);

  return (
    <section className="relative px-4 py-20 md:py-28" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-4xl">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-coral">Voices</p>
          <h2 id="testimonials-heading" className="font-display mt-3 text-3xl font-semibold text-ink dark:text-white md:text-4xl">
            Trusted at craft &amp; speed
          </h2>
        </Reveal>

        <div className="relative mt-12">
          <AnimatePresence mode="wait">
            <motion.figure
              key={t.name}
              role="group"
              aria-label={`Testimonial from ${t.name}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
              className="glass-panel relative overflow-hidden rounded-3xl p-8 shadow-glass md:p-10"
            >
              <Quote className="absolute right-8 top-8 h-10 w-10 text-brand/15 dark:text-brand-light/20" aria-hidden />
              <div className="flex flex-col gap-6 md:flex-row md:items-start">
                <img
                  src={t.avatar}
                  alt=""
                  className="h-16 w-16 rounded-2xl object-cover ring-4 ring-white/70 dark:ring-zinc-800"
                  width={64}
                  height={64}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-warm text-amber-warm" aria-hidden />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-lg leading-relaxed text-ink dark:text-zinc-100 md:text-xl">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-6 text-sm">
                    <p className="font-semibold text-ink dark:text-white">{t.name}</p>
                    <p className="text-muted-soft">{t.role}</p>
                  </figcaption>
                </div>
              </div>
            </motion.figure>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={prev}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white/80 text-ink transition hover:border-brand/40 dark:border-white/10 dark:bg-zinc-900/80 dark:text-white"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === index ? "w-8 bg-brand" : "w-2 bg-stone-300 dark:bg-zinc-600",
                  )}
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white/80 text-ink transition hover:border-brand/40 dark:border-white/10 dark:bg-zinc-900/80 dark:text-white"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
