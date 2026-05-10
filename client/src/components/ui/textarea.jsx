import * as React from "react";
import { cn } from "@/lib/utils.js";

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-[#1a1a2e]",
        "shadow-sm placeholder:text-stone-500",
        "focus-visible:border-[#2d6a4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]/20",
        "disabled:cursor-not-allowed disabled:bg-stone-100 disabled:opacity-70",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
