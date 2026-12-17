"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Papercut from "../Papercut";
import Rain from "../Rain";
import { COMPANY } from "@/lib/catalog";

const HeroPouches = dynamic(() => import("./HeroPouches"), { ssr: false });
const RAIN = ["arhar", "corn", "rajmalal", "moongsabut", "chanadal", "makhana", "masoormalka"];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      ScrollTrigger.create({ ...st, onUpdate: (s) => { progress.current = s.progress; } });
      gsap.to(".hero-sun", { yPercent: 22, ease: "none", force3D: true, scrollTrigger: st });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative isolate min-h-[100svh] overflow-hidden bg-[linear-gradient(180deg,var(--sky1)_0%,var(--sky2)_95%)]"
      aria-labelledby="hero-title"
    >
      <div className="hero-sun pointer-events-none absolute right-[-14vw] top-[10vh] aspect-square w-[min(80vw,760px)] will-change-transform lg:right-[2vw]" aria-hidden>
        <div className="absolute inset-0 rounded-full bg-[var(--ring2)] opacity-60" />
        <div className="absolute inset-[9%] rounded-full bg-[var(--ring1)]" />
        <div className="absolute inset-[19%] rounded-full bg-[radial-gradient(circle,#fffdf8_0%,var(--sun)_60%,var(--ring1)_100%)]" />
      </div>
      <Rain kinds={RAIN} count={20} className="z-0 opacity-90" />
      <Papercut className="z-[2]" scroll={140} />

      <div className="wrap relative z-[3] grid min-h-[100svh] items-center gap-4 pb-[14vh] pt-24 lg:grid-cols-[1.05fr_1fr]">
        <div className="enter">
          <p className="eyebrow">Amita Foods · {COMPANY.city}, {COMPANY.state}</p>
          <h1 id="hero-title">
            <span className="h-deva mt-4 block text-[clamp(40px,6.2vw,88px)] text-ink" lang="hi">
              माँ का भरोसा,<br />हर दाने में
            </span>
            <span className="h-en mt-4 block max-w-[28ch] text-[clamp(19px,1.9vw,26px)] text-ink2">
              Atta, dals and pulses for the everyday Indian kitchen. 30 staples, each one pure and unmixed.
            </span>
          </h1>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/products" className="btn glow">
              See all 30 products
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
            <Link href="/contact" className="btn btn-ghost glow">Become a distributor</Link>
          </div>
        </div>
        <div className="relative h-[42svh] min-h-[300px] lg:h-[72svh]">
          <HeroPouches progress={progress} />
        </div>
      </div>
    </section>
  );
}
