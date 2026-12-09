/**
 * The "How it works" stage: one sample order played out in five scenes, all driven by a single
 * progress value (0 → 1). Every position, opacity and number is derived from it, so the story
 * plays forwards and backwards with the scroll. Built at a fixed 600 × 480 and scaled to fit.
 * Supplier numbers and prices are samples.
 */

import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useTransform, type MotionValue } from "motion/react"
import { Check, Clock, FileText, Lock, Mic } from "lucide-react"
import swirl from "../../assets/brand/mpi-swirl-dark.webp"

export const STAGE_W = 600
export const STAGE_H = 480

type P = MotionValue<number>

/** 0 → 1 between a and b (clamped). */
function useRamp(p: P, a: number, b: number) {
  return useTransform(p, [a, b], [0, 1])
}
/** Fades in over [a, b] and, if given, out over [c, d]. */
function useFade(p: P, a: number, b: number, c?: number, d?: number) {
  return useTransform(p, c === undefined ? [a, b] : [a, b, c, d as number], c === undefined ? [0, 1] : [0, 1, 1, 0])
}

const money = (v: number) => `₹${v.toFixed(2)}`

/* ---------- Scene 1: the request ---------- */

function Field({ p, at, label, children }: { p: P; at: number; label: string; children: ReactNode }) {
  const t = useRamp(p, at, at + 0.03)
  const clipPath = useTransform(t, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`)
  return (
    <motion.div style={{ clipPath }} className="border-t border-[#E3E7EE] pt-2">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted">{label}</div>
      <div className="mt-0.5 text-[14px] font-semibold text-navy">{children}</div>
    </motion.div>
  )
}

function RequestCard({ p }: { p: P }) {
  const opacity = useFade(p, -0.02, 0, 0.8, 0.83)
  const voice = useFade(p, 0.015, 0.035)
  return (
    <motion.div
      style={{ opacity }}
      className="absolute left-6 top-[54px] w-[250px] rounded-2xl border border-[#E3E7EE] bg-white p-4 shadow-[0_10px_30px_-12px_rgba(21,35,61,.18)]"
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-[15px] font-bold text-navy">New request</span>
        <span className="rounded-full bg-navy-tint px-2 py-0.5 text-[11px] font-semibold text-navy">Goods</span>
      </div>
      <motion.div style={{ opacity: voice }} className="mt-3 flex items-center gap-2 rounded-lg bg-orange-tint px-2.5 py-2 text-[12px] font-medium text-navy">
        <Mic className="size-3.5 shrink-0" aria-hidden="true" />
        Said in हिन्दी, AI filled it in
      </motion.div>
      <div className="mt-3 space-y-2.5">
        <Field p={p} at={0.04} label="Item">Printed 3-ply boxes</Field>
        <Field p={p} at={0.065} label="Quantity">500 boxes</Field>
        <Field p={p} at={0.09} label="Deliver to">Pune, Maharashtra</Field>
        <Field p={p} at={0.115} label="Needed by">20 December</Field>
        <Field p={p} at={0.14} label="Budget">
          <span className="tracking-[0.12em]">₹ • • • • •</span>
          <span className="mt-1 flex items-center gap-1 text-[11px] font-medium tracking-normal text-muted">
            <Lock className="size-3" aria-hidden="true" />
            Only you and MPI see this
          </span>
        </Field>
      </div>
    </motion.div>
  )
}

/* ---------- Scenes 2 and 3: matching and approval ---------- */

const HUB = { x: 322, y: 240, r: 32 }
const CARD = { x: 406, w: 170, h: 58, gap: 10 }
const SUPPLIERS = [
  { id: "010", score: 92 },
  { id: "027", score: 87 },
  { id: "004", score: 81 },
  { id: "031", score: 64 },
  { id: "019", score: 58 },
]
const cardTop = (i: number) => HUB.y - (SUPPLIERS.length * CARD.h + (SUPPLIERS.length - 1) * CARD.gap) / 2 + i * (CARD.h + CARD.gap)
const SCENE_OUT: [number, number] = [0.6, 0.64]

function Line({ p, i }: { p: P; i: number }) {
  const cy = cardTop(i) + CARD.h / 2
  const x0 = HUB.x + HUB.r
  const draw = useRamp(p, 0.22 + i * 0.02, 0.3 + i * 0.02)
  const kept = i < 3
  const opacity = useTransform(p, [0.2, 0.22, 0.42, 0.46, SCENE_OUT[0], SCENE_OUT[1]], [0, 1, 1, kept ? 1 : 0.15, kept ? 1 : 0.15, 0])
  return (
    <motion.path
      d={`M ${x0} ${HUB.y} C ${x0 + 30} ${HUB.y}, ${CARD.x - 30} ${cy}, ${CARD.x} ${cy}`}
      fill="none"
      stroke="url(#how-line)"
      strokeWidth={2}
      strokeLinecap="round"
      style={{ pathLength: draw, opacity }}
    />
  )
}

function Supplier({ p, i }: { p: P; i: number }) {
  const { id, score } = SUPPLIERS[i]
  const kept = i < 3
  const a = 0.22 + i * 0.025
  const enter = useRamp(p, a, a + 0.06)
  const x = useTransform(enter, [0, 1], [30, 0])
  const opacity = useTransform(p, [a, a + 0.06, 0.42, 0.46, SCENE_OUT[0], SCENE_OUT[1]], [0, 1, 1, kept ? 1 : 0.35, kept ? 1 : 0.35, 0])
  const count = useRamp(p, 0.26 + i * 0.02, 0.36)
  const shown = useTransform(count, (v) => Math.round(v * score))
  const bar = useTransform(count, (v) => v * (score / 100))
  const border = useFade(p, 0.43 + i * 0.03, 0.46 + i * 0.03)
  const stamp = useRamp(p, 0.46 + i * 0.03, 0.5 + i * 0.03)
  const stampScale = useTransform(stamp, [0, 1], [2, 1])
  const stampRotate = useTransform(stamp, [0, 1], [-18, -6])
  return (
    <motion.div style={{ x, opacity, left: CARD.x, top: cardTop(i), width: CARD.w, height: CARD.h }} className="absolute">
      {kept && (
        <motion.div
          aria-hidden="true"
          style={{ opacity: border, background: "linear-gradient(120deg, #F09A47, #EC8D49 50%, #DB4230)" }}
          className="absolute -inset-[2px] rounded-[14px]"
        />
      )}
      <div className="relative flex h-full flex-col justify-center rounded-xl border border-[#E3E7EE] bg-white px-3">
        <div className="text-[11px] font-semibold text-navy">MPI Verified Supplier #{id}</div>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-tint">
            <motion.div style={{ scaleX: bar }} className="h-full origin-left rounded-full bg-gradient-to-r from-navy to-[#EC8D49]" />
          </div>
          <span className="w-[46px] text-right text-[11px] font-semibold tabular-nums text-navy">
            <motion.span>{shown}</motion.span>
            <span className="text-muted">/100</span>
          </span>
        </div>
      </div>
      {kept && (
        <motion.div
          style={{ opacity: stamp, scale: stampScale, rotate: stampRotate }}
          className="absolute -right-2 -top-2 flex items-center gap-1 rounded-md bg-navy px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-md"
        >
          <Check className="size-3" aria-hidden="true" />
          Approved by MPI
        </motion.div>
      )}
    </motion.div>
  )
}

function Matching({ p }: { p: P }) {
  const hub = useRamp(p, 0.2, 0.25)
  const hubScale = useTransform(hub, [0, 1], [0.6, 1])
  const hubOpacity = useTransform(p, [0.2, 0.25, SCENE_OUT[0], SCENE_OUT[1]], [0, 1, 1, 0])
  const feed = useRamp(p, 0.2, 0.23)
  return (
    <>
      <svg className="pointer-events-none absolute inset-0" width={STAGE_W} height={STAGE_H} aria-hidden="true">
        <defs>
          <linearGradient id="how-line" gradientUnits="userSpaceOnUse" x1={HUB.x} y1="0" x2={CARD.x} y2="0">
            <stop offset="0" stopColor="#15233D" />
            <stop offset="0.6" stopColor="#F09A47" />
            <stop offset="1" stopColor="#DB4230" />
          </linearGradient>
        </defs>
        <motion.path
          d={`M 274 ${HUB.y} L ${HUB.x - HUB.r} ${HUB.y}`}
          stroke="#15233D"
          strokeWidth={2}
          strokeLinecap="round"
          style={{ pathLength: feed, opacity: hubOpacity }}
        />
        {SUPPLIERS.map((s, i) => (
          <Line key={s.id} p={p} i={i} />
        ))}
      </svg>
      <motion.div
        style={{ opacity: hubOpacity, scale: hubScale, left: HUB.x - HUB.r, top: HUB.y - HUB.r, width: HUB.r * 2, height: HUB.r * 2 }}
        className="absolute flex items-center justify-center rounded-full bg-ink shadow-[0_8px_24px_-8px_rgba(15,23,40,.5)]"
      >
        <img src={swirl} alt="" className="w-9" style={{ mixBlendMode: "lighten" }} />
        <span className="absolute top-full mt-1.5 whitespace-nowrap text-[11px] font-semibold text-navy">AI matching</span>
      </motion.div>
      {SUPPLIERS.map((s, i) => (
        <Supplier key={s.id} p={p} i={i} />
      ))}
    </>
  )
}

/* ---------- Scene 4: price talks ---------- */

const OFFERS = [
  { label: "First quote", price: 38, width: 1 },
  { label: "Offer 2", price: 35.5, width: 0.93 },
  { label: "Offer 3", price: 33.5, width: 0.88, hot: true },
]

function OfferRow({ p, i }: { p: P; i: number }) {
  const { label, price, width, hot } = OFFERS[i]
  const t = useRamp(p, 0.66 + i * 0.03, 0.69 + i * 0.03)
  const y = useTransform(t, [0, 1], [8, 0])
  const bar = useTransform(t, (v) => v * width)
  return (
    <motion.div style={{ opacity: t, y }}>
      <div className="flex items-baseline justify-between text-[12px]">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums text-navy">{money(price)}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-navy-tint">
        <motion.div
          style={{ scaleX: bar }}
          className={`h-full origin-left rounded-full ${hot ? "bg-gradient-to-r from-[#F09A47] to-[#EC8D49]" : "bg-navy/70"}`}
        />
      </div>
    </motion.div>
  )
}

function PriceCard({ p }: { p: P }) {
  const opacity = useFade(p, 0.63, 0.67, 0.8, 0.83)
  const price = useTransform(p, [0.66, 0.76], [38, 33.5])
  const priceText = useTransform(price, money)
  const agreed = useRamp(p, 0.76, 0.785)
  const agreedScale = useTransform(agreed, [0, 1], [0.6, 1])
  return (
    <motion.div
      style={{ opacity }}
      className="absolute left-[300px] top-[54px] w-[276px] rounded-2xl border border-[#E3E7EE] bg-white p-4 shadow-[0_10px_30px_-12px_rgba(21,35,61,.18)]"
    >
      <div className="font-display text-[14px] font-bold text-navy">Price talks with Supplier #010</div>
      <div className="mt-1 flex items-center gap-1 text-[12px] text-muted">
        <Clock className="size-3" aria-hidden="true" />
        Each offer stays open for 24 hours
      </div>
      <div className="mt-4 space-y-3">
        {OFFERS.map((o, i) => (
          <OfferRow key={o.label} p={p} i={i} />
        ))}
      </div>
      <div className="mt-4 rounded-xl bg-ink px-3.5 py-3">
        <div className="text-[11px] text-[#a3adba]">Price per box</div>
        <motion.div className="font-display text-[26px] font-bold tabular-nums text-white">{priceText}</motion.div>
      </div>
      <motion.div
        style={{ opacity: agreed, scale: agreedScale }}
        className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#E3F5EA] px-2.5 py-1 text-[12px] font-semibold text-[#1F7A45]"
      >
        <Check className="size-3.5" aria-hidden="true" />
        Price agreed
      </motion.div>
    </motion.div>
  )
}

/* ---------- Scene 5: the order ---------- */

const TRACK = ["Order placed", "30% paid before work starts", "Being made and packed", "Delivered to Pune", "70% paid on delivery"]
const INVOICES = [
  { title: "Supplier invoice", text: "For the boxes, with GST" },
  { title: "MPI service fee", text: "Our small fee, shown upfront" },
  { title: "MPI commission", text: "Billed to the supplier" },
]

function TrackDot({ p, i }: { p: P; i: number }) {
  const fill = useRamp(p, 0.85 + i * 0.018, 0.865 + i * 0.018)
  return (
    <div className="flex w-[100px] flex-col items-center text-center">
      <div className="relative size-5 rounded-full border-2 border-[#CBD2DC] bg-white">
        <motion.div style={{ opacity: fill, scale: fill }} className="absolute -inset-[2px] flex items-center justify-center rounded-full bg-orange">
          <Check className="size-3 text-navy" strokeWidth={3} aria-hidden="true" />
        </motion.div>
      </div>
      <div className="mt-2 text-[11px] leading-snug text-navy">{TRACK[i]}</div>
    </div>
  )
}

function Invoice({ p, i }: { p: P; i: number }) {
  const t = useRamp(p, 0.9 + i * 0.02, 0.93 + i * 0.02)
  const y = useTransform(t, [0, 1], [-20, 0])
  const { title, text } = INVOICES[i]
  return (
    <motion.div
      style={{ opacity: t, y, left: 24 + i * 188 }}
      className="absolute top-[318px] w-[176px] rounded-xl border border-[#E3E7EE] bg-white p-3.5 shadow-[0_8px_20px_-12px_rgba(21,35,61,.2)]"
    >
      <div className="flex size-7 items-center justify-center rounded-lg bg-navy-tint">
        <FileText className="size-3.5 text-navy" aria-hidden="true" />
      </div>
      <div className="mt-2.5 text-[13px] font-semibold text-navy">{title}</div>
      <div className="mt-0.5 text-[12px] leading-snug text-muted">{text}</div>
    </motion.div>
  )
}

function OrderScene({ p }: { p: P }) {
  const opacity = useFade(p, 0.83, 0.86)
  const line = useRamp(p, 0.85, 0.85 + 4 * 0.018)
  return (
    <>
      <motion.div
        style={{ opacity }}
        className="absolute left-6 top-[40px] w-[552px] rounded-2xl border border-[#E3E7EE] bg-white p-5 shadow-[0_10px_30px_-12px_rgba(21,35,61,.18)]"
      >
        <div className="font-display text-[16px] font-bold text-navy">Order for 500 boxes</div>
        <div className="mt-0.5 text-[12px] text-muted">Printed 3-ply boxes, from Supplier #010</div>
        <div className="relative mt-6">
          {/* rail behind the dots: from the first dot's centre to the last */}
          <div className="absolute left-[50px] right-[50px] top-[9px] h-0.5 bg-[#E3E7EE]" />
          <motion.div
            style={{ scaleX: line }}
            className="absolute left-[50px] right-[50px] top-[9px] h-0.5 origin-left bg-gradient-to-r from-[#F09A47] to-[#DB4230]"
          />
          <div className="relative flex justify-between">
            {TRACK.map((t, i) => (
              <TrackDot key={t} p={p} i={i} />
            ))}
          </div>
        </div>
        <div className="mt-5 text-[11px] text-muted">Payments in this demo are simulated.</div>
      </motion.div>
      {INVOICES.map((inv, i) => (
        <Invoice key={inv.title} p={p} i={i} />
      ))}
    </>
  )
}

/* ---------- The stage ---------- */

/**
 * The stage, scaled to its column. `reserve` is how much of the screen height other content
 * needs, so the stage never grows taller than the space left.
 */
export default function HowStage({ p, reserve }: { p: P; reserve: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(STAGE_W)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const capByHeight = Math.max(260, (window.innerHeight - reserve) * (STAGE_W / STAGE_H))
      setWidth(Math.min(el.clientWidth, capByHeight))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [reserve])

  const scale = width / STAGE_W

  return (
    <div ref={box} className="w-full">
      <div
        className="soft-panel relative mx-auto overflow-hidden rounded-[24px] border border-[#E3E7EE]"
        style={{ width, height: STAGE_H * scale }}
        aria-hidden="true"
      >
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}>
          <RequestCard p={p} />
          <Matching p={p} />
          <PriceCard p={p} />
          <OrderScene p={p} />
        </div>
      </div>
      <p className="mt-3 text-center text-[13px] text-muted">Sample request, suppliers and prices.</p>
    </div>
  )
}
