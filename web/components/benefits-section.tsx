import { CreditCard, ShieldCheck, TicketCheck } from "lucide-react"

import Image from "next/image"
import bkashLogo from "@/assets/bKash_logo.png"
import nagadLogo from "@/assets/Nagad_logo.png"
import rocketLogo from "@/assets/Rocket_logo.png"

const benefits = [
  {
    title: "Never overbooked",
    description:
      "Confirmed tickets are counted against each train’s available capacity.",
    icon: ShieldCheck,
    proof: "Live capacity checks",
  },
  {
    title: "Secure payments",
    description:
      "Payments go through SSLCommerz and are verified before a booking is confirmed.",
    icon: CreditCard,
    proof: "SSLCommerz checkout",
  },
  {
    title: "Paperless tickets",
    description:
      "Your confirmed booking reference stays in your account for easy access.",
    icon: TicketCheck,
    proof: "Digital booking reference",
  },
]

export default function BenefitsSection() {
  return (
    <section
      className="rb-benefits-section"
      id="how-it-works"
      aria-labelledby="rb-benefits-title"
    >
      <div className="rb-benefits-inner">
        <div className="rb-benefits-heading">
          <h2 id="rb-benefits-title">
            Built so the seat you pay for is the seat you get.
          </h2>
          <p>Three promises behind every booking.</p>
        </div>

        <div className="rb-benefits-grid">
          {benefits.map(({ title, description, icon: Icon, proof }, index) => (
            <article className="rb-benefit" key={title}>
              <div className="rb-benefit-proof">
                <span className="rb-benefit-icon" aria-hidden="true">
                  <Icon size={16} strokeWidth={2} />
                </span>
                {index === 1 ? (
                  <span
                    className="rb-benefit-payment-logos"
                    aria-label={proof}
                  >
                    <Image
                      src={bkashLogo}
                      alt=""
                      width={bkashLogo.width}
                      height={bkashLogo.height}
                    />
                    <Image
                      src={nagadLogo}
                      alt=""
                      width={nagadLogo.width}
                      height={nagadLogo.height}
                    />
                    <Image
                      src={rocketLogo}
                      alt=""
                      width={rocketLogo.width}
                      height={rocketLogo.height}
                    />
                  </span>
                ) : (
                  <span>{proof}</span>
                )}
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
