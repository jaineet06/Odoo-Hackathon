import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import api, { unwrap } from "@/lib/api.js";
import { getPost, updatePost, searchTags } from "@/lib/communityApi.js";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import { renderSimpleMarkdown } from "@/lib/communityTheme.js";

const CATS = ["TIP", "QUESTION", "ITINERARY", "GUIDE", "EXPERIENCE"];

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    (async () => {
      try {
        const list = await unwrap(api.get("/trips"));
        setTrips(list || []);
      } catch {
        setTrips([]);
      }
    })();
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const post = await getPost(Number(id));
        if (!alive) return;
        if (user?.id !== post.author?.id) {
          toast.error("You can only edit your own posts");
          navigate(`/community/posts/${id}`);
          return;
        }
        setCategory(post.category);
        setTitle(post.title);
        setContent(post.content);
        setCoverImage(post.coverImage || "");
        setTripId(post.tripId ? String(post.tripId) : "");
        setTags(post.tags || []);
      } catch {
        toast.error("Post not found");
        navigate("/community");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, navigate, user?.id]);

  useEffect(() => {
    const t = setTimeout(() => {
      searchTags(tagInput).then(setSuggestions).catch(() => setSuggestions([]));
    }, 200);
    return () => clearTimeout(t);
  }, [tagInput]);

  const publicTrips = (trips || []).filter((t) => t.isPublic);

  function addTag(raw) {
    const t = String(raw).trim().replace(/^#/, "").toLowerCase();
    if (!t || tags.includes(t) || tags.length >= 5) return;
    setTags((prev) => [...prev, t]);
    setTagInput("");
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!title.trim() || content.trim().length < 20) {
      toast.error("Check title and content (min 20 chars)");
      return;
    }
    setBusy(true);
    try {
      await updatePost(Number(id), {
        title: title.trim(),
        content: content.trim(),
        category,
        coverImage: coverImage || null,
        tripId: tripId ? Number(tripId) : null,
        tags,
      });
      toast.success("Updated");
      navigate(`/community/posts/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <p className="text-stone-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[720px] p-8">
      <h1 className="font-display text-[32px] font-semibold text-ink">Edit post</h1>

      <form className="mt-10 space-y-8" onSubmit={onSubmit}>
        <div>
          <Label>Category</Label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-2 h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm"
          >
            {CATS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-2 h-12 rounded-xl"
          />
        </div>

        <div>
          <Label>Cover image</Label>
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
              rows={10}
              className="mt-4 min-h-[200px] w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm"
            />
          ) : (
            <div
              className="mt-4 min-h-[200px] rounded-xl border border-stone-200 bg-white p-4 text-sm"
              dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(content) }}
            />
          )}
        </div>

        <div>
          <Label>Linked trip</Label>
          <select
            value={tripId}
            onChange={(e) => setTripId(e.target.value)}
            className="mt-2 h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm"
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
          <Label>Tags</Label>
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag(tagInput);
              }
            }}
            className="mt-2 h-12 rounded-xl"
          />
          {suggestions.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className="rounded-full bg-stone-100 px-2 py-1 text-xs"
                  onClick={() => addTag(s.name)}
                >
                  #{s.name}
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

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" className="rounded-xl" asChild>
            <Link to={`/community/posts/${id}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={busy} className="rounded-xl font-semibold">
            {busy ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
