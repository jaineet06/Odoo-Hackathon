import { Skeleton } from "@/components/ui/skeleton.jsx";

export function PostCardSkeleton() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <Skeleton className="h-9 w-9 rounded-full bg-stone-100" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32 rounded-md bg-stone-100" />
            <Skeleton className="h-3 w-24 rounded-md bg-stone-100" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full bg-stone-100" />
      </div>
      <Skeleton className="mt-4 h-[200px] w-full rounded-xl bg-stone-100" />
      <Skeleton className="mt-4 h-5 w-4/5 rounded-md bg-stone-100" />
      <Skeleton className="mt-2 h-4 w-full rounded-md bg-stone-100" />
      <Skeleton className="mt-2 h-4 w-2/3 rounded-md bg-stone-100" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-7 w-16 rounded-full bg-stone-100" />
        <Skeleton className="h-7 w-16 rounded-full bg-stone-100" />
      </div>
      <div className="mt-4 flex justify-between border-t border-stone-100 pt-4">
        <Skeleton className="h-4 w-40 rounded-md bg-stone-100" />
        <Skeleton className="h-4 w-24 rounded-md bg-stone-100" />
      </div>
    </div>
  );
}
