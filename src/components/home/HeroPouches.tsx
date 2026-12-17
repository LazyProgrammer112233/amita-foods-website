"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import { PouchStage } from "@/lib/pouchStage";
import { motionPaused } from "@/lib/grains";

/**
 * Three pouches from the real labels. They sway slowly; scrolling turns the toor dal round and fans the
 * others out. With a mouse they lean toward the pointer, and a quick move gives them a springy wobble that
 * settles on its own. The spring is stepped in real time, so it feels the same at 60 Hz and at 180 Hz.
 */
export default function HeroPouches({ progress }: { progress: MutableRefObject<number> }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    let t = 0;
    const still = () => motionPaused() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // pointer, as -1..1 across the hero; and a damped spring per pouch for the wobble
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, lx: 0, ly: 0 };
    const wob = [0, 1, 2].map(() => ({ a: 0, v: 0, b: 0, w: 0 }));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const nx = Math.max(-1.4, Math.min(1.4, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1.4, Math.min(1.4, ((e.clientY - r.top) / r.height) * 2 - 1));
      // kick each spring by how fast the pointer moved; nearer pouches get the stronger kick
      const dx = nx - ptr.lx, dy = ny - ptr.ly;
      ptr.lx = nx; ptr.ly = ny;
      if (!still()) {
        const near = [-0.55, 0.55, 0].map((cx) => 1 - Math.min(1, Math.abs(nx - cx) * 0.8));
        wob.forEach((w, i) => {
          w.v += Math.max(-3, Math.min(3, dx * 9)) * (0.35 + near[i]);
          w.w += Math.max(-3, Math.min(3, dy * 7)) * (0.35 + near[i]);
        });
      }
      ptr.tx = nx; ptr.ty = ny;
    };
    const onLeave = () => { ptr.tx = 0; ptr.ty = 0; };
    const hero = el.closest("section") ?? el;
    if (fine) {
      hero.addEventListener("pointermove", onMove, { passive: true });
      hero.addEventListener("pointerleave", onLeave);
    }

    const stage = new PouchStage(
      el,
      [
        { file: "01-makka-atta", pose: { x: -1.05, y: 0.12, z: -0.9, ry: 0.42, s: 0.88 } },
        { file: "24-rajma-chitra", pose: { x: 1.05, y: 0.12, z: -0.9, ry: -0.42, s: 0.88 } },
        { file: "17-arhar-dal", pose: { x: 0, y: -0.05, z: 0.4, ry: -0.16, s: 1.02 } },
      ],
      6.4,
      (dt, s) => {
        const sec = dt / 1000;
        if (!still()) t += sec;
        // ease the pointer, then step the springs (stiff, lightly damped: a few visible bounces)
        const k = 1 - Math.exp(-sec * 6);
        ptr.x += (ptr.tx - ptr.x) * k;
        ptr.y += (ptr.ty - ptr.y) * k;
        const sub = Math.max(1, Math.ceil(dt / 8));
        for (const w of wob) {
          for (let n = 0; n < sub; n++) {
            const h = sec / sub;
            w.v += (-90 * w.a - 7 * w.v) * h; w.a += w.v * h;
            w.w += (-90 * w.b - 7 * w.w) * h; w.b += w.w * h;
          }
        }
        const p = progress.current;
        const [l, r, c] = s.pouches;
        const sway = (n: number) => Math.sin(t * 0.45 + n) * 0.05;
        const lean = (1 - p) * 0.26, tilt = (1 - p) * 0.12;
        const [wl, wr, wc] = wob;
        l.target = { ...l.target, x: -1.05 - p * 0.9, z: -0.9 - p * 0.4, ry: 0.42 + p * 0.5 + sway(1) + ptr.x * lean + wl.a * 0.09, rx: ptr.y * tilt + wl.b * 0.06, rz: -wl.a * 0.035, y: 0.12 - p * 0.35 + Math.sin(t * 0.8 + 1) * 0.025 };
        r.target = { ...r.target, x: 1.05 + p * 0.9, z: -0.9 - p * 0.4, ry: -0.42 - p * 0.5 + sway(2) + ptr.x * lean + wr.a * 0.09, rx: ptr.y * tilt + wr.b * 0.06, rz: -wr.a * 0.035, y: 0.12 - p * 0.35 + Math.sin(t * 0.8 + 2) * 0.025 };
        c.target = { ...c.target, ry: -0.16 + p * Math.PI + sway(0) + ptr.x * lean * 1.1 + wc.a * 0.1, rx: 0.04 + Math.sin(t * 0.6) * 0.02 + ptr.y * tilt + wc.b * 0.07, rz: -wc.a * 0.04, y: -0.05 - p * 0.4 + Math.sin(t * 0.8) * 0.03, s: 1.02 - p * 0.1 };
      },
    );
    // the wobble needs a quicker follow than the slow scroll easing
    stage.pouches.forEach((pc) => { const step = pc.step.bind(pc); pc.step = (d: number) => step(d, 11); });
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      stage.dispose();
    };
  }, [progress]);
  return <div ref={host} className="absolute inset-0 opacity-0 transition-opacity duration-700 data-[ready=1]:opacity-100" />;
}
