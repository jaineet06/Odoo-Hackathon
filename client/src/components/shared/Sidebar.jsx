import { NavLink } from "react-router-dom";
import {
  BarChart2,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Plane,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";
import { useAuth } from "@/hooks/useAuth.js";

const mainLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/trips", label: "My Trips", icon: Map },
  { to: "/cities", label: "Cities", icon: Globe },
  { to: "/activities", label: "Activities", icon: Zap },
];

const adminLinks = [
  { to: "/admin", label: "Analytics", icon: BarChart2 },
  { to: "/admin/users", label: "User Management", icon: Users },
  { to: "/admin/cities", label: "City Management", icon: Map },
  { to: "/admin/activities", label: "Activity Management", icon: Zap },
];

export function Sidebar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-stone-100 bg-white shadow-sidebar">
      <div className="border-b border-stone-100 px-5 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10">
            <Plane className="h-5 w-5 text-brand" />
          </div>
          <span className="font-display text-xl font-semibold text-ink">Traveloop</span>
        </div>
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-stone-100 bg-page p-3">
          <img
            src={
              user?.avatar ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=52b788&color=fff`
            }
            alt=""
            className="h-10 w-10 rounded-full object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
            <NavLink to="/profile" className="text-xs font-medium text-brand hover:underline">
              My Account →
            </NavLink>
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {mainLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "border-l-[3px] border-brand bg-[#f0faf5] font-semibold text-brand"
                  : "border-l-[3px] border-transparent text-muted-soft hover:bg-stone-50 hover:text-ink",
              )
            }
          >
            <Icon className={cn("h-4 w-4 shrink-0")} />
            {label}
          </NavLink>
        ))}

        {isAdmin ? (
          <>
            <div className="my-3 border-t border-stone-100" />
            {adminLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "border-l-[3px] border-brand bg-[#f0faf5] font-semibold text-brand"
                      : "border-l-[3px] border-transparent text-muted-soft hover:bg-stone-50 hover:text-ink",
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </>
        ) : null}

        <div className="my-3 border-t border-stone-100" />

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "border-l-[3px] border-brand bg-[#f0faf5] font-semibold text-brand"
                : "border-l-[3px] border-transparent text-muted-soft hover:bg-stone-50 hover:text-ink",
            )
          }
        >
          <UserRound className="h-4 w-4 shrink-0" />
          Profile
        </NavLink>
        <button
          type="button"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-muted-soft transition-colors hover:bg-red-50 hover:text-red-600"
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </nav>

      <div className="border-t border-stone-100 p-4">
        <Button asChild className="w-full">
          <NavLink to="/trips/create">Plan New Trip</NavLink>
        </Button>
        <p className="mt-3 text-center text-[11px] text-muted-light">Traveloop v1.0</p>
      </div>
    </aside>
  );
}
