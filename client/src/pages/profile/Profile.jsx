import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { CityCard } from "@/components/common/CityCard.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Separator } from "@/components/ui/separator.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useAuth } from "@/hooks/useAuth.js";
import { useFetch } from "@/hooks/useFetch.js";

export default function Profile() {
  const { refreshUser, logout } = useAuth();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdErrors, setPwdErrors] = useState({});
  const [profileBusy, setProfileBusy] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchProfile = useCallback(async () => {
    const data = await unwrap(api.get("/users/me"));
    setName(data.name || "");
    setAvatar(data.avatar || "");
    return data;
  }, []);

  const { data: profile, loading } = useFetch(fetchProfile, []);

  async function saveProfile(e) {
    e.preventDefault();
    setProfileBusy(true);
    try {
      await unwrap(
        api.put("/users/me", {
          name: name.trim(),
          avatar: avatar.trim() || null,
        }),
      );
      toast.success("Profile updated");
      await refreshUser();
    } catch {
      /* toast */
    } finally {
      setProfileBusy(false);
    }
  }

  function validatePwd() {
    const next = {};
    if (!currentPassword) next.current = "Required";
    if (!newPassword || newPassword.length < 8) next.newPassword = "Min 8 characters";
    if (newPassword !== confirmPassword) next.confirm = "Passwords do not match";
    setPwdErrors(next);
    return Object.keys(next).length === 0;
  }

  async function changePassword(e) {
    e.preventDefault();
    if (!validatePwd()) return;
    setPwdBusy(true);
    try {
      await unwrap(
        api.put("/users/me/password", {
          currentPassword,
          newPassword,
        }),
      );
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      /* toast */
    } finally {
      setPwdBusy(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      await unwrap(api.delete("/users/me"));
      toast.success("Account deleted");
      logout();
      window.location.href = "/login";
    } catch {
      /* toast */
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl animate-fade-up space-y-10">
      <PageHeader title="Profile & settings" description="Manage your traveler identity and security." />

      <form
        onSubmit={saveProfile}
        className="space-y-6 rounded-[20px] border border-stone-200 bg-white p-6 shadow-card"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <Label>Photo</Label>
            <ImageUpload folder="avatar" shape="circle" value={avatar} onUpload={(url) => setAvatar(url)} />
            <p className="max-w-xs text-xs text-muted-soft">Upload a portrait — shown across Traveloop.</p>
          </div>
          <div className="grid flex-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={profile?.email || ""} disabled className="opacity-70" />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={profileBusy}>
            {profileBusy ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>

      <form
        onSubmit={changePassword}
        className="space-y-6 rounded-[20px] border border-stone-200 bg-white p-6 shadow-card"
      >
        <h2 className="font-display text-lg font-semibold text-ink">Change password</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Current password</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            {pwdErrors.current ? <p className="text-xs text-red-400">{pwdErrors.current}</p> : null}
          </div>
          <div className="space-y-2">
            <Label>New password</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            {pwdErrors.newPassword ? <p className="text-xs text-red-400">{pwdErrors.newPassword}</p> : null}
          </div>
          <div className="space-y-2">
            <Label>Confirm new password</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {pwdErrors.confirm ? <p className="text-xs text-red-400">{pwdErrors.confirm}</p> : null}
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="secondary" disabled={pwdBusy}>
            {pwdBusy ? "Updating…" : "Update password"}
          </Button>
        </div>
      </form>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">Saved destinations</h2>
        <p className="text-sm text-muted-soft">Unique cities from trips you own.</p>
        <div className="grid gap-6 md:grid-cols-2">
          {(profile?.savedDestinations || []).map((c) => (
            <CityCard
              key={c.id}
              className="mx-auto w-full max-w-[280px]"
              city={c}
              onAdd={() => (window.location.href = "/cities")}
            />
          ))}
        </div>
      </section>

      <section className="rounded-[20px] border border-stone-200 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-ink">Your network</h2>
        <p className="mt-1 text-sm text-muted-soft">
          View and manage your followers and following in one place.
        </p>
        <div className="mt-4 flex">
          <Button asChild variant="outline">
            <Link to="/profile/network">Open followers & following</Link>
          </Button>
        </div>
      </section>

      <Separator className="bg-stone-200" />

      <section className="rounded-[20px] border border-red-200 bg-red-50/60 p-6">
        <h2 className="text-lg font-semibold text-red-700">Danger zone</h2>
        <p className="mt-2 text-sm text-red-700/80">
          Deleting your account removes all trips and cannot be undone.
        </p>
        <Button variant="destructive" className="mt-4" type="button" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="mr-2 h-4 w-4" /> Delete account
        </Button>
      </section>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete your account?"
        description="This removes every trip, packing list, and note permanently."
        confirmLabel="Delete forever"
        loading={deleting}
        onConfirm={deleteAccount}
      />
    </div>
  );
}
