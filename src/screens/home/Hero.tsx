/**
 * Home page hero: headline, two ways in, and the animated MPI logo as a background on the right.
 * Motion stays calm: words rise in, faint particles stream from every edge into the logo, a soft
 * glow follows the mouse, buttons lean toward the
 * cursor, and the logo and text drift apart as the hero scrolls away. All of it is off for
 * people who prefer less motion.
 */

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "react-router"
import { Lock, Mic, ShieldCheck } from "lucide-react"
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"
import HeroLogo, { StaticHeroLogo } from "./HeroLogo"
import ParticleField from "./ParticleField"

const EASE = [0.22, 1, 0.36, 1] as const

/** The headline, word by word; `hot` words carry the orange→red gradient. */
const WORDS: { text: string; hot?: boolean }[] = [
  { text: "Post" },
  { text: "what" },
  { text: "you" },
  { text: "need." },
  ...["MPI", "finds", "the", "right", "supplier"].map((text) => ({ text, hot: true })),
  { text: "at" },
  { text: "a" },
  { text: "fair" },
  { text: "price." },
]

/* Orange → deep orange → red across the hot phrase, split into one slice per word so the
   gradient reads as one sweep while each word still rises on its own. */
const STOPS: [number, number[]][] = [
  [0, [0xf0, 0x9a, 0x47]],
  [0.5, [0xec, 0x8d, 0x49]],
  [1, [0xdb, 0x42, 0x30]],
]
function colourAt(t: number) {
  const i = t <= 0.5 ? 0 : 1
  const [t0, a] = STOPS[i]
  const [t1, b] = STOPS[i + 1]
  const k = (t - t0) / (t1 - t0)
  const c = a.map((v, j) => Math.round(v + (b[j] - v) * k))
  return `rgb(${c.join(",")})`
}
const HOT_COUNT = WORDS.filter((w) => w.hot).length

const POINTS = [
  { icon: ShieldCheck, text: "Every match approved by MPI" },
  { icon: Lock, text: "Your budget stays private" },
  { icon: Mic, text: "Type or speak, English or हिन्दी" },
]

function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)")
    setFine(mq.matches)
    const on = () => setFine(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return fine
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 859px)")
    setNarrow(mq.matches)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return narrow
}

/** A button that leans gently toward the cursor and springs back on leave. */
function Magnetic({ children, active }: { children: ReactNode; active: boolean }) {
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.6 })
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.6 })
  if (!active) return <div className="inline-flex">{children}</div>
  return (
    <motion.div
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * 0.25)
        y.set((e.clientY - (r.top + r.height / 2)) * 0.25)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

