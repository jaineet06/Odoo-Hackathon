import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CalendarRange, Eye, Map, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import ItineraryView from "@/pages/itinerary/ItineraryView.jsx";
import BudgetBreakdown from "@/pages/budget/BudgetBreakdown.jsx";
import PackingChecklist from "@/pages/packing/PackingChecklist.jsx";
import TripNotes from "@/pages/notes/TripNotes.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatDateRange } from "@/lib/utils.js";

export default function TripDetail() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const fetchTrip = useCallback(async () => {
    try {
      return await unwrap(api.get(`/trips/${tripId}`));
    } catch (e) {
      if (e.response?.status === 403) {
        navigate("/admin", { replace: true });
      }
      throw e;
    }
  }, [tripId, navigate]);

  const { data: trip, loading } = useFetch(fetchTrip, [tripId]);

  const img =
    trip?.coverImage ||
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&q=80";

  if (loading || !trip) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full max-w-xl rounded-xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-8">
      <div className="relative overflow-hidden rounded-[20px] border border-stone-200 shadow-card">
        <div className="relative h-56 w-full">
          <img src={img} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a2e]/90 via-[#1a1a2e]/35 to-transparent" />
          <div className="absolute right-4 top-4 flex flex-wrap gap-2">
            <Button asChild variant="secondary" size="sm" className="rounded-xl bg-white/95 shadow-sm">
              <Link to={`/trips/${trip.id}/edit`} className="inline-flex items-center gap-2">
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            </Button>
            <Button asChild size="sm" className="rounded-xl shadow-sm">
              <Link to={`/trips/${trip.id}/itinerary`}>
                <Map className="mr-2 h-4 w-4" /> Builder
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="rounded-xl border border-white/40 bg-white/15 text-white hover:bg-white/25">
              <Link to={`/trips/${trip.id}/view`}>
                <Eye className="mr-2 h-4 w-4" /> Full view
              </Link>
            </Button>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <p className="text-xs uppercase tracking-[0.25em] text-brand-light">Trip</p>
            <h1 className="font-display mt-2 text-3xl font-bold text-white">{trip.name}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/90">
              <CalendarRange className="h-4 w-4 text-amber-warm" />
              {formatDateRange(trip.startDate, trip.endDate)}
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 rounded-xl border border-stone-200 bg-white p-2 shadow-sm">
          <TabsTrigger value="overview" className="rounded-lg">
            Overview
          </TabsTrigger>
          <TabsTrigger value="itinerary" className="rounded-lg">
            Itinerary
          </TabsTrigger>
          <TabsTrigger value="budget" className="rounded-lg">
            Budget
          </TabsTrigger>
          <TabsTrigger value="packing" className="rounded-lg">
            Packing
          </TabsTrigger>
          <TabsTrigger value="notes" className="rounded-lg">
            Notes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(trip.stops || []).map((stop) => (
              <Card key={stop.id} className="border-stone-200 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-light/50 hover:shadow-card-hover">
                <CardContent className="space-y-2 p-5">
                  <p className="text-xs uppercase tracking-wide text-brand">Stop</p>
                  <h3 className="font-display text-lg font-semibold text-ink">{stop.city?.name}</h3>
                  <p className="text-sm text-muted-soft">{stop.city?.country}</p>
                  <p className="text-xs text-muted-light">
                    {formatDateRange(stop.arrivalDate, stop.departureDate)}
                  </p>
                  <p className="text-sm text-muted-soft">
                    {(stop.activities || []).length} planned activities
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          {trip.description ? (
            <Card className="border-stone-200 bg-white shadow-card">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-ink">About this trip</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-soft">{trip.description}</p>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="itinerary">
          <ItineraryView embedded />
        </TabsContent>

        <TabsContent value="budget">
          <BudgetBreakdown embedded />
        </TabsContent>

        <TabsContent value="packing">
          <PackingChecklist embedded />
        </TabsContent>

        <TabsContent value="notes">
          <TripNotes embedded />
        </TabsContent>
      </Tabs>
    </div>
  );
}
