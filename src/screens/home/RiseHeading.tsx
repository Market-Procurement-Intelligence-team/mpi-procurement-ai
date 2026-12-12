/**
 * A section heading whose words rise into place, one after another, when it scrolls into view.
 * Shown at once for people who prefer less motion.
 */

import { useRef, type CSSProperties } from "react"
import { useInView, useReducedMotion } from "motion/react"

export default function RiseHeading({ text, className, id, style }: { text: string; className?: string; id?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduced = !!useReducedMotion()
  const shown = inView || reduced
  return (
    <h2 ref={ref} id={id} className={className} style={style} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[0.08em] align-top">
            <span
              className="inline-block"
              style={{
                transform: shown ? "none" : "translateY(105%)",
                transition: "transform .9s cubic-bezier(.2,.7,.2,1)",
                transitionDelay: `${i * 60}ms`,
              }}
            >
              {w}
            </span>
          </span>{" "}
        </span>
      ))}
    </h2>
  )
}
