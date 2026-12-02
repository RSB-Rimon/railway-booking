import HeroSection from "@/components/hero-section"
import BenefitsSection from "@/components/benefits-section"
import Navbar from "@/components/navbar"

export default function Page() {
  return (
    <div className="rb-page">
      <Navbar />
      <main>
        <HeroSection />
        <BenefitsSection />
      </main>
    </div>
  )
}
