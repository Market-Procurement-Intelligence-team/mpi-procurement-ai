/**
 * "MPI in numbers": four plain facts about how MPI works (no customer stats). The numbers count up
 * once when they scroll into view, and a short gradient line grows under each.
 * 100 = the catalogue's items today (9 groups, 100 items, see the catalogue migrations).
 * 3 and 24h = price offers per quote, each open for 24 hours (see the money engine migration).
 */

import { useEffect, useRef, useState } from "react"
import { useInView, useReducedMotion } from "motion/react"
import RiseHeading from "./RiseHeading"

const GRADIENT = "linear-gradient(100deg, #F09A47, #EC8D49 45%, #DB4230 80%, #F09A47)"

const FACTS = [
  { to: 100, label: "goods and services you can request today" },
  { to: 1, label: "request is all it takes to reach matched suppliers" },
  { to: 3, label: "rounds of price talk, so offers stay quick and fair" },
  { to: 24, suffix: "h", label: "for each offer, so prices are always fresh" },
]

function Fact({ to, suffix, label }: { to: number; suffix?: string; label: string }) {
  const reduced = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduced) {
      setN(to)
      return
    }
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1600)
      setN(Math.round(to * (1 - (1 - k) ** 4)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduced, to])

  return (
    <div ref={ref} className="pb-2.5 pr-7 pt-[34px] min-[821px]:mr-7 min-[821px]:border-r min-[821px]:border-[#E3E7EE] min-[821px]:last:mr-0 min-[821px]:last:border-r-0">
      <div
        className="font-display font-bold leading-none text-navy tabular-nums"
        style={{ fontSize: "clamp(48px, 5.4vw, 80px)", letterSpacing: "-0.04em" }}
        aria-label={`${to}${suffix ?? ""}`}
      >
        {n}
        {suffix && <small className="ml-1 text-[0.45em] font-semibold text-muted">{suffix}</small>}
      </div>
      <div
        className="my-4 h-[3px] rounded-full"
        style={{
          width: inView ? 56 : 0,
          backgroundImage: GRADIENT,
          transition: reduced ? "none" : "width 1.2s cubic-bezier(.2,.7,.2,1) .3s",
        }}
      />
      <p className="max-w-[240px] text-[16px] leading-normal text-muted">{label}</p>
    </div>
  )
}

export default function Numbers() {
  return (
    <section aria-labelledby="numbers-h" className="bg-white px-[6vw] py-[120px] text-navy max-[640px]:py-20">
      <p className="flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">
        <span className="h-[2px] w-[22px] rounded-full" style={{ backgroundImage: GRADIENT }} />
        MPI in numbers
      </p>
      <RiseHeading
        id="numbers-h"
        text="Built to make buying simple, fair and fast"
        className="mt-3.5 max-w-[820px] font-display font-bold leading-[1.15] tracking-[-0.02em]"
        style={{ fontSize: "clamp(28px, 3vw, 42px)" }}
      />
      <div className="mt-14 grid grid-cols-4 border-t border-[#E3E7EE] max-[820px]:grid-cols-2">
        {FACTS.map((f) => (
          <Fact key={f.label} {...f} />
        ))}
      </div>
    </section>
  )
}
