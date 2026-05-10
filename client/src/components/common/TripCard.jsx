import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  DollarSign,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";
import { cn, formatMoney, sumTripSpend } from "@/lib/utils.js";

function formatTripDateRange(start, end) {
  if (!start || !end) return "";
  const s = new Date(start);
  const e = new Date(end);
  const opts = { month: "short", day: "numeric" };
  return `${s.toLocaleDateString(undefined, opts)} → ${e.toLocaleDateString(undefined, opts)}`;
}

export function TripCard({ trip, onDelete, className }) {
  const img = trip.coverImage?.trim();
  const stops = trip.stops?.length ?? 0;
  const budget =
    trip.totalBudget != null && trip.totalBudget !== ""
      ? Number(trip.totalBudget)
      : sumTripSpend(trip);
  const isPublic = Boolean(trip.isPublic);

  return (
    <article
      className={cn(
        "card group grid w-full min-h-[360px] cursor-pointer grid-rows-[200px_1fr] overflow-hidden",
        className,
      )}
    >
      <div className="relative h-[200px] min-h-[200px] w-full overflow-hidden">
        <AppImage
          type="trip"
          src={img || undefined}
          alt={trip.name || "Trip"}
          tripId={trip.id}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          wrapperClassName="absolute inset-0 h-full w-full"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        <div className="absolute left-3 right-3 top-3 flex justify-between gap-2">
          {isPublic ? (
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-amber-600 shadow-sm backdrop-blur">
              🌐 Public
            </span>
          ) : (
            <span />
          )}
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[#2d6a4f] shadow-sm backdrop-blur">
            {stops} {stops === 1 ? "stop" : "stops"}
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 truncate text-base font-semibold text-white">
          {trip.name}
        </div>
      </div>

      <div className="flex flex-col p-4">
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-stone-400" strokeWidth={2} />
          {formatTripDateRange(trip.startDate, trip.endDate)}
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <DollarSign className="h-4 w-4 shrink-0 text-green-600" strokeWidth={2} />
          <span className="font-semibold text-green-700">{formatMoney(budget)}</span>
          <span className="text-xs text-stone-400">estimated</span>
        </div>

        <div className="my-3 border-t border-stone-100" />

        <div className="mt-auto flex items-center justify-between gap-2">
          <Button asChild variant="soft" size="sm" className="shrink-0 font-semibold shadow-sm">
            <Link to={`/trips/${trip.id}`} className="gap-1.5" onClick={(e) => e.stopPropagation()}>
              View trip
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-11 w-11 shrink-0 border-stone-300 text-[#374151]"
                aria-label="Trip actions"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl border border-stone-200 p-1 shadow-lg">
              <DropdownMenuItem asChild className="rounded-lg px-3 py-2">
                <Link to={`/trips/${trip.id}/edit`} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Pencil className="h-4 w-4" /> Edit
                </Link>
              </DropdownMenuItem>
              {onDelete ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="rounded-lg px-3 py-2 text-[#e76f51] focus:text-[#e76f51]"
                    onClick={() => onDelete(trip)}
                  >
                    <span className="flex items-center gap-2 text-sm">
                      <Trash2 className="h-4 w-4" /> Delete
                    </span>
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </article>
  );
}
