"use client";
import { useEffect } from "react";

/** Feeds the pointer position to the `.glow` element under it, at most once per frame. */
export default function GlowPointer() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let el: HTMLElement | null = null, x = 0, y = 0, queued = false;
    const apply = () => {
      queued = false;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${(x - r.left).toFixed(1)}px`);
      el.style.setProperty("--gy", `${(y - r.top).toFixed(1)}px`);
    };
    const move = (e: PointerEvent) => {
      el = (e.target as Element | null)?.closest<HTMLElement>(".glow") ?? null;
      x = e.clientX; y = e.clientY;
      if (el && !queued) { queued = true; requestAnimationFrame(apply); }
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return null;
}
