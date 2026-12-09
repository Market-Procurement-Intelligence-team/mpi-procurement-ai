/**
 * Soft orange light that follows the mouse over the whole home page (one fixed element, above
 * everything, never catching clicks). It fades in on the first mouse move and out when the mouse
 * leaves the window. Not shown on touch screens. With reduced motion it follows without easing.
 */

import { useEffect, useRef } from "react"

export default function CursorLight() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let tx = window.innerWidth / 2
    let ty = window.innerHeight / 2
    let x = tx
    let y = ty
    let raf = 0

    const step = () => {
      const k = reduced ? 1 : 0.15
      x += (tx - x) * k
      y += (ty - y) * k
      el.style.transform = `translate(${x}px, ${y}px)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      tx = e.clientX
      ty = e.clientY
      el.style.opacity = "1"
      if (!raf) raf = requestAnimationFrame(step)
    }
    const leave = () => {
      el.style.opacity = "0"
    }

    window.addEventListener("pointermove", move)
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[60] -ml-[280px] -mt-[280px] size-[560px] rounded-full opacity-0 transition-opacity duration-400 will-change-transform"
      style={{ background: "radial-gradient(circle, rgba(240,154,71,.20), rgba(236,141,73,.08) 38%, rgba(236,141,73,0) 68%)" }}
    />
  )
}
