"use client";
import { useEffect, useSyncExternalStore } from "react";

const EVT = "amita-still";
const read = () => document.documentElement.dataset.still === "1";
const subscribe = (cb: () => void) => { addEventListener(EVT, cb); return () => removeEventListener(EVT, cb); };
const write = (s: boolean) => {
  document.documentElement.dataset.still = s ? "1" : "0";
  sessionStorage.setItem(EVT, s ? "1" : "0");
  dispatchEvent(new Event(EVT));
};

/** Pauses the falling grains and floating pouches for the rest of the visit. */
export default function MotionToggle() {
  const still = useSyncExternalStore(subscribe, read, () => false);
  useEffect(() => { write(sessionStorage.getItem(EVT) === "1"); }, []);
  return (
    <button
      type="button"
      onClick={() => write(!still)}
      aria-pressed={still}
      className="glow fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-3 z-[58] flex h-10 items-center gap-2 rounded-full bg-white/90 px-3.5 text-[12.5px] font-bold text-ink shadow-[0_8px_24px_-10px_rgba(110,30,10,.55)]"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        {still ? <path d="M7 4l13 8-13 8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
      </svg>
      {still ? "Play animation" : "Pause animation"}
    </button>
  );
}
