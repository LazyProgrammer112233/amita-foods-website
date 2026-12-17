import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { products, bySlug, byRange, ranges, img, USES } from "@/lib/catalog";
import ProductPouchLazy from "@/components/ProductPouchLazy";
import ProductCard from "@/components/ProductCard";
import RainStatic from "@/components/RainStatic";
import Papercut from "@/components/Papercut";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  return { title: `${p.en} (${p.hi})`, description: `${p.desc} Amita ${p.en}: ${p.claims.join(", ").toLowerCase()}.`, openGraph: { images: [img.pouch(p)] } };
}

const ICON: Record<string, string> = {
  "Zero Maida": "M8 8l8 8M16 8l-8 8",
  "Naturally Gluten-Free": "M6 18c0-7 4-10 12-10 0 6-3 10-12 10zM6 18l7-7",
};

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const range = ranges.find((r) => r.id === p.cat)!;
  const related = byRange(p.cat).filter((x) => x.slug !== p.slug).slice(0, 4);
  const uses = USES[p.slug] ?? [];

  return (
    <>
      <section
        className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--sky1),var(--sky2))] pb-[16vh] pt-28"
                aria-labelledby="p-title"
      >
        <div className="pointer-events-none absolute left-[8%] top-[10vh] aspect-square w-[min(70vw,720px)] rounded-full bg-[var(--ring1)] opacity-80" aria-hidden />
        <div className="pointer-events-none absolute left-[14%] top-[16vh] aspect-square w-[min(56vw,560px)] rounded-full bg-[var(--sun)]" aria-hidden />
        <RainStatic kinds={[p.grain]} count={16} />
        <Papercut scroll={120} />
        <div className="wrap relative z-[3] grid items-center gap-10 md:grid-cols-[1fr_1fr]">
          <div className="relative h-[62vh] min-h-[420px]">
            <ProductPouchLazy file={p.file} name={p.en} />
          </div>
          <div>
            <nav aria-label="Breadcrumb" className="text-[14px] font-semibold text-ink2">
              <Link href="/products" className="link-u">Products</Link>
              <span aria-hidden> / </span>
              <Link href={`/products?range=${p.cat}`} className="link-u">{range.short}</Link>
            </nav>
            <p className="eyebrow mt-6">{p.over}</p>
            <p className="h-deva mt-3 text-[clamp(46px,6.0vw,89px)] text-ink" lang="hi">{p.hi}</p>
            <h1 id="p-title" className="h-en mt-1 text-[clamp(24px,2.6vw,36px)] text-ink2">Amita {p.en}</h1>
            <p className="tagline mt-4 text-[clamp(19px,1.7vw,24px)] text-ink/80">{p.desc}</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="On the label">
              {p.claims.map((c) => (
                <li key={c} className="pill">
                  <i aria-hidden>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff6e6" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[c] ?? "M5 12l4 4 10-10"} /></svg>
                  </i>
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/contact?product=${p.slug}`} className="btn">Ask about {p.en}</Link>
              <a href={img.label(p, "back")} target="_blank" rel="noopener" className="btn btn-ghost">Open the back label</a>
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-sky1 py-[12vh]" aria-labelledby="uses-title">
        <div className="wrap grid items-center gap-12 md:grid-cols-[1fr_1.1fr]">
          <div className="relative mx-auto aspect-[262/380] w-[min(80%,380px)]">
            <div className="absolute left-1/2 top-[58%] aspect-square w-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--ring1)]" aria-hidden />
            <Image src={img.art(p)} alt={`A brass bowl of ${p.en.toLowerCase()}, as drawn on the label`} fill sizes="380px" className="object-contain" />
          </div>
          <div>
            <p className="eyebrow">In the kitchen</p>
            <h2 id="uses-title" className="h-en mt-3 text-[clamp(28px,3.1vw,45px)] text-ink">What to make with {p.en.toLowerCase()}</h2>
            <ol className="mt-8 grid gap-4">
              {uses.map((u, i) => (
                <li key={u} className="flex items-baseline gap-5 border-b border-ink/10 pb-4">
                  <span className="h-en text-[28px] text-l3">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[18.5px] text-ink">{u}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[15.5px] text-ink/65">
              Pack sizes and prices are on the pack and with your nearest Amita stockist. Shops and distributors can ask us for the full price list.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(180deg,var(--sky1),#fde6bf)] pb-28 pt-6" aria-labelledby="more-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-title" className="h-en text-[clamp(24px,2.6vw,36px)] text-ink">More from {range.en.toLowerCase()}</h2>
            <Link href={`/products?range=${p.cat}`} className="link-u text-[16px] font-bold text-ink2">See all {byRange(p.cat).length}</Link>
          </div>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.slug}><ProductCard p={r} /></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
