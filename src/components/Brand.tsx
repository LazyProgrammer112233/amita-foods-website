export function Emblem({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden>
      <circle cx="24" cy="24" r="22" fill="#F59A2C" />
      <circle cx="24" cy="24" r="19" fill="none" stroke="#A93A1E" strokeWidth=".6" />
      <path d="M15.64,26 A8.36,8.36 0 0 1 32.36,26 Z" fill="#E4572E" />
      <g stroke="#A93A1E" strokeWidth="1.1" strokeLinecap="round">
        <line x1="12.31" y1="22.87" x2="7.42" y2="21.56" /><line x1="14.73" y1="18.22" x2="10.85" y2="14.97" />
        <line x1="18.89" y1="15.03" x2="16.75" y2="10.45" /><line x1="24" y1="13.9" x2="24" y2="8.84" />
        <line x1="29.11" y1="15.03" x2="31.25" y2="10.45" /><line x1="33.27" y1="18.22" x2="37.15" y2="14.97" />
        <line x1="35.69" y1="22.87" x2="40.58" y2="21.56" />
      </g>
      <g fill="none" stroke="#A93A1E" strokeWidth="1.2" strokeLinecap="round">
        <path d="M5.96,29 L42.04,29" /><path d="M8.6,34 Q24,31 39.4,34" /><path d="M13,39 Q24,35 35,39" />
      </g>
    </svg>
  );
}

export function Wordmark({ light = false, size = 40 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5" translate="no">
      <Emblem size={size} />
      <span className="flex flex-col leading-none">
        <span className="font-mark tracking-[.12em]" style={{ fontSize: size * 0.62, color: light ? "var(--cream)" : "var(--ink)" }}>AMITA</span>
        <span className="font-mark tracking-[.5em]" style={{ fontSize: size * 0.22, color: light ? "var(--l1)" : "var(--ink2)", marginTop: 3 }}>FOODS</span>
      </span>
    </span>
  );
}
