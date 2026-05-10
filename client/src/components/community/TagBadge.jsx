import { Link } from "react-router-dom";
import { cn } from "@/lib/utils.js";

export function TagBadge({ name, onClick, asLink = true, className }) {
  const inner = (
    <span
      className={cn(
        "inline-flex cursor-pointer rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600",
        "transition-colors hover:bg-green-50 hover:text-green-700",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
    >
      #{name}
    </span>
  );
  if (asLink && !onClick) {
    return (
      <Link to={`/community?tag=${encodeURIComponent(name)}`} className="inline-flex">
        {inner}
      </Link>
    );
  }
  return inner;
}
