import { motion } from "framer-motion";

const blobs = [
  { className: "left-[-12%] top-[8%] h-[420px] w-[420px] bg-brand-light/30 dark:bg-brand-light/15", delay: 0 },
  { className: "right-[-8%] top-[28%] h-[380px] w-[380px] bg-coral/25 dark:bg-coral/15", delay: 0.4 },
  { className: "bottom-[5%] left-[20%] h-[320px] w-[320px] bg-brand/25 dark:bg-brand/20", delay: 0.8 },
];

export function AnimatedBlobs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-3xl ${b.className}`}
          animate={{
            x: [0, 24, -18, 0],
            y: [0, -20, 14, 0],
            scale: [1, 1.06, 0.98, 1],
          }}
          transition={{
            duration: 18 + i * 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: b.delay,
          }}
        />
      ))}
    </div>
  );
}
