import { Skeleton } from "@/components/ui/skeleton.jsx";

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111827] p-4">
      <Skeleton className="h-40 w-full rounded-xl" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}
