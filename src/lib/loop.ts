"use client";
import { gsap } from "gsap";

/**
 * One clock for the whole site. GSAP's ticker runs on requestAnimationFrame, so it fires once per
 * display refresh: 60, 120, 144 or 180 times a second, whatever the screen does. Lenis, ScrollTrigger,
 * the canvases and the 3D pouches all step on it, so nothing runs on a second timer and every
 * frame shows one consistent scroll position.
 */
export type Step = (dtMs: number, nowMs: number) => void;

export function addLoop(step: Step) {
  const fn = (time: number, delta: number) => step(Math.min(delta, 64), time * 1000);
  gsap.ticker.add(fn);
  return () => gsap.ticker.remove(fn);
}

/** Run a step only while its element is on screen (with a margin so it is warm when it arrives). */
export function loopWhileVisible(el: Element, step: Step, margin = "150px") {
  let stop: (() => void) | null = null;
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting && !stop) stop = addLoop(step);
      else if (!e.isIntersecting && stop) { stop(); stop = null; }
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => { io.disconnect(); stop?.(); };
}

export const isCoarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
export const canvasDpr = () => Math.min(window.devicePixelRatio || 1, isCoarse() ? 2 : 1.5);

/** Keep a canvas's backing store matched to its CSS size; calls back with the new size. */
export function fitCanvas(cv: HTMLCanvasElement, onSize: (w: number, h: number, dpr: number) => void) {
  const apply = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = canvasDpr();
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    onSize(w, h, dpr);
  };
  const ro = new ResizeObserver(apply);
  ro.observe(cv);
  apply();
  return () => ro.disconnect();
}
