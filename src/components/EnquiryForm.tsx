"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { products, COMPANY, bySlug } from "@/lib/catalog";

type Errors = Partial<Record<"name" | "phone" | "city", string>>;

export default function EnquiryForm() {
  const q = useSearchParams();
  const pre = bySlug(q.get("product") ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Errors = {};
    if (!v("name")) err.name = "Please tell us your name.";
    if (!/^[6-9]\d{9}$/.test(v("phone").replace(/\D/g, "").slice(-10))) err.phone = "Enter a 10-digit mobile number.";
    if (!v("city")) err.city = "Which town or city are you in?";
    setErrors(err);
    if (Object.keys(err).length) {
      (e.currentTarget.querySelector(`[name="${Object.keys(err)[0]}"]`) as HTMLElement | null)?.focus();
      return;
    }
    const lines = [
      `Namaste Amita Foods, this is ${v("name")} (${v("type")}) from ${v("city")}.`,
      v("product") ? `Product: ${v("product")}` : "",
      v("message"),
      `My number: ${v("phone")}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${COMPANY.phoneIntl}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    setSent(true);
  };

  const field = "mt-1.5 block h-12 w-full rounded-xl border border-ink/15 bg-white px-4 text-[16px] text-ink outline-none transition focus:border-l3 focus:ring-4 focus:ring-l1/40";
  const label = "text-[14.5px] font-bold text-ink";
  const err = (k: keyof Errors) => errors[k] && <p id={`${k}-err`} className="mt-1.5 text-[14px] font-semibold text-l4">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate className="grid gap-5" aria-labelledby="form-title">
      <h2 id="form-title" className="h-en text-[28px] text-ink">Send an enquiry</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>Your name
          <input name="name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
          {err("name")}
        </label>
        <label className={label}>Mobile number
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-err" : undefined} />
          {err("phone")}
        </label>
        <label className={label}>Town or city
          <input name="city" autoComplete="address-level2" className={field} aria-invalid={!!errors.city} aria-describedby={errors.city ? "city-err" : undefined} />
          {err("city")}
        </label>
        <label className={label}>You are a
          <select name="type" className={field} defaultValue="Shop owner">
            <option>Shop owner</option>
            <option>Distributor</option>
            <option>Supermarket buyer</option>
            <option>Home cook</option>
          </select>
        </label>
      </div>
      <label className={label}>Product
        <select name="product" className={field} defaultValue={pre ? `${pre.en} (${pre.hi})` : ""}>
          <option value="">All products / not sure yet</option>
          {products.map((p) => <option key={p.slug}>{`${p.en} (${p.hi})`}</option>)}
        </select>
      </label>
      <label className={label}>Message
        <textarea name="message" rows={4} className={`${field} h-auto py-3`} placeholder="Quantities, pack sizes, delivery area…" />
      </label>
      <button type="submit" className="btn justify-center sm:justify-self-start">
        Send on WhatsApp
      </button>
      <p className="text-[14px] text-ink/60" aria-live="polite">
        {sent ? `WhatsApp opened with your message to ${COMPANY.phone}. Press send there to reach us.` : "Your message opens in WhatsApp; nothing is sent until you press send there."}
      </p>
    </form>
  );
}
