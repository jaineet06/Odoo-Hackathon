import { Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { cn, formatMoney } from "@/lib/utils.js";

const TYPE_BADGE = {
  FOOD: "bg-amber-100 text-amber-900 border-amber-200",
  SIGHTSEEING: "bg-indigo-100 text-indigo-900 border-indigo-200",
  ADVENTURE: "bg-emerald-100 text-emerald-900 border-emerald-200",
  TRANSPORT: "bg-slate-100 text-slate-800 border-slate-200",
  STAY: "bg-violet-100 text-violet-900 border-violet-200",
  SHOPPING: "bg-rose-100 text-rose-900 border-rose-200",
  OTHER: "bg-stone-100 text-stone-700 border-stone-200",
};

const TYPE_LABEL = {
  FOOD: "Food",
  SIGHTSEEING: "Sightseeing",
  ADVENTURE: "Adventure",
  TRANSPORT: "Transport",
  STAY: "Stay",
  SHOPPING: "Shopping",
  OTHER: "Other",
};

function formatDurationMinutes(mins) {
  const n = Number(mins) || 0;
  if (n <= 0) return "—";
  if (n < 60) return `${n} min`;
  const h = Math.floor(n / 60);
  const m = n % 60;
  if (m === 0) return h === 1 ? "1 hour" : `${h} hours`;
  const hr = h === 1 ? "1 hour" : `${h} hours`;
  return `${hr} ${m} min`;
}

export function ActivityCard({ activity, onAdd, className }) {
  const type = activity.type && TYPE_BADGE[activity.type] ? activity.type : "OTHER";
  const badgeClass = TYPE_BADGE[type];
  const label = TYPE_LABEL[type];
  const cityName = activity.cityName ?? activity.city?.name ?? "Anywhere";
  const description = activity.description?.trim();

  return (
    <article
      className={cn(
        "flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm",
        "transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
            badgeClass,
          )}
        >
          {label}
        </span>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">{formatMoney(activity.cost ?? 0)}</span>
      </div>

      <h3 className="mt-2 text-[15px] font-semibold leading-snug text-ink">{activity.name}</h3>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-500">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" strokeWidth={2} />
        {cityName}
      </p>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-600">
        <Clock className="h-3.5 w-3.5 shrink-0 text-stone-400" strokeWidth={2} />
        {formatDurationMinutes(activity.duration)}
      </p>

      {description ? (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-500">{description}</p>
      ) : null}

      <Button
        type="button"
        className="mt-4 h-11 w-full rounded-xl font-semibold shadow-sm"
        onClick={() => onAdd?.(activity)}
      >
        Add to Stop
      </Button>
    </article>
  );
}
