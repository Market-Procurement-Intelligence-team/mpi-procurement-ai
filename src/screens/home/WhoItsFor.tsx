/**
 * "Who it's for" (#who): startups, suppliers and freelancers, as three rows on a sticky stage.
 * The row that is open follows the scroll (first third: Startups, then Suppliers, then
 * Freelancers), and scrolling back up reverses it. A large outline word slides behind each row,
 * alternating direction. Clicking a row's title scrolls to that row's part of the track.
 * Every point is something the app does today. Reduced motion: no sliding words, no easing.
 */

import { useRef, useState } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { Columns2, CreditCard, FileText, Lock, MessageSquare, Plus, Target, TrendingUp, UserRound, type LucideIcon } from "lucide-react"
import RiseHeading from "./RiseHeading"

const GRADIENT = "linear-gradient(100deg, #F09A47, #EC8D49 45%, #DB4230 80%, #F09A47)"

const ROWS: { name: string; points: { icon: LucideIcon; title: string; text: string }[] }[] = [
  {
    name: "Startups",
    points: [
      { icon: MessageSquare, title: "Post one request", text: "Say what you need, by typing or by voice. MPI reads it and finds matching suppliers." },
      { icon: Columns2, title: "Compare side by side", text: "See every offer together, ask for a better price, and pick the best one." },
      { icon: Lock, title: "Your budget stays private", text: "Suppliers never see what you planned to spend." },
    ],
  },
  {
    name: "Suppliers",
    points: [
      { icon: Target, title: "Requests that fit you", text: "Get only the requests that match what you make or do, checked by MPI first." },
      { icon: TrendingUp, title: "A price guide while you quote", text: "See a suggested price range before you send your offer." },
      { icon: CreditCard, title: "Clear payment terms", text: "Know up front how you get paid, for example 30% before work and 70% on delivery." },
    ],
  },
  {
    name: "Freelancers",
    points: [
      { icon: UserRound, title: "A profile that sells you", text: "Show your skills and past work, reviewed by MPI." },
      { icon: FileText, title: "Send proposals", text: "Get project briefs from startups and reply with your proposal." },
      { icon: CreditCard, title: "Paid by milestone", text: "Work in milestones and get paid as each one is accepted." },
    ],
  },
]

function OutlineWord({ word, p, dir, still }: { word: string; p: MotionValue<number>; dir: number; still: boolean }) {
  const x = useTransform(p, [0, 1], still ? ["0%", "0%"] : [`${15 * dir}%`, `${-15 * dir}%`])
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap font-display font-bold leading-none"
      style={{
        x,
        y: "-50%",
        fontSize: "clamp(90px, 11vw, 170px)",
        letterSpacing: "-0.04em",
        color: "transparent",
        WebkitTextStroke: "1px rgba(21,35,61,.09)",
      }}
    >
      {Array(4).fill(word).join(" · ")}
    </motion.div>
  )
}

export default function WhoItsFor() {
  const reduced = !!useReducedMotion()
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] })
  const [open, setOpen] = useState(0)
  useMotionValueEvent(p, "change", (v) => {
    const next = Math.min(ROWS.length - 1, Math.floor(v * ROWS.length))
    setOpen((o) => (o === next ? o : next))
  })

  const goTo = (i: number) => {
    const el = track.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + ((i + 0.5) / ROWS.length) * span, behavior: reduced ? "auto" : "smooth" })
  }

  return (
    <section ref={track} id="who" aria-labelledby="who-h" className="relative scroll-mt-16 bg-[#F7F8FA] text-navy" style={{ height: "340vh" }}>
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden px-[6vw] pt-16">
        <p className="flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">
          <span className="h-[2px] w-[22px] rounded-full" style={{ backgroundImage: GRADIENT }} />
          Who it's for
        </p>
        <RiseHeading
          id="who-h"
          text="One place for the people who buy, sell and build"
          className="mt-3.5 max-w-[820px] font-display font-bold leading-[1.15] tracking-[-0.02em]"
          style={{ fontSize: "clamp(28px, 3vw, 42px)" }}
        />

        <div className="mt-8 border-t border-[#DDE2EA] max-[640px]:mt-6">
          {ROWS.map((row, i) => {
            const isOpen = open === i
            return (
              <div key={row.name} className="relative overflow-hidden border-b border-[#DDE2EA]">
                <OutlineWord word={row.name} p={p} dir={i % 2 ? -1 : 1} still={reduced} />
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-expanded={isOpen}
                  className="group relative grid w-full grid-cols-[70px_1fr_auto] items-center py-[22px] text-left max-[640px]:grid-cols-[40px_1fr_auto] max-[640px]:py-4"
                >
                  <span className="text-[13px] tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    className="font-display font-bold tracking-[-0.02em] transition-transform duration-500 group-hover:translate-x-3.5"
                    style={{ fontSize: "clamp(26px, 2.8vw, 40px)" }}
                  >
                    {row.name}
                  </span>
                  <span
                    className={`grid size-[46px] place-items-center rounded-full border transition-[transform,background-color,border-color] duration-500 max-[640px]:size-10 ${
                      isOpen ? "rotate-45 border-navy bg-navy text-white" : "border-[#C9D0DB] text-navy"
                    }`}
                  >
                    <Plus size={18} strokeWidth={2} />
                  </span>
                </button>
                <div
                  className="relative grid grid-cols-[70px_1fr_1fr_1fr] gap-7 overflow-hidden max-[820px]:grid-cols-1 max-[820px]:gap-3"
                  style={{ maxHeight: isOpen ? 420 : 0, transition: reduced ? "none" : "max-height .7s cubic-bezier(.2,.7,.2,1)" }}
                >
                  <span className="max-[820px]:hidden" />
                  {row.points.map((pt, k) => (
                    <div
                      key={pt.title}
                      className="pb-[30px] max-[820px]:flex max-[820px]:gap-3 max-[820px]:pb-1 max-[820px]:last:pb-5"
                      style={{
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "none" : "translateY(16px)",
                        transition: reduced ? "none" : `opacity .5s ${isOpen ? k * 0.08 + 0.1 : 0}s, transform .5s ${isOpen ? k * 0.08 + 0.1 : 0}s`,
                      }}
                    >
                      <div className="mb-3.5 grid size-10 shrink-0 place-items-center rounded-[10px] border border-[#E3E7EE] bg-white max-[820px]:mb-0 max-[820px]:size-9">
                        <pt.icon size={19} strokeWidth={1.8} />
                      </div>
                      <div>
                        <h3 className="mb-1.5 text-[17px] font-bold max-[820px]:mb-0.5 max-[820px]:text-[15.5px]">{pt.title}</h3>
                        <p className="text-[15px] leading-[1.55] text-muted max-[820px]:text-[14px] max-[820px]:leading-snug">{pt.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 h-[2px] overflow-hidden rounded-full bg-[#DDE2EA]" aria-hidden="true">
          <motion.div className="h-full origin-left" style={{ scaleX: p, backgroundImage: GRADIENT }} />
        </div>
      </div>
    </section>
  )
}
