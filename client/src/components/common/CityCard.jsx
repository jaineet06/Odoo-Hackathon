import { TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { flagEmojiForCountry } from "@/lib/utils.js";

function CostDots({ costIndex }) {
  const filled = Math.min(5, Math.max(1, Math.round(Number(costIndex) || 1)));
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${i < filled ? "bg-brand-light" : "bg-stone-200"}`}
        />
      ))}
    </div>
  );
}

export function CityCard({ city, onAdd }) {
  const img =
    city.imageUrl ||
    `https://source.unsplash.com/featured/?${encodeURIComponent(city.name)},travel`;

  return (
    <Card className="overflow-hidden border-border-soft bg-surface p-0 shadow-card hover:shadow-card-hover">
      <div className="relative h-36">
        <img src={img} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
      </div>
      <div className="space-y-3 px-5 pb-5 pt-3">
        <div>
          <p className="font-display text-lg font-semibold text-ink">{city.name}</p>
          <p className="text-sm text-muted-soft">
            <span className="mr-2">{flagEmojiForCountry(city.country)}</span>
            {city.country}
            {city.region ? ` · ${city.region}` : ""}
          </p>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-soft">
          <span>Cost index</span>
          <CostDots costIndex={city.costIndex} />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-soft">
          <TrendingUp className="h-3.5 w-3.5 text-brand-light" />
          Popularity
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${Math.min(100, city.popularity)}%` }}
            />
          </div>
          <span>{city.popularity}</span>
        </div>
        <Button className="w-full" variant="secondary" type="button" onClick={() => onAdd?.(city)}>
          Add to Trip
        </Button>
      </div>
    </Card>
  );
}
