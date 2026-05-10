import { cn } from "@/lib/utils.js";
import { Skeleton } from "@/components/ui/skeleton.jsx";

export function SkeletonCard({ className }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-stone-200 bg-white p-4 shadow-sm",
        className,
      )}
    >
      <Skeleton className="h-40 w-full rounded-xl bg-stone-100" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-5 w-3/4 rounded-md bg-stone-100" />
        <Skeleton className="h-4 w-1/2 rounded-md bg-stone-100" />
      </div>
    </div>
  );
}
