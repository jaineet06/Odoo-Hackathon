import { Badge } from "@/components/ui/badge.jsx";
import { cn } from "@/lib/utils.js";

export function StatusBadge({ status }) {
  const isPublic = status === "public" || status === true;
  return (
    <Badge
      variant={isPublic ? "amber" : "secondary"}
      className={cn(!isPublic && "border border-slate-700")}
    >
      {isPublic ? "Public" : "Private"}
    </Badge>
  );
}
