import { Link } from "react-router-dom";
import {
  ListChecks,
  MapPin,
  Plane,
  Route,
  Share2,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { cn } from "@/lib/utils.js";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=85&auto=format&fit=crop";

const floatingDestinations = [
  { city: "Paris", emoji: "🗼", flag: "🇫🇷", className: "left-[6%] top-[18%] hidden md:block", delay: "0s" },
  { city: "Bali", emoji: "🌴", flag: "🇮🇩", className: "right-[8%] top-[20%] hidden lg:block", delay: "0.4s" },
  { city: "Tokyo", emoji: "🗾", flag: "🇯🇵", className: "bottom-[20%] left-[10%] hidden md:block", delay: "0.8s" },
];

const popularDestinations = [
  {
    city: "Paris",
    country: "France",
    flag: "🇫🇷",
    cost: 4,
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80&auto=format&fit=crop",
  },
  {
    city: "Bali",
    country: "Indonesia",
    flag: "🇮🇩",
    cost: 3,
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80&auto=format&fit=crop",
  },
  {
    city: "Tokyo",
    country: "Japan",
    flag: "🇯🇵",
    cost: 5,
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80&auto=format&fit=crop",
  },
  {
    city: "Lisbon",
    country: "Portugal",
    flag: "🇵🇹",
    cost: 3,
    image:
      "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?w=800&q=80&auto=format&fit=crop",
  },
  {
    city: "Santorini",
    country: "Greece",
    flag: "🇬🇷",
    cost: 5,
    image:
      "https://images.unsplash.com/photo-1613395877344-13d4c79e4284?w=800&q=80&auto=format&fit=crop",
  },
  {
    city: "Marrakech",
    country: "Morocco",
    flag: "🇲🇦",
    cost: 3,
    image:
      "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&q=80&auto=format&fit=crop",
  },
];

function CostDots({ level }) {
  return (
    <div className="mt-3 flex items-center gap-1.5" aria-label={`Cost level ${level} of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={cn("h-2 w-2 rounded-full transition-colors", i < level ? "bg-brand" : "bg-stone-200")}
        />
      ))}
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-page text-ink">
      {/* HERO */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-[rgba(248,246,241,0.82)]" aria-hidden />

        {floatingDestinations.map((d) => (
          <div
            key={d.city}
            className={cn("absolute z-[1] animate-float", d.className)}
            style={{ animationDelay: d.delay }}
          >
            <div
              className="w-[148px] rounded-2xl bg-white p-3.5 shadow-lg ring-1 ring-black/[0.04] animate-bounce-slow"
              style={{ animationDelay: d.delay }}
            >
              <p className="text-lg leading-none" aria-hidden>
                {d.emoji}
              </p>
              <p className="mt-2 font-display text-base font-semibold text-ink">{d.city}</p>
              <p className="mt-0.5 text-sm text-muted-soft">{d.flag}</p>
            </div>
          </div>
        ))}

        <div className="relative z-10 mx-auto w-full max-w-[42rem] text-center">
          <div className="rounded-3xl border border-white bg-white/70 p-12 shadow-xl backdrop-blur-xl">
            <h1 className="font-display text-[44px] font-semibold leading-[1.05] tracking-tight text-[#1a1a2e] sm:text-[52px] md:text-[64px]">
              Traveloop
            </h1>
            <p className="mt-3 font-sans text-xl font-normal leading-snug text-[#6b7280]">
              Plan less. Explore more.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Button asChild className="h-11 px-6 font-medium shadow-md">
                <Link to="/register">Start Planning Free</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="h-11 border border-stone-200 bg-white/50 px-6 font-medium text-ink backdrop-blur-sm hover:border-brand/40 hover:bg-white/80 hover:text-brand"
              >
                <a href="#how-it-works">See How It Works</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-[40px] font-semibold leading-tight tracking-tight text-ink">
            How Traveloop Works
          </h2>

          <div className="relative mt-20">
            <div
              className="pointer-events-none absolute left-[12%] right-[12%] top-[52px] hidden h-0 border-t-2 border-dashed border-stone-200 md:block"
              aria-hidden
            />

            <div className="grid gap-14 md:grid-cols-3 md:gap-8">
              {[
                {
                  n: "01",
                  title: "Create Trip",
                  desc: "Set your dates and trip name — your canvas opens with a calm, focused workspace.",
                  icon: Plane,
                  circle: "bg-brand text-white ring-brand/20",
                },
                {
                  n: "02",
                  title: "Add Cities & Activities",
                  desc: "Drop pins on the map, layer experiences, and watch your route take shape naturally.",
                  icon: MapPin,
                  circle: "bg-amber-warm text-white ring-amber-warm/25",
                },
                {
                  n: "03",
                  title: "Share & Explore",
                  desc: "Send a polished link to friends or keep plans private until wheels up.",
                  icon: Share2,
                  circle: "bg-coral text-white ring-coral/20",
                },
              ].map((step) => (
                <div key={step.n} className="relative flex flex-col items-center text-center">
                  <span className="font-display text-5xl font-semibold leading-none text-coral md:text-6xl">
                    {step.n}
                  </span>
                  <div
                    className={cn(
                      "relative z-[1] mt-6 flex h-16 w-16 items-center justify-center rounded-full shadow-md ring-4 ring-white",
                      step.circle,
                    )}
                  >
                    <step.icon className="h-7 w-7" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-3 max-w-[280px] text-sm leading-relaxed text-muted-soft">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="bg-[#f8f6f1] py-24">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-[40px] font-semibold leading-tight tracking-tight text-ink">
            Popular Destinations
          </h2>

          <div className="mt-10 flex gap-5 overflow-x-auto pb-4 pt-1 [scrollbar-width:thin]">
            {popularDestinations.map((d) => (
              <article
                key={d.city}
                className={cn(
                  "w-[280px] shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm",
                  "transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
                )}
              >
                <div
                  className="h-[160px] bg-cover bg-center"
                  style={{ backgroundImage: `url(${d.image})` }}
                  role="img"
                  aria-label={`${d.city}, ${d.country}`}
                />
                <div className="px-5 pb-5 pt-4">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {d.city}{" "}
                    <span className="text-base font-normal" aria-hidden>
                      {d.flag}
                    </span>
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-soft">{d.country}</p>
                  <CostDots level={d.cost} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center font-display text-[40px] font-semibold leading-tight tracking-tight text-ink">
            Everything you need
          </h2>

          <div className="mt-16 grid gap-6 sm:grid-cols-2">
            {[
              {
                title: "Budget Tracking",
                desc: "See spend by stop and category so splurges and savings stay in balance.",
                icon: Wallet,
                circle: "bg-brand/12 text-brand ring-brand/10",
              },
              {
                title: "Itinerary Builder",
                desc: "Reorder days on a timeline that feels like a travel journal, not a spreadsheet.",
                icon: Route,
                circle: "bg-amber-warm/15 text-amber-warm ring-amber-warm/15",
              },
              {
                title: "Packing Checklist",
                desc: "Category tabs and quick checks — nothing forgotten when you zip the bag.",
                icon: ListChecks,
                circle: "bg-coral/12 text-coral ring-coral/10",
              },
              {
                title: "Share Trips",
                desc: "One link for your crew: readable itinerary, terracotta accents, zero friction.",
                icon: Share2,
                circle: "bg-brand/10 text-brand-deep ring-brand/10",
              },
            ].map((f) => (
              <div
                key={f.title}
                className={cn(
                  "flex gap-5 rounded-2xl border border-stone-200 bg-white p-7 shadow-sm",
                  "transition-all duration-300 hover:border-stone-300 hover:shadow-md",
                )}
              >
                <div
                  className={cn(
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1",
                    f.circle,
                  )}
                >
                  <f.icon className="h-6 w-6" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-soft">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-4xl rounded-3xl bg-[#1b4332] px-8 py-16 text-center shadow-xl sm:px-16">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Start your next chapter
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-white/85">
            Join travelers who plan with clarity — budgets, itineraries, and packing in one refined place.
          </p>
          <Button
            asChild
            className="mt-8 h-11 border-0 bg-white px-8 font-semibold text-brand-deep shadow-lg hover:bg-stone-100 hover:text-brand-deep"
          >
            <Link to="/register">Start Planning Free</Link>
          </Button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
            <Plane className="h-6 w-6 text-brand" strokeWidth={2} />
            <span className="font-display text-xl font-semibold text-ink">Traveloop</span>
          </Link>

          <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm font-medium text-muted-soft">
            <a href="#how-it-works" className="transition-colors hover:text-brand">
              How it works
            </a>
            <Link to="/login" className="transition-colors hover:text-brand">
              Log in
            </Link>
            <Link to="/register" className="transition-colors hover:text-brand">
              Sign up
            </Link>
          </nav>

          <p className="text-sm text-muted-soft md:text-right">
            Made with <span className="text-coral">❤️</span> for travelers
          </p>
        </div>
      </footer>
    </div>
  );
}
