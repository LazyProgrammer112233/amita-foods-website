import Link from "next/link";
import { Wordmark } from "./Brand";
import { COMPANY, ranges, byRange } from "@/lib/catalog";
import { hillPath } from "@/lib/hills";

export default function Footer() {
  return (
    <footer className="relative mt-auto bg-l4 text-cream">
      <svg viewBox="0 0 1600 120" preserveAspectRatio="none" className="absolute -top-[59px] left-0 h-[60px] w-full" aria-hidden>
        <path d={hillPath(1600, 120, 70, 30, 60, 8, 1.2, 5)} fill="var(--l4)" />
      </svg>
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-5">
          <Wordmark light size={44} />
          <p className="h-deva text-2xl text-l1">{COMPANY.promiseHi}</p>
          <address className="not-italic text-[15px] leading-relaxed text-cream">
            {COMPANY.name}<br />
            {COMPANY.street}, {COMPANY.city} {COMPANY.pin}<br />
            {COMPANY.state}<br />
            Customer care: <a className="link-u text-cream" href={`tel:+91${COMPANY.phone}`}>{COMPANY.phone}</a>
          </address>
        </div>
        {ranges.map((r) => (
          <div key={r.id}>
            <h2 className="eyebrow mb-3 !text-[#ffe0a0]">{r.short}</h2>
            <ul className="grid text-[15px]">
              {byRange(r.id).map((p) => (
                <li key={p.slug}>
                  <Link className="inline-flex min-h-[34px] items-center text-cream/95 hover:text-white" href={`/products/${p.slug}`}>{p.en}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-cream/15">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-6 text-[13.5px] text-cream/90">
          <span>© 2026 {COMPANY.name}. Packed in Sultanpur, Uttar Pradesh.</span>
          <span className="flex gap-6">
            <Link className="inline-flex min-h-11 items-center" href="/story">Our story</Link>
            <Link className="inline-flex min-h-11 items-center" href="/contact">Distributor enquiries</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
