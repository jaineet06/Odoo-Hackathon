import { useState } from "react";
import { Heart, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import { timeAgo } from "@/lib/communityTheme.js";
import { deleteComment, toggleCommentLike, updateComment } from "@/lib/communityApi.js";
import { CommentForm } from "./CommentForm.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";

const INITIAL_REPLY_SHOWN = 2;

function renderCommentWithLinks(text) {
  const input = String(text || "");
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = input.split(urlRegex);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={`url-${idx}`}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="break-all text-[#2d6a4f] underline underline-offset-2 hover:text-[#1f513b]"
        >
          {part}
        </a>
      );
    }
    return <span key={`txt-${idx}`}>{part}</span>;
  });
}

export function CommentItem({
  comment,
  depth = 0,
  replyingTo,
  setReplyingTo,
  editingId,
  setEditingId,
  onReplySubmit,
  onReload,
  expandedReplyThreads,
  setExpandedReplyThreads,
}) {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(comment.isLiked);
  const [likeCount, setLikeCount] = useState(comment.likeCount);
  const [likeBusy, setLikeBusy] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [editBusy, setEditBusy] = useState(false);
  const [replyBusy, setReplyBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const isOwn = user?.id === comment.userId;
  const canModerate = isOwn || isAdmin;
  const isEditing = editingId === comment.id;
  const isReplying = replyingTo === comment.id;
  const replies = comment.replies || [];
  const expanded = expandedReplyThreads?.has(comment.id);
  const useCollapse = depth === 0 && replies.length > INITIAL_REPLY_SHOWN;
  const visibleReplies = useCollapse && !expanded ? replies.slice(0, INITIAL_REPLY_SHOWN) : replies;
  const hiddenReplyCount = useCollapse ? Math.max(0, replies.length - visibleReplies.length) : 0;

  const authorName = comment.author?.name || "Traveler";
  const location = comment.author?.location || "";
  const avatarSrc = comment.author?.avatar || undefined;

  const replyHandle = authorName.replace(/\s+/g, "").replace(/[^a-zA-Z0-9_]/g, "") || "traveler";

  async function onLike() {
    if (!user) {
      toast.error("Sign in to like comments");
      navigate("/login");
      return;
    }
    const prevL = liked;
    const prevC = likeCount;
    setLiked(!prevL);
    setLikeCount(prevL ? prevC - 1 : prevC + 1);
    setLikeBusy(true);
    try {
      const res = await toggleCommentLike(comment.id);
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

  async function saveEdit() {
    const t = editText.trim();
    if (!t) return;
    setEditBusy(true);
    try {
      await updateComment(comment.id, t);
      setEditingId(null);
      await onReload?.();
    } catch {
      toast.error("Could not save comment");
    } finally {
      setEditBusy(false);
    }
  }

  async function confirmDelete() {
    setDeleteBusy(true);
    try {
      await deleteComment(comment.id);
      setDeleteOpen(false);
      await onReload?.();
    } catch {
      toast.error("Could not delete comment");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className={cn(depth > 0 && "ml-8 border-l-2 border-stone-100 pl-4")}>
      <div className="flex gap-3">
        <AppImage
          type="avatar"
          src={avatarSrc}
          alt={authorName}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
          wrapperClassName="h-9 w-9 shrink-0 rounded-full"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-stone-800">{authorName}</span>
              {location ? <span className="text-xs text-stone-400">{location}</span> : null}
            </div>
            <span className="text-xs text-stone-400">{timeAgo(comment.createdAt)}</span>
          </div>

          {isEditing ? (
            <div className="mt-2 space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="min-h-[72px] w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 focus:border-[#2d6a4f] focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]/15"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  loading={editBusy}
                  disabled={!editText.trim()}
                  onClick={saveEdit}
                >
                  Save
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(null);
                    setEditText(comment.content);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">
              {renderCommentWithLinks(comment.content)}
            </p>
          )}

          {!isEditing ? (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-400">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={likeBusy}
                onClick={onLike}
                className="h-8 border-0 bg-transparent px-2 text-stone-500 shadow-none hover:bg-stone-50 hover:text-stone-700"
              >
                <Heart className={cn("h-3.5 w-3.5", liked && "fill-red-500 text-red-500")} />
                {likeCount}
              </Button>
              {user ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 border-0 bg-transparent px-2 font-semibold text-[#2d6a4f] shadow-none hover:bg-[#f0faf5]"
                  onClick={() => setReplyingTo(isReplying ? null : comment.id)}
                >
                  Reply
                </Button>
              ) : null}
              {canModerate && user ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={Pencil}
                    className="h-8"
                    onClick={() => {
                      setEditingId(comment.id);
                      setEditText(comment.content);
                      setReplyingTo(null);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    className="h-8"
                    onClick={() => setDeleteOpen(true)}
                  >
                    Delete
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}

          {isReplying && user ? (
            <div className="mt-4 pl-2">
              <CommentForm
                compact
                showAvatar
                avatarUrl={
                  user.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2d6a4f&color=fff`
                }
                placeholder="Write a reply..."
                submitLabel="Post Reply"
                replyLabel={`Replying to @${replyHandle}`}
                submitting={replyBusy}
                onCancel={() => setReplyingTo(null)}
                onSubmit={async (text) => {
                  setReplyBusy(true);
                  try {
                    await onReplySubmit?.(comment.id, text);
                    setReplyingTo(null);
                  } finally {
                    setReplyBusy(false);
                  }
                }}
              />
            </div>
          ) : null}

          {replies.length > 0 ? (
            <div className="mt-4 space-y-4">
              {visibleReplies.map((r) => (
                <CommentItem
                  key={r.id}
                  comment={r}
                  depth={depth + 1}
                  replyingTo={replyingTo}
                  setReplyingTo={setReplyingTo}
                  editingId={editingId}
                  setEditingId={setEditingId}
                  onReplySubmit={onReplySubmit}
                  onReload={onReload}
                  expandedReplyThreads={expandedReplyThreads}
                  setExpandedReplyThreads={setExpandedReplyThreads}
                />
              ))}
              {hiddenReplyCount > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 border-0 px-2 font-semibold text-[#2d6a4f] shadow-none hover:underline"
                  onClick={() => {
                    setExpandedReplyThreads((prev) => {
                      const next = new Set(prev);
                      if (next.has(comment.id)) next.delete(comment.id);
                      else next.add(comment.id);
                      return next;
                    });
                  }}
                >
                  {expanded ? "Show fewer replies" : `Show ${hiddenReplyCount} more replies`}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this comment?"
        description="This cannot be undone."
        confirmLabel="Delete"
        loading={deleteBusy}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
