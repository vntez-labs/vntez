import { Hero } from "@/components/landing/hero"
import { ShowcaseCloud } from "@/components/landing/showcase-cloud"
import { ShowcaseBusiness } from "@/components/landing/showcase-business"
import { ShowcaseProducts } from "@/components/landing/showcase-products"
import { ShowcaseServices } from "@/components/landing/showcase-services"
import { CredibilityStrip } from "@/components/landing/credibility-strip"
import { AboutSection } from "@/components/landing/about-section"
import { PreFooterCta } from "@/components/landing/pre-footer-cta"

export default function Page() {
  return (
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
  )
}
