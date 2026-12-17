import type { Metadata } from "next";
import Link from "next/link";
import Papercut from "@/components/Papercut";
import RainStatic from "@/components/RainStatic";
import Journey from "@/components/home/Journey";
import PromiseBand from "@/components/home/Promise";
import { COMPANY } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Our story",
  description: "Amita Foods Corporation packs atta, dals and pulses in Sultanpur, Uttar Pradesh, under one promise: a mother's trust, in every grain.",
};

export default function StoryPage() {
  return (
    <>
      <section className="relative isolate min-h-[92svh] overflow-hidden bg-[linear-gradient(180deg,var(--sky1),var(--sky2))] pb-[28vh] pt-40" aria-labelledby="s-title">
        <div className="pointer-events-none absolute left-1/2 top-[14vh] aspect-square w-[min(90vw,820px)] -translate-x-1/2 rounded-full bg-[var(--ring1)]" aria-hidden />
        <div className="pointer-events-none absolute left-1/2 top-[22vh] aspect-square w-[min(66vw,560px)] -translate-x-1/2 rounded-full bg-[var(--sun)]" aria-hidden />
        <RainStatic kinds={["wheat", "barley", "corn", "jowar"]} count={16} />
        <Papercut scroll={180} />
        <div className="wrap relative z-[3] text-center">
          <p className="eyebrow">Our story</p>
          <p className="h-deva mx-auto mt-5 text-[clamp(45px,6.9vw,103px)] text-ink" lang="hi">{COMPANY.promiseHi}</p>
          <h1 id="s-title" className="h-en mx-auto mt-4 max-w-[24ch] text-[clamp(21px,2.2vw,31px)] text-ink2">
            {COMPANY.name} packs the staples a family kitchen runs on, from {COMPANY.city}, {COMPANY.state}.
          </h1>
        </div>
      </section>

      <section className="bg-sky1 py-[14vh]" aria-labelledby="why-title">
        <div className="wrap grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <h2 id="why-title" className="h-en text-[clamp(28px,3.3vw,48px)] text-ink">The name on the pack is a promise to the person cooking.</h2>
          <div className="grid gap-5 text-[17px] text-ink/80">
            <p>
              Atta, dal and the fasting-day flours are bought every week, by the kilo, and judged at the stove. A roti that tears or a dal that will not soften is noticed at once. That is the standard we pack to.
            </p>
            <p>
              So every Amita pack holds one thing, the thing on the label. Single-grain atta with no maida mixed in. Dals cleaned and sorted before they are sealed. The same promise is printed in Hindi on the front of all thirty packs: {COMPANY.promiseHi}.
            </p>
            <p>
              Our label is cut-paper hills under a rising sun, the colours of a field at harvest. You will find it on every shelf we reach.
            </p>
            <Link href="/products" className="btn mt-3 self-start">See the thirty products</Link>
          </div>
        </div>
      </section>

      <Journey />
      <PromiseBand />
    </>
  );
}
