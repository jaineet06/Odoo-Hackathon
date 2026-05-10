import { LandingNavbar } from "@/components/landing/LandingNavbar.jsx";
import { ScrollProgress } from "@/components/landing/ScrollProgress.jsx";
import { MouseGlow } from "@/components/landing/MouseGlow.jsx";
import { LandingHero } from "@/components/landing/LandingHero.jsx";
import { LandingFeatures } from "@/components/landing/LandingFeatures.jsx";
import { LandingHowItWorks } from "@/components/landing/LandingHowItWorks.jsx";
import { LandingStats } from "@/components/landing/LandingStats.jsx";
import { LandingDestinations } from "@/components/landing/LandingDestinations.jsx";
import { LandingTestimonials } from "@/components/landing/LandingTestimonials.jsx";
import { LandingPricing } from "@/components/landing/LandingPricing.jsx";
import { LandingFAQ } from "@/components/landing/LandingFAQ.jsx";
import { LandingCTA } from "@/components/landing/LandingCTA.jsx";
import { LandingFooter } from "@/components/landing/LandingFooter.jsx";

/**
 * Marketing landing — premium startup aesthetic aligned with Traveloop brand.
 * Sections: hero, features, how it works, stats, optional API destinations, testimonials, pricing, FAQ, CTA, footer.
 */
export default function Landing() {
  return (
    <div className="relative min-h-screen bg-page text-ink dark:bg-[#0c1117]">
      <ScrollProgress />
      <MouseGlow />
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingHowItWorks />
        <LandingStats />
        <LandingDestinations />
        <LandingTestimonials />
        <LandingPricing />
        <LandingFAQ />
        <LandingCTA />
      </main>
      <LandingFooter />
    </div>
  );
}
