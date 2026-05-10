import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { Checkbox } from "@/components/ui/checkbox.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";

export default function TripEdit() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const trip = await unwrap(api.get(`/trips/${tripId}`));
      setName(trip.name);
      setDescription(trip.description || "");
      setStartDate(trip.startDate.slice(0, 10));
      setEndDate(trip.endDate.slice(0, 10));
      setCoverImage(trip.coverImage || "");
      setIsPublic(Boolean(trip.isPublic));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  function validate() {
    const next = {};
    if (!name.trim()) next.name = "Trip name is required";
    if (!startDate) next.startDate = "Start date required";
    if (!endDate) next.endDate = "End date required";
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      next.endDate = "End date must be after start";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await unwrap(
        api.put(`/trips/${tripId}`, {
          name: name.trim(),
          description: description.trim() || null,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          coverImage: coverImage.trim() || null,
          isPublic,
        }),
      );
      toast.success("Trip updated");
      navigate(`/trips/${tripId}`);
    } catch {
      /* toast */
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-up space-y-8">
      <PageHeader title="Edit trip" description="Update core trip details." />

      <form
        onSubmit={onSubmit}
        className="space-y-6 rounded-[20px] border border-stone-200 bg-white p-6 shadow-card"
      >
        <div className="space-y-2">
          <Label>Cover image</Label>
          <ImageUpload folder="trip" shape="rect" value={coverImage} onUpload={(url) => setCoverImage(url)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Trip name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          {errors.name ? <p className="text-xs text-red-500">{errors.name}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="start">Start date</Label>
            <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            {errors.startDate ? <p className="text-xs text-red-500">{errors.startDate}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="end">End date</Label>
            <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            {errors.endDate ? <p className="text-xs text-red-500">{errors.endDate}</p> : null}
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-input px-4 py-3">
          <Checkbox
            id="public"
            checked={isPublic}
            onCheckedChange={(v) => setIsPublic(Boolean(v))}
          />
          <Label htmlFor="public" className="cursor-pointer text-sm text-ink">
            Public itinerary
          </Label>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate(`/trips/${tripId}`)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
