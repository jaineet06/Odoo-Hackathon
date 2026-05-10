import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Compass, Plus } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { EmptyState } from "@/components/common/EmptyState.jsx";
import { useDebounce } from "@/hooks/useDebounce.js";
import { getPosts, getTrending } from "@/lib/communityApi.js";
import { CategoryFilter } from "@/components/community/CategoryFilter.jsx";
import { PostFilters } from "@/components/community/PostFilters.jsx";
import { PostCard } from "@/components/community/PostCard.jsx";
import { PostCardSkeleton } from "@/components/community/PostCardSkeleton.jsx";
import { TrendingSidebar } from "@/components/community/TrendingSidebar.jsx";

export default function Community() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tagFromUrl = searchParams.get("tag") || "";

  const [category, setCategory] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [trending, setTrending] = useState(null);
  const [accumulated, setAccumulated] = useState([]);

  const baseQuery = useMemo(
    () => ({
      category: category === "ALL" ? undefined : category,
      search: debouncedSearch || undefined,
      tag: tagFromUrl || undefined,
      sort: sort === "latest" ? undefined : sort,
      limit: 12,
    }),
    [category, debouncedSearch, tagFromUrl, sort],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setPage(1);
    try {
      const feed = await getPosts({ ...baseQuery, page: 1 });
      setPagination(feed.pagination);
      setCategoryCounts(feed.categoryCounts || {});
      setAccumulated(feed.posts || []);
    } catch {
      setPagination(null);
      setAccumulated([]);
    } finally {
      setLoading(false);
    }
  }, [baseQuery]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    getTrending().then(setTrending).catch(() => {});
  }, []);

  function onTagClick(tagName) {
    setSearchParams(tagName ? { tag: tagName } : {});
    setSearchInput("");
  }

  async function loadMore() {
    if (!pagination || page >= pagination.totalPages) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const feed = await getPosts({ ...baseQuery, page: nextPage });
      setPage(nextPage);
      setPagination(feed.pagination);
      setAccumulated((prev) => [...prev, ...(feed.posts || [])]);
    } finally {
      setLoadingMore(false);
    }
  }

  const canLoadMore = pagination && page < pagination.totalPages;

  return (
    <div className="p-8">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold leading-tight text-ink">Community</h1>
          <p className="mt-2 max-w-xl text-stone-500">
            Share experiences, ask questions, inspire travelers.
          </p>
        </div>
        <Button asChild className="h-11 shrink-0 gap-2 rounded-xl px-6 font-semibold shadow-md">
          <Link to="/community/create">
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Share Your Story
          </Link>
        </Button>
      </header>

      <div className="sticky top-16 z-20 -mx-2 mt-8 border-b border-stone-200/80 bg-page/95 px-2 py-4 backdrop-blur-md lg:top-0">
        <CategoryFilter value={category} onChange={setCategory} counts={categoryCounts} />
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative max-w-xl flex-1">
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search destinations, tips…"
              className="h-12 rounded-xl border-stone-200 bg-white pl-4 shadow-sm"
            />
          </div>
          <PostFilters sort={sort} onSortChange={setSort} />
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-10 lg:flex-row">
        <div className="min-w-0 flex-1 lg:max-w-[65%]">
          {loading ? (
            <div className="space-y-6">
              <PostCardSkeleton />
              <PostCardSkeleton />
              <PostCardSkeleton />
            </div>
          ) : accumulated.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="Be the first to share"
              description="Start a conversation — tips, itineraries, and questions welcome."
              actionLabel="Share your story"
              onAction={() => {
                window.location.href = "/community/create";
              }}
            />
          ) : (
            <div className="space-y-6">
              {accumulated.map((p) => (
                <PostCard key={p.id} post={p} onTagClick={onTagClick} />
              ))}
              {canLoadMore ? (
                <div className="flex justify-center pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-xl"
                    disabled={loadingMore}
                    onClick={loadMore}
                  >
                    {loadingMore ? "Loading…" : "Load more"}
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </div>
        <div className="w-full shrink-0 lg:w-[35%] lg:min-w-[300px]">
          <TrendingSidebar data={trending} onTagClick={onTagClick} />
        </div>
      </div>
    </div>
  );
}
