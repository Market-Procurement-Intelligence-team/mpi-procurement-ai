/**
 * Home page top bar: transparent over the hero, ink with a blur once the page scrolls.
 * Section links show on laptops; phones keep just the logo and "Get started".
 */

import { useState } from "react"
import { Link } from "react-router"
import { useMotionValueEvent, useScroll } from "motion/react"
import swirl from "../../assets/brand/mpi-swirl-dark.webp"
import LanguageMenu from "./LanguageMenu"

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#ways", label: "Goods and services" },
  { href: "#who", label: "Who it's for" },
  { href: "#trust", label: "Why MPI" },
  { href: "#schemes", label: "Schemes" },
]

export default function TopBar() {
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 40))

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b text-white transition-[background-color,border-color,backdrop-filter] duration-300 ease-out ${
        solid ? "border-white/10 bg-[rgba(15,23,40,.86)] backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <div className="flex h-16 items-center gap-6 px-[max(4vw,16px)]">
        <a href="#top" className="flex shrink-0 items-center gap-2 rounded-md" aria-label="MPI, back to top">
          <img src={swirl} alt="" className="w-9" style={{ mixBlendMode: "lighten" }} />
          <span className="font-display text-[17px] font-bold tracking-[-0.02em]">MPI</span>
        </a>

        <nav aria-label="Home page sections" className="hidden flex-1 items-center gap-7 min-[980px]:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded text-[14px] font-medium text-white/75 transition-colors hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <div className="hidden sm:block">
            <LanguageMenu />
          </div>
          <Link to="/login" className="hidden rounded px-1 text-[14px] font-medium text-white/85 hover:text-white sm:inline">
            Log in
          </Link>
          <Link to="/signup" className="btn-gradient rounded-lg px-4 py-2 text-[14px] font-semibold text-navy">
            Get started
          </Link>
        </div>
      </div>
    </header>
  )
}
