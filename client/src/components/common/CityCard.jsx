import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import { cn, flagEmojiForCountry } from "@/lib/utils.js";

function CostDots({ costIndex }) {
  const filled = Math.min(5, Math.max(0, Math.round(Number(costIndex) || 0)));
  return (
    <div className="flex gap-1.5" aria-label={`Cost index ${filled} of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-2 w-2 rounded-full transition-colors",
            i < filled ? "bg-[#2d6a4f]" : "bg-stone-200",
          )}
        />
      ))}
    </div>
  );
}

export function CityCard({ city, onAdd, className }) {
  const navigate = useNavigate();
  const flag = flagEmojiForCountry(city.country) || "🌍";
  const pop = Math.min(100, Math.max(0, Number(city.popularity) || 0));

  function onCardClick(e) {
    if (e.target.closest("button")) return;
    navigate(`/cities/${city.id}`);
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onCardClick}
      onKeyDown={(e) => e.key === "Enter" && onCardClick(e)}
      className={cn(
        "card w-[280px] max-w-full shrink-0 cursor-pointer overflow-hidden",
        className,
      )}
    >
      <div className="relative h-[160px] w-full overflow-hidden">
        <AppImage
          type="city"
          src={city.imageUrl || undefined}
          alt={city.name}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          wrapperClassName="h-full w-full"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
        <div className="absolute left-3 top-3">
          <span className="inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 truncate rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#1a1a2e] shadow-sm backdrop-blur">
            <span aria-hidden>{flag}</span>
            <span className="truncate">{city.country}</span>
          </span>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <h3 className="font-display text-[18px] font-bold text-[#1a1a2e]">{city.name}</h3>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-stone-400">Cost</p>
          <div className="mt-2">
            <CostDots costIndex={city.costIndex} />
          </div>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-stone-400">Popularity</p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-[#52b788] transition-all duration-300"
              style={{ width: `${pop}%` }}
            />
          </div>
        </div>
        <Button
          type="button"
          variant="soft"
          size="sm"
          fullWidth
          className="mt-3"
          onClick={(e) => {
            e.stopPropagation();
            if (onAdd) onAdd(city);
            else navigate(`/cities/${city.id}`);
          }}
        >
          {onAdd ? "Add to Trip" : "Explore City →"}
        </Button>
      </div>
    </article>
  );
}
