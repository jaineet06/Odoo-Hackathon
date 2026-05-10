import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils.js";

const variantClasses = {
  primary: cn(
    "bg-[#2d6a4f] text-white shadow-md shadow-green-900/10",
    "hover:bg-[#1b4332] hover:shadow-lg hover:shadow-green-900/15",
    "active:scale-[0.98]",
    "focus-visible:ring-[#2d6a4f]/35",
  ),
  secondary: cn(
    "bg-[#e76f51] text-white shadow-md shadow-orange-900/10",
    "hover:bg-[#c85a3e] hover:shadow-lg",
    "active:scale-[0.98]",
  ),
  ghost: cn(
    "border border-stone-200 bg-white text-[#2d6a4f] shadow-sm",
    "hover:border-[#2d6a4f]/35 hover:bg-[#f0faf5]",
    "active:scale-[0.98]",
  ),
  outline: cn(
    "border border-stone-300 bg-white text-[#374151] shadow-sm",
    "hover:border-[#2d6a4f]/40 hover:bg-[#f0faf5] hover:text-[#1b4332]",
    "active:scale-[0.98]",
  ),
  danger: cn(
    "border border-[#e76f51]/35 bg-white text-[#c2410c] shadow-sm",
    "hover:border-[#e76f51] hover:bg-[#fff5f3]",
    "active:scale-[0.98]",
  ),
  soft: cn(
    "border border-transparent bg-[#f0faf5] text-[#1b4332] shadow-sm",
    "hover:bg-[#dcf5e9] hover:shadow-md",
    "active:scale-[0.98]",
  ),
  default: "",
  destructive: "",
};

const sizeClasses = {
  xs: "h-7 px-3 text-xs rounded-lg gap-1 min-h-[28px]",
  sm: "h-8 px-4 text-sm rounded-xl gap-1.5 min-h-[32px]",
  md: "h-10 px-5 text-sm rounded-xl gap-2 min-h-[40px]",
  lg: "h-12 px-6 text-base rounded-xl gap-2 min-h-[48px]",
  xl: "h-14 px-8 text-lg rounded-2xl gap-3 min-h-[56px]",
  icon: "h-11 w-11 min-h-[44px] min-w-[44px] p-0 rounded-xl gap-0",
  default: "h-10 px-5 text-sm rounded-xl gap-2 min-h-[40px]",
};

const iconSizeForButton = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-4 w-4",
  xl: "h-5 w-5",
  icon: "h-[18px] w-[18px]",
  default: "h-4 w-4",
};

const baseClasses = cn(
  "inline-flex items-center justify-center font-semibold whitespace-nowrap",
  "transition-all duration-200",
  "focus-visible:outline-none focus-visible:ring-2",
  "disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none disabled:shadow-none",
);

function normalizeVariant(v) {
  if (v === "default") return "primary";
  if (v === "destructive") return "danger";
  return v || "primary";
}

function normalizeSize(s) {
  if (!s || s === "default") return "md";
  return s;
}

const Button = React.forwardRef(function Button(
  {
    className,
    variant = "primary",
    size = "md",
    loading = false,
    icon: Icon,
    iconRight: IconRight,
    fullWidth,
    disabled,
    asChild = false,
    children,
    type = "button",
    ...props
  },
  ref,
) {
  const v = normalizeVariant(variant);
  const sz = normalizeSize(size);
  const variantCn = variantClasses[v] || variantClasses.primary;
  const sizeCn = sizeClasses[sz] || sizeClasses.md;
  const iconSz = iconSizeForButton[sz] || iconSizeForButton.md;
  const isDisabled = disabled || loading;

  const content = loading ? (
    <>
      <Loader2 className={cn("animate-spin shrink-0", iconSz)} strokeWidth={2} />
      <span>Loading...</span>
    </>
  ) : (
    <>
      {Icon ? <Icon className={cn("shrink-0", iconSz)} strokeWidth={2} /> : null}
      {children}
      {IconRight ? <IconRight className={cn("shrink-0", iconSz)} strokeWidth={2} /> : null}
    </>
  );

  const classes = cn(baseClasses, variantCn, sizeCn, fullWidth && "w-full", className);

  if (asChild && !loading) {
    return (
      <Slot ref={ref} className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  return (
    <button ref={ref} type={type} className={classes} disabled={isDisabled} {...props}>
      {content}
    </button>
  );
});

Button.displayName = "Button";

const buttonVariants = ({ variant, size, className } = {}) =>
  cn(
    baseClasses,
    variantClasses[normalizeVariant(variant)] || variantClasses.primary,
    sizeClasses[normalizeSize(size)] || sizeClasses.md,
    className,
  );

export { Button, buttonVariants };
