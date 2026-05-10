import { motion } from "framer-motion";
import { Compass, MapPinned, Share2 } from "lucide-react";
import { Reveal } from "@/components/landing/Reveal.jsx";

const steps = [
  {
    step: "01",
    title: "Spin up a trip",
    desc: "Name it, date it, and pick a vibe — your canvas appears instantly.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Drop in the world",
    desc: "Add cities, stitch activities, and tune pacing without losing the big picture.",
    icon: MapPinned,
  },
  {
    step: "03",
    title: "Share the glow",
    desc: "Ship a public link or collaborate privately until wheels up.",
    icon: Share2,
  },
];

export function LandingHowItWorks() {
  return (
    <section id="how" className="relative px-4 py-20 md:py-28">
      <div className="absolute inset-x-0 top-1/2 -z-10 hidden h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent md:block" />

      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-coral">Flow</p>
          <h2 className="font-display mt-3 text-3xl font-semibold text-ink dark:text-white md:text-4xl">
            How it works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-soft md:text-lg">
            Three calm beats — from blank canvas to a trip your friends actually open.
          </p>
        </Reveal>

        <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => (
            <motion.div
              key={s.step}
              className="relative"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.55, delay: i * 0.12, ease: [0.25, 0.1, 0.25, 1] }}
            >
              {i < steps.length - 1 ? (
                <div
                  className="absolute left-[calc(50%+3rem)] top-14 hidden h-px w-[calc(100%-2rem)] bg-gradient-to-r from-brand/40 to-transparent md:block"
                  aria-hidden
                />
              ) : null}

              <div className="glass-panel relative overflow-hidden rounded-3xl p-8 shadow-glass transition hover:shadow-card-hover">
                <span className="font-display text-5xl font-bold text-coral/90">{s.step}</span>
                <div className="mt-5 inline-flex rounded-2xl bg-gradient-to-br from-brand/15 to-brand-light/10 p-3 text-brand dark:text-brand-light">
                  <s.icon className="h-7 w-7" aria-hidden />
                </div>
                <h3 className="font-display mt-6 text-xl font-semibold text-ink dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-soft">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
