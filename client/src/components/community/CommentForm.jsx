import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import { cn } from "@/lib/utils.js";

const MAX_LEN = 8000;

export function CommentForm({
  onSubmit,
  placeholder = "Share your thoughts...",
  submitLabel = "Post Comment",
  initialValue = "",
  onCancel,
  compact = false,
  disabled = false,
  submitting: submittingProp,
  showAvatar = true,
  avatarUrl,
  className,
  replyLabel,
}) {
  const [content, setContent] = useState(initialValue);
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const submitting = submittingProp ?? internalSubmitting;
  const taRef = useRef(null);

  useEffect(() => {
    setContent(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    const min = compact ? 64 : 80;
    const max = compact ? 160 : 200;
    const next = Math.min(max, Math.max(min, el.scrollHeight));
    el.style.height = `${next}px`;
  }, [content, compact]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim() || submitting || disabled) return;
    const text = content.trim();
    if (submittingProp === undefined) setInternalSubmitting(true);
    try {
      await onSubmit(text);
      setContent("");
    } finally {
      if (submittingProp === undefined) setInternalSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cn("flex gap-3", className)}>
      {showAvatar ? (
        <AppImage
          type="avatar"
          src={avatarUrl || undefined}
          alt="You"
          className={cn("shrink-0 rounded-full object-cover", compact ? "h-8 w-8" : "h-9 w-9")}
          wrapperClassName={cn("shrink-0 rounded-full", compact ? "h-8 w-8" : "h-9 w-9")}
        />
      ) : null}
      <div className="min-w-0 flex-1 space-y-2">
        {replyLabel ? (
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-stone-500">{replyLabel}</p>
            {onCancel ? (
              <Button type="button" variant="outline" size="xs" onClick={onCancel}>
                Cancel
              </Button>
            ) : null}
          </div>
        ) : null}
        <textarea
          ref={taRef}
          value={content}
          onChange={(e) => setContent(e.target.value.slice(0, MAX_LEN))}
          placeholder={placeholder}
          disabled={submitting || disabled}
          rows={compact ? 2 : 3}
          className={cn(
            "min-h-[80px] max-h-[200px] w-full resize-none overflow-y-auto rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm text-ink placeholder:text-stone-400 focus:border-[#2d6a4f] focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]/15",
            compact && "min-h-[64px] max-h-[160px] text-[13px]",
          )}
        />
        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className="mr-auto text-xs tabular-nums text-stone-400">
            {content.length} / {MAX_LEN}
          </span>
          {!replyLabel && onCancel ? (
            <Button type="button" variant="ghost" className="rounded-xl" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button
            type="submit"
            loading={submitting}
            disabled={disabled || !content.trim()}
            className="rounded-xl font-semibold"
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
