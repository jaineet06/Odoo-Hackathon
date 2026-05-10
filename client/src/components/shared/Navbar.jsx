import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronRight, Search } from "lucide-react";
import { getPageMeta } from "@/lib/pageMeta.js";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { AppImage } from "@/components/common/AppImage.jsx";

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { title, breadcrumbs } = getPageMeta(pathname);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-6",
        "border-b border-stone-100 bg-white px-6",
      )}
    >
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-xl font-semibold tracking-tight text-ink md:text-[22px]">{title}</h1>
        <nav className="mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[13px] text-muted-soft" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, i) => (
            <span key={`${crumb.label}-${i}`} className="flex items-center gap-1">
              {i > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0 text-stone-300" aria-hidden /> : null}
              {crumb.to ? (
                <Link to={crumb.to} className="transition-colors hover:text-brand">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-medium text-ink/80">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="relative hidden sm:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft"
            strokeWidth={2}
            aria-hidden
          />
          <Input
            type="search"
            placeholder="Search…"
            className="h-12 w-[200px] border-stone-200 bg-stone-50 pl-9 text-sm shadow-none placeholder:text-stone-400"
            aria-label="Search"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="relative h-11 w-11 shrink-0 rounded-xl border-stone-200 bg-white text-muted-soft hover:border-brand/30 hover:bg-[#f0faf5] hover:text-brand"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" strokeWidth={2} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e76f51] ring-2 ring-white" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "rounded-full ring-2 ring-transparent transition-all",
                "hover:ring-brand/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
              )}
              aria-label="Account menu"
            >
              <AppImage
                type="avatar"
                src={user?.avatar || undefined}
                alt={user?.name || "Account"}
                className="h-10 w-10 rounded-full border border-stone-200 object-cover"
                wrapperClassName="h-10 w-10 rounded-full"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {user ? (
              <>
                <DropdownMenuItem asChild>
                  <Link to="/profile">My Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600 focus:text-red-600"
                  onSelect={() => {
                    logout();
                    navigate("/login", { replace: true });
                  }}
                >
                  Logout
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem asChild>
                  <Link to="/login">Sign in</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/register">Create account</Link>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
