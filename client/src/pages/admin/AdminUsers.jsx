import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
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
import { AppImage } from "@/components/common/AppImage.jsx";

export default function AdminUsers() {
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const fetchUsers = useCallback(() => unwrap(api.get("/admin/users")), []);
  const { data: users, loading, refetch } = useFetch(fetchUsers, []);

  const filtered = useMemo(() => {
    let list = users || [];
    if (q.trim()) {
      const lower = q.toLowerCase();
      list = list.filter(
        (u) =>
          u.name?.toLowerCase().includes(lower) ||
          u.email?.toLowerCase().includes(lower),
      );
    }
    if (statusFilter === "active") list = list.filter((u) => !u.suspended);
    if (statusFilter === "suspended") list = list.filter((u) => u.suspended);
    return list;
  }, [users, q, statusFilter]);

  async function toggleSuspend(user, suspended) {
    setBusy(true);
    try {
      await unwrap(api.patch(`/admin/users/${user.id}/suspend`, { suspended }));
      toast.success(suspended ? "User suspended" : "User reinstated");
      refetch();
    } catch {
      /* toast */
    } finally {
      setBusy(false);
    }
  }

  async function deleteUser(user) {
    setBusy(true);
    try {
      await unwrap(api.delete(`/admin/users/${user.id}`));
      toast.success("User deleted");
      setPendingDelete(null);
      refetch();
    } catch {
      /* toast */
    } finally {
      setBusy(false);
    }
  }

  if (loading && !users) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader
        title="User management"
        description="Search users, suspend accounts, or remove bad actors."
      />

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft" />
          <Input
            className="pl-10"
            placeholder="Search name or email…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full rounded-xl border-stone-200 md:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-muted-soft">
            <tr>
              <th className="px-4 py-3">Avatar</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3 text-right">Trips</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-t border-stone-100">
                <td className="px-4 py-3">
                  <AppImage
                    type="avatar"
                    src={u.avatar || undefined}
                    alt={u.name || "User"}
                    className="h-9 w-9 rounded-full object-cover"
                    wrapperClassName="h-9 w-9 rounded-full"
                  />
                </td>
                <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                <td className="px-4 py-3 text-muted-soft">{u.email}</td>
                <td className="px-4 py-3 text-right tabular-nums">{u.tripCount}</td>
                <td className="px-4 py-3 text-xs text-muted-soft">
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      u.suspended
                        ? "rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-semibold text-red-600"
                        : "rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand"
                    }
                  >
                    {u.suspended ? "Suspended" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    className="mr-1"
                    onClick={() =>
                      toast.success(`${u.name} has ${u.tripCount} trip(s) on record.`)
                    }
                  >
                    View trips
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    type="button"
                    disabled={busy}
                    className="mr-1"
                    onClick={() => toggleSuspend(u, !u.suspended)}
                  >
                    {u.suspended ? "Unsuspend" : "Suspend"}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    type="button"
                    disabled={busy}
                    onClick={() => setPendingDelete(u)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title={`Delete ${pendingDelete?.email}?`}
        description="Removes the user and cascades their trips."
        confirmLabel="Delete user"
        loading={busy}
        onConfirm={() => pendingDelete && deleteUser(pendingDelete)}
      />
    </div>
  );
}
