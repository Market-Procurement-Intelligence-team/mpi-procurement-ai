/**
 * Public home page for signed-out visitors (signed-in people are sent to their own area).
 * Part 1: top bar, hero and the tag strip. The sections the top bar links to come later;
 * their anchors are kept here so the links already land somewhere.
 */

import Hero from "./Hero"
import TagMarquee from "./TagMarquee"
import TopBar from "./TopBar"
import "./home.css"

const LATER = ["how", "ways", "who", "trust", "schemes"]

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-ink">
      <TopBar />
      <main>
        <Hero />
        <TagMarquee />
        {LATER.map((id) => (
          <div key={id} id={id} className="scroll-mt-16" />
        ))}
      </main>
    </div>
  )
}
