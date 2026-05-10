import { Link } from "react-router-dom";
import { CalendarRange, MapPinned, MoreVertical, Pencil, Trash2, Eye } from "lucide-react";
import { Card } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";
import { formatDateRange, formatMoney, sumTripSpend } from "@/lib/utils.js";

function fallbackCover() {
  return "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80";
}

export function TripCard({ trip, onDelete }) {
  const img = trip.coverImage || fallbackCover();
  const spend = sumTripSpend(trip);
  const stops = trip.stops?.length ?? 0;

  return (
    <Card className="group overflow-hidden border-border-soft bg-surface p-0 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-light hover:shadow-card-hover">
      <div className="relative h-44 w-full overflow-hidden">
        <img src={img} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-start justify-between gap-2">
          <div>
            <p className="text-lg font-semibold text-white drop-shadow">{trip.name}</p>
            <p className="mt-1 flex items-center gap-2 text-xs text-white/90">
              <CalendarRange className="h-3.5 w-3.5 text-amber-warm" />
              {formatDateRange(trip.startDate, trip.endDate)}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" className="h-9 w-9 bg-white/90 text-ink hover:bg-white">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to={`/trips/${trip.id}`} className="flex items-center gap-2">
                  <Eye className="h-4 w-4" /> View
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={`/trips/${trip.id}/edit`} className="flex items-center gap-2">
                  <Pencil className="h-4 w-4" /> Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-coral focus:text-coral-deep" onClick={() => onDelete?.(trip)}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="flex items-center justify-between bg-white px-5 pb-5 pt-4 text-sm">
        <span className="flex items-center gap-2 text-muted-soft">
          <MapPinned className="h-4 w-4 text-brand" />
          {stops} stop{stops === 1 ? "" : "s"}
        </span>
        <span className="font-semibold text-brand">{formatMoney(spend)} est.</span>
      </div>
    </Card>
  );
}
