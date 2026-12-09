/**
 * The animated MPI swirl (no words underneath) for the home page hero: a background element
 * with no box around it. It reuses the shared canvas renderer with a transparent background;
 * the shared component itself is unchanged.
 * The logo is slightly see-through (particles flow into it), with a soft halo behind its centre
 * that gently pulses on the logo's colour cycle.
 * Reduced motion: the static dark swirl, blended with "lighten" so its background disappears.
 */

import { useEffect, useRef, type CSSProperties } from "react"
import emblemMask from "../../ui/brand/mpi-emblem/mpi-emblem-mask.png"
import emblemBars from "../../ui/brand/mpi-emblem/mpi-emblem-bars.png"
import emblemLighting from "../../ui/brand/mpi-emblem/mpi-emblem-bars-light.png"
import staticSwirl from "../../assets/brand/mpi-swirl-dark.webp"
import { createMpiEmblem, DEFAULTS, supportsCanvasEmblem } from "../../ui/brand/mpi-emblem/mpiEmblemRenderer.js"
import "../../ui/brand/mpi-emblem/MpiEmblemAnimation.css"

const LABEL = "MPI, Market Procurement Intelligence, since 2026"

export function StaticHeroLogo() {
  return (
    <img
      src={staticSwirl}
      alt={LABEL}
      className="block aspect-[851/760] w-full object-contain"
      style={{ mixBlendMode: "lighten" }}
    />
  )
}

export default function HeroLogo() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !supportsCanvasEmblem()) return
    const emblem = createMpiEmblem(el, emblemBars, emblemLighting, { duration: DEFAULTS.duration })
    // Animate only while the logo is on screen.
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? emblem.play() : emblem.pause()))
    io.observe(el)
    return () => {
      io.disconnect()
      emblem.destroy()
    }
  }, [])

  return (
    <div className="relative w-full">
      {/* Halo behind the emblem's centre (47.47%, 41.18% of the swirl box) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{ left: "47.47%", top: "41.18%", width: "78%", aspectRatio: "1", transform: "translate(-50%, -50%)" }}
      >
        <div
          className="home-halo size-full rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(240,154,71,.24) 0%, rgba(219,66,48,.08) 45%, rgba(219,66,48,0) 70%)",
            animationDuration: `${DEFAULTS.duration}s`,
          }}
        />
      </div>

      {/* Static class string: the renderer adds "is-canvas" to this element itself. */}
      <div
        ref={ref}
        role="img"
        aria-label={LABEL}
        className="mpi-emblem mpi-emblem--no-wordmark"
        style={
          {
            opacity: 0.95,
            "--mpi-emblem-bg": "transparent",
            "--mpi-emblem-mask": `url(${emblemMask})`,
            "--mpi-cycle-duration": `${DEFAULTS.duration}s`,
          } as CSSProperties
        }
      >
        {/* CSS colour layer: shown until the canvas is ready, and if canvas is unsupported */}
        {/* The mask artwork is the full 851 × 1094 logo: pin it to the top of the shorter swirl box. */}
        <div
          className="mpi-emblem__colour"
          aria-hidden="true"
          style={{ WebkitMaskSize: "100% 143.95%", maskSize: "100% 143.95%", WebkitMaskPosition: "top", maskPosition: "top" }}
        >
          <div className="mpi-emblem__gradient" style={{ top: "41.18%" }} />
        </div>
      </div>
    </div>
  )
}
