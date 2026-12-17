import Link from "next/link";
import Image from "next/image";
import { img, type Product } from "@/lib/catalog";

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  return (
    <Link
      href={`/products/${p.slug}`}
            className="glow relative flex h-full flex-col rounded-[20px] bg-white/65 p-4 pb-5 shadow-[0_24px_50px_-34px_rgba(110,30,10,.55)] ring-1 ring-ink/5 transition-[background-color,box-shadow] duration-300 hover:bg-white/85 hover:ring-[1.5px] hover:ring-[#c85a28]/35"
    >
      <div className="relative overflow-hidden rounded-[16px] bg-[radial-gradient(circle_at_50%_40%,var(--sun),var(--ring1)_55%,var(--ring2))] px-[12%] pb-6 pt-8">
        <Image
          src={img.card(p)} alt={`${p.en} pouch`} width={560} height={801} priority={priority}
          sizes="(max-width: 640px) 70vw, (max-width: 1024px) 40vw, 280px"
          className="h-auto w-full rounded-[8px] shadow-[0_26px_30px_-20px_rgba(60,15,5,.65)]"
        />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="h-deva text-[24px] text-ink" lang="hi">{p.hi}</p>
          <p className="text-[13px] font-bold uppercase tracking-[.14em] text-ink2">{p.en}</p>
        </div>
        <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-l4 text-cream" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </div>
      <p className="tagline mt-2 text-[17.5px] leading-snug text-ink/80">{p.desc}</p>
    </Link>
  );
}
