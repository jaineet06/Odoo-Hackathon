import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import api, { unwrap } from "@/lib/api.js";
import { createPost, searchTags } from "@/lib/communityApi.js";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import { CATEGORY_LABEL, renderSimpleMarkdown } from "@/lib/communityTheme.js";

const CATS = [
  { key: "TIP", emoji: "💡", label: "Tip" },
  { key: "QUESTION", emoji: "❓", label: "Question" },
  { key: "ITINERARY", emoji: "🗺️", label: "Itinerary" },
  { key: "GUIDE", emoji: "📖", label: "Guide" },
  { key: "EXPERIENCE", emoji: "✨", label: "Experience" },
];

const TITLE_PH = {
  TIP: "Share a travel tip…",
  QUESTION: "What do you want to know?",
  ITINERARY: "Name your itinerary post…",
  GUIDE: "Title your destination guide…",
  EXPERIENCE: "Describe your experience…",
};

export default function CreatePost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [category, setCategory] = useState("TIP");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [tripId, setTripId] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [tab, setTab] = useState("write");
  const [trips, setTrips] = useState([]);
  const [busy, setBusy] = useState(false);

  const publicTrips = useMemo(() => (trips || []).filter((t) => t.isPublic), [trips]);

  const fetchTrips = useCallback(async () => {
    try {
      const list = await unwrap(api.get("/trips"));
      setTrips(list || []);
    } catch {
      setTrips([]);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    const t = setTimeout(() => {
      searchTags(tagInput).then(setSuggestions).catch(() => setSuggestions([]));
    }, 200);
    return () => clearTimeout(t);
  }, [tagInput]);

  function addTag(raw) {
    const t = String(raw).trim().replace(/^#/, "").toLowerCase();
    if (!t || tags.includes(t) || tags.length >= 5) return;
    setTags((prev) => [...prev, t]);
    setTagInput("");
  }

  function onTagKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title required");
      return;
    }
    if (content.trim().length < 20) {
      toast.error("Content must be at least 20 characters");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        category,
        coverImage: coverImage || undefined,
        tripId: tripId ? Number(tripId) : undefined,
        tags,
      };
      const post = await createPost(payload);
      toast.success("Published!");
      navigate(`/community/posts/${post.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not publish");
    } finally {
      setBusy(false);
    }
  }

  const titleLen = title.length;

  return (
    <div className="mx-auto max-w-[720px] p-8">
      <h1 className="font-display text-[32px] font-semibold text-ink">Share with the Community</h1>
      <p className="mt-2 text-sm text-stone-500">Logged in as {user?.name}</p>

      <form className="mt-10 space-y-8" onSubmit={onSubmit}>
        <div>
          <Label className="text-ink">Category</Label>
          <div className="mt-3 flex flex-wrap gap-3">
            {CATS.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategory(c.key)}
                className={cn(
                  "rounded-2xl border px-4 py-3 text-sm font-semibold transition-all duration-200",
                  category === c.key
                    ? "scale-105 border-brand bg-brand text-white shadow-md"
                    : "border-stone-200 bg-white text-stone-600 hover:border-brand/30",
                )}
              >
                <span className="mr-2">{c.emoji}</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-2">
            <Label htmlFor="title" className="text-ink">
              Title
            </Label>
            <span className="text-xs text-stone-400">{titleLen}/120</span>
          </div>
          <Input
            id="title"
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={TITLE_PH[category]}
            className="mt-2 h-12 rounded-xl border-stone-200 bg-white"
          />
        </div>

        <div>
          <Label>Cover image (optional)</Label>
          <div className="mt-2">
            <ImageUpload
              folder="trip"
              shape="rectangle"
              value={coverImage}
              onUpload={setCoverImage}
              className="aspect-video w-full max-w-xl rounded-2xl"
            />
          </div>
        </div>

        <div>
          <div className="flex gap-2 border-b border-stone-200">
            <button
              type="button"
              className={cn(
                "px-4 py-2 text-sm font-semibold",
                tab === "write" ? "border-b-2 border-brand text-brand" : "text-stone-500",
              )}
              onClick={() => setTab("write")}
            >
              Write
            </button>
            <button
              type="button"
              className={cn(
                "px-4 py-2 text-sm font-semibold",
                tab === "preview" ? "border-b-2 border-brand text-brand" : "text-stone-500",
              )}
              onClick={() => setTab("preview")}
            >
              Preview
            </button>
          </div>
          {tab === "write" ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your full post here… Use **bold** for emphasis."
              rows={10}
              className="mt-4 min-h-[200px] w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          ) : (
            <div
              className="mt-4 min-h-[200px] rounded-xl border border-stone-200 bg-white p-4 text-sm leading-relaxed text-stone-700"
              dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(content) }}
            />
          )}
        </div>

        <div>
          <Label>Link a trip (optional)</Label>
          <p className="text-xs text-stone-500">Only your public trips are listed.</p>
          <select
            value={tripId}
            onChange={(e) => setTripId(e.target.value)}
            className="mt-2 h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm text-ink"
          >
            <option value="">None</option>
            {publicTrips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label>Tags (max 5)</Label>
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onTagKeyDown}
            placeholder="Type a tag, press Enter"
            className="mt-2 h-12 rounded-xl border-stone-200 bg-white"
          />
          {suggestions.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className="rounded-full bg-stone-100 px-2 py-1 text-xs font-medium text-stone-600 hover:bg-green-50"
                  onClick={() => addTag(s.name)}
                >
                  #{s.name} ({s.count})
                </button>
              ))}
            </div>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                className="rounded-full bg-[#f0faf5] px-3 py-1 text-xs font-semibold text-brand"
                onClick={() => setTags((prev) => prev.filter((x) => x !== t))}
              >
                #{t} ×
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-stone-100 pt-6">
          <Button type="button" variant="ghost" className="rounded-xl" asChild>
            <Link to="/community">Cancel</Link>
          </Button>
          <Button type="submit" disabled={busy} className="rounded-xl font-semibold">
            {busy ? "Publishing…" : "Publish Post"}
          </Button>
        </div>
      </form>
    </div>
  );
}
