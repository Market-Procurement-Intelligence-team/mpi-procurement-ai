/**
 * Home page "How it works" (#how): a scroll story. A tall section with a sticky panel; scroll
 * progress (lightly smoothed) drives the five steps on the left and the stage on the right,
 * forwards and backwards. Phones show the stage with only the active step under it.
 * Reduced motion: no scroll driving, all five steps as a list and the stage at the approval step.
 */

import { useRef, useState } from "react"
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import HowStage from "./HowStage"
import useMedia from "./useMedia"

const STEPS = [
  { title: "Tell us what you need", text: "Type it or say it in Hindi. AI fills in the request, and your budget stays hidden." },
  { title: "AI finds the best matches", text: "Checked suppliers are scored out of 100 on price, quality, delivery and location." },
  { title: "MPI approves who is invited", text: "A person at MPI checks every match before any supplier sees your request." },
  { title: "Agree a fair price", text: "Up to three offers, each open for 24 hours, with a price guide to help you." },
  { title: "Track the order to your door", text: "Pay 30% before work and 70% on delivery, with all three invoices in one place." },
]

/** Where the stage rests for people who prefer less motion: matches approved, stamps landed. */
const STILL_PROGRESS = 0.58

function Heading({ small }: { small?: boolean }) {
  return (
    <>
      <h2
        className="font-display font-bold text-navy"
        style={{ fontSize: small ? "clamp(22px, 6vw, 28px)" : "clamp(26px, 2.6vw, 38px)", lineHeight: 1.15, letterSpacing: "-0.02em" }}
      >
        From request to delivery, MPI is with you at every step
      </h2>
      <p className={`${small ? "mt-2 text-[14px]" : "mt-4 text-[15px]"} leading-relaxed text-muted`}>
        Keep scrolling to watch one order go through. The supplier names and prices are samples.
      </p>
    </>
  )
}

function Dot({ n, state }: { n: number; state: "done" | "active" | "next" }) {
  const look =
    state === "done"
      ? "border-orange bg-orange text-navy"
      : state === "active"
        ? "border-navy bg-navy text-white"
        : "border-[#CBD2DC] bg-white text-muted"
  return (
    <span
      className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-bold transition-colors duration-300 ${look}`}
    >
      {n}
    </span>
  )
}

/** The five steps with a rail whose orange→red fill follows the scroll. */
function StepList({ p, active, still }: { p?: MotionValue<number>; active: number; still?: boolean }) {
  const zero = useMotionValue(0)
  const fill = useTransform(p ?? zero, [0, 0.8], [0, 1])
  return (
    <ol className="relative mt-10 space-y-6">
      {!still && (
        <>
          <span aria-hidden="true" className="absolute bottom-[14px] left-[13px] top-[14px] w-0.5 bg-[#E3E7EE]" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: fill }}
            className="absolute bottom-[14px] left-[13px] top-[14px] w-0.5 origin-top bg-gradient-to-b from-[#F09A47] to-[#DB4230]"
          />
        </>
      )}
      {STEPS.map((s, i) => {
        const state = still ? "active" : i < active ? "done" : i === active ? "active" : "next"
        return (
          <li
            key={s.title}
            className={`flex gap-4 transition-opacity duration-300 ${still || i === active ? "opacity-100" : "opacity-45"}`}
            aria-current={!still && i === active ? "step" : undefined}
          >
            <Dot n={i + 1} state={state} />
            <div className="pt-0.5">
              <h3 className="text-[17px] font-bold leading-snug text-navy">{s.title}</h3>
              <p className="mt-1 max-w-[440px] text-[15px] leading-relaxed text-muted">{s.text}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Phones: only the active step, under the stage. */
function ActiveStep({ active }: { active: number }) {
  const s = STEPS[active]
  return (
    <div className="mt-4 flex gap-3" aria-live="polite">
      <Dot n={active + 1} state="active" />
      <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="pt-0.5">
        <h3 className="text-[17px] font-bold leading-snug text-navy">{s.title}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.text}</p>
      </motion.div>
    </div>
  )
}

function StillVersion({ narrow }: { narrow: boolean }) {
  const still = useMotionValue(STILL_PROGRESS)
  return (
    <section id="how" className="scroll-mt-16 bg-white px-[max(4vw,16px)] py-20 text-navy">
      <div className={narrow ? "" : "flex items-start gap-[5vw]"}>
        <div className={narrow ? "" : "w-[40%] shrink-0"}>
          <Heading small={narrow} />
          <StepList active={0} still />
        </div>
        <div className={narrow ? "mt-10" : "min-w-0 flex-1"}>
          <HowStage p={still} reserve={170} />
        </div>
      </div>
    </section>
  )
}

export default function HowItWorks() {
  const reduced = !!useReducedMotion()
  const narrow = useMedia("(max-width: 859px)")
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.0005 })
  const [active, setActive] = useState(0)
  useMotionValueEvent(p, "change", (v) => setActive(Math.max(0, Math.min(STEPS.length - 1, Math.floor(v * STEPS.length)))))

  if (reduced) return <StillVersion narrow={narrow} />

  return (
    <section ref={ref} id="how" className="relative h-[380vh] bg-white text-navy min-[860px]:h-[450vh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden px-[max(4vw,16px)] pt-16">
        {narrow ? (
          <div className="w-full">
            <Heading small />
            <div className="mt-5">
              <HowStage p={p} reserve={360} />
            </div>
            <ActiveStep active={active} />
          </div>
        ) : (
          <div className="flex w-full items-center gap-[5vw]">
            <div className="w-[40%] shrink-0">
              <Heading />
              <StepList p={p} active={active} />
            </div>
            <div className="min-w-0 flex-1">
              <HowStage p={p} reserve={170} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
