/** Navy strip under the hero: a slow, seamless row of what people buy and hire on MPI. Pauses on hover. */

const TAGS = [
  "Packaging",
  "Raw materials",
  "Electronic parts",
  "Office supplies",
  "Printing",
  "Textiles",
  "IT and websites",
  "Digital marketing",
  "Legal and compliance",
  "Accounting and CA",
  "Design and branding",
  "Prototyping",
  "Freelance developers",
  "Content writers",
]

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 gap-3 pr-3" aria-hidden={hidden || undefined}>
      {TAGS.map((t) => (
        <li key={t} className="whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 text-[14px] text-[#c9d1de]">
          {t}
        </li>
      ))}
    </ul>
  )
}

export default function TagMarquee() {
  return (
    <div className="home-marquee-wrap overflow-hidden bg-navy py-5" aria-label="Goods and services on MPI">
      <div className="home-marquee flex w-max">
        <Row />
        <Row hidden />
      </div>
    </div>
  )
}
