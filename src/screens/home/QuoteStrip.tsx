/**
 * Section after "How it works", on the hero's ink background: "What you can buy on MPI".
 * A tall track with a sticky full-screen stage. As you scroll, three big words come in one at a
 * time (Tangible services, Intangible services, Freelancers). Around each, its categories zoom out
 * into place as pills and drift gently, then push outwards and fade as the next word arrives.
 * After the last one, an ending block with a Get started button. Everything follows the scroll,
 * so it plays backwards too. Reduced motion: no blur, no drift and no smoothing.
 * Driven by one requestAnimationFrame loop that writes styles directly (no re-renders per frame).
 */

import { useEffect, useRef } from "react"
import { Link } from "react-router"

const GROUPS = [
  { name: "Tangible services", step: "Tangible", len: 1.2, chips: ["Packaging", "Raw materials", "Electronic parts", "Printing", "Textiles"] },
  {
    name: "Intangible services",
    step: "Intangible",
    len: 1.3,
    chips: ["IT and websites", "Digital marketing", "Legal and compliance", "Accounting", "Design and branding", "Prototyping"],
  },
  { name: "Freelancers", step: "Freelancers", len: 1, chips: ["Developers", "Designers", "Writers"] },
]
const END_LEN = 0.8
const TOTAL = GROUPS.reduce((s, g) => s + g.len, 0) + END_LEN
const STARTS = GROUPS.map((_, i) => GROUPS.slice(0, i).reduce((s, g) => s + g.len, 0))
const GRADIENT = "linear-gradient(100deg, #F09A47, #EC8D49 45%, #DB4230 80%, #F09A47)"
const gradientText = { backgroundImage: GRADIENT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } as const

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

type Chip = { el: HTMLDivElement; g: number; i: number; n: number; j: number; x: number; y: number }

