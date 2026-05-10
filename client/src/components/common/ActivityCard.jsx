import { Clock, DollarSign } from "lucide-react";
import { Card } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import { cn, formatMoney } from "@/lib/utils.js";

export function ActivityCard({ activity, onAdd }) {
  const meta = ACTIVITY_TYPE_META[activity.type] || ACTIVITY_TYPE_META.OTHER;

  return (
    <Card className="border-slate-800 bg-[#111827] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            className={cn(
              "inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
              meta.chipClass,
            )}
          >
            {meta.label}
          </span>
          <h3 className="mt-3 text-lg font-semibold text-slate-50">{activity.name}</h3>
          {activity.description ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{activity.description}</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-amber-400" />
              {formatMoney(activity.cost)}
            </span>
            {activity.duration ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-400" />
                {activity.duration} min
              </span>
            ) : null}
          </div>
        </div>
        <Button type="button" onClick={() => onAdd?.(activity)}>
          Add to Stop
        </Button>
      </div>
    </Card>
  );
}
