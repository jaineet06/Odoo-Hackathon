import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";

const TYPES = ["FOOD", "SIGHTSEEING", "ADVENTURE", "TRANSPORT", "STAY", "SHOPPING", "OTHER"];

const emptyForm = {
  name: "",
  description: "",
  type: "SIGHTSEEING",
  cost: "0",
  duration: "60",
  cityId: "",
};

export default function AdminActivities() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchActivities = useCallback(() => unwrap(api.get("/admin/activities")), []);
  const { data: activities, loading, refetch } = useFetch(fetchActivities, []);

  const fetchCities = useCallback(() => unwrap(api.get("/admin/cities")), []);
  const { data: cities } = useFetch(fetchCities, []);

  const cityOptions = useMemo(() => cities || [], [cities]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(a) {
    setEditingId(a.id);
    setForm({
      name: a.name,
      description: a.description || "",
      type: a.type || "OTHER",
      cost: String(a.cost ?? 0),
      duration: String(a.duration ?? 60),
      cityId: String(a.cityId),
    });
    setModalOpen(true);
  }

  async function saveActivity(e) {
    e.preventDefault();
    if (!form.cityId) {
      toast.error("Select a city");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        type: form.type,
        cost: Number(form.cost) || 0,
        duration: Number(form.duration) || 0,
        cityId: Number(form.cityId),
      };
      if (editingId) {
        await unwrap(api.put(`/admin/activities/${editingId}`, payload));
        toast.success("Activity updated");
      } else {
        await unwrap(api.post("/activities", payload));
        toast.success("Activity created");
      }
      setModalOpen(false);
      refetch();
    } catch {
      /* */
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await unwrap(api.delete(`/admin/activities/${pendingDelete.id}`));
      toast.success("Activity deleted");
      setPendingDelete(null);
      refetch();
    } catch {
      /* */
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !activities) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader title="Activity management" description="Curate experiences travelers can attach to stops.">
        <Button type="button" onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add activity
        </Button>
      </PageHeader>

      <div className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-muted-soft">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Cost</th>
              <th className="px-4 py-3 text-right">Duration (min)</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(activities || []).map((a) => (
              <tr key={a.id} className="border-t border-stone-100">
                <td className="px-4 py-3 font-medium text-ink">{a.name}</td>
                <td className="px-4 py-3 text-muted-soft">
                  {a.city?.name}, {a.city?.country}
                </td>
                <td className="px-4 py-3 text-xs uppercase text-muted-soft">{a.type}</td>
                <td className="px-4 py-3 text-right tabular-nums">{a.cost}</td>
                <td className="px-4 py-3 text-right tabular-nums">{a.duration}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="mr-1"
                    onClick={() => openEdit(a)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setPendingDelete(a)}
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
            <DialogTitle className="font-display">{editingId ? "Edit activity" : "Add activity"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveActivity} className="space-y-4">
            <div className="space-y-2">
              <Label>City</Label>
              <Select
                value={form.cityId}
                onValueChange={(v) => setForm((f) => ({ ...f, cityId: v }))}
              >
                <SelectTrigger className="rounded-xl border-stone-200">
                  <SelectValue placeholder="Choose city" />
                </SelectTrigger>
                <SelectContent>
                  {cityOptions.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}, {c.country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                <SelectTrigger className="rounded-xl border-stone-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Cost (USD)</Label>
                <Input
                  type="number"
                  value={form.cost}
                  onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Duration (minutes)</Label>
                <Input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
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
        title="Delete this activity?"
        description="Removes it from the catalog and stop links."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
