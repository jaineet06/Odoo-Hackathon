import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Plane, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { cn } from "@/lib/utils.js";
import { useTheme } from "@/context/ThemeContext.jsx";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-transparent transition-all duration-300",
        scrolled &&
          "border-stone-200/80 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/75",
      )}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:py-4" aria-label="Main">
        <a href="#top" className="flex items-center gap-2 text-ink dark:text-white">
          <Plane className="h-7 w-7 text-brand" aria-hidden />
          <span className="font-display text-xl font-semibold tracking-tight">Traveloop</span>
        </a>

        <ul className="hidden items-center gap-8 text-sm font-medium text-muted-soft md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="transition-colors hover:text-brand dark:hover:text-brand-light"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white/80 text-ink shadow-sm transition hover:border-brand/40 dark:border-white/10 dark:bg-zinc-900/80 dark:text-zinc-100"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Button
            asChild
            variant="outline"
            className="border-stone-300 bg-white/90 text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand/10 hover:text-brand dark:border-white/20 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-brand-light/60 dark:hover:bg-brand-light/20 dark:hover:text-brand-light"
          >
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Sign up</Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white/80 dark:border-white/10 dark:bg-zinc-900/80"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white/80 dark:border-white/10 dark:bg-zinc-900/80"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 top-[57px] z-40 bg-page/95 px-4 pb-8 pt-4 dark:bg-zinc-950/95 md:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ul className="flex flex-col gap-1 text-lg font-medium text-ink dark:text-zinc-100">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="block rounded-xl px-3 py-3 hover:bg-white/80 dark:hover:bg-white/5"
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3">
              <Button
                asChild
                variant="outline"
                className="w-full border-stone-300 bg-white/90 text-ink shadow-sm transition-all hover:border-brand/50 hover:bg-brand/10 hover:text-brand dark:border-white/20 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-brand-light/60 dark:hover:bg-brand-light/20 dark:hover:text-brand-light"
              >
                <Link to="/login" onClick={() => setOpen(false)}>
                  Log in
                </Link>
              </Button>
              <Button asChild className="w-full">
                <Link to="/register" onClick={() => setOpen(false)}>
                  Sign up
                </Link>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
