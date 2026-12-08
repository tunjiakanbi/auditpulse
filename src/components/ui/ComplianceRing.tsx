// Compliance Ring — progress ring for the hero KPI (Figma: M3 Compliance Ring).
// Decorative: the percentage is always shown as text next to it.
export function ComplianceRing({ pct, size = 64 }: { pct: number; size?: number }) {
  const stroke = size * 0.12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-m3-container-high" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - clamped / 100)}
        className="stroke-m3-primary transition-[stroke-dashoffset] duration-700 ease-m3-emphasized-decelerate motion-reduce:transition-none"
      />
    </svg>
  );
}
