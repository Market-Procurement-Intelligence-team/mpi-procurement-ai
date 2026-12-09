/**
 * Section under the hero, on the hero's own ink background: "What you can buy on MPI".
 * A tall track with a sticky full-screen stage. As you scroll, one category at a time rises in
 * (with a short example line under it), holds, and leaves upwards as the next one arrives.
 * After the last one, an ending block ("All of it, in one place.") with a Get started button.
 * A counter and a thin progress bar show where you are. Everything is derived from the scroll,
 * so it plays forwards and backwards. Reduced motion: no blur and no smoothing.
 */

import { useRef, useState } from "react"
import { Link } from "react-router"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"

const ITEMS = [
  { name: "Packaging", eg: "Boxes, labels, pouches" },
  { name: "Raw materials", eg: "Metals, plastics, chemicals" },
  { name: "Electronic parts", eg: "Sensors, PCBs, cables" },
  { name: "Printing", eg: "Brochures, cards, signage" },
  { name: "Textiles", eg: "Fabric, uniforms, bags" },
  { name: "IT and websites", eg: "Websites, apps, hosting" },
  { name: "Digital marketing", eg: "Ads, SEO, social media" },
  { name: "Legal and compliance", eg: "Contracts, registrations, filings" },
  { name: "Accounting", eg: "Bookkeeping, GST, payroll" },
  { name: "Design and branding", eg: "Logos, packaging design, decks" },
  { name: "Prototyping", eg: "3D printing, samples, moulds" },
  { name: "Freelance developers", eg: "Web, mobile, AI" },
]
const N = ITEMS.length
const GRADIENT = "linear-gradient(90deg, #F09A47, #EC8D49 50%, #DB4230)"
const gradientText = { backgroundImage: GRADIENT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } as const

/** Cubic in-out. */
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function Word({ x, i, still }: { x: MotionValue<number>; i: number; still: boolean }) {
  const at = [i, i + 0.3, i + 0.7, i + 1]
  const opacity = useTransform(x, at, [0, 1, 1, 0], { ease: inOut })
  const y = useTransform(x, at, [40, 0, 0, -40], { ease: inOut })
  const scale = useTransform(x, at, [0.96, 1, 1, 1], { ease: inOut })
  const blur = useTransform(x, at, [10, 0, 0, 10], { ease: inOut })
  const filter = useTransform(blur, (b) => (still ? "none" : `blur(${b.toFixed(2)}px)`))
  return (
    <motion.span
      className="absolute inset-0 flex items-center justify-center text-balance px-2 max-[639px]:leading-[1.05] min-[640px]:whitespace-nowrap"
      style={{ opacity, y, scale, filter }}
    >
      <span style={gradientText}>{ITEMS[i].name}</span>
    </motion.span>
  )
}

function Example({ x, i }: { x: MotionValue<number>; i: number }) {
  const at = [i + 0.12, i + 0.27, i + 0.68, i + 0.8]
  const opacity = useTransform(x, at, [0, 1, 1, 0])
  const y = useTransform(x, at, [8, 0, 0, -8])
  return (
    <motion.span className="absolute inset-0 text-center" style={{ opacity, y }}>
      {ITEMS[i].eg}
    </motion.span>
  )
}

export default function QuoteStrip() {
  const reduced = !!useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.0005 })
  const p = reduced ? scrollYProgress : smooth
  const x = useTransform(p, (v) => v * (N + 1.2))

  // Ending: the stack fades out, the closing block rises in.
  const end = useTransform(x, [N + 0.05, N + 0.55], [0, 1])
  const stackOpacity = useTransform(end, (e) => 1 - e)
  const endY = useTransform(end, [0, 1], [24, 0])
  const endPointer = useTransform(end, (e) => (e > 0.5 ? "auto" : "none"))

  // Counter: which category is showing, or Done.
  const [count, setCount] = useState("01")
  useMotionValueEvent(x, "change", (v) => {
    const next = v > N + 0.05 ? "Done" : String(Math.min(N, Math.max(1, Math.floor(v) + 1))).padStart(2, "0")
    setCount((c) => (c === next ? c : next))
  })

  return (
    <section
      ref={ref}
      aria-label="What you can buy on MPI"
      className="relative bg-ink text-white"
      style={{ height: `calc(${N + 1.6} * 70vh + 100vh)` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* soft glow behind the centre */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 size-[min(900px,120vw)] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(240,154,71,.14) 0%, rgba(240,154,71,.05) 35%, rgba(240,154,71,0) 65%)" }}
        />

        {/* The rotating category */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center px-[max(4vw,16px)] text-center"
          style={{ opacity: stackOpacity }}
        >
          <p className="text-[12.5px] font-semibold uppercase tracking-[0.16em] text-[#8C97A8]">What you can buy on MPI</p>
          <p
            className="mt-4 font-display font-semibold text-white/[0.88]"
            style={{ fontSize: "clamp(30px, 3.4vw, 48px)", letterSpacing: "-0.02em", lineHeight: 1.15 }}
          >
            Get fair quotes for
          </p>
          <div
            className="relative mt-1 w-full font-display font-bold max-[639px]:h-[2.3em] min-[640px]:h-[1.35em]"
            style={{ fontSize: "clamp(40px, 6.4vw, 92px)", letterSpacing: "-0.03em", lineHeight: 1.1 }}
            aria-live="off"
          >
            {ITEMS.map((it, i) => (
              <Word key={it.name} x={x} i={i} still={reduced} />
            ))}
          </div>
          <div className="relative mt-2 h-7 w-full text-[18px] text-[#a3adba]">
            {ITEMS.map((it, i) => (
              <Example key={it.name} x={x} i={i} />
            ))}
          </div>
          <span className="sr-only">
            {ITEMS.map((it) => `${it.name}: ${it.eg}.`).join(" ")}
          </span>
        </motion.div>

        {/* Ending */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center px-[max(4vw,16px)] text-center"
          style={{ opacity: end, y: endY, pointerEvents: endPointer }}
        >
          <p className="text-[12.5px] font-semibold uppercase tracking-[0.16em] text-[#8C97A8]">One request. Many suppliers.</p>
          <h2
            className="mt-4 font-display font-bold text-white"
            style={{ fontSize: "clamp(34px, 4vw, 56px)", letterSpacing: "-0.02em", lineHeight: 1.1 }}
          >
            All of it, <span style={gradientText}>in one place.</span>
          </h2>
          <p className="mt-4 max-w-[560px] text-[18px] leading-relaxed text-[#a3adba]">
            You post what you need. MPI finds the suppliers and gets you fair quotes.
          </p>
          <Link to="/signup" className="btn-gradient mt-8 rounded-lg px-6 py-3 text-[15px] font-semibold text-navy">
            Get started
          </Link>
        </motion.div>

        {/* Where you are */}
        <div className="absolute bottom-10 right-[6vw] text-[13px] tabular-nums text-[#8C97A8]" aria-hidden="true">
          {count === "Done" ? "Done" : `${count} / ${String(N).padStart(2, "0")}`}
        </div>
        <div className="absolute bottom-7 left-[6vw] right-[6vw] h-[2px] overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <motion.div className="h-full origin-left" style={{ scaleX: p, backgroundImage: GRADIENT }} />
        </div>
      </div>

      {/* Brand line: the end of the dark part */}
      <div aria-hidden="true" className="accent-line absolute inset-x-0 bottom-0 h-[2px]" />
    </section>
  )
}