export default function Hero() {
  const reduced = !!useReducedMotion()
  const fine = useFinePointer()
  const narrow = useNarrow()
  const ref = useRef<HTMLElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  /** Cursor position in hero pixels, for the particles near it (null when the pointer is outside). */
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const interactive = !reduced && fine

  // Scroll-out: logo drifts down, text drifts up and fades.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const logoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"])
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"])
  const textOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.2])

  // Spotlight that follows the mouse, eased.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 55, damping: 20, mass: 1 })
  const sy = useSpring(my, { stiffness: 55, damping: 20, mass: 1 })
  const [lit, setLit] = useState(false)

  const words = WORDS.length
  const afterWords = 0.15 + words * 0.05 + 0.35 // lead starts as the last words settle
  const rise = (i: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: EASE, delay: afterWords + i * 0.1 },
        }

  let hot = 0

  return (
    <section
      ref={ref}
      id="top"
      className="relative isolate flex min-h-svh items-center overflow-hidden bg-ink text-white"
      onPointerMove={
        interactive
          ? (e) => {
              const r = e.currentTarget.getBoundingClientRect()
              mx.set(e.clientX - r.left)
              my.set(e.clientY - r.top)
              pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top }
            }
          : undefined
      }
      onPointerEnter={interactive ? () => setLit(true) : undefined}
      onPointerLeave={
        interactive
          ? () => {
              setLit(false)
              pointer.current = null
            }
          : undefined
      }
    >
      {/* Background logo (swirl only): centred in the right half on laptops, centred and faint behind the text on phones */}
      <div
        aria-hidden={narrow ? true : undefined}
        className="pointer-events-none absolute inset-0 flex items-center justify-center min-[860px]:left-1/2 min-[860px]:pr-[max(4vw,16px)]"
      >
        <div className="w-[min(560px,40vw,calc(76svh/0.893))] max-[859px]:w-[min(460px,86vw)] max-[859px]:opacity-[0.24]">
          {reduced ? (
            <StaticHeroLogo />
          ) : (
            <motion.div
              ref={logoRef}
              style={{ y: logoY }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: EASE }}
            >
              <HeroLogo />
            </motion.div>
          )}
        </div>
      </div>

      {/* Keeps the text readable over the logo (laptops only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden min-[860px]:block"
        style={{
          background: "linear-gradient(90deg, #0f1728 0%, rgba(15,23,40,.9) 30%, rgba(15,23,40,.35) 55%, rgba(15,23,40,0) 72%)",
        }}
      />

      {/* Particles streaming in from every edge to the logo's rays (over the logo and the left shading, under the text) */}
      {!reduced && <ParticleField logoRef={logoRef} pointer={pointer} count={narrow ? 320 : 800} />}

      {/* Soft light around the cursor (above the shading and particles, under the text) */}
      {interactive && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 size-[720px] rounded-full"
          style={{
            x: sx,
            y: sy,
            translateX: "-50%",
            translateY: "-50%",
            background: "radial-gradient(circle, rgba(240,154,71,.16) 0%, rgba(219,66,48,.06) 40%, rgba(219,66,48,0) 68%)",
            mixBlendMode: "screen",
          }}
          animate={{ opacity: lit ? 1 : 0 }}
          transition={{ duration: 0.6 }}
        />
      )}

      {/* Text */}
      <motion.div
        className="relative z-10 w-full px-[max(4vw,16px)] pb-24 pt-28"
        style={reduced ? undefined : { y: textY, opacity: textOpacity }}
      >
        <div className="max-w-[min(720px,52vw)] max-[859px]:max-w-none">
          <h1
            aria-label={WORDS.map((w) => w.text).join(" ")}
            className="font-display font-bold text-white"
            style={{ fontSize: "clamp(32px, 3.6vw, 52px)", lineHeight: 1.1, letterSpacing: "-0.02em" }}
          >
            {WORDS.map((w, i) => {
              let style
              if (w.hot) {
                const from = colourAt(hot / HOT_COUNT)
                const to = colourAt((hot + 1) / HOT_COUNT)
                hot += 1
                style = {
                  backgroundImage: `linear-gradient(90deg, ${from}, ${to})`,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }
              }
              return (
                <span key={i} aria-hidden="true">
                  <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                    <motion.span
                      className="inline-block"
                      style={style}
                      initial={reduced ? false : { y: "100%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.05 }}
                    >
                      {w.text}
                    </motion.span>
                  </span>
                  {i < WORDS.length - 1 && " "}
                </span>
              )
            })}
          </h1>

          <motion.p className="mt-6 max-w-[560px] text-[17px] leading-relaxed text-[#c9d1de]" {...rise(0)}>
            Goods, services and freelancers in one place. AI suggests the best matches, MPI checks every one, and you agree
            the price in up to three offers.
          </motion.p>

          <motion.div className="mt-9 flex flex-wrap gap-3" {...rise(1)}>
            <Magnetic active={interactive}>
              <Link to="/signup" className="btn-gradient rounded-lg px-5 py-3 text-[15px] font-semibold text-navy">
                I need to buy or hire
              </Link>
            </Magnetic>
            <Magnetic active={interactive}>
              <Link
                to="/signup"
                className="rounded-lg border border-[rgba(255,255,255,.22)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5"
              >
                I supply or freelance
              </Link>
            </Magnetic>
          </motion.div>

          <motion.ul className="mt-9 space-y-2" {...rise(2)}>
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-[14px] text-[#a3adba]">
                <Icon className="size-4 shrink-0 text-orange" aria-hidden="true" />
                {text}
              </li>
            ))}
          </motion.ul>
        </div>
      </motion.div>

      {/* Scroll cue */}
      {!reduced && (
        <motion.a
          href="#how"
          aria-label="Scroll down"
          className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/55 sm:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: afterWords + 0.6, duration: 0.8 }}
        >
          <span className="relative flex h-8 w-5 justify-center rounded-full border border-white/35">
            <motion.span
              className="mt-1.5 size-1 rounded-full bg-orange"
              animate={{ y: [0, 10, 10], opacity: [1, 1, 0] }}
              transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, times: [0, 0.7, 1] }}
            />
          </span>
          Scroll
        </motion.a>
      )}

      {/* Brand line along the bottom edge, where the white "How it works" begins */}
      <div aria-hidden="true" className="accent-line absolute inset-x-0 bottom-0 h-[2px]" />
    </section>
  )
}
