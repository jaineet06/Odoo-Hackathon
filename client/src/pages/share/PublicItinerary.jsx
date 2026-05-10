import { useCallback, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CalendarRange,
  ClipboardCopy,
  Copy,
  MapPin,
  MessageCircle,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import ItineraryView from "@/pages/itinerary/ItineraryView.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useAuth } from "@/hooks/useAuth.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatDateRange, formatMoney } from "@/lib/utils.js";
import { AppImage } from "@/components/common/AppImage.jsx";

export default function PublicItinerary() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchPublic = useCallback(() => unwrap(api.get(`/trips/public/${tripId}`)), [tripId]);
  const { data: trip, loading } = useFetch(fetchPublic, [tripId]);

  const citiesLabel = useMemo(() => {
    const names = (trip?.stops || []).map((s) => s.city?.name).filter(Boolean);
    return names.join(" · ");
  }, [trip]);

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  function copyLink() {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied");
  }

  async function copyTrip() {
    if (!user) {
      toast.error("Please sign in to copy");
      navigate("/login", { state: { from: `/share/${tripId}` } });
      return;
    }
    try {
      const cloned = await unwrap(api.post(`/trips/${tripId}/clone`));
      toast.success("Trip copied to your account");
      navigate(`/trips/${cloned.id}`);
    } catch {
      /* toast */
    }
  }

  function shareWhatsApp() {
    const text = encodeURIComponent(`Check out this Traveloop itinerary: ${shareUrl}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  function shareTwitter() {
    const text = encodeURIComponent(`Traveloop itinerary — ${trip?.name || "Trip"}`);
    const url = encodeURIComponent(shareUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
  }

  if (loading || !trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page text-muted-soft">
        Loading itinerary…
      </div>
    );
  }

  const total = trip.budgetSummary?.total ?? 0;

  return (
    <div className="page-enter min-h-screen bg-page px-4 py-10 text-ink">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="relative overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card">
          <div className="relative h-56 w-full">
            <AppImage
              type="trip"
              src={trip.coverImage || undefined}
              alt={trip.name}
              tripId={trip.id}
              className="h-full w-full object-cover"
              wrapperClassName="absolute inset-0 h-full w-full"
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#2d6a4f]/45 via-transparent to-transparent"
              aria-hidden
            />
          </div>
          <div className="space-y-4 p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-brand">Shared itinerary</p>
                <h1 className="font-display mt-2 text-3xl font-bold text-ink">{trip.name}</h1>
                <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-soft">
                  <span className="inline-flex items-center gap-2">
                    <CalendarRange className="h-4 w-4 text-amber-warm" />
                    {formatDateRange(trip.startDate, trip.endDate)}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-brand" />
                    {citiesLabel}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" type="button" onClick={copyTrip}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Trip
                </Button>
                <Button type="button" variant="outline" onClick={copyLink}>
                  <ClipboardCopy className="mr-2 h-4 w-4" /> Copy link
                </Button>
                <Button type="button" variant="outline" onClick={shareWhatsApp}>
                  <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
                </Button>
                <Button type="button" variant="outline" onClick={shareTwitter}>
                  <Share2 className="mr-2 h-4 w-4" /> X / Twitter
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 rounded-xl border border-stone-200 bg-input px-4 py-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-soft">Estimated total</p>
                <p className="text-xl font-semibold text-brand">{formatMoney(total)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-soft">Stops</p>
                <p className="text-xl font-semibold text-ink">{(trip.stops || []).length}</p>
              </div>
              <div className="flex flex-1 items-center justify-end">
                <Button asChild variant="ghost">
                  <Link to="/login">Sign in for full planning</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <ItineraryView readOnly tripData={trip} />
      </div>
    </div>
  );
}
