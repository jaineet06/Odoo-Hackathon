export const ROUTES = {
  LANDING: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
  TRIPS: "/trips",
  TRIP_NEW: "/trips/create",
  CITY_SEARCH: "/cities",
  ACTIVITY_SEARCH: "/activities",
  PROFILE: "/profile",
  ADMIN: "/admin",
};

export const ACTIVITY_TYPE_META = {
  FOOD: {
    label: "Food",
    chipClass: "bg-amber-warm/15 text-amber-900 border border-amber-warm/40",
    chartFill: "#f4a261",
  },
  SIGHTSEEING: {
    label: "Sightseeing",
    chipClass: "bg-brand/15 text-brand-deep border border-brand/30",
    chartFill: "#2d6a4f",
  },
  ADVENTURE: {
    label: "Adventure",
    chipClass: "bg-brand-light/20 text-brand-deep border border-brand-light/40",
    chartFill: "#52b788",
  },
  TRANSPORT: {
    label: "Transport",
    chipClass: "bg-stone-100 text-stone-700 border border-stone-300",
    chartFill: "#94a3b8",
  },
  STAY: {
    label: "Stay",
    chipClass: "bg-emerald-50 text-emerald-900 border border-emerald-200",
    chartFill: "#059669",
  },
  SHOPPING: {
    label: "Shopping",
    chipClass: "bg-coral/15 text-coral-deep border border-coral/30",
    chartFill: "#e76f51",
  },
  OTHER: {
    label: "Other",
    chipClass: "bg-stone-50 text-stone-700 border border-stone-200",
    chartFill: "#64748b",
  },
};

export const PACKING_SIDEBAR = [
  { id: "ALL", label: "All", emoji: "✓" },
  { id: "CLOTHING", label: "Clothing", emoji: "👕" },
  { id: "DOCUMENTS", label: "Documents", emoji: "📄" },
  { id: "ELECTRONICS", label: "Electronics", emoji: "💻" },
  { id: "TOILETRIES", label: "Toiletries", emoji: "🧴" },
  { id: "OTHER", label: "Other", emoji: "📦" },
];
