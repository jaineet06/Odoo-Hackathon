import { useEffect, useState } from "react";

/**
 * Subtle radial highlight that follows the cursor (desktop).
 */
export function MouseGlow() {
  const [pos, setPos] = useState({ x: 50, y: 40 });

  useEffect(() => {
    const onMove = (e) => {
      setPos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] opacity-70 transition-opacity dark:opacity-50"
      style={{
        background: `radial-gradient(680px circle at ${pos.x}% ${pos.y}%, rgba(82, 183, 136, 0.18), transparent 52%)`,
      }}
      aria-hidden
    />
  );
}
