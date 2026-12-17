"use client";
import { useEffect, useRef } from "react";
import { grainSprites, spritePx, reduceMotion, motionPaused } from "@/lib/grains";
import { fitCanvas, loopWhileVisible, isCoarse } from "@/lib/loop";

type Drop = { x: number; y: number; v: number; r: number; vr: number; s: number; k: number; i: number; a: number };

/**
 * A few grains drifting down behind a section, at three depths. Speeds are in pixels per second,
 * so the drift looks the same on a 60 Hz phone and a 180 Hz monitor. The pointer does not touch them.
 */
export default function Rain({ kinds, count = 22, className = "" }: { kinds: string[]; count?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = kinds.join(",");

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    const list = key.split(",");
    const sprites: HTMLCanvasElement[][] = [];
    let W = 0, H = 0, dpr = 1;
    const n = Math.round(count * (isCoarse() ? 0.55 : 1));
    const drops: Drop[] = [];
    const spawn = (y: number): Drop => {
      const depth = Math.random();
      return {
        x: Math.random() * W, y, v: 18 + depth * 42, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.6,
        s: 0.45 + depth * 0.6, k: (Math.random() * list.length) | 0, i: (Math.random() * 6) | 0, a: 0.35 + depth * 0.55,
      };
    };
    const draw = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      for (const d of drops) {
        const sp = sprites[d.k]?.[d.i];
        if (!sp) continue;
        const w = sp.width * d.s * 0.5;
        const c = Math.cos(d.r) * dpr, s = Math.sin(d.r) * dpr;
        g.globalAlpha = d.a;
        g.setTransform(c, s, -s, c, d.x * dpr, d.y * dpr);
        g.drawImage(sp, -w / 2, -w / 2, w, w);
      }
      g.globalAlpha = 1;
    };
    const stopFit = fitCanvas(cv, (w, h, r) => {
      const first = !W;
      W = w; H = h; dpr = r;
      if (first) for (let i = 0; i < n; i++) drops.push(spawn(Math.random() * H));
      draw();
    });
    Promise.all(list.map((k) => grainSprites(k, spritePx(k, 1)))).then((s) => { s.forEach((a, i) => (sprites[i] = a)); draw(); });

    if (reduceMotion()) return stopFit;
    const stop = loopWhileVisible(cv, (dt) => {
      if (motionPaused()) return;
      const sec = dt / 1000;
      for (const d of drops) {
        d.y += d.v * sec;
        d.r += d.vr * sec;
        if (d.y > H + 30) Object.assign(d, spawn(-30));
      }
      draw();
    });
    return () => { stop(); stopFit(); };
  }, [key, count]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
