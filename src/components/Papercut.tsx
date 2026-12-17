"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { hillPath } from "@/lib/hills";

export { hillPath };

export type Layer = { yl: number; ym: number; yr: number; amp: number; phase: number; fill: string; depth: number; waves?: number };

export const LABEL_HILLS: Layer[] = [
  { yl: 680, ym: 640, yr: 700, amp: 14, phase: 1.0, fill: "var(--l1)", depth: 0.25 },
  { yl: 740, ym: 710, yr: 750, amp: 16, phase: 2.4, fill: "var(--l2)", depth: 0.5 },
  { yl: 800, ym: 775, yr: 790, amp: 14, phase: 0.3, fill: "var(--l3)", depth: 0.8 },
  { yl: 860, ym: 840, yr: 850, amp: 10, phase: 4.1, fill: "var(--l4)", depth: 1.1, waves: 4 },
];

/**
 * The label's layered hills as cut-paper planes. They separate in depth only as the page scrolls
 * (GSAP scrub on the shared clock, transform only). The paper shadow is a second path drawn once,
 * not a CSS filter, so nothing is re-rasterised while scrolling.
 */
export default function Papercut({
  layers = LABEL_HILLS, w = 1600, h = 900, className = "", scroll = 90,
}: { layers?: Layer[]; w?: number; h?: number; className?: string; scroll?: number }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const els = root.current!.querySelectorAll<SVGSVGElement>("[data-depth]");
      els.forEach((el) => {
        gsap.fromTo(el, { y: 0 }, {
          y: scroll * Number(el.dataset.depth), ease: "none", force3D: true,
          scrollTrigger: { trigger: root.current!.parentElement, start: "top top", end: "bottom top", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, [scroll]);

  return (
    <div ref={root} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {layers.map((l, i) => {
        const d = hillPath(w, h, l.yl, l.ym, l.yr, l.amp, l.phase, l.waves);
        return (
          <svg
            key={i}
            data-depth={l.depth}
            viewBox={`0 0 ${w} ${h}`}
            preserveAspectRatio="xMidYMax slice"
            overflow="visible"
            className="absolute inset-x-0 bottom-0 h-full w-full will-change-transform"
          >
            <path d={d} fill="rgba(107,30,14,.2)" transform="translate(0,-7)" />
            <path d={d} fill={l.fill} />
          </svg>
        );
      })}
    </div>
  );
}
