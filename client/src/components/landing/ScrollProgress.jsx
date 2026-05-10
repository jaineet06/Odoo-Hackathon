import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.24 });

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[100] h-[3px] w-full origin-left bg-gradient-to-r from-brand via-brand-light to-coral"
      style={{ scaleX }}
      aria-hidden
    />
  );
}
