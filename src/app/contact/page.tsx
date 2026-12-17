import type { Metadata } from "next";
import { Suspense } from "react";
import Papercut from "@/components/Papercut";
import EnquiryForm from "@/components/EnquiryForm";
import { COMPANY } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Contact and distributor enquiries",
  description: `Call Amita Foods on ${COMPANY.phone} or send an enquiry for prices, pack sizes and distribution in your area.`,
};

const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${COMPANY.street}, ${COMPANY.city} ${COMPANY.pin}`)}`;

export default function ContactPage() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--sky1),var(--sky2))] pb-[30vh] pt-36" aria-labelledby="c-title">
      <Papercut scroll={80} />
      <div className="wrap relative z-[3] grid gap-12 md:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="eyebrow">Talk to us</p>
          <h1 id="c-title" className="h-en mt-4 text-[clamp(33px,4.3vw,62px)] text-ink">Prices, pack sizes and stock for your shop.</h1>
          <p className="mt-5 max-w-[44ch] text-[16.5px] text-ink/75">
            Shops, distributors and families are all welcome. Call customer care, or fill the form and it opens as a WhatsApp message to the same number.
          </p>
          <dl className="mt-10 grid gap-6 text-[17px]">
            <div>
              <dt className="eyebrow">Customer care</dt>
              <dd className="mt-1"><a className="h-en link-u text-[30px] text-ink" href={`tel:+91${COMPANY.phone}`}>{COMPANY.phone}</a></dd>
            </div>
            <div>
              <dt className="eyebrow">Office</dt>
              <dd className="mt-1 text-ink/85">
                <address className="not-italic">{COMPANY.name}<br />{COMPANY.street}<br />{COMPANY.city} {COMPANY.pin}, {COMPANY.state}</address>
                <a className="link-u mt-2 inline-block font-bold text-ink2" href={MAP} target="_blank" rel="noopener">Get directions</a>
              </dd>
            </div>
          </dl>
        </div>
        <div className="rounded-[28px] bg-white/70 p-[clamp(22px,3vw,40px)] shadow-[0_30px_60px_-36px_rgba(110,30,10,.6)] backdrop-blur">
          <Suspense fallback={null}>
            <EnquiryForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
