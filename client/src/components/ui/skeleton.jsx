import { cn } from "@/lib/utils.js";

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("animate-pulse rounded-xl border border-stone-100 bg-stone-100/90", className)}
      {...props}
    />
  );
}

export { Skeleton };
