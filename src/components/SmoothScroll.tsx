"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

gsap.registerPlugin(ScrollTrigger);
// iOS and Android resize the viewport when the address bar slides; re-measuring then makes pinned scenes jump
ScrollTrigger.config({ ignoreMobileResize: true });

declare global {
  interface Window { __lenis?: Lenis }
}

export default function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    gsap.ticker.lagSmoothing(0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // touch screens keep the phone's own native scrolling; mouse wheels get Lenis smoothing
    if (reduce) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.12, wheelMultiplier: 0.9, syncTouch: false, anchors: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    // fonts and images settle a moment after a route change; measure pinned scenes after that
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [path]);

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return null;
}
