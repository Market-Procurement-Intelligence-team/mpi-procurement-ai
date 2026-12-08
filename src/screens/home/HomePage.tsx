/**
 * Public home page for signed-out visitors (signed-in people are sent to their own area).
 * Part 1: top bar, hero and the tag strip. Part 2: "How it works" (#how). The other sections
 * the top bar links to come later; their anchors are kept here so the links already land somewhere.
 */

import Hero from "./Hero"
import HowItWorks from "./HowItWorks"
import TagMarquee from "./TagMarquee"
import TopBar from "./TopBar"
import "./home.css"

const LATER = ["ways", "who", "trust", "schemes"]

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-ink">
      <TopBar />
      <main>
        <Hero />
        <TagMarquee />
        <HowItWorks />
        {LATER.map((id) => (
          <div key={id} id={id} className="scroll-mt-16" />
        ))}
      </main>
    </div>
  )
}
