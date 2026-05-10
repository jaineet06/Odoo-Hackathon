import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { getComments, createComment } from "@/lib/communityApi.js";
import { useAuth } from "@/hooks/useAuth.js";
import { Button } from "@/components/ui/button.jsx";
import { CommentForm } from "./CommentForm.jsx";
import { CommentItem } from "./CommentItem.jsx";

export function CommentSection({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [expandedReplyThreads, setExpandedReplyThreads] = useState(() => new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const tree = await getComments(postId);
      console.log("[comments API]", postId, tree);
      setComments(Array.isArray(tree) ? tree : []);
    } catch {
      toast.error("Could not load comments");
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    load();
  }, [load]);

  const totalCount = comments.reduce(
    (acc, c) => acc + 1 + (c.replies?.length ? countNested(c.replies) : 0),
    0,
  );

  async function handleTopComment(content) {
    setSubmitting(true);
    try {
      await createComment(postId, { content });
      await load();
      setReplyingTo(null);
      setEditingId(null);
    } catch {
      toast.error("Comment failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReply(parentId, content) {
    try {
      await createComment(postId, { content, parentId });
      await load();
      setReplyingTo(null);
      setEditingId(null);
    } catch {
      toast.error("Reply failed");
    }
  }

  const avatarUrl =
    user?.avatar ||
    (user ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2d6a4f&color=fff` : null);

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold text-stone-800">Comments</h3>
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-stone-600">
          {totalCount}
        </span>
      </div>

      {!user ? (
        <div className="mt-6 rounded-xl bg-stone-50 p-4 text-center">
          <p className="text-sm text-stone-600">Join the conversation — Login to comment</p>
          <Button asChild variant="outline" size="md" className="mt-3">
            <Link to="/login">Login</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6">
          <CommentForm
            showAvatar
            avatarUrl={avatarUrl}
            placeholder="Share your thoughts..."
            submitLabel="Post Comment"
            submitting={submitting && !replyingTo}
            onSubmit={handleTopComment}
          />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-sm text-stone-500">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-stone-500">No comments yet. Start the thread.</p>
        ) : (
          comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              depth={0}
              replyingTo={replyingTo}
              setReplyingTo={setReplyingTo}
              editingId={editingId}
              setEditingId={setEditingId}
              onReplySubmit={handleReply}
              onReload={load}
              expandedReplyThreads={expandedReplyThreads}
              setExpandedReplyThreads={setExpandedReplyThreads}
            />
          ))
        )}
      </div>
    </section>
  );
}

function countNested(replies) {
  let n = 0;
  for (const r of replies) {
    n += 1;
    if (r.replies?.length) n += countNested(r.replies);
  }
  return n;
}
