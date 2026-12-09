/**
 * Hero particles: tiny, translucent specks that stream in from every edge of the hero and land
 * on the MPI emblem's rays, like light travelling from space into the sun. They start slow far
 * away and speed up as they near the logo, fade out as they arrive, then start again from a new
 * edge. Specks near the cursor brighten a little. One DPR-aware canvas and one animation loop, paused while the hero is off screen.
 */

import { useEffect, useRef, type RefObject } from "react"
import { MPI_EMBLEM_BARS } from "../../ui/brand/mpi-emblem/mpiEmblemBars.js"

/** Width of the artwork the bar coordinates live in; the logo box's top-left is artwork (0, 0). */
const ART_W = 851

/** Each ray: its centre, direction and length (artwork px). */
const RAYS = MPI_EMBLEM_BARS.map(([x, y, w, h, , , angle]) => {
  const t = (angle * Math.PI) / 180
  const dx = Math.cos(t)
  const dy = Math.sin(t)
  return { cx: x + w / 2, cy: y + h / 2, dx, dy, len: Math.abs(w * dx) + Math.abs(h * dy) }
})

/* Mostly warm light, with some soft blue. */
const WARM = ["240,154,71", "236,141,73", "255,214,176", "229,104,58", "255,240,225"]
const BLUE = "143,163,196"


type Particle = {
  sx: number
  sy: number
  ray: number
  along: number
  life: number
  t: number
  size: number
  alpha: number
  colour: string
  wobble: number
}

export default function ParticleField({
  logoRef,
  pointer,
  count,
}: {
  logoRef: RefObject<HTMLElement | null>
  /** Cursor position in hero pixels, or null. */
  pointer?: RefObject<{ x: number; y: number } | null>
  count: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    /** A start point just outside the hero, spread evenly along the whole edge (all four sides). */
    const edgePoint = (): [number, number] => {
      const out = 2 // just past the edge, so specks are seen leaving the very edge of the screen
      let d = Math.random() * 2 * (w + h)
      if (d < w) return [d, -out]
      if ((d -= w) < h) return [w + out, d]
      if ((d -= h) < w) return [w - d, h + out]
      return [-out, h - (d - w)]
    }

    const spawn = (p: Partial<Particle>, fresh: boolean): Particle => {
      const [sx, sy] = edgePoint()
      const life = 2.6 + Math.random() * 3
      return Object.assign(p, {
        sx,
        sy,
        ray: Math.floor(Math.random() * RAYS.length),
        along: (Math.random() - 0.5) * 0.9,
        life,
        // The first batch starts part-way, so the hero is full straight away.
        t: fresh ? Math.random() * life : 0,
        size: 0.6 + Math.random() * 1.3,
        alpha: 0.18 + Math.random() * 0.45,
        colour: Math.random() < 0.18 ? BLUE : WARM[Math.floor(Math.random() * WARM.length)],
        wobble: (Math.random() - 0.5) * 120,
      }) as Particle
    }

    const particles: Particle[] = []
    for (let i = 0; i < count; i++) particles.push(spawn({}, true))

    /** Position at progress k, for a ray target (tx, ty). */
    const at = (p: Particle, k: number, tx: number, ty: number): [number, number] => {
      const vx = tx - p.sx
      const vy = ty - p.sy
      const len = Math.hypot(vx, vy) || 1
      const e = k * k * k
      const bend = Math.sin(k * Math.PI) * p.wobble * (1 - k)
      return [p.sx + vx * e + (-vy / len) * bend, p.sy + vy * e + (vx / len) * bend]
    }

    let raf = 0
    let last = 0
    let running = false

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016
      last = now
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.clearRect(0, 0, w, h)

      const logo = logoRef.current
      const c = canvas.getBoundingClientRect()
      const l = logo?.getBoundingClientRect()
      if (l && l.width) {
        const ox = l.left - c.left
        const oy = l.top - c.top
        const s = l.width / ART_W
        const cur = pointer?.current
        ctx.globalCompositeOperation = "lighter"
        ctx.lineWidth = 0.6
        for (const p of particles) {
          p.t += dt
          if (p.t >= p.life) {
            spawn(p, false)
            continue
          }
          const r = RAYS[p.ray]
          const tx = ox + (r.cx + r.dx * r.len * p.along) * s
          const ty = oy + (r.cy + r.dy * r.len * p.along) * s
          const k = p.t / p.life
          const [x, y] = at(p, k, tx, ty)
          const fade = Math.min(1, k / 0.06) * Math.min(1, (1 - k) / 0.1)
          let a = p.alpha * fade
          if (cur) {
            const d = Math.hypot(x - cur.x, y - cur.y)
            if (d < 120) a = Math.min(1, a * (1 + 0.9 * (1 - d / 120)))
          }
          if (a < 0.01) continue
          // A short, fainter trail from a moment earlier, so they read like rays.
          const [bx, by] = at(p, Math.max(0, k - 0.035), tx, ty)
          ctx.strokeStyle = `rgba(${p.colour},${(a * 0.45).toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(bx, by)
          ctx.lineTo(x, y)
          ctx.stroke()
          ctx.fillStyle = `rgba(${p.colour},${a.toFixed(3)})`
          ctx.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size)
        }
      }
      if (running) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running) return
      running = true
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    io.observe(canvas)

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
    }
  }, [logoRef, pointer, count])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
}
