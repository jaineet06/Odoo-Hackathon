import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Heart, MessageCircle, Plane, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import { CATEGORY_LABEL, categoryBadgeClass, formatPostBodyPreview, timeAgo } from "@/lib/communityTheme.js";
import { togglePostLike, toggleFollow } from "@/lib/communityApi.js";
import { TagBadge } from "./TagBadge.jsx";
import { FollowMiniButton } from "./UserProfileCard.jsx";

function CategoryBadge({ category }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs font-semibold",
        categoryBadgeClass(category),
      )}
    >
      {CATEGORY_LABEL[category] || category}
    </span>
  );
}

export function PostCard({ post, onTagClick, onLikeUpdate, onFollowUpdate, compact = false, hideFollow = false }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [following, setFollowing] = useState(post.isFollowingAuthor ?? false);
  const [followBusy, setFollowBusy] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const isOwn = user?.id === post.author?.id;
  const preview = formatPostBodyPreview(post.content || "");
  const loc =
    post.author?.location || [post.author?.city, post.author?.country].filter(Boolean).join(", ") || "";

  async function onLike(e) {
    e.stopPropagation();
    if (!user) {
      toast.error("Sign in to like posts");
      navigate("/login", { state: { from: { pathname: `/community/posts/${post.id}` } } });
      return;
    }
    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(prevLiked ? prevCount - 1 : prevCount + 1);
    setLikeBusy(true);
    try {
      const res = await togglePostLike(post.id);
      setLiked(res.liked);
      setLikeCount(res.likeCount);
      onLikeUpdate?.(post.id, res);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
      toast.error("Could not update like");
    } finally {
      setLikeBusy(false);
    }
  }

  async function onFollow(e) {
    e.stopPropagation();
    if (!user) {
      toast.error("Sign in to follow");
      navigate("/login");
      return;
    }
    const prev = following;
    setFollowing(!prev);
    setFollowBusy(true);
    try {
      const res = await toggleFollow(post.author.id);
      setFollowing(res.following);
      onFollowUpdate?.(post.author.id, res);
      toast.success(res.following ? "Following" : "Unfollowed");
    } catch {
      setFollowing(prev);
      toast.error("Could not update follow");
    } finally {
      setFollowBusy(false);
    }
  }

  function onShare(e) {
    e.stopPropagation();
    const url = `${window.location.origin}/community/posts/${post.id}`;
    navigator.clipboard.writeText(url).then(
      () => toast.success("Link copied"),
      () => toast.error("Copy failed"),
    );
  }

  function goPost(e) {
    if (e.target.closest("a,button,[role='button']")) return;
    navigate(`/community/posts/${post.id}`);
  }

  const coverH = compact ? "h-[140px]" : "h-[180px]";

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={goPost}
      onKeyDown={(e) => e.key === "Enter" && goPost(e)}
      className="card cursor-pointer overflow-hidden p-0"
    >
      {post.coverImage ? (
        <div className={cn("relative w-full overflow-hidden", coverH)}>
          <AppImage
            type="post"
            src={post.coverImage}
            alt={post.title || "Post"}
            className="h-full w-full object-cover"
            wrapperClassName="h-full w-full"
          />
        </div>
      ) : null}

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <CategoryBadge category={post.category} />
          <span className="text-xs text-stone-400">{timeAgo(post.createdAt)}</span>
        </div>

        {post.author ? (
          <div className="mt-3 flex items-center gap-2">
            <Link to={`/community/users/${post.author.id}`} className="shrink-0" onClick={(e) => e.stopPropagation()}>
              <AppImage
                type="avatar"
                src={post.author.avatar || undefined}
                alt={post.author.name || "Author"}
                className="h-8 w-8 rounded-full object-cover"
                wrapperClassName="h-8 w-8 rounded-full"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link
                  to={`/community/users/${post.author.id}`}
                  className="truncate text-sm font-medium text-[#1a1a2e] hover:text-[#2d6a4f] hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {post.author.name}
                </Link>
                {loc ? (
                  <>
                    <span className="text-stone-300">·</span>
                    <span className="truncate text-xs text-stone-400">{loc}</span>
                  </>
                ) : null}
              </div>
            </div>
            <FollowMiniButton
              hidden={hideFollow || isOwn || !post.author}
              following={following}
              loading={followBusy}
              onClick={onFollow}
            />
          </div>
        ) : null}

        <h3
          className={cn(
            "mt-3 font-display font-semibold text-stone-800 line-clamp-2",
            compact ? "text-[15px]" : "text-base",
          )}
        >
          {post.title}
        </h3>
        <p className={cn("mt-2 text-sm text-stone-500 line-clamp-3", compact && "line-clamp-2")}>{preview}</p>

        {post.tags?.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
            {post.tags.map((t) =>
              onTagClick ? (
                <button
                  key={t}
                  type="button"
                  className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-500 transition-colors hover:bg-green-50 hover:text-green-700"
                  onClick={() => onTagClick(t)}
                >
                  #{t}
                </button>
              ) : (
                <TagBadge key={t} name={t} asLink />
              ),
            )}
          </div>
        ) : null}

        {post.tripSummary ? (
          <Link
            to={`/trips/${post.tripSummary.id}`}
            className="mt-3 flex items-center gap-3 rounded-xl bg-[#f0faf5] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <Plane className="h-5 w-5 shrink-0 text-green-600" strokeWidth={2} />
            <span className="min-w-0 flex-1 text-sm font-medium text-green-800">
              Trip: {post.tripSummary.name}
            </span>
            <span className="text-green-700">→</span>
          </Link>
        ) : null}

        <div
          className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={likeBusy}
              onClick={onLike}
              className="h-8 gap-1 border-0 bg-transparent px-1 shadow-none hover:bg-transparent"
            >
              <Heart
                className={cn("h-4 w-4", liked ? "fill-red-500 text-red-500" : "text-stone-400")}
                strokeWidth={2}
              />
              <span className="text-sm text-stone-500">{likeCount}</span>
            </Button>
            <Button
              asChild
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 border-0 bg-transparent px-1 text-stone-500 shadow-none hover:bg-transparent hover:text-[#2d6a4f]"
            >
              <Link to={`/community/posts/${post.id}`}>
                <MessageCircle className="h-4 w-4 text-stone-400" strokeWidth={2} />
                {post.commentCount}
              </Link>
            </Button>
            <span className="inline-flex items-center gap-1 text-sm text-stone-500">
              <Eye className="h-4 w-4 text-stone-400" strokeWidth={2} />
              {post.views}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onShare}
            className="h-9 w-9 border-0 text-stone-400 shadow-none hover:bg-transparent hover:text-[#2d6a4f]"
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
