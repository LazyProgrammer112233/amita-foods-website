"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Rain from "../Rain";
import { COMPANY } from "@/lib/catalog";

const LINES = [
  { big: "Pure and unmixed.", small: "One grain in the pack, the grain on the label." },
  { big: "Zero maida.", small: "Our atta is the whole grain, milled, nothing stretched with refined flour." },
  { big: "Naturally gluten-free.", small: "Maize, millets, buckwheat, rice and every pulse we pack." },
  { big: "Rich in protein.", small: "Fourteen dals and pulses for the everyday thali." },
];
const DUST = ["wheat", "jowar", "bajra", "ragi"];

export default function PromiseBand() {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const words = gsap.utils.toArray<HTMLElement>(".pw", sec.current);
      gsap.fromTo(words, { opacity: 0.38 }, {
        opacity: 1, stagger: 0.12, ease: "none",
        scrollTrigger: { trigger: sec.current, start: "top 70%", end: "bottom 60%", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sec} aria-labelledby="promise-title" className="relative overflow-hidden bg-l4 py-[16vh] text-cream">
      <Rain kinds={DUST} count={14} className="opacity-50" />
      <div className="wrap relative z-[2]">
        <p className="eyebrow !text-[#ffe0a0]">The promise on every pack</p>
        <h2 id="promise-title" className="h-deva mt-4 text-[clamp(38px,5.2vw,79px)] text-l1" lang="hi">{COMPANY.promiseHi}</h2>
        <p className="tagline mt-2 text-[clamp(19px,1.9vw,26px)] text-cream/95">{COMPANY.promiseEn}</p>
        <ul className="mt-14 grid gap-10">
          {LINES.map((l) => (
            <li key={l.big} className="grid gap-2 border-t border-cream/15 pt-8 md:grid-cols-[1.3fr_1fr] md:items-baseline">
              <p className="h-en text-[clamp(33px,4.6vw,72px)] leading-none">
                {l.big.split(" ").map((w, i) => (
                  <span key={i} className="pw inline-block pr-[.25em]">{w}</span>
                ))}
              </p>
              <p className="max-w-[38ch] text-[16.5px] text-cream">{l.small}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