export default function QuoteStrip() {
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const words = useRef<(HTMLDivElement | null)[]>([])
  const chipEls = useRef<(HTMLDivElement | null)[]>([])
  const intro = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const steps = useRef<(HTMLSpanElement | null)[]>([])
  const count = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let j = 0
    const chips: Chip[] = []
    GROUPS.forEach((g, gi) =>
      g.chips.forEach((_, i) => {
        const el = chipEls.current[j]
        if (el) chips.push({ el, g: gi, i, n: g.chips.length, j, x: 0, y: 0 })
        j++
      }),
    )

    // Place each chip on an ellipse around the centre, kept inside the stage.
    const layout = () => {
      const vw = stage.current?.clientWidth ?? window.innerWidth
      const vh = stage.current?.clientHeight ?? window.innerHeight
      const small = vw < 720
      const rx = (small ? 0.3 : 0.33) * vw
      const ry = (small ? 0.34 : 0.29) * vh
      for (const c of chips) {
        const a = -Math.PI / 2 + ((c.i + 0.5) / c.n) * Math.PI * 2 + (c.g ? 0.25 : 0)
        const w = c.el.offsetWidth
        const h = c.el.offsetHeight
        c.x = clamp(vw / 2 + Math.cos(a) * rx - w / 2, 12, vw - w - 12)
        // On phones, keep chips above and below the centre text rather than beside it.
        const sy = small ? Math.sign(Math.sin(a) || 1) * Math.max(Math.abs(Math.sin(a)), 0.62) : Math.sin(a)
        c.y = clamp(vh / 2 + sy * ry - h / 2, 70, vh - h - 90)
      }
    }
    layout()
    window.addEventListener("resize", layout)
    document.fonts?.ready.then(layout)
    const late = window.setTimeout(layout, 800)

    const progress = () => {
      const el = track.current
      if (!el) return 0
      const r = el.getBoundingClientRect()
      return clamp(-r.top / (el.offsetHeight - window.innerHeight))
    }

    const draw = (p: number, time: number) => {
      const x = p * TOTAL
      const vw = stage.current?.clientWidth ?? window.innerWidth
      const vh = stage.current?.clientHeight ?? window.innerHeight
      let active = 0
      GROUPS.forEach((g, gi) => {
        const t = (x - STARTS[gi]) / g.len
        if (t >= 0 && t < 1) active = gi
        let o = 0
        let y = 50
        let b = 12
        let s = 0.94
        if (t > 0 && t < 1) {
          const inK = ease(clamp(t / 0.16))
          const outK = gi === GROUPS.length - 1 ? ease(clamp((t - 0.75) / 0.25)) : ease(clamp((t - 0.82) / 0.18))
          o = inK * (1 - outK)
          y = 50 * (1 - inK) - 50 * outK
          b = 12 * (1 - inK) + 12 * outK
          s = 0.94 + 0.06 * inK + 0.04 * outK
        }
        const w = words.current[gi]
        if (w) {
          w.style.opacity = String(o)
          w.style.transform = `translateY(${y}px) scale(${s})`
          w.style.filter = reduced ? "none" : `blur(${b}px)`
        }
      })
      for (const c of chips) {
        const t = (x - STARTS[c.g]) / GROUPS[c.g].len
        const st = 0.14 + (c.i / c.n) * 0.5
        const k = ease(clamp((t - st) / 0.16))
        const out = ease(clamp((t - 0.8) / 0.18))
        if (t <= 0 || t >= 1 || k <= 0) {
          c.el.style.opacity = "0"
          c.el.style.visibility = "hidden"
          continue
        }
        c.el.style.visibility = "visible"
        const sc = (2.4 - 1.4 * k) * (1 + 0.25 * out)
        const fx = reduced ? 0 : Math.sin(time / 1400 + c.j * 1.7) * 7
        const fy = reduced ? 0 : Math.cos(time / 1700 + c.j * 1.3) * 6
        const px = c.x + (c.x + c.el.offsetWidth / 2 - vw / 2) * 0.35 * out
        const py = c.y + (c.y + c.el.offsetHeight / 2 - vh / 2) * 0.35 * out
        c.el.style.opacity = String(k * (1 - out))
        c.el.style.transform = `translate(${px + fx}px, ${py + fy}px) scale(${sc})`
        c.el.style.filter = reduced ? "none" : `blur(${(1 - k) * 8 + out * 6}px)`
      }
      const e = ease(clamp((x - (TOTAL - END_LEN) + 0.05) / 0.45))
      if (end.current) {
        end.current.style.opacity = String(e)
        end.current.style.transform = `translateY(${(1 - e) * 24}px)`
        end.current.style.pointerEvents = e > 0.9 ? "auto" : "none"
      }
      if (intro.current) intro.current.style.opacity = String(1 - e)
      steps.current.forEach((s, i) => s?.classList.toggle("text-white", i === active && e < 0.5))
      if (count.current) count.current.textContent = e > 0.5 ? "Done" : `${String(active + 1).padStart(2, "0")} / 03`
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }

    let shown = progress()
    let raf = 0
    const frame = (time: number) => {
      const target = progress()
      shown = reduced ? target : shown + (target - shown) * 0.12
      if (Math.abs(target - shown) < 0.0002) shown = target
      draw(shown, time)
      raf = requestAnimationFrame(frame)
    }
    // Only run the loop while the section is near the screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        shown = progress()
        raf = requestAnimationFrame(frame)
      }
    })
    if (track.current) io.observe(track.current)
    draw(shown, 0)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener("resize", layout)
      window.clearTimeout(late)
    }
  }, [])

  let k = 0
  return (
    <section
      ref={track}
      id="ways"
      aria-label="What you can buy on MPI"
      className="relative scroll-mt-16 bg-ink text-white"
      style={{ height: `${TOTAL * 160 + 100}vh` }}
    >
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden">
        {/* soft glow behind the centre */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 size-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(240,154,71,.16), rgba(240,154,71,0) 62%)" }}
        />

        {/* Floating categories */}
        <div aria-hidden="true">
          {GROUPS.map((g) =>
            g.chips.map((c) => {
              const idx = k++
              return (
                <div
                  key={`${g.name}-${c}`}
                  ref={(el) => {
                    chipEls.current[idx] = el
                  }}
                  className="pointer-events-none absolute left-0 top-0 flex items-center gap-[9px] whitespace-nowrap rounded-full border border-white/[0.16] bg-white/[0.06] px-4 py-2.5 font-medium text-white opacity-0 backdrop-blur-[6px] will-change-transform"
                  style={{ fontSize: "clamp(15px, 1.3vw, 19px)", visibility: "hidden" }}
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-orange" />
                  {c}
                </div>
              )
            }),
          )}
        </div>

        {/* Centre stack */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-[max(4vw,16px)] text-center">
          <div ref={intro}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#8C97A8]">What you can buy on MPI</p>
            <p
              className="mt-2.5 font-display font-semibold text-white/[0.82]"
              style={{ fontSize: "clamp(20px, 2.2vw, 30px)", letterSpacing: "-0.02em" }}
            >
              Get fair quotes for
            </p>
          </div>
          <div className="relative" style={{ height: "clamp(90px, 10vw, 150px)" }}>
            {GROUPS.map((g, gi) => (
              <div
                key={g.name}
                ref={(el) => {
                  words.current[gi] = el
                }}
                className="absolute inset-0 flex items-center justify-center font-display font-bold opacity-0 will-change-transform"
                style={{ fontSize: "clamp(38px, 5.6vw, 88px)", letterSpacing: "-0.03em", lineHeight: 1.05 }}
              >
                <span style={gradientText}>{g.name}</span>
              </div>
            ))}
          </div>
          <p className="sr-only">
            {GROUPS.map((g) => `${g.name}: ${g.chips.join(", ")}.`).join(" ")}
          </p>
        </div>

        {/* Ending */}
        <div
          ref={end}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-[6vw] text-center opacity-0"
          style={{ pointerEvents: "none" }}
        >
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#8C97A8]">One request. Many suppliers.</p>
          <h2 className="font-display font-bold" style={{ fontSize: "clamp(34px, 4vw, 56px)", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
            All of it, <span style={gradientText}>in one place.</span>
          </h2>
          <p className="text-[18px] text-[#8C97A8]">You post what you need. MPI finds the suppliers and gets you fair quotes.</p>
          <Link to="/signup" className="btn-gradient mt-3.5 rounded-[10px] px-[22px] py-3 text-[15px] font-semibold text-navy">
            Get started
          </Link>
        </div>

        {/* Where you are */}
        <div className="absolute bottom-[60px] left-[6vw] flex gap-[18px] text-[12px] uppercase tracking-[0.14em] text-white/30" aria-hidden="true">
          {GROUPS.map((g, i) => (
            <span
              key={g.step}
              ref={(el) => {
                steps.current[i] = el
              }}
              className="transition-colors duration-300"
            >
              {g.step}
            </span>
          ))}
        </div>
        <div ref={count} className="absolute bottom-[60px] right-[6vw] text-[13px] max-[639px]:hidden tracking-[0.06em] tabular-nums text-[#8C97A8]" aria-hidden="true">
          01 / 03
        </div>
        <div className="absolute bottom-11 left-[6vw] right-[6vw] h-[2px] overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
          <div ref={bar} className="h-full origin-left" style={{ backgroundImage: GRADIENT, transform: "scaleX(0)" }} />
        </div>
      </div>

      {/* Brand line: the end of the dark part */}
      <div aria-hidden="true" className="accent-line absolute inset-x-0 bottom-0 h-[2px]" />
    </section>
  )
}
