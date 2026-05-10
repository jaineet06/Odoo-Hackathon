import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils.js";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0a0f1e]",
  {
    variants: {
      variant: {
        default: "border-transparent bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
        secondary: "border-transparent bg-slate-800 text-slate-200 border-slate-700",
        amber: "border-transparent bg-amber-500/15 text-amber-400 border-amber-500/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
