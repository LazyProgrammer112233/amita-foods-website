/** The label's layered hills, as cut-paper planes that separate in depth with the pointer and the scroll. */
export function hillPath(w: number, h: number, yl: number, ym: number, yr: number, amp: number, phase: number, waves = 6.2) {
  let d = "";
  for (let k = 0; k <= 60; k++) {
    const t = k / 60;
    const x = -20 + t * (w + 40);
    const base = (1 - t) ** 2 * yl + 2 * (1 - t) * t * ym + t ** 2 * yr;
    const y = base + amp * Math.sin(t * waves + phase);
    d += `${k ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d + `L${w + 20},${h + 40} L-20,${h + 40} Z`;
}

