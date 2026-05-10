import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { MapPin, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx";
import { PostCard } from "@/components/community/PostCard.jsx";
import { TripCard } from "@/components/common/TripCard.jsx";
import {
  getCommunityFollowers,
  getCommunityFollowing,
  getUserCommunityProfile,
  toggleFollow,
} from "@/lib/communityApi.js";
import { useAuth } from "@/hooks/useAuth.js";
import { cn } from "@/lib/utils.js";
import { FollowMiniButton } from "@/components/community/UserProfileCard.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";

function FollowRow({ u, onFollowChange }) {
  const { user: me } = useAuth();
  const [following, setFollowing] = useState(u.isFollowing ?? false);
  const [busy, setBusy] = useState(false);
  const isSelf = me?.id === u.id;

  async function onFollow() {
    if (!me || isSelf) return;
    const prev = following;
    setFollowing(!prev);
    setBusy(true);
    try {
      const res = await toggleFollow(u.id);
      setFollowing(res.following);
      onFollowChange?.();
    } catch {
      setFollowing(prev);
      toast.error("Could not update follow");
    } finally {
      setBusy(false);
    }
  }

  const loc = u.location || "";

  return (
    <div className="flex items-center gap-3 border-b border-stone-100 py-3 last:border-0">
      <Link to={`/community/users/${u.id}`} className="shrink-0">
        <AppImage
          type="avatar"
          src={u.avatar || undefined}
          alt={u.name || "User"}
          className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
          wrapperClassName="h-10 w-10 rounded-full"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/community/users/${u.id}`} className="font-medium text-stone-800 hover:text-[#2d6a4f]">
          {u.name}
        </Link>
        {loc ? <p className="truncate text-xs text-stone-400">{loc}</p> : null}
      </div>
      {me && !isSelf ? (
        <FollowMiniButton following={following} loading={busy} onClick={onFollow} hidden={false} />
      ) : null}
    </div>
  );
}

export default function UserProfile() {
  const { userId } = useParams();
  const id = Number(userId);
  const { user: current } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [tab, setTab] = useState("posts");
  const [followersOpen, setFollowersOpen] = useState(false);
  const [followingOpen, setFollowingOpen] = useState(false);
  const [followersList, setFollowersList] = useState([]);
  const [followingList, setFollowingList] = useState([]);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await getUserCommunityProfile(id);
      setData(profile);
      setFollowing(profile.isFollowing ?? false);
    } catch {
      toast.error("Profile not found");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function loadFollowersModal() {
    try {
      const res = await getCommunityFollowers(id, { page: 1, limit: 50 });
      setFollowersList(res.users || []);
    } catch {
      toast.error("Could not load followers");
    }
  }

  async function loadFollowingModal() {
    try {
      const res = await getCommunityFollowing(id, { page: 1, limit: 50 });
      setFollowingList(res.users || []);
    } catch {
      toast.error("Could not load following");
    }
  }

  useEffect(() => {
    if (tab === "followers") {
      loadFollowersModal();
    }
  }, [tab, id]);

  useEffect(() => {
    if (tab === "following") {
      loadFollowingModal();
    }
  }, [tab, id]);

  useEffect(() => {
    if (followersOpen) loadFollowersModal();
  }, [followersOpen, id]);

  useEffect(() => {
    if (followingOpen) loadFollowingModal();
  }, [followingOpen, id]);

  async function onFollowToggle() {
    if (!current || current.id === id) return;
    const prev = following;
    setFollowing(!prev);
    setFollowBusy(true);
    try {
      const res = await toggleFollow(id);
      setFollowing(res.following);
      setData((d) =>
        d
          ? {
              ...d,
              followerCount: res.followerCount,
            }
          : d,
      );
    } catch {
      setFollowing(prev);
      toast.error("Could not update follow");
    } finally {
      setFollowBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-6 px-4 py-8">
        <div className="h-40 rounded-2xl bg-stone-200" />
        <div className="h-48 rounded-2xl bg-stone-100" />
      </div>
    );
  }

  if (!data?.user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-stone-600">This traveler could not be found.</p>
        <Button asChild className="mt-4 rounded-xl">
          <Link to="/community">Back to Community</Link>
        </Button>
      </div>
    );
  }

  const { user, posts, publicTrips, followerCount, followingCount, postCount } = data;
  const isOwn = current?.id === user.id;
  const displayLoc = user.location || [user.city, user.country].filter(Boolean).join(", ") || null;
  const handle = user.username ? `@${user.username}` : `@traveler${user.id}`;

  const tabBtn = (key, label) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      className={cn(
        "border-b-2 pb-3 text-sm font-semibold transition-colors",
        tab === key ? "border-[#2d6a4f] text-[#2d6a4f]" : "border-transparent text-stone-500 hover:text-stone-700",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-5xl pb-16">
      <div
        className="h-[180px] w-full rounded-b-none bg-gradient-to-r from-[#2d6a4f] to-[#52b788]"
        aria-hidden
      />

      <div className="relative z-10 -mt-12 mx-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-md md:mx-6">
        <div className="absolute -top-12 left-6 md:left-8">
          <AppImage
            type="avatar"
            src={user.avatar || undefined}
            alt={user.name}
            className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md md:h-28 md:w-28"
            wrapperClassName="h-24 w-24 rounded-full md:h-28 md:w-28"
          />
        </div>

        <div className="flex flex-col gap-4 pt-14 md:flex-row md:items-start md:justify-between md:pt-4 md:pl-36">
          <div className="min-w-0 flex-1 md:pl-0">
            <h1 className="font-display text-2xl font-bold text-stone-900">{user.name}</h1>
            <p className="text-sm text-stone-400">{handle}</p>
            {displayLoc ? (
              <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-600">
                <MapPin className="h-4 w-4 shrink-0 text-stone-400" />
                {displayLoc}
              </p>
            ) : null}
            {user.bio ? <p className="mt-2 text-sm text-stone-600">{user.bio}</p> : null}
          </div>

          <div className="shrink-0 md:pt-1">
            {isOwn ? (
              <Button asChild variant="outline" className="rounded-xl border-stone-200">
                <Link to="/profile">Edit Profile</Link>
              </Button>
            ) : current ? (
              <div className="group relative">
                <Button
                  type="button"
                  disabled={followBusy}
                  onClick={onFollowToggle}
                  className={cn(
                    "relative z-10 min-w-[120px] rounded-xl font-semibold",
                    following
                      ? "border-2 border-[#2d6a4f] bg-white text-[#2d6a4f] hover:bg-white"
                      : "bg-[#2d6a4f] text-white hover:bg-[#245a43]",
                  )}
                >
                  {following ? (
                    <>
                      <span className="group-hover:hidden">Following ✓</span>
                      <span className="hidden text-red-600 group-hover:inline">Unfollow</span>
                    </>
                  ) : (
                    "Follow"
                  )}
                </Button>
              </div>
            ) : (
              <Button asChild className="rounded-xl bg-[#2d6a4f]">
                <Link to="/login">Follow</Link>
              </Button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-8 border-t border-stone-100 pt-6">
          <div className="text-center sm:text-left">
            <p className="text-2xl font-bold text-stone-900">{postCount}</p>
            <p className="text-sm text-stone-500">Posts</p>
          </div>
          <button
            type="button"
            className="text-center transition hover:opacity-80 sm:text-left"
            onClick={() => setFollowersOpen(true)}
          >
            <p className="text-2xl font-bold text-stone-900">{followerCount}</p>
            <p className="text-sm text-stone-500">Followers</p>
          </button>
          <button
            type="button"
            className="text-center transition hover:opacity-80 sm:text-left"
            onClick={() => setFollowingOpen(true)}
          >
            <p className="text-2xl font-bold text-stone-900">{followingCount}</p>
            <p className="text-sm text-stone-500">Following</p>
          </button>
        </div>
      </div>

      <div className="mx-4 mt-6 flex flex-wrap gap-6 border-b border-stone-200 px-2 md:mx-6">
        {tabBtn("posts", "Posts")}
        {tabBtn("trips", "Trips")}
        {tabBtn("followers", "Followers")}
        {tabBtn("following", "Following")}
      </div>

      <div className="mx-4 mt-6 md:mx-6">
        {tab === "posts" ? (
          (posts || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-center">
              <PenLine className="h-10 w-10 text-stone-300" />
              <p className="mt-3 text-sm font-medium text-stone-600">No posts yet</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {(posts || []).map((p) => (
                <PostCard key={p.id} post={p} compact hideFollow />
              ))}
            </div>
          )
        ) : null}

        {tab === "trips" ? (
          (publicTrips || []).length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-200 bg-white py-16 text-center text-sm text-stone-600">
              No public trips yet
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(publicTrips || []).map((t) => (
                <TripCard key={t.id} trip={t} />
              ))}
            </div>
          )
        ) : null}

        {tab === "followers" ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            {(followersList.length ? followersList : []).length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500">No followers yet.</p>
            ) : (
              followersList.map((u) => <FollowRow key={u.id} u={u} onFollowChange={loadProfile} />)
            )}
          </div>
        ) : null}

        {tab === "following" ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            {(followingList.length ? followingList : []).length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500">Not following anyone yet.</p>
            ) : (
              followingList.map((u) => <FollowRow key={u.id} u={u} onFollowChange={loadProfile} />)
            )}
          </div>
        ) : null}
      </div>

      <Dialog open={followersOpen} onOpenChange={setFollowersOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto rounded-2xl border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">Followers</DialogTitle>
          </DialogHeader>
          <div className="max-h-[50vh] overflow-y-auto pr-1">
            {followersList.map((u) => (
              <FollowRow key={u.id} u={u} onFollowChange={loadProfile} />
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={followingOpen} onOpenChange={setFollowingOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto rounded-2xl border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">Following</DialogTitle>
          </DialogHeader>
          <div className="max-h-[50vh] overflow-y-auto pr-1">
            {followingList.map((u) => (
              <FollowRow key={u.id} u={u} onFollowChange={loadProfile} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
