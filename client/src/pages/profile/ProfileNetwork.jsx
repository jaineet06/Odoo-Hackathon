import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { AppImage } from "@/components/common/AppImage.jsx";
import { cn } from "@/lib/utils.js";
import { getCommunityFollowers, getCommunityFollowing, toggleFollow } from "@/lib/communityApi.js";

function NetworkRow({ person, meId, onChange }) {
  const [following, setFollowing] = useState(Boolean(person.isFollowing));
  const [busy, setBusy] = useState(false);
  const isSelf = meId === person.id;

  useEffect(() => {
    setFollowing(Boolean(person.isFollowing));
  }, [person.isFollowing]);

  async function onToggleFollow() {
    if (isSelf || busy) return;
    const prev = following;
    setFollowing(!prev);
    setBusy(true);
    try {
      const res = await toggleFollow(person.id);
      setFollowing(Boolean(res.following));
      onChange?.();
    } catch {
      setFollowing(prev);
      toast.error("Could not update follow");
    } finally {
      setBusy(false);
    }
  }

  const location = person.location || [person.city, person.country].filter(Boolean).join(", ");

  return (
    <div className="flex items-center gap-3 border-b border-stone-100 py-3 last:border-0">
      <Link to={`/community/users/${person.id}`} className="shrink-0">
        <AppImage
          type="avatar"
          src={person.avatar || undefined}
          alt={person.name || "Traveler"}
          className="h-10 w-10 rounded-full object-cover"
          wrapperClassName="h-10 w-10 rounded-full"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/community/users/${person.id}`} className="truncate font-medium text-stone-800 hover:text-[#2d6a4f]">
          {person.name}
        </Link>
        {location ? <p className="truncate text-xs text-stone-500">{location}</p> : null}
      </div>
      {isSelf ? (
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-500">You</span>
      ) : (
        <Button
          type="button"
          variant={following ? "outline" : "primary"}
          size="sm"
          loading={busy}
          onClick={onToggleFollow}
          className={cn("min-w-[94px]", following && "border-[#2d6a4f] text-[#2d6a4f]")}
        >
          {following ? "Following" : "Follow"}
        </Button>
      )}
    </div>
  );
}

export default function ProfileNetwork() {
  const { user } = useAuth();
  const [tab, setTab] = useState("followers");
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);
  const [loadingFollowing, setLoadingFollowing] = useState(false);

  const userId = user?.id;

  const loadFollowers = useCallback(async () => {
    if (!userId) return;
    setLoadingFollowers(true);
    try {
      const res = await getCommunityFollowers(userId, { page: 1, limit: 100 });
      setFollowers(res.users || []);
    } catch {
      toast.error("Could not load followers");
    } finally {
      setLoadingFollowers(false);
    }
  }, [userId]);

  const loadFollowing = useCallback(async () => {
    if (!userId) return;
    setLoadingFollowing(true);
    try {
      const res = await getCommunityFollowing(userId, { page: 1, limit: 100 });
      setFollowing(res.users || []);
    } catch {
      toast.error("Could not load following");
    } finally {
      setLoadingFollowing(false);
    }
  }, [userId]);

  useEffect(() => {
    loadFollowers();
    loadFollowing();
  }, [loadFollowers, loadFollowing]);

  const activeList = useMemo(() => (tab === "followers" ? followers : following), [tab, followers, following]);
  const activeLoading = tab === "followers" ? loadingFollowers : loadingFollowing;

  if (!userId) {
    return (
      <div className="mx-auto max-w-4xl py-12 text-center">
        <p className="text-stone-600">Please sign in to view your network.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Followers & Following" description="Manage your profile network from one place." />

      <div className="flex gap-2 rounded-xl border border-stone-200 bg-white p-2 shadow-sm">
        <Button
          type="button"
          variant={tab === "followers" ? "primary" : "ghost"}
          onClick={() => setTab("followers")}
          className="rounded-lg"
        >
          Followers ({followers.length})
        </Button>
        <Button
          type="button"
          variant={tab === "following" ? "primary" : "ghost"}
          onClick={() => setTab("following")}
          className="rounded-lg"
        >
          Following ({following.length})
        </Button>
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        {activeLoading ? (
          <p className="py-8 text-center text-sm text-stone-500">Loading...</p>
        ) : activeList.length === 0 ? (
          <div className="py-10 text-center">
            <Users className="mx-auto h-8 w-8 text-stone-300" />
            <p className="mt-3 text-sm text-stone-500">
              {tab === "followers" ? "No followers yet." : "You are not following anyone yet."}
            </p>
          </div>
        ) : (
          activeList.map((person) => (
            <NetworkRow
              key={person.id}
              person={person}
              meId={userId}
              onChange={() => {
                loadFollowers();
                loadFollowing();
              }}
            />
          ))
        )}
      </section>
    </div>
  );
}
