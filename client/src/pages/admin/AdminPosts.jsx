import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { MoreVertical, Pin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { CATEGORY_LABEL, categoryBadgeClass, timeAgo } from "@/lib/communityTheme.js";
import { cn } from "@/lib/utils.js";

export default function AdminPosts() {
  const fetchPosts = useCallback(() => unwrap(api.get("/admin/posts")), []);
  const { data: posts, loading, refetch } = useFetch(fetchPosts, []);

  async function onDelete(id) {
    if (!window.confirm("Delete this post permanently?")) return;
    try {
      await api.delete(`/admin/posts/${id}`);
      toast.success("Post deleted");
      refetch();
    } catch {
      toast.error("Delete failed");
    }
  }

  async function onPin(id, nextPinned) {
    try {
      await api.patch(`/admin/posts/${id}/pin`, { isPinned: nextPinned });
      toast.success(nextPinned ? "Post pinned" : "Pin removed");
      refetch();
    } catch {
      toast.error("Could not update pin");
    }
  }

  if (loading && !posts) {
    return <p className="p-8 text-stone-500">Loading posts…</p>;
  }

  return (
    <div className="page-enter space-y-6 p-6 md:p-8">
      <header>
        <h1 className="font-display text-[32px] font-semibold text-[#1a1a2e]">Community posts</h1>
        <p className="text-sm text-stone-500">Moderate and pin featured stories</p>
      </header>

      <div className="card overflow-hidden">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Likes</th>
              <th className="px-4 py-3 text-right">Comments</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(posts || []).map((p) => (
              <tr key={p.id} className="border-t border-stone-100">
                <td className="max-w-[220px] px-4 py-3">
                  <div className="flex items-center gap-2">
                    {p.isPinned ? (
                      <Pin className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-label="Pinned" />
                    ) : null}
                    <span className="truncate font-medium text-[#1a1a2e]">{p.title}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-stone-600">{p.user?.name || "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-xs font-semibold",
                      categoryBadgeClass(p.category),
                    )}
                  >
                    {CATEGORY_LABEL[p.category] || p.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono">{p._count?.likes ?? 0}</td>
                <td className="px-4 py-3 text-right font-mono">{p._count?.comments ?? 0}</td>
                <td className="px-4 py-3 text-xs text-stone-500">{timeAgo(p.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" size="icon" variant="ghost" className="h-9 w-9">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl border border-stone-200 p-1">
                      <DropdownMenuItem asChild className="rounded-lg">
                        <Link to={`/community/posts/${p.id}`} className="cursor-pointer">
                          View post
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer rounded-lg"
                        onClick={() => onPin(p.id, !p.isPinned)}
                      >
                        <Pin className="mr-2 h-4 w-4" />
                        {p.isPinned ? "Unpin" : "Pin"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer rounded-lg text-[#e76f51] focus:text-[#e76f51]"
                        onClick={() => onDelete(p.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
