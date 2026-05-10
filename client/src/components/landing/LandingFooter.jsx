import { Link } from "react-router-dom";
import { Instagram, Plane, Shield, Twitter } from "lucide-react";

const cols = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#top" },
      { label: "Careers", href: "#top" },
      { label: "Contact", href: "#top" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#top" },
      { label: "Terms", href: "#top" },
      { label: "Security", href: "#top" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-stone-200/90 bg-white/80 px-4 py-14 dark:border-white/10 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2 text-ink dark:text-white">
            <Plane className="h-7 w-7 text-brand" aria-hidden />
            <span className="font-display text-xl font-semibold">Traveloop</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-soft">
            Calm travel planning for curious explorers — itineraries, budgets, and packing in one luminous workspace.
          </p>
          <div className="mt-6 flex gap-4 text-brand dark:text-brand-light">
            <a href="https://twitter.com" className="transition hover:opacity-80" aria-label="Twitter">
              <Twitter className="h-5 w-5" />
            </a>
            <a href="https://instagram.com" className="transition hover:opacity-80" aria-label="Instagram">
              <Instagram className="h-5 w-5" />
            </a>
            <span className="inline-flex" title="Security">
              <Shield className="h-5 w-5" aria-hidden />
            </span>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-10 sm:grid-cols-3">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-soft">{c.title}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-ink transition hover:text-brand dark:text-zinc-200 dark:hover:text-brand-light">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-end md:items-end">
          <ButtonLink />
          <p className="mt-8 text-xs text-muted-soft">
            © {new Date().getFullYear()} Traveloop. Crafted for the hackathon stage and beyond.
          </p>
        </div>
      </div>
    </footer>
  );
}

function ButtonLink() {
  return (
    <Link
      to="/login"
      className="text-sm font-semibold text-brand underline-offset-4 transition hover:underline dark:text-brand-light"
    >
      Log in to your workspace →
    </Link>
  );
}
