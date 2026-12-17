"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bySlug, img, grainSize, type Product } from "@/lib/catalog";
import { grainSprites, reduceMotion, motionPaused } from "@/lib/grains";
import { fitCanvas, loopWhileVisible } from "@/lib/loop";

const ORDER = ["arhar-dal", "moong-chilka-dal", "masoor-malka", "rajma-lal", "moong-dhuli", "urad-kali", "kabuli-chana"];
const LAYERS = ORDER.map((s) => bySlug(s)!) as Product[];
const K = 1.5; // sprite px per label unit, same scale as the label drawings

type Fall = { x: number; y: number; vx: number; vy: number; r: number; vr: number; L: number; i: number };

export default function JarScene() {
  const sec = useRef<HTMLElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const prog = useRef(0);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: sec.current, start: "top top", end: "bottom bottom", scrub: true,
      onUpdate: (s) => {
        prog.current = s.progress;
        const a = Math.min(LAYERS.length - 1, Math.floor(s.progress * LAYERS.length * 0.999));
        if (a !== activeRef.current) { activeRef.current = a; setActive(a); }
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    const cv = cvs.current!;
    const g = cv.getContext("2d")!;
    const settled = document.createElement("canvas");
    const sg = settled.getContext("2d")!;
    const still = reduceMotion();
    let W = 0, H = 0, dpr = 1;
    let jar = { x: 0, y: 0, w: 0, h: 0 };
    const cw = 4;
    let cols: number[] = [], spawned = 0, perLayer: number[] = [], cum: number[] = [];
    const falls: Fall[] = [];
    const sprites: HTMLCanvasElement[][] = [];
    const pouchImgs: HTMLImageElement[] = LAYERS.map((p) => { const i = new Image(); i.decoding = "async"; i.src = img.card(p); return i; });
    Promise.all(LAYERS.map((p) => grainSprites(p.grain, Math.round((grainSize[p.grain] * 1.8 + 2) * 2 * K)))).then((s) => s.forEach((a, i) => (sprites[i] = a)));

    const packW = () => Math.min(W * 0.26, 170, H * 0.2);
    const layout = () => {
      if (W < 40 || H < 40) return false;
      settled.width = cv.width; settled.height = cv.height;
      // leave headroom above the jar for the tilted pouch (it reaches about 1.1 pouch-widths above the mouth)
      const head = packW() * 1.12 + 64;
      const bottom = H * 0.04;
      const jw = Math.min(W * 0.62, 400), jh = Math.max(120, Math.min(H * 0.6, jw * 1.35, H - bottom - head));
      jar = { x: (W - jw) / 2 + W * 0.06, y: H - jh - bottom, w: jw, h: jh };
      cols = new Array(Math.max(1, Math.ceil((jar.w - 24) / cw))).fill(0);
      const layerH = (jar.h - 40) * 0.9 / LAYERS.length;
      perLayer = LAYERS.map((p) => { const d = grainSize[p.grain] * 2 * K * 0.85; return Math.round((layerH * (jar.w - 24)) / (d * d * 0.85)); });
      cum = perLayer.reduce<number[]>((a, n) => (a.push((a.at(-1) ?? 0) + n), a), []);
      spawned = 0; falls.length = 0;
      sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, settled.width, settled.height);
      return true;
    };
    let laid = false;
    const stopFit = fitCanvas(cv, (w, h, r) => {
      if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1 && laid) return;
      W = w; H = h; dpr = r;
      laid = layout();
    });

    const layerOf = (n: number) => { let L = 0; while (L < cum.length - 1 && n >= cum[L]) L++; return L; };
    const mouth = () => ({ x: jar.x + jar.w * 0.5, y: jar.y - 40 });

    const settle = (f: Fall) => {
      const inner = jar.x + 12;
      let c = Math.max(0, Math.min(cols.length - 1, Math.round((f.x - inner) / cw)));
      const rad = grainSize[LAYERS[f.L].grain] * K * 0.85;
      const reach = Math.max(1, Math.round(rad / cw));
      // roll downhill until the slope under the grain is below the angle of repose
      const slope = cw * 0.52, R = reach + 1;
      const at = (k: number) => (k < 0 || k >= cols.length ? Infinity : cols[k]);
      for (let step = 0; step < 400; step++) {
        const dl = (cols[c] - at(c - R)) / R, dr = (cols[c] - at(c + R)) / R;
        if (dl > slope && dl >= dr) c--; else if (dr > slope) c++; else break;
      }
      const h = cols[c];
      for (let j = -reach; j <= reach; j++) {
        const k = c + j;
        if (k < 0 || k >= cols.length) continue;
        const bump = rad * 1.6 * Math.sqrt(Math.max(0, 1 - (j / (reach + 1)) ** 2));
        cols[k] = Math.max(cols[k], h + bump * 0.75);
      }
      const sp = sprites[f.L]?.[f.i];
      if (!sp) return;
      const floor = jar.y + jar.h - 14;
      sg.setTransform(dpr, 0, 0, dpr, 0, 0);
      sg.translate(inner + c * cw, floor - h - rad * 0.5);
      sg.rotate(f.r);
      sg.drawImage(sp, -sp.width / 2, -sp.width / 2);
    };

    const fillTo = (target: number) => {
      // when the reader scrolls back above the first layer, the jar empties
      if (target < spawned - 400 && target < 20) laid = layout();
      let budget = still ? 1e9 : budgetPerFrame;
      while (spawned < target && budget-- > 0) {
        const L = layerOf(spawned);
        const m = mouth();
        const f: Fall = { x: m.x + (Math.random() - 0.5) * 22, y: m.y + Math.random() * 8, vx: (Math.random() - 0.5) * 1.6, vy: 1 + Math.random(), r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25, L, i: (Math.random() * 6) | 0 };
        spawned++;
        if (still) settle(f); else falls.push(f);
      }
    };

    const drawJar = (back: boolean) => {
      const { x, y, w, h } = jar;
      g.save();
      if (back) {
        g.fillStyle = "rgba(255,250,240,.35)";
        g.beginPath(); g.roundRect(x, y, w, h, [26, 26, 34, 34]); g.fill();
      } else {
        g.lineWidth = 3; g.strokeStyle = "rgba(74,26,16,.55)";
        g.beginPath(); g.roundRect(x, y, w, h, [26, 26, 34, 34]); g.stroke();
        const hl = g.createLinearGradient(x, 0, x + w, 0);
        hl.addColorStop(0, "rgba(255,255,255,.35)"); hl.addColorStop(0.12, "rgba(255,255,255,.08)"); hl.addColorStop(0.8, "rgba(255,255,255,0)"); hl.addColorStop(0.88, "rgba(255,255,255,.22)"); hl.addColorStop(0.94, "rgba(255,255,255,0)");
        g.fillStyle = hl; g.beginPath(); g.roundRect(x, y, w, h, [26, 26, 34, 34]); g.fill();
        // rim
        g.fillStyle = "#A93A1E"; g.beginPath(); g.roundRect(x - 8, y - 14, w + 16, 22, 10); g.fill();
        g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x, y - 10, w, 3);
      }
      g.restore();
    };

    let budgetPerFrame = 9;
    const frame = (ms: number) => {
      if (!laid) return;
      const paused = motionPaused() && !still;
      const dt = paused ? 0 : ms / 16.667;
      budgetPerFrame = Math.max(1, Math.round(9 * dt));
      const total = cum.at(-1) ?? 0;
      if (!paused) fillTo(Math.floor(prog.current * 1.02 * total));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      drawJar(true);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(settled, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const floor = jar.y + jar.h - 14, inner = jar.x + 12;
      for (let i = falls.length - 1; i >= 0; i--) {
        const f = falls[i];
        f.vy += 0.42 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
        if (f.x < inner + 4) { f.x = inner + 4; f.vx *= -0.4; }
        if (f.x > jar.x + jar.w - 16) { f.x = jar.x + jar.w - 16; f.vx *= -0.4; }
        const c = Math.max(0, Math.min(cols.length - 1, Math.round((f.x - inner) / cw)));
        if (f.y >= floor - cols[c] - 4) { settle(f); falls.splice(i, 1); continue; }
        const sp = sprites[f.L]?.[f.i];
        if (sp) { g.translate(f.x, f.y); g.rotate(f.r); g.drawImage(sp, -sp.width / 2, -sp.width / 2); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
      }
      drawJar(false);
      // the pouch pouring, tilted over the jar mouth
      const L = layerOf(Math.max(0, spawned - 1));
      const im = pouchImgs[L];
      const pouring = falls.length > 0 || (spawned < total && prog.current > 0.002);
      const tilt = pouring ? 2.05 : 1.7;
      const pw = packW(), ph = pw * 1.43;
      const m = mouth();
      if (im.complete && im.naturalWidth) {
        g.save();
        g.translate(m.x + 10, m.y - 30);
        g.rotate(tilt);
        g.shadowColor = "rgba(90,26,12,.35)"; g.shadowBlur = 24; g.shadowOffsetY = 10;
        g.drawImage(im, -pw * 0.5, -ph * 0.02, pw, ph);
        g.restore();
      }
    };
    const stop = loopWhileVisible(cv, frame);
    return () => { stop(); stopFit(); };
  }, []);

  const p = LAYERS[active];
  return (
    <section ref={sec} className="relative h-[520vh] bg-[linear-gradient(180deg,var(--sky2),#ffe9c2_40%,var(--sky1))]" aria-labelledby="jar-title">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="wrap grid h-full grid-rows-[auto_1fr] items-center gap-2 pt-20 md:grid-cols-[1fr_1.1fr] md:grid-rows-1 md:gap-6">
          <div className="relative z-10">
            <p className="eyebrow">Dals and pulses</p>
            <h2 id="jar-title" className="h-en mt-4 text-[clamp(29px,3.8vw,55px)] text-ink">
              One dabba, <span className="text-ink2">seven dals</span>, poured grain by grain.
            </h2>
            <p className="mt-5 hidden max-w-[44ch] text-[16.5px] text-ink/80 md:block">
              Keep scrolling to fill the jar. Every layer is a pulse we clean, sort and pack ourselves, from everyday toor to the rajma you save for Sunday.
            </p>
            <ol className="mt-8 hidden gap-1.5 md:grid" aria-label="Layers in the jar">
              {LAYERS.map((l, i) => (
                <li key={l.slug}>
                  <Link
                    href={`/products/${l.slug}`}
                    className={`group flex items-baseline gap-3 rounded-xl px-3 py-1.5 transition-all duration-500 ${i === active ? "translate-x-2 bg-white/60 shadow-[0_6px_20px_-12px_rgba(110,30,10,.6)]" : i < active ? "opacity-70" : "opacity-35"}`}
                  >
                    <span className="h-deva text-[22px] text-ink" lang="hi">{l.hi}</span>
                    <span className="text-[14px] font-semibold uppercase tracking-[.12em] text-ink2">{l.en}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex h-full min-h-0 flex-col pb-[max(16px,3svh)]">
            {/* the jar gets the space that is left; the caption sits below it in the flow, so they never overlap */}
            <div className="relative min-h-0 flex-1">
              <canvas ref={cvs} className="absolute inset-0 h-full w-full" aria-label={`A glass jar filling with layers of ${LAYERS.map((l) => l.en).join(", ")}`} role="img" />
            </div>
            <p className="tagline mx-auto mt-4 line-clamp-3 h-[4.05em] max-w-[36ch] shrink-0 px-2 text-center text-[16px] leading-[1.35] text-ink2 md:mt-6 md:text-[20px]" aria-live="polite">
              Now pouring: {p.en}. {p.desc}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
