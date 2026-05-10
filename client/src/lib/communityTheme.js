import { cn } from "@/lib/utils.js";

export const CATEGORY_LABEL = {
  TIP: "Tip",
  QUESTION: "Question",
  ITINERARY: "Itinerary",
  GUIDE: "Guide",
  EXPERIENCE: "Experience",
};

export function categoryBadgeClass(cat) {
  const map = {
    TIP: "bg-green-100 text-green-700 border-green-200",
    QUESTION: "bg-amber-100 text-amber-700 border-amber-200",
    ITINERARY: "bg-indigo-100 text-indigo-700 border-indigo-200",
    GUIDE: "bg-orange-100 text-[#e76f51] border-orange-200",
    EXPERIENCE: "bg-violet-100 text-violet-700 border-violet-200",
  };
  return map[cat] || "bg-stone-100 text-stone-700 border-stone-200";
}

export function categoryPillClass(active) {
  return cn(
    "rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200",
    active ? "bg-brand text-white shadow-md" : "border border-stone-200 bg-white text-stone-600 hover:border-brand/30",
  );
}

export function timeAgo(date) {
  const d = typeof date === "string" || date instanceof Date ? new Date(date) : date;
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatPostBodyPreview(text, maxLines = 3) {
  if (!text) return "";
  return text.replace(/\*\*(.+?)\*\*/g, "$1").trim();
}

export function renderSimpleMarkdown(text) {
  if (!text) return "";
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");
}
