import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";

const SORTS = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Most popular" },
  { value: "trending", label: "Trending" },
];

export function PostFilters({ sort, onSortChange }) {
  return (
    <div className="flex justify-end">
      <Select value={sort} onValueChange={onSortChange}>
        <SelectTrigger className="h-11 w-[200px] rounded-xl border-stone-200 bg-white font-medium">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          {SORTS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
