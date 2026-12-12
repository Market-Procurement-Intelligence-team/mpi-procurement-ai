/**
 * Public home page for signed-out visitors (signed-in people are sent to their own area).
 * Top bar and hero, then "How it works" (#how), "What you can buy on MPI" (#ways), "MPI in numbers"
 * and "Who it's for" (#who). A soft cursor light follows the mouse over the whole page. The other sections
 * the top bar links to come later; their anchors are kept here so the links already land somewhere.
 */

import CursorLight from "./CursorLight"
import Hero from "./Hero"
import HowItWorks from "./HowItWorks"
import Numbers from "./Numbers"
import QuoteStrip from "./QuoteStrip"
import TopBar from "./TopBar"
import WhoItsFor from "./WhoItsFor"
import "./home.css"

const LATER = ["trust", "schemes"]

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-ink">
      <CursorLight />
      <TopBar />
      <main>
        <Hero />
        <HowItWorks />
        <QuoteStrip />
        <Numbers />
        <WhoItsFor />
        {LATER.map((id) => (
          <div key={id} id={id} className="scroll-mt-16" />
        ))}
      </main>
    </div>
  )
}
