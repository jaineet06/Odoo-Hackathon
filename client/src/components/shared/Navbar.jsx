import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useAuth } from "@/hooks/useAuth.js";

export function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-end gap-4 border-b border-stone-100 bg-white/90 px-6 backdrop-blur-md">
      <button
        type="button"
        className="relative rounded-xl border border-stone-200 bg-white p-2 text-muted-soft transition hover:border-brand hover:text-brand"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-coral" />
      </button>
      <Link to="/profile">
        <img
          src={
            user?.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=2d6a4f&color=fff`
          }
          alt=""
          className="h-10 w-10 rounded-full border border-stone-200 object-cover"
        />
      </Link>
    </header>
  );
}
