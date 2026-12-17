import Link from "next/link";
import Papercut from "../Papercut";
import { COMPANY } from "@/lib/catalog";

export default function Stockist() {
  return (
    <section aria-labelledby="stock-title" className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--sky1),var(--sky2))] pb-[34vh] pt-[16vh]">
      <Papercut scroll={-60} />
      <div className="wrap relative z-[3] text-center">
        <p className="eyebrow">For shops and distributors</p>
        <h2 id="stock-title" className="h-en mx-auto mt-4 max-w-[20ch] text-[clamp(31px,4.3vw,65px)] text-ink">
          Stock all thirty Amita staples on your shelf.
        </h2>
        <p className="mx-auto mt-5 max-w-[48ch] text-[16.5px] text-ink/75">
          Kirana, supermarket or distributor: call our Sultanpur office or send an enquiry, and we will share the price list and pack sizes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn">Send an enquiry</Link>
          <a href={`tel:+91${COMPANY.phone}`} className="btn btn-ghost">Call {COMPANY.phone}</a>
        </div>
      </div>
    </section>
  );
}
