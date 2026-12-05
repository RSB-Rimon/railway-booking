import Image from "next/image"

import bkashLogo from "@/assets/bKash_logo.png"
import heroImage from "@/assets/Hero.png"
import nagadLogo from "@/assets/Nagad_logo.png"
import rocketLogo from "@/assets/Rocket_logo.png"
import TrainSearchForm from "@/components/train-search-form"

export default function HeroSection() {
  return (
    <section className="rb-hero-section" id="home" aria-labelledby="rb-hero-title">
      <div className="rb-hero-backdrop">
        <div className="rb-hero-background" aria-hidden="true">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="rb-hero-inner">
          <div className="rb-hero-copy">
            <h1 id="rb-hero-title">
              Book your Bangladesh train seat in minutes.
            </h1>
            <p className="rb-hero-description">
              Compare Intercity routes and dates, then pay securely without
              waiting at the counter.
            </p>
            <div
              className="rb-payment-methods"
              role="group"
              aria-label="Payment methods"
            >
              <span>Pay with</span>
              <Image
                src={bkashLogo}
                alt="bKash"
                width={bkashLogo.width}
                height={bkashLogo.height}
              />
              <Image
                src={nagadLogo}
                alt="Nagad"
                width={nagadLogo.width}
                height={nagadLogo.height}
              />
              <Image
                src={rocketLogo}
                alt="Rocket"
                width={rocketLogo.width}
                height={rocketLogo.height}
              />
            </div>
          </div>
        </div>
      </div>

      <TrainSearchForm id="booking-search" searchHref="/search" />
    </section>
  )
}
