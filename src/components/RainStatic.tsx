"use client";
import Rain from "./Rain";

const MIX = ["corn", "arhar", "rajmalal", "moongsabut", "makhana", "masoormalka", "kabuli", "uradkali"];

/** Rain with a fixed mix, usable from server pages. */
export default function RainStatic({ kinds = MIX, count = 18 }: { kinds?: string[]; count?: number }) {
  return <Rain kinds={kinds} count={count} className="z-0" />;
}
