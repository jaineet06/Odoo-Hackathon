import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { AppImage } from "@/components/common/AppImage.jsx";

const emptyForm = {
  name: "",
  country: "",
  region: "",
  costIndex: "1",
  popularity: "0",
  imageUrl: "",
};

export default function AdminCities() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCities = useCallback(() => unwrap(api.get("/admin/cities")), []);
  const { data: cities, loading, refetch } = useFetch(fetchCities, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditingId(c.id);
    setForm({
      name: c.name,
      country: c.country,
      region: c.region || "",
      costIndex: String(c.costIndex ?? 1),
      popularity: String(c.popularity ?? 0),
      imageUrl: c.imageUrl || "",
    });
    setModalOpen(true);
  }

  async function saveCity(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        country: form.country.trim(),
        region: form.region.trim() || null,
        costIndex: Number(form.costIndex) || 1,
        popularity: Number(form.popularity) || 0,
        imageUrl: form.imageUrl.trim() || null,
      };
      if (editingId) {
        await unwrap(api.put(`/admin/cities/${editingId}`, payload));
        toast.success("City updated");
      } else {
        await unwrap(api.post("/cities", payload));
        toast.success("City created");
      }
      setModalOpen(false);
      refetch();
    } catch {
      /* toast */
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await unwrap(api.delete(`/admin/cities/${pendingDelete.id}`));
      toast.success("City deleted");
      setPendingDelete(null);
      refetch();
    } catch {
      /* */
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !cities) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader title="City management" description="Maintain the destination catalog.">
        <Button type="button" onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add city
        </Button>
      </PageHeader>

      <div className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-muted-soft">
            <tr>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3 text-right">Cost index</th>
              <th className="px-4 py-3 text-right">Popularity</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(cities || []).map((c) => (
              <tr key={c.id} className="border-t border-stone-100">
                <td className="px-4 py-3">
                  <AppImage
                    type="city"
                    src={c.imageUrl || undefined}
                    alt={c.name}
                    className="h-10 w-16 rounded-lg object-cover"
                    wrapperClassName="h-10 w-16 rounded-lg"
                  />
                </td>
                <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                <td className="px-4 py-3 text-muted-soft">{c.country}</td>
                <td className="px-4 py-3 text-muted-soft">{c.region || "—"}</td>
                <td className="px-4 py-3 text-right tabular-nums">{c.costIndex}</td>
                <td className="px-4 py-3 text-right tabular-nums">{c.popularity}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="mr-1"
                    onClick={() => openEdit(c)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setPendingDelete(c)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[20px] border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">{editingId ? "Edit city" : "Add city"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveCity} className="space-y-4">
            <div className="space-y-2">
              <Label>Hero image</Label>
              <ImageUpload
                folder="trip"
                shape="rect"
                value={form.imageUrl}
                onUpload={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Country</Label>
                <Input
                  required
                  value={form.country}
                  onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Region</Label>
              <Input
                value={form.region}
                onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Cost index</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.costIndex}
                  onChange={(e) => setForm((f) => ({ ...f, costIndex: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Popularity</Label>
                <Input
                  type="number"
                  value={form.popularity}
                  onChange={(e) => setForm((f) => ({ ...f, popularity: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Delete this city?"
        description="This removes the city if no stops reference it."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
