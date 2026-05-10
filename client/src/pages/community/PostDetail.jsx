import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Eye,
  Heart,
  MessageCircle,
  Pencil,
  Plane,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import {
  CATEGORY_LABEL,
  categoryBadgeClass,
  renderSimpleMarkdown,
  timeAgo,
} from "@/lib/communityTheme.js";
import { getPost, toggleFollow, togglePostLike } from "@/lib/communityApi.js";
import { CommentSection } from "@/components/community/CommentSection.jsx";
import { TagBadge } from "@/components/community/TagBadge.jsx";
import { FollowMiniButton } from "@/components/community/UserProfileCard.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeBusy, setLikeBusy] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const p = await getPost(Number(id));
        if (!alive) return;
        setPost(p);
        setLiked(p.isLiked);
        setLikeCount(p.likeCount);
        setFollowing(p.isFollowingAuthor ?? false);
      } catch {
        if (alive) toast.error("Post not found");
        if (alive) navigate("/community");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, navigate]);

  async function onLike() {
    if (!user) {
      toast.error("Sign in to like");
      navigate("/login");
      return;
    }
    const prevL = liked;
    const prevC = likeCount;
    setLiked(!prevL);
    setLikeCount(prevL ? prevC - 1 : prevC + 1);
    setLikeBusy(true);
    try {
      const res = await togglePostLike(post.id);
      setLiked(res.liked);
      setLikeCount(res.likeCount);
    } catch {
      setLiked(prevL);
      setLikeCount(prevC);
      toast.error("Could not update like");
    } finally {
      setLikeBusy(false);
    }
  }

  async function onFollow() {
    if (!user) {
      navigate("/login");
      return;
    }
    const prev = following;
    setFollowing(!prev);
    setFollowBusy(true);
    try {
      const res = await toggleFollow(post.author.id);
      setFollowing(res.following);
      toast.success(res.following ? "Following" : "Unfollowed");
    } catch {
      setFollowing(prev);
      toast.error("Could not update follow");
    } finally {
      setFollowBusy(false);
    }
  }

  function onShare() {
    navigator.clipboard.writeText(window.location.href).then(
      () => toast.success("Link copied"),
      () => toast.error("Copy failed"),
    );
  }

  if (loading || !post) {
    return (
      <div className="p-8">
        <p className="text-stone-500">Loading…</p>
      </div>
    );
  }

  const isOwn = user?.id === post.author?.id;
  const html = renderSimpleMarkdown(post.content);

  return (
    <div className="page-enter pb-24 lg:pb-8">
      <div className="p-8">
        <Link
          to="/community"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Community
        </Link>

        {post.coverImage ? (
          <div className="relative mt-6 h-[320px] overflow-hidden rounded-2xl">
            <AppImage
              type="post"
              src={post.coverImage}
              alt={post.title || ""}
              className="h-full w-full object-cover"
              wrapperClassName="absolute inset-0 h-full w-full"
            />
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-bold uppercase",
              categoryBadgeClass(post.category),
            )}
          >
            {CATEGORY_LABEL[post.category]}
          </span>
          <span className="text-sm text-stone-400">{timeAgo(post.createdAt)}</span>
          {isOwn ? (
            <Button asChild variant="outline" size="sm" className="ml-auto rounded-xl">
              <Link to={`/community/edit/${post.id}`}>
                <Pencil className="mr-1 h-3.5 w-3.5" />
                Edit
              </Link>
            </Button>
          ) : null}
        </div>

        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-ink">{post.title}</h1>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-stone-100 pb-6">
          <Link to={`/community/users/${post.author.id}`} className="flex items-center gap-3">
            <AppImage
              type="avatar"
              src={post.author.avatar || undefined}
              alt={post.author.name}
              className="h-12 w-12 rounded-full object-cover"
              wrapperClassName="h-12 w-12 rounded-full"
            />
            <div>
              <p className="font-semibold text-ink">{post.author.name}</p>
              <p className="text-sm text-stone-500">
                {[post.author.location, post.author.city, post.author.country].filter(Boolean)[0] || "Traveler"}
              </p>
            </div>
          </Link>
          <FollowMiniButton
            hidden={isOwn}
            following={following}
            loading={followBusy}
            onClick={onFollow}
          />
        </div>

        <div
          className="prose-post mt-8 max-w-none whitespace-pre-wrap text-base leading-relaxed text-stone-700"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {post.tags?.length ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <TagBadge key={t} name={t} />
            ))}
          </div>
        ) : null}

        {post.tripSummary ? (
          <Link
            to={`/trips/${post.tripSummary.id}`}
            className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-green-200 bg-[#f0faf5] p-4 transition-colors hover:border-brand"
          >
            <div className="flex items-center gap-3">
              <Plane className="h-5 w-5 text-brand" />
              <div>
                <p className="text-xs font-semibold uppercase text-brand">Linked trip</p>
                <p className="font-semibold text-ink">{post.tripSummary.name}</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-brand">Open trip →</span>
          </Link>
        ) : null}
      </div>

      <div className="px-8">
        <CommentSection postId={post.id} />
      </div>

      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-30 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden",
        )}
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <button
            type="button"
            disabled={likeBusy}
            onClick={onLike}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600"
          >
            <Heart className={cn("h-5 w-5", liked && "fill-red-500 text-red-500")} />
            {likeCount}
          </button>
          <span className="inline-flex items-center gap-1.5 text-sm text-stone-500">
            <MessageCircle className="h-5 w-5" />
            {post.commentCount}
          </span>
          <button type="button" onClick={onShare} className="p-2 text-stone-500">
            <Share2 className="h-5 w-5" />
          </button>
          <span className="inline-flex items-center gap-1 text-xs text-stone-400">
            <Eye className="h-4 w-4" />
            {post.views}
          </span>
        </div>
      </div>

      <div className="mx-8 mb-8 hidden flex-wrap items-center gap-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm lg:flex">
        <button
          type="button"
          disabled={likeBusy}
          onClick={onLike}
          className="inline-flex items-center gap-2 font-semibold text-stone-700"
        >
          <Heart className={cn("h-5 w-5", liked && "fill-red-500 text-red-500")} />
          {likeCount} likes
        </button>
        <span className="inline-flex items-center gap-2 text-stone-600">
          <MessageCircle className="h-5 w-5" />
          {post.commentCount} comments
        </span>
        <Button type="button" variant="outline" className="rounded-xl" onClick={onShare}>
          <Share2 className="mr-2 h-4 w-4" />
          Share
        </Button>
        <span className="inline-flex items-center gap-2 text-sm text-stone-500">
          <Eye className="h-4 w-4" />
          {post.views} views
        </span>
      </div>
    </div>
  );
}
