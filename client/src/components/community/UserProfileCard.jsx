import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import { cn } from "@/lib/utils.js";

export function UserProfileCard({ author, compact = false, className }) {
  if (!author) return null;
  const loc = author.location || [author.city, author.country].filter(Boolean).join(", ") || null;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Link to={`/community/users/${author.id}`} className="shrink-0">
        <AppImage
          type="avatar"
          src={author.avatar || undefined}
          alt={author.name || "User"}
          className={cn("rounded-full object-cover ring-2 ring-white", compact ? "h-8 w-8" : "h-9 w-9")}
          wrapperClassName={cn("rounded-full", compact ? "h-8 w-8" : "h-9 w-9")}
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to={`/community/users/${author.id}`}
          className="block truncate font-medium text-[#1a1a2e] hover:text-[#2d6a4f] hover:underline"
        >
          {author.name}
        </Link>
        {loc ? (
          <p className="flex items-center gap-1 truncate text-xs text-stone-400">
            <MapPin className="h-3 w-3 shrink-0" />
            {loc}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function FollowMiniButton({ following, loading, onClick, hidden }) {
  if (hidden) return null;
  return (
    <Button
      type="button"
      variant={following ? "ghost" : "primary"}
      size="sm"
      disabled={loading}
      onClick={onClick}
      className={cn(
        "h-8 shrink-0 rounded-lg px-3 text-xs font-semibold",
        following && "border border-[#2d6a4f]/30 text-[#2d6a4f]",
      )}
    >
      {following ? "Following" : "Follow"}
    </Button>
  );
}
