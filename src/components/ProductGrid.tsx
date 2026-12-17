"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { products, ranges, type Product } from "@/lib/catalog";
import ProductCard from "./ProductCard";

type R = Product["cat"] | "all";
const TABS: { id: R; label: string }[] = [{ id: "all", label: "All 30" }, ...ranges.map((r) => ({ id: r.id as R, label: r.short }))];

export function Grid({ range, onPick }: { range: R; onPick?: (r: R) => void }) {
  const list = range === "all" ? products : products.filter((p) => p.cat === range);
  return (
    <>
      <div role="tablist" aria-label="Filter by range" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={range === t.id}
            onClick={() => onPick?.(t.id)}
            className={`relative h-12 rounded-full px-5 text-[15px] font-bold transition-colors ${range === t.id ? "text-cream" : "text-ink hover:bg-white/60"}`}
          >
            {range === t.id && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-l4" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
      <motion.ul layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 260, damping: 30, delay: Math.min(i, 8) * 0.025 }}
            >
              <ProductCard p={p} priority={i < 4} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}

export default function ProductGrid() {
  const q = useSearchParams();
  const router = useRouter();
  const r = q.get("range");
  const range: R = r === "atta" || r === "dal" || r === "snack" ? r : "all";
  return <Grid range={range} onPick={(id) => router.replace(id === "all" ? "/products" : `/products?range=${id}`, { scroll: false })} />;
}
