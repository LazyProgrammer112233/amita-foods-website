"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { byRange, img, ranges, type Product } from "@/lib/catalog";
import { grainSprites, spritePx, reduceMotion, motionPaused } from "@/lib/grains";
import { fitCanvas, loopWhileVisible, isCoarse } from "@/lib/loop";
import { hillPath } from "@/lib/hills";

type P = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; i: number; dust: boolean; col: string; life: number };
type Slot = { cx: number; bottom: number; w: number; kind: string; flour?: string };

/**
 * A pinned, sideways rail of packs. Scroll moves the track (GSAP scrub, transform only).
 * The pack under the pointer pours a thin stream of its own grain or flour (on touch screens, the pack
 * nearest the middle does). Card positions are
 * measured once per layout, never per frame, so the scroll never forces a layout.
 */
export default function RangeRail({ range, tone = "light" }: { range: "atta" | "dal"; tone?: "light" | "dark" }) {
  const meta = ranges.find((r) => r.id === range)!;
  const items = byRange(range);
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const dark = tone === "dark";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const s = sec.current!, t = track.current!, cv = cvs.current!;
    const g = cv.getContext("2d")!;
    const still = reduceMotion();
    const sprites = new Map<string, HTMLCanvasElement[]>();
    items.forEach((p) => grainSprites(p.grain, spritePx(p.grain, 0.8)).then((a) => sprites.set(p.grain, a)));

    let slots: Slot[] = [];
    // which pack the pointer is over; -1 when none. Touch screens have no hover, so they use the centre pack.
    const touch = isCoarse();
    let hot = -1;
    const cards = () => Array.from(t.querySelectorAll<HTMLElement>("[data-card]"));
    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const c = (e.target as Element | null)?.closest<HTMLElement>("[data-card]");
      hot = c ? cards().indexOf(c) : -1;
    };
    const leave = () => { hot = -1; };
    t.addEventListener("pointerover", over);
    t.addEventListener("pointerleave", leave);
    const dist = () => Math.max(0, t.scrollWidth - window.innerWidth);
    const measure = () => {
      const x0 = Number(gsap.getProperty(t, "x")) || 0;
      const top = cv.getBoundingClientRect().top;
      slots = Array.from(t.querySelectorAll<HTMLElement>("[data-pouch]")).map((el) => {
        const r = el.getBoundingClientRect();
        const card = el.closest<HTMLElement>("[data-card]")!;
        return { cx: r.left + r.width / 2 - x0, bottom: r.bottom - top - 8, w: r.width, kind: card.dataset.k!, flour: card.dataset.flour };
      });
    };
    const setH = () => { s.style.height = `${dist() + window.innerHeight}px`; };
    setH();

    const ctx = gsap.context(() => {
      gsap.to(t, {
        x: () => -dist(), ease: "none", force3D: true,
        scrollTrigger: {
          trigger: s, start: "top top", end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true,
          onRefreshInit: setH, onRefresh: measure,
        },
      });
    }, s);

    let W = 0, H = 0, dpr = 1;
    const stopFit = fitCanvas(cv, (w, h, r) => { W = w; H = h; dpr = r; });
    const parts: P[] = [];
    const max = isCoarse() ? 90 : 160;
    let acc = 0;
    const stop = still ? () => {} : loopWhileVisible(s, (dt) => {
      const paused = motionPaused();
      const sec = paused ? 0 : dt / 1000;
      const x0 = Number(gsap.getProperty(t, "x")) || 0;
      let best: Slot | null = null;
      if (touch) {
        let bd = 1e9;
        for (const sl of slots) { const d = Math.abs(sl.cx + x0 - W / 2); if (d < bd) { bd = d; best = sl; } }
        if (best && bd > best.w * 0.8) best = null;
      } else if (hot >= 0) best = slots[hot] ?? null;
      if (best && !paused) {
        acc += sec * (best.flour ? 90 : 55);
        while (acc > 1 && parts.length < max) {
          acc -= 1;
          const dust = !!best.flour && Math.random() < 0.55;
          parts.push({
            x: best.cx + x0 + (Math.random() - 0.5) * best.w * 0.35, y: best.bottom,
            vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 60, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 6,
            s: dust ? 2 + Math.random() * 3 : 0.85 + Math.random() * 0.3, i: (Math.random() * 6) | 0, dust,
            col: dust ? best.flour! : best.kind, life: 0,
          });
        }
      } else acc = 0;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      const ground = H * 0.92;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life += sec;
        if (p.dust) { p.vy = p.vy * Math.pow(0.2, sec) + 40 * sec; p.vx *= Math.pow(0.3, sec); p.s += 5 * sec; }
        else { p.vy += 900 * sec; p.r += p.vr * sec; }
        p.x += p.vx * sec; p.y += p.vy * sec;
        if (p.y > ground || p.life > 2.6) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        if (p.dust) {
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          g.globalAlpha = Math.max(0, 0.3 * (1 - p.life / 2));
          g.fillStyle = p.col;
          g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.29); g.fill();
        } else {
          const sp = sprites.get(p.col)?.[p.i];
          if (!sp) continue;
          const w = sp.width * p.s * 0.5, c = Math.cos(p.r) * dpr, sn = Math.sin(p.r) * dpr;
          g.globalAlpha = 1;
          g.setTransform(c, sn, -sn, c, p.x * dpr, p.y * dpr);
          g.drawImage(sp, -w / 2, -w / 2, w, w);
        }
      }
      g.globalAlpha = 1;
    });
    return () => { ctx.revert(); stop(); stopFit(); t.removeEventListener("pointerover", over); t.removeEventListener("pointerleave", leave); };
  }, [items]);

  return (
    <section ref={sec} aria-labelledby={`rail-${range}`} className={`relative ${dark ? "bg-night text-cream" : "bg-sky1 text-ink"}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <svg viewBox="0 0 1600 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-[22svh] w-full" aria-hidden>
          <path d={hillPath(1600, 300, 120, 60, 140, 14, 1.4)} fill={dark ? "#4a1a10" : "var(--l1)"} />
          <path d={hillPath(1600, 300, 190, 150, 170, 12, 3.2)} fill={dark ? "#6b2414" : "var(--l2)"} />
          <path d={hillPath(1600, 300, 250, 230, 240, 8, 0.6, 4)} fill={dark ? "#8a2e18" : "var(--l3)"} />
        </svg>
        <canvas ref={cvs} aria-hidden className="pointer-events-none absolute inset-0 z-[3] h-full w-full" />
        <div ref={track} className="relative z-[2] flex h-full w-max items-center gap-[clamp(24px,3vw,48px)] pl-[max(18px,calc((100vw-1200px)/2))] pr-[10vw] pt-12 will-change-transform">
          <div className="flex w-[min(82vw,460px)] shrink-0 flex-col pr-4">
            <p className={`eyebrow ${dark ? "!text-[#ffe0a0]" : ""}`}>{items.length} products</p>
            <p className={`h-deva mt-3 text-[clamp(56px,7.4vw,108px)] ${dark ? "text-l1" : "text-l4"}`} lang="hi">{meta.hi}</p>
            <h2 id={`rail-${range}`} className="h-en mt-1 text-[clamp(26px,2.8vw,40px)]">{meta.en}</h2>
            <p className={`mt-3 max-w-[38ch] text-[16.5px] ${dark ? "text-cream/90" : "text-ink/90"}`}>{meta.line}</p>
            <Link href={`/products?range=${range}`} className={`btn glow mt-6 self-start ${dark ? "!bg-l1 !text-ink" : ""}`}>
              Browse {meta.short.toLowerCase()}
            </Link>
          </div>
          {items.map((p) => <Card key={p.slug} p={p} dark={dark} />)}
        </div>
      </div>
    </section>
  );
}

function Card({ p, dark }: { p: Product; dark: boolean }) {
  return (
    <Link
      href={`/products/${p.slug}`}
      data-card
      data-k={p.grain}
      data-flour={p.form === "flour" ? p.tint ?? undefined : undefined}
      className={`glow ${dark ? "glow-dark" : ""} relative flex w-[clamp(210px,19vw,280px)] shrink-0 flex-col items-center rounded-[22px] px-3 pb-4 pt-3`}
    >
      <span className={`self-start text-[12px] font-bold tracking-[.2em] ${dark ? "text-l1" : "text-ink2"}`}>{String(p.n).padStart(2, "0")}</span>
      <div data-pouch className="relative mt-3 w-[88%]">
        <Image
          src={img.card(p)} alt={`${p.en} pouch`} width={560} height={801}
          sizes="(max-width: 768px) 55vw, 260px"
          className="h-auto w-full rounded-[8px] shadow-[0_26px_34px_-22px_rgba(60,15,5,.7)]"
        />
      </div>
      <div className="relative z-[1] mt-6 w-full text-center">
        <p className={`h-deva text-[24px] ${dark ? "text-cream" : "text-ink"}`} lang="hi">{p.hi}</p>
        <p className={`text-[12.5px] font-bold uppercase tracking-[.14em] ${dark ? "text-l1" : "text-ink2"}`}>{p.en}</p>
      </div>
    </Link>
  );
}
