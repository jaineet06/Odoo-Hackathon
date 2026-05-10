import { Link } from "react-router-dom";
import { AppImage } from "@/components/common/AppImage.jsx";
import { Button } from "@/components/ui/button.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import { CATEGORY_LABEL, categoryBadgeClass } from "@/lib/communityTheme.js";
import { toggleFollow } from "@/lib/communityApi.js";
import toast from "react-hot-toast";
import { useState } from "react";

export function TrendingSidebar({ data, onTagClick, className }) {
  const { user } = useAuth();
  const tags = data?.trendingTags || [];
  const featured = data?.featuredPosts || [];
  const activeUsers = data?.activeUsers || [];

  return (
    <aside className={cn("sticky top-24 space-y-6", className)}>
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h3 className="font-display text-lg font-semibold text-ink">Trending tags</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => onTagClick?.(t.name)}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:bg-[#f0faf5] hover:text-brand"
            >
              #{t.name}
              <span className="text-stone-400">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h3 className="font-display text-lg font-semibold text-ink">Featured posts</h3>
        <ul className="mt-4 space-y-4">
          {featured.map((p) => (
            <li key={p.id}>
              <Link to={`/community/posts/${p.id}`} className="group flex gap-3">
                <div
                  className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100 bg-cover bg-center"
                  style={
                    p.coverImage
                      ? { backgroundImage: `url(${p.coverImage})` }
                      : { background: "linear-gradient(135deg,#2d6a4f,#52b788)" }
                  }
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold text-ink group-hover:text-brand">{p.title}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                        categoryBadgeClass(p.category),
                      )}
                    >
                      {CATEGORY_LABEL[p.category]}
                    </span>
                    <span className="text-xs text-stone-400">{p.likeCount} likes</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h3 className="font-display text-lg font-semibold text-ink">Active travelers</h3>
        <ul className="mt-4 space-y-3">
          {activeUsers.map((u) => (
            <ActiveTravelerRow key={u.id} traveler={u} currentUserId={user?.id} />
          ))}
        </ul>
      </div>
    </aside>
  );
}

function ActiveTravelerRow({ traveler, currentUserId }) {
  const [busy, setBusy] = useState(false);
  const [following, setFollowing] = useState(traveler.isFollowing ?? false);
  const isSelf = currentUserId === traveler.id;

  async function onFollow() {
    if (!currentUserId) {
      toast.error("Sign in to follow");
      return;
    }
    const prev = following;
    setFollowing(!prev);
    setBusy(true);
    try {
      const res = await toggleFollow(traveler.id);
      setFollowing(res.following);
      toast.success(res.following ? "Following" : "Unfollowed");
    } catch {
      setFollowing(prev);
      toast.error("Could not update follow");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="flex items-center gap-2">
      <Link to={`/community/users/${traveler.id}`} className="flex min-w-0 flex-1 items-center gap-2">
        <AppImage
          type="avatar"
          src={traveler.avatar || undefined}
          alt={traveler.name}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
          wrapperClassName="h-9 w-9 shrink-0 rounded-full"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{traveler.name}</p>
          <p className="text-xs text-stone-500">{traveler.postCount} posts</p>
        </div>
      </Link>
      {!isSelf ? (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={busy || !currentUserId}
          className="h-8 shrink-0 rounded-lg px-2 text-xs font-semibold text-brand"
          onClick={onFollow}
        >
          {following ? "Following" : "Follow"}
        </Button>
      ) : null}
    </li>
  );
}
