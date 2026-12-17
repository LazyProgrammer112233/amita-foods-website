"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const STEPS = [
  { hi: "खेत", en: "From the field", text: "Grain chosen at harvest and checked for colour, size and freshness before it comes in.", art: "/art/11-whole-wheat-atta.svg", alt: "Ears of wheat over a bowl of atta", bg: "var(--l1)", fg: "var(--ink)", grain: "wheat" },
  { hi: "सफ़ाई", en: "Cleaned and sorted", text: "Stones, husk and broken grain taken out before anything is milled or packed.", art: "/art/17-arhar-dal.svg", alt: "A pigeon pea plant over a bowl of toor dal", bg: "var(--l2)", fg: "var(--ink)", grain: "arhar" },
  { hi: "पिसाई", en: "Milled one grain at a time", text: "Each atta is ground on its own, so maize stays maize and ragi stays ragi.", art: "/art/01-makka-atta.svg", alt: "Corn cobs over a bowl of maize flour", bg: "var(--ink2)", fg: "var(--cream)", grain: "corn" },
  { hi: "पैकिंग", en: "Packed in Sultanpur", text: "Sealed in our pouch with the label you know, ready for the shelf and the kitchen.", art: "/pouch/30-chana-dal-front.webp", alt: "An Amita chana dal pouch", bg: "var(--l4)", fg: "var(--cream)", grain: "chanadal" },
];

export default function Journey() {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-step]", sec.current);
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        gsap.to(c.querySelector("[data-inner]"), { scale: 0.92, ease: "none", force3D: true,
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top top+=80", scrub: true },
        });
        gsap.to(c.querySelector("[data-shade]"), {
          opacity: 1, ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top top+=80", scrub: true },
        });
      });
      cards.forEach((c) => {
        gsap.fromTo(c.querySelector("[data-art]"), { y: 60, rotate: -4 }, { y: -40, rotate: 3, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sec} aria-labelledby="journey-title" className="relative bg-sky1 pb-[10vh] pt-[14vh]">
      <div className="wrap">
        <p className="eyebrow">How a pack is made</p>
        <h2 id="journey-title" className="h-en mt-3 max-w-[18ch] text-[clamp(29px,3.8vw,55px)] text-ink">From the field to your kitchen shelf, in four steps.</h2>
      </div>
      <ol className="wrap mt-12">
        {STEPS.map((s, i) => (
          <li key={s.en} data-step className="sticky top-[76px] h-[calc(100svh-96px)] pb-6">
            <div data-inner className="relative grid h-full origin-top grid-rows-[auto_1fr] overflow-hidden rounded-[28px] p-[clamp(24px,4vw,56px)] shadow-[0_-20px_50px_-30px_rgba(74,26,16,.6)] md:grid-cols-[1.1fr_1fr] md:grid-rows-1" style={{ background: s.bg, color: s.fg }}>
              <div data-shade className="pointer-events-none absolute inset-0 z-[5] bg-[rgba(42,14,8,.35)] opacity-0" aria-hidden />
              <div className="relative z-[2] flex flex-col justify-between">
                <span className="text-[14px] font-bold tracking-[.25em]">STEP {i + 1} / 4</span>
                <div>
                  <p className="h-deva text-[clamp(48px,6.9vw,110px)]" lang="hi">{s.hi}</p>
                  <h3 className="h-en mt-2 text-[clamp(22px,2.6vw,38px)]">{s.en}</h3>
                  <p className="mt-3 max-w-[36ch] text-[16.5px]">{s.text}</p>
                </div>
              </div>
              <div className="relative flex items-center justify-center">
                <div className="absolute aspect-square w-[80%] rounded-full bg-[var(--sun)] opacity-90" aria-hidden />
                <div data-art className="relative h-[85%] w-[70%]">
                  <Image src={s.art} alt={s.alt} fill sizes="(max-width: 768px) 70vw, 480px" className="object-contain drop-shadow-[0_24px_30px_rgba(60,15,5,.35)]" />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
