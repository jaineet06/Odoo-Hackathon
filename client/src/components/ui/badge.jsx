import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils.js";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]/25 focus:ring-offset-2 focus:ring-offset-[#f8f6f1]",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#f0faf5] text-[#1b4332] ring-1 ring-[#2d6a4f]/15",
        secondary: "border border-stone-300 bg-white text-[#374151] shadow-sm",
        amber: "border-transparent bg-amber-50 text-amber-800 ring-1 ring-amber-200/70",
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
