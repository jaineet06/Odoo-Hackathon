import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";

export default function TripNotes({ embedded }) {
  const { tripId } = useParams();
  const [stopFilter, setStopFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchTrip = useCallback(() => unwrap(api.get(`/trips/${tripId}`)), [tripId]);
  const { data: trip, loading: tripLoading } = useFetch(fetchTrip, [tripId]);

  const fetchNotes = useCallback(async () => {
    const cfg = stopFilter !== "all" ? { params: { stopId: stopFilter } } : {};
    return unwrap(api.get(`/trips/${tripId}/notes`, cfg));
  }, [tripId, stopFilter]);

  const { data: notes, loading: notesLoading, refetch } = useFetch(fetchNotes, [tripId, stopFilter]);

  const stops = trip?.stops || [];

  const sortedNotes = useMemo(() => {
    const list = notes || [];
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notes]);

  async function saveNote(note) {
    try {
      await unwrap(
        api.put(`/trips/${tripId}/notes/${note.id}`, {
          content: draft,
        }),
      );
      toast.success("Note updated");
      setEditingId(null);
      setDraft("");
      refetch();
    } catch {
      /* toast */
    }
  }

  async function deleteNote(note) {
    try {
      await unwrap(api.delete(`/trips/${tripId}/notes/${note.id}`));
      toast.success("Note deleted");
      refetch();
    } catch {
      /* toast */
    }
  }

  async function createNote() {
    const content = draft.trim();
    if (!content) return;
    try {
      await unwrap(
        api.post(`/trips/${tripId}/notes`, {
          content,
          stopId: stopFilter !== "all" ? Number(stopFilter) : null,
        }),
      );
      toast.success("Note added");
      setDraft("");
      setCreating(false);
      refetch();
    } catch {
      /* toast */
    }
  }

  const loading = tripLoading || notesLoading;

  if (loading && !notes) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!embedded ? (
        <PageHeader title="Trip journal" description="Capture memories, reminders, and ideas." />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs uppercase tracking-wide text-muted-soft">Filter by stop</span>
          <Select value={stopFilter} onValueChange={setStopFilter}>
            <SelectTrigger className="w-[220px] rounded-xl border-stone-200">
              <SelectValue placeholder="All notes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All notes</SelectItem>
              {stops.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>
                  {s.city?.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="button"
          onClick={() => {
            setCreating(true);
            setEditingId(null);
            setDraft("");
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add note
        </Button>
      </div>

      {creating ? (
        <div className="rounded-[20px] border border-stone-200 bg-white p-4 shadow-card">
          <Textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a new note…"
          />
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={createNote}>
              Save note
            </Button>
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {sortedNotes.map((note) => (
          <div key={note.id} className="rounded-[20px] border border-stone-200 bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="text-xs text-muted-soft">
                {new Date(note.createdAt).toLocaleString()} · #{note.id}
              </p>
              <div className="flex gap-2">
                {editingId === note.id ? (
                  <>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                    <Button type="button" size="sm" onClick={() => saveNote(note)}>
                      Save
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setEditingId(note.id);
                        setDraft(note.content);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button type="button" size="icon" variant="ghost" onClick={() => deleteNote(note)}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </>
                )}
              </div>
            </div>
            {editingId === note.id ? (
              <Textarea
                className="mt-3"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            ) : (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">{note.content}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
