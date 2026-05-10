import { cn } from "@/lib/utils.js";
import { categoryPillClass } from "@/lib/communityTheme.js";

const ITEMS = [
  { key: "ALL", label: "All" },
  { key: "TIP", label: "Tips" },
  { key: "QUESTION", label: "Questions" },
  { key: "ITINERARY", label: "Itineraries" },
  { key: "GUIDE", label: "Guides" },
  { key: "EXPERIENCE", label: "Experiences" },
];

export function CategoryFilter({ value, onChange, counts = {} }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ITEMS.map((item) => {
        const active = value === item.key;
        const count = item.key === "ALL" ? counts.ALL ?? 0 : counts[item.key] ?? 0;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(categoryPillClass(active), "inline-flex items-center gap-2")}
          >
            {item.label}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                active ? "bg-white/20 text-white" : "bg-stone-100 text-stone-500",
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
