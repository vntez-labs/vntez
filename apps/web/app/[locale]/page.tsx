import { LandingMotion } from "@/features/marketing/ui/motion-primitives"
import { Hero } from "@/features/marketing/ui/hero"
import { ShowcaseCloud } from "@/features/marketing/ui/showcase-cloud"
import { ShowcaseBusiness } from "@/features/marketing/ui/showcase-business"
import { ShowcaseProducts } from "@/features/marketing/ui/showcase-products"
import { ShowcaseServices } from "@/features/marketing/ui/showcase-services"
import { CredibilityStrip } from "@/features/marketing/ui/credibility-strip"
import { AboutSection } from "@/features/marketing/ui/about-section"
import { PreFooterCta } from "@/features/marketing/ui/pre-footer-cta"

export default function Page() {
  return (
    <LandingMotion>
      <main>
        <Hero />
        <ShowcaseCloud />
        <ShowcaseBusiness />
        <ShowcaseProducts />
        <ShowcaseServices />
        <CredibilityStrip />
        <AboutSection />
        <PreFooterCta />
      </main>
    </LandingMotion>
  )
}
