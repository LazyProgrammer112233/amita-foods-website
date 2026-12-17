"use client";
import { useEffect, useRef, useState } from "react";
import { PouchStage } from "@/lib/pouchStage";
import { motionPaused } from "@/lib/grains";

/** One pouch you can drag round, with a front and back switch. Nothing moves on hover. */
export default function ProductPouch({ file, name }: { file: string; name: string }) {
  const host = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const drag = useRef<{ x: number; t: number } | null>(null);
  const [side, setSide] = useState<"front" | "back">("front");

  useEffect(() => {
    let t = 0;
    const stage = new PouchStage(host.current!, [{ file, pose: { s: 1 } }], 4.6, (dt, s) => {
      if (!motionPaused()) t += dt / 1000;
      const p = s.pouches[0];
      p.target = { ...p.target, ry: turn.current + Math.sin(t * 0.45) * 0.06, y: Math.sin(t * 0.8) * 0.03 };
    });
    return () => stage.dispose();
  }, [file]);

  const flip = (s: "front" | "back") => {
    setSide(s);
    const base = Math.round(turn.current / (2 * Math.PI)) * 2 * Math.PI;
    turn.current = base + (s === "back" ? Math.PI : 0);
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={host}
        className="absolute inset-0 cursor-grab touch-pan-y select-none opacity-0 transition-opacity duration-700 active:cursor-grabbing data-[ready=1]:opacity-100"
        onPointerDown={(e) => { drag.current = { x: e.clientX, t: turn.current }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) turn.current = drag.current.t + (e.clientX - drag.current.x) * 0.012; }}
        onPointerUp={() => {
          drag.current = null;
          const n = ((turn.current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          setSide(n > Math.PI / 2 && n < (3 * Math.PI) / 2 ? "back" : "front");
        }}
        onPointerCancel={() => { drag.current = null; }}
        role="img"
        aria-label={`3D view of the ${name} pouch, ${side} side. Drag to turn it, or use the Front and Back buttons.`}
      />
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-white/80 p-1 shadow-[0_8px_24px_-12px_rgba(110,30,10,.5)]">
        {(["front", "back"] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={side === s}
            onClick={() => flip(s)}
            className={`glow h-11 rounded-full px-5 text-[14px] font-bold capitalize transition-colors ${side === s ? "bg-l4 text-cream" : "text-ink"}`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
