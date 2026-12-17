import { Suspense } from "react";
import type { Metadata } from "next";
import ProductGrid, { Grid } from "@/components/ProductGrid";
import Papercut from "@/components/Papercut";
import Rain from "@/components/RainStatic";

export const metadata: Metadata = {
  title: "All products",
  description: "Thirty Amita staples: atta and millet flours, dals and pulses, makhana, sabudana and peanuts.",
};

export default function ProductsPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--sky1),var(--sky2))] pb-[26vh] pt-36" aria-labelledby="pp-title">
        <Rain />
        <Papercut scroll={120} />
        <div className="wrap relative z-[3]">
          <p className="eyebrow">The Amita pantry</p>
          <h1 id="pp-title" className="h-en mt-4 max-w-[16ch] text-[clamp(34px,4.8vw,72px)] text-ink">Thirty staples, one honest label.</h1>
          <p className="mt-5 max-w-[52ch] text-[16.5px] text-ink/75">
            Thirteen atta and millet flours, fourteen dals and pulses, and three fasting-day favourites. Open any pack to see what it is best for.
          </p>
        </div>
      </section>
      <section className="relative bg-sky1 pb-28 pt-10" aria-label="Products">
        <div className="wrap">
          <Suspense fallback={<Grid range="all" />}>
            <ProductGrid />
          </Suspense>
        </div>
      </section>
    </>
  );
}
