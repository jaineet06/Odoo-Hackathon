import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils.js";
import { Skeleton } from "@/components/ui/skeleton.jsx";

function picsumSeed(seed, w, h) {
  const s = encodeURIComponent(String(seed || "travel").replace(/\s+/g, "-").toLowerCase());
  return `https://picsum.photos/seed/${s}/${w}/${h}`;
}

function buildUrlChain({ src, type, alt, activityType, tripId }) {
  const name = alt || "Travel";
  const list = [];
  if (src) list.push(src);
  list.push(fallbackSrc(type, name, activityType, tripId));
  if (type === "city") {
    list.push(picsumSeed(`city-${name}`, 800, 500));
  }
  return [...new Set(list.filter(Boolean))];
}

function fallbackSrc(type, name, activityType, tripId) {
  switch (type) {
    case "city":
      return picsumSeed(name, 800, 500);
    case "trip":
      return picsumSeed(tripId || name, 800, 400);
    case "avatar":
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2d6a4f&color=fff&size=128`;
    case "activity":
      return picsumSeed(`${name}-${activityType || "activity"}`, 400, 300);
    case "post":
      return picsumSeed(`post-${name}`, 800, 400);
    default:
      return picsumSeed(name, 800, 500);
  }
}

function GradientFallback({ label, className, variant = "green" }) {
  const initial = (label || "?").trim().charAt(0).toUpperCase() || "?";
  const grad =
    variant === "trip"
      ? "from-[#1b4332] to-[#2d6a4f]"
      : "from-[#2d6a4f] to-[#52b788]";
  return (
    <div
      className={cn(
        "flex h-full w-full min-h-[4rem] items-center justify-center bg-gradient-to-br text-3xl font-bold text-white/90",
        grad,
        className,
      )}
      aria-hidden
    >
      {initial}
    </div>
  );
}

export function AppImage({
  src,
  alt = "",
  className,
  type = "city",
  activityType,
  tripId,
  wrapperClassName,
}) {
  const [urlIndex, setUrlIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [fatal, setFatal] = useState(false);

  const urls = useMemo(
    () => buildUrlChain({ src, type, alt, activityType, tripId }),
    [src, type, alt, activityType, tripId],
  );

  useEffect(() => {
    setUrlIndex(0);
    setLoaded(false);
    setFatal(false);
  }, [src, type, alt, activityType, tripId, urls]);

  const currentUrl = urls[Math.min(urlIndex, urls.length - 1)];

  if (fatal || urlIndex >= urls.length) {
    return (
      <div className={cn("relative overflow-hidden", wrapperClassName)}>
        <GradientFallback
          label={alt}
          className={className}
          variant={type === "trip" ? "trip" : "green"}
        />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-stone-100", wrapperClassName)}>
      {!loaded ? <Skeleton className={cn("absolute inset-0 z-0 h-full w-full rounded-none", className)} /> : null}
      <img
        key={currentUrl}
        src={currentUrl}
        alt={alt || ""}
        className={cn(
          "relative z-[1] h-full w-full object-cover transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
          className,
        )}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (urlIndex < urls.length - 1) {
            setUrlIndex((i) => i + 1);
            setLoaded(false);
          } else {
            setFatal(true);
          }
        }}
      />
    </div>
  );
}
