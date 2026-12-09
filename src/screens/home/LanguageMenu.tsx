/**
 * Small language picker for the home page (English / हिन्दी). The app has no shared switcher
 * or translations yet, so this only remembers the choice and sets the page's lang attribute.
 */

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown, Globe } from "lucide-react"

const LANGS = [
  { code: "en", short: "EN", label: "English" },
  { code: "hi", short: "हि", label: "हिन्दी" },
] as const
type Code = (typeof LANGS)[number]["code"]
const KEY = "mpi.lang"

function saved(): Code {
  try {
    return localStorage.getItem(KEY) === "hi" ? "hi" : "en"
  } catch {
    return "en"
  }
}

export default function LanguageMenu() {
  const [lang, setLang] = useState<Code>(saved)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const choose = (code: Code) => {
    setLang(code)
    setOpen(false)
    try {
      localStorage.setItem(KEY, code)
    } catch {
      // private mode: the choice lasts for this visit only
    }
    document.documentElement.lang = code
  }

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[14px] font-medium text-white/80 hover:text-white"
      >
        <Globe className="size-4" aria-hidden="true" />
        {current.short}
        <ChevronDown className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Language"
          className="absolute right-0 top-full mt-2 w-36 overflow-hidden rounded-lg border border-white/10 bg-ink/95 py-1 shadow-xl backdrop-blur-md"
        >
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                onClick={() => choose(l.code)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-[14px] text-white/85 hover:bg-white/10 hover:text-white"
              >
                {l.label}
                {l.code === lang && <Check className="size-4 text-orange" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
