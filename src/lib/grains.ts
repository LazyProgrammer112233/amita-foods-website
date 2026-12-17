"use client";
import { grainSize } from "./catalog";

/** Grain sprites drawn once from the label's own SVG grains into small bitmaps. */
const cache = new Map<string, Promise<HTMLCanvasElement[]>>();

export function grainSprites(kind: string, px = 22): Promise<HTMLCanvasElement[]> {
  const key = `${kind}@${px}`;
  let p = cache.get(key);
  if (!p) {
    p = Promise.all(
      Array.from({ length: 6 }, (_, v) =>
        new Promise<HTMLCanvasElement>((ok) => {
          const im = new Image();
          im.decoding = "async";
          im.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = px;
            c.getContext("2d")!.drawImage(im, 0, 0, px, px);
            ok(c);
          };
          im.onerror = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 1;
            ok(c);
          };
          im.src = `/grains/${kind}-${v}.svg`;
        }),
      ),
    );
    cache.set(key, p);
  }
  return p;
}

/** sprite pixel size so that every grain kind keeps its real relative size */
export function spritePx(kind: string, unit = 1.15) {
  const s = grainSize[kind] ?? 5;
  return Math.max(10, Math.round((s * 1.8 + 2) * 2 * unit * 2));
}

export type Particle = {
  x: number; y: number; vx: number; vy: number; r: number; vr: number;
  s: number; life: number; max: number; img: number; dust: boolean; col: string; rest: boolean;
};

export const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** the visitor's pause switch, kept for the visit */
export const motionPaused = () => typeof document !== "undefined" && document.documentElement.dataset.still === "1";
