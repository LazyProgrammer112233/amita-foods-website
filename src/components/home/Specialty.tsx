"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { byRange, img, ranges } from "@/lib/catalog";
import { grainSprites, spritePx, reduceMotion, motionPaused } from "@/lib/grains";
import { fitCanvas, loopWhileVisible, isCoarse } from "@/lib/loop";

type B = { x: number; y: number; vx: number; vy: number; r: number; vr: number; k: number; i: number; rest: number };

/** Makhana, sabudana and peanuts drop and bounce on the shelf; the pointer knocks them about. */
export default function Specialty() {
  const items = byRange("snack");
  const meta = ranges.find((r) => r.id === "snack")!;
  const sec_ = useRef<HTMLElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = cvs.current!;
    const g = cv.getContext("2d")!;
    const kinds = items.map((p) => p.grain);
    const sprites: HTMLCanvasElement[][] = [];
    Promise.all(kinds.map((k) => grainSprites(k, spritePx(k, k === "sabudana" ? 1.6 : 1.1)))).then((a) => a.forEach((s, i) => (sprites[i] = s)));
    let W = 0, H = 0, dpr = 1, acc = 0;
    const balls: B[] = [];
    const stopFit = fitCanvas(cv, (w, h, r) => { W = w; H = h; dpr = r; });
    const drop = (x?: number) => {
      if (balls.length > (isCoarse() ? 50 : 90)) balls.shift();
      balls.push({ x: x ?? Math.random() * W, y: -20, vx: (Math.random() - 0.5) * 60, vy: Math.random() * 60, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 5, k: (Math.random() * kinds.length) | 0, i: (Math.random() * 6) | 0, rest: 0 });
    };
    if (reduceMotion()) return stopFit;
    const stop = loopWhileVisible(cv, (ms) => {
      const sec = motionPaused() ? 0 : ms / 1000;
      acc += sec * 3.2;
      while (acc > 1) { acc -= 1; drop(); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      const floor = H - 8;
      for (const b of balls) {
        const sp = sprites[b.k]?.[b.i];
        const rad = sp ? sp.width * 0.22 : 8;
        if (sec) {
          b.vy += 1300 * sec; b.x += b.vx * sec; b.y += b.vy * sec; b.r += b.vr * sec;
          if (b.y > floor - rad) { b.y = floor - rad; b.vy *= -0.42; b.vx *= 0.8; b.vr *= 0.6; if (Math.abs(b.vy) < 40) b.vy = 0; }
          if (b.x < rad) { b.x = rad; b.vx *= -0.6; } if (b.x > W - rad) { b.x = W - rad; b.vx *= -0.6; }
        }
        if (!sp) continue;
        const c = Math.cos(b.r) * dpr, s = Math.sin(b.r) * dpr;
        g.setTransform(c, s, -s, c, b.x * dpr, b.y * dpr);
        g.drawImage(sp, -sp.width / 2, -sp.width / 2);
      }
    });
    const sec = sec_.current!;
    const down = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); for (let i = 0; i < 8; i++) drop(e.clientX - r.left + (Math.random() - 0.5) * 40); };
    sec.addEventListener("pointerdown", down);
    return () => { stop(); stopFit(); sec.removeEventListener("pointerdown", down); };
  }, [items]);

  return (
    <section ref={sec_} aria-labelledby="snack-title" className="relative overflow-hidden bg-[linear-gradient(180deg,var(--sky1),#fde6bf)] py-[12vh]">
      <div className="wrap relative z-[2]">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="eyebrow">Specialty</p>
            <p className="h-deva mt-3 text-[clamp(50px,6vw,92px)] text-l4" lang="hi">{meta.hi}</p>
            <h2 id="snack-title" className="h-en mt-2 text-[clamp(26px,2.8vw,40px)] text-ink">{meta.en}</h2>
          </div>
          <p className="max-w-[44ch] text-[18px] text-ink/75 md:justify-self-end">
            {meta.line} Tap or click here to drop a handful.
          </p>
        </div>
        <ul className="mt-14 grid gap-8 sm:grid-cols-3">
          {items.map((p) => (
            <li key={p.slug}>
              <Link href={`/products/${p.slug}`} className="glow block rounded-[var(--radius)] bg-white/70 p-5 shadow-[0_20px_50px_-30px_rgba(110,30,10,.5)] ring-0 ring-[#c85a28]/35 transition-[background-color,box-shadow] duration-300 hover:bg-white/85 hover:ring-[1.5px]">
                <div className="relative mx-auto aspect-[4/3] w-[86%]">
                  <Image src={img.art(p)} alt={`A brass bowl of ${p.en.toLowerCase()}`} fill sizes="240px" className="object-contain object-bottom" />
                </div>
                <p className="h-deva mt-2 text-center text-[26px] text-ink" lang="hi">{p.hi}</p>
                <p className="text-center text-[13.5px] font-bold uppercase tracking-[.14em] text-ink2">{p.en}</p>
                <p className="tagline mt-2 text-center text-[19px] text-ink/75">{p.desc}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <canvas ref={cvs} aria-hidden className="pointer-events-none absolute inset-0 z-[1] h-full w-full" />
    </section>
  );
}
