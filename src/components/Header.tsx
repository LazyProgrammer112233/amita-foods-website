"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "./Brand";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/products?range=atta", label: "Atta" },
  { href: "/products?range=dal", label: "Dals" },
  { href: "/story", label: "Our story" },
];

/**
 * The bar reads the scroll position once per frame and only flips two data attributes when they
 * actually change, so React never re-renders on scroll and the bar never repaints mid-frame.
 * Hiding needs 12px of travel in one direction, so small wheel jitters cannot make it blink.
 */
export default function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(path);
  if (path !== prevPath) { setPrevPath(path); setOpen(false); }

  useEffect(() => {
    const el = bar.current!;
    let last = scrollY, anchor = scrollY, dirWas = 0, solid = "", hidden = "", queued = false;
    const apply = () => {
      queued = false;
      const y = Math.max(0, scrollY);
      const s = y > 24 ? "1" : "0";
      const dir = Math.sign(y - last);
      if (dir && dir !== dirWas) { anchor = last; dirWas = dir; }
      let h = hidden || "0";
      if (y < 200) h = "0";
      else if (dir > 0 && y - anchor > 12) h = "1";
      else if (dir < 0 && anchor - y > 12) h = "0";
      last = y;
      if (s !== solid) { solid = s; el.dataset.solid = s; }
      if (h !== hidden) { hidden = h; el.dataset.hidden = h; }
    };
    const on = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
    apply();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
  }, [open]);

  return (
    <>
    <header
      ref={bar}
      data-open={open ? "1" : "0"}
      className="group/bar fixed inset-x-0 top-0 z-50 h-[var(--nav)] transform-gpu transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] will-change-transform data-[hidden=1]:data-[open=0]:-translate-y-full"
    >
      <div className="absolute inset-0 bg-sky1/95 opacity-0 shadow-[0_1px_0_rgba(169,58,30,.14)] transition-opacity duration-300 group-data-[open=1]/bar:opacity-100 group-data-[solid=1]/bar:opacity-100" aria-hidden />
      <div className="wrap relative flex h-full items-center justify-between">
        <Link href="/" aria-label="Amita Foods home" className="rounded-lg">
          <Wordmark size={34} />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="link-u py-2 text-[15px] font-semibold text-ink">
              {n.label}
            </Link>
          ))}
          <Link href="/contact" className="btn glow !min-h-[42px] !text-[14px]">Talk to us</Link>
        </nav>
        <button
          type="button"
          className="grid h-12 w-12 place-items-center rounded-full md:hidden"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="relative block h-3.5 w-6">
            <span className={`absolute left-0 top-0 h-0.5 w-6 bg-ink transition-transform ${open ? "translate-y-[6px] rotate-45" : ""}`} />
            <span className={`absolute bottom-0 left-0 h-0.5 w-6 bg-ink transition-transform ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
    </header>
    <div id="menu" hidden={!open} className="fixed inset-x-0 bottom-0 top-[var(--nav)] z-[49] bg-sky1 md:hidden">
        <nav aria-label="Mobile" className="wrap flex flex-col pt-4 pb-[env(safe-area-inset-bottom)]">
          {[...NAV, { href: "/contact", label: "Talk to us" }].map((n) => (
            <Link key={n.href} href={n.href} className="h-en border-b border-ink/10 py-4 text-[26px] text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
