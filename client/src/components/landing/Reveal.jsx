import { motion } from "framer-motion";

const defaultVariants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0 },
};

/**
 * Reveal children on scroll with Framer Motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
  variants = defaultVariants,
  once = true,
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-80px", amount: 0.2 }}
      variants={variants}
      transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1], delay }}
    >
      {children}
    </Component>
  );
}
