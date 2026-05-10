import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart2,
  Compass,
  Globe,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  MessageCircle,
  Plane,
  Plus,
  User,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import { useAuth } from "@/hooks/useAuth.js";

const userMainLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/trips", label: "My Trips", icon: Map },
  { to: "/cities", label: "Cities", icon: Globe },
  { to: "/activities", label: "Activities", icon: Zap },
  { to: "/community", label: "Community", icon: MessageCircle },
];

const adminMainLinks = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/cities", label: "Cities", icon: Map },
  { to: "/admin/activities", label: "Activities", icon: Zap },
  { to: "/admin/posts", label: "Community", icon: MessageCircle },
];

// Extracted NavItem for cleaner mapping
const NavItem = ({ to, label, icon: Icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      cn(
        "group mx-3 flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 ease-in-out",
        isActive
          ? "bg-white font-semibold text-[#14532d] shadow-sm ring-1 ring-[#2d6a4f]/25"
          : "font-medium text-stone-600 hover:bg-white/60 hover:text-[#1a1a2e]"
      )
    }
  >
    {({ isActive }) => (
      <>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
            isActive
              ? "bg-[#e8f5ee] text-[#2d6a4f]"
              : "bg-stone-200/50 text-stone-500 group-hover:bg-stone-200 group-hover:text-stone-700"
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden />
        </span>
        <span className="truncate">{label}</span>
      </>
    )}
  </NavLink>
);

// Extracted User Profile block
const UserProfileBlock = ({ user }) => (
  <div className="relative mt-6 flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white/80 px-3.5 py-3 shadow-sm backdrop-blur-md transition-all hover:border-stone-300">
    <AppImage
      type="avatar"
      src={user?.avatar}
      alt={user?.name ? `${user.name}'s avatar` : "Account"}
      className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#e8f5ee]"
      wrapperClassName="h-11 w-11 shrink-0 rounded-full"
    />
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-semibold text-[#1a1a2e]">
        {user?.name || "Guest"}
      </p>
      <p className="truncate text-xs text-stone-500">
        {user?.email || "Sign in to sync trips"}
      </p>
    </div>
  </div>
);

export function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const mainLinks = isAdmin ? adminMainLinks : userMainLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden h-screen w-[272px] shrink-0 flex-col overflow-x-hidden lg:flex",
        "border-r border-[#e8e4dc] bg-gradient-to-b from-[#fbfaf7] via-[#f7f6f3] to-[#f4f2ed]"
      )}
      role="navigation"
      aria-label="Main Navigation"
    >
      {/* Header Section */}
      <div className="relative px-4 pt-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(ellipse_80%_120%_at_50%_-20%,rgba(45,106,79,0.12),transparent)]"
        />
        
        {/* Logo / Brand */}
        <NavLink
          to={user ? "/dashboard" : "/"}
          className="relative flex items-center gap-3 rounded-xl px-2 py-1 transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1b4332] text-white shadow-md ring-2 ring-white/80">
            <Plane className="h-5 w-5" strokeWidth={2.2} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-xl font-bold tracking-tight text-[#1a1a2e]">
              Traveloop
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500">
              <Compass className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden />
              <span className="truncate">Plan · Go · Remember</span>
            </span>
          </div>
        </NavLink>

        <UserProfileBlock user={user} />

        <p className="mb-2 mt-8 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
          Menu
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden pb-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-stone-200">
        {mainLinks.map((link) => (
          <NavItem key={link.to} {...link} />
        ))}

        {/* Admin Reports Section */}
        {isAdmin && (
          <>
            <hr className="mx-5 my-3 border-stone-200/80" />
            <p className="mb-1 px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
              Reports
            </p>
            <NavItem to="/admin/analytics" label="Analytics" icon={BarChart2} />
          </>
        )}

        {/* Account Section */}
        <hr className="mx-5 my-3 border-stone-200/80" />
        <p className="mb-1 px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
          Account
        </p>

        {user ? (
          <>
            {!isAdmin && <NavItem to="/profile" label="Profile" icon={User} />}
            <div className="px-3 pt-1">
              <Button
                type="button"
                variant="outline"
                className="w-full min-h-[44px] justify-start gap-3 rounded-xl border-stone-300/80 bg-white/60 py-2.5 pl-3.5 pr-4 text-left font-medium text-stone-700 shadow-sm transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={handleLogout}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500 group-hover:bg-red-100 group-hover:text-red-600 transition-colors">
                  <LogOut className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden />
                </span>
                <span className="truncate">Log out</span>
              </Button>
            </div>
          </>
        ) : (
          <>
            <NavItem to="/login" label="Sign in" icon={LogIn} />
            <NavItem to="/register" label="Create account" icon={UserPlus} />
          </>
        )}
      </nav>

      {/* Footer CTA */}
      <div className="mt-auto border-t border-stone-200/80 bg-white/50 px-4 pb-6 pt-5 backdrop-blur-md">
        <Button asChild variant="primary" size="lg" className="w-full font-semibold shadow-md transition-transform hover:scale-[1.02]">
          <NavLink to={user ? "/trips/create" : "/register"} className="flex items-center justify-center gap-2">
            <Plus className="h-5 w-5 shrink-0" strokeWidth={2.5} />
            <span className="truncate">Plan New Trip</span>
          </NavLink>
        </Button>
        <p className="mt-4 text-center text-[10px] font-semibold tracking-wider text-stone-400">
          TRAVELOOP V1.0.0
        </p>
      </div>
    </aside>
  );
}