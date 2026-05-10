import { useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Instagram,
  Plane,
  Shield,
  Sparkles,
  Star,
  Twitter,
  Wallet,
  Compass,
  Share2,
  MapPinned,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { cn } from "@/lib/utils.js";

gsap.registerPlugin(ScrollTrigger);

function FloatingCard({ city, country, delay }) {
  return (
    <div
      className={cn(
        "glass-panel absolute rounded-2xl px-4 py-3 text-sm font-medium text-ink shadow-glass",
        "animate-float",
      )}
      style={{ animationDelay: `${delay}s` }}
    >
      <p className="font-semibold">{city}</p>
      <p className="text-xs text-muted-soft">{country}</p>
    </div>
  );
}

export default function Landing() {
  const heroRef = useRef(null);
  const sectionsRef = useRef([]);
  const fetchCities = useCallback(() => unwrap(api.get("/cities", { params: { limit: 6, sort: "popularity" } })), []);
  const { data: cities } = useFetch(fetchCities, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".landing-fade", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top 80%",
        },
      });

      sectionsRef.current.forEach((el) => {
        if (!el) return;
        gsap.from(el.querySelectorAll(".section-child"), {
          y: 28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
          },
        });
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const testimonials = [
    {
      name: "Priya N.",
      loc: "Mumbai",
      quote: "Traveloop turned our Rajasthan circuit into a breeze — budget and itinerary in one calm place.",
      avatar: "https://ui-avatars.com/api/?name=Priya+N&background=52b788&color=fff",
      stars: 5,
    },
    {
      name: "Marcus L.",
      loc: "Berlin",
      quote: "The itinerary timeline feels like a journal. Sharing our Bali trip took one click.",
      avatar: "https://ui-avatars.com/api/?name=Marcus+L&background=2d6a4f&color=fff",
      stars: 5,
    },
    {
      name: "Yuki T.",
      loc: "Tokyo",
      quote: "Packing lists by category saved us — especially traveling with kids.",
      avatar: "https://ui-avatars.com/api/?name=Yuki+T&background=e76f51&color=fff",
      stars: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-page">
      <section
        ref={heroRef}
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-20"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(rgba(248,246,241,0.88), rgba(248,246,241,0.92)), url(https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80)",
          }}
        />
        <div className="absolute left-[6%] top-[16%] hidden md:block">
          <FloatingCard city="Paris" country="France" delay={0} />
        </div>
        <div className="absolute right-[12%] top-[22%] hidden md:block">
          <FloatingCard city="Bali" country="Indonesia" delay={0.5} />
        </div>
        <div className="absolute bottom-[24%] left-[10%] hidden md:block">
          <FloatingCard city="Tokyo" country="Japan" delay={1} />
        </div>

        <div className="landing-fade relative z-10 mx-auto max-w-3xl text-center">
          <div className="glass-panel mx-auto inline-block rounded-3xl px-10 py-12 shadow-glass">
            <Plane className="mx-auto mb-4 h-10 w-10 text-brand" />
            <h1 className="font-display text-5xl font-semibold text-ink md:text-7xl md:leading-tight">
              Traveloop
            </h1>
            <p className="mt-4 text-lg text-muted-soft md:text-xl">Plan less. Explore more.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/register">Start Planning Free</Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <a href="#how">See How It Works</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="how" ref={(el) => (sectionsRef.current[0] = el)} className="mx-auto max-w-5xl px-4 py-24">
        <h2 className="section-child font-display text-center text-3xl font-semibold text-ink md:text-4xl">
          How it works
        </h2>
        <div className="section-child mt-12 grid gap-8 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Create your trip",
              desc: "Name your adventure and set dates — your canvas is ready.",
              icon: Compass,
            },
            {
              step: "02",
              title: "Add cities & activities",
              desc: "Drag stops, attach experiences, and watch the timeline come alive.",
              icon: MapPinned,
            },
            {
              step: "03",
              title: "Share & explore",
              desc: "Publish a public itinerary or keep it private until departure.",
              icon: Share2,
            },
          ].map((s, i) => (
            <div key={s.step} className="section-child relative">
              {i < 2 ? (
                <div className="absolute right-0 top-12 hidden h-px w-full border-t border-dashed border-stone-300 md:block md:w-[calc(100%+2rem)]" />
              ) : null}
              <p className="font-display text-5xl font-semibold text-coral">{s.step}</p>
              <s.icon className="mt-4 h-10 w-10 text-brand" />
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-soft">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section ref={(el) => (sectionsRef.current[1] = el)} className="bg-white/60 px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="section-child font-display text-center text-3xl font-semibold text-ink">
            Popular destinations
          </h2>
          <div className="section-child mt-10 flex gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible">
            {(cities || []).map((c) => (
              <div key={c.id} className="card-elevated min-w-[260px] shrink-0 overflow-hidden md:min-w-0">
                <div
                  className="h-36 bg-cover bg-center"
                  style={{
                    backgroundImage: `url(https://source.unsplash.com/featured/?${encodeURIComponent(c.name)},travel)`,
                  }}
                />
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold text-ink">{c.name}</h3>
                  <p className="text-sm text-muted-soft">{c.country}</p>
                  <div className="mt-3 flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-2 w-2 rounded-full",
                          i < Math.round(c.costIndex) ? "bg-brand-light" : "bg-stone-200",
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={(el) => (sectionsRef.current[2] = el)} className="mx-auto max-w-5xl px-4 py-24">
        <h2 className="section-child font-display text-center text-3xl font-semibold text-ink">
          Everything you need
        </h2>
        <div className="section-child mt-12 grid gap-6 md:grid-cols-2">
          {[
            {
              title: "Budget Tracking",
              desc: "Live breakdowns by category and stop — no spreadsheets.",
              icon: Wallet,
            },
            {
              title: "Itinerary Builder",
              desc: "Reorder stops on a timeline built for explorers.",
              icon: Compass,
            },
            {
              title: "Packing Checklist",
              desc: "Category tabs, sub-groups, and bulk actions before takeoff.",
              icon: Sparkles,
            },
            {
              title: "Share Trips",
              desc: "Public links with terracotta accents and copy-to-account.",
              icon: Share2,
            },
          ].map((f) => (
            <div key={f.title} className="section-child card-elevated flex gap-4 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand/10">
                <f.icon className="h-6 w-6 text-brand" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-soft">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section ref={(el) => (sectionsRef.current[3] = el)} className="px-4 py-24">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="section-child glass-panel rounded-2xl p-6 shadow-glass">
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt="" className="h-12 w-12 rounded-full" />
                <div>
                  <p className="font-semibold text-ink">{t.name}</p>
                  <p className="text-xs text-muted-soft">{t.loc}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-0.5">
                {Array.from({ length: t.stars }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-warm text-amber-warm" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-soft">“{t.quote}”</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand-deep px-4 py-16 text-center text-white">
        <h2 className="font-display text-3xl font-semibold">Ready to plan your dream trip?</h2>
        <Button asChild className="mt-8 bg-white text-brand hover:bg-stone-100" size="lg">
          <Link to="/register">Sign Up — It&apos;s Free</Link>
        </Button>
      </section>

      <footer className="border-t border-stone-200 bg-white px-4 py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Plane className="h-6 w-6 text-brand" />
              <span className="font-display text-xl font-semibold text-ink">Traveloop</span>
            </div>
            <p className="mt-2 max-w-xs text-sm text-muted-soft">
              Calm travel planning for curious explorers.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-muted-soft">
            <a href="#how" className="hover:text-brand">
              Features
            </a>
            <span className="hover:text-brand">About</span>
            <span className="hover:text-brand">Privacy</span>
            <span className="hover:text-brand">Terms</span>
          </div>
          <div className="flex gap-4 text-brand">
            <Twitter className="h-5 w-5 cursor-pointer" />
            <Instagram className="h-5 w-5 cursor-pointer" />
            <Shield className="h-5 w-5 cursor-pointer" />
          </div>
        </div>
      </footer>
    </div>
  );
}
