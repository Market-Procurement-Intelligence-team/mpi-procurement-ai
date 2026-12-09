/**
 * Public home page for signed-out visitors (signed-in people are sent to their own area).
 * Top bar and hero, then "How it works" (#how), then "What you can buy on MPI". The other sections
 * the top bar links to come later; their anchors are kept here so the links already land somewhere.
 */

import Hero from "./Hero"
import HowItWorks from "./HowItWorks"
import QuoteStrip from "./QuoteStrip"
import TopBar from "./TopBar"
import "./home.css"

const LATER = ["ways", "who", "trust", "schemes"]

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-ink">
      <TopBar />
      <main>
        <Hero />
        <HowItWorks />
        <QuoteStrip />
        {LATER.map((id) => (
          <div key={id} id={id} className="scroll-mt-16" />
        ))}
      </main>
    </div>
  )
}
