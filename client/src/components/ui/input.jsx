import * as React from "react";
import { cn } from "@/lib/utils.js";

const Input = React.forwardRef(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-[#1a1a2e]",
        "shadow-sm placeholder:text-stone-500",
        "focus-visible:border-[#2d6a4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]/20",
        "disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
