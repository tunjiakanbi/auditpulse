// Phase 5 placeholder — verifies the M3 @theme tokens compile.
// Replaced by the full workspace shell in Phase 8.2.
import { ShieldCheck } from 'lucide-react';

const SURFACES = [
  ['bg-m3-background', 'background'],
  ['bg-m3-container-low', 'container-low'],
  ['bg-m3-container-lowest', 'container-lowest'],
  ['bg-m3-container-high', 'container-high'],
] as const;

const BADGES = [
  ['bg-m3-compliant-container text-m3-compliant', 'Compliant'],
  ['bg-m3-review-container text-m3-review', 'In Review'],
  ['bg-m3-error-container text-m3-error', 'Non-Compliant'],
] as const;

export default function App() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-10">
      <header className="flex items-center gap-3">
        <ShieldCheck className="size-8 text-m3-primary" aria-hidden />
        <div>
          <h1 className="text-2xl font-semibold">AuditPulse</h1>
          <p className="text-sm text-m3-on-surface-variant">
            Phase 5 scaffold · Vite + React + TypeScript + Tailwind v4 · M3 tokens
          </p>
        </div>
      </header>

      <section aria-labelledby="surfaces" className="flex flex-col gap-3">
        <h2 id="surfaces" className="text-sm font-medium text-m3-on-surface-variant">
          Tonal surface ladder
        </h2>
        <div className="grid grid-cols-4 gap-4">
          {SURFACES.map(([cls, label]) => (
            <div key={label} className={`${cls} h-24 rounded-2xl border border-m3-outline-variant p-4 text-xs`}>
              {label}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="badges" className="flex flex-wrap items-center gap-3">
        <h2 id="badges" className="sr-only">Status badges</h2>
        {BADGES.map(([cls, label]) => (
          <span key={label} className={`${cls} rounded-full px-2.5 py-1 text-[11px] font-medium tracking-[0.5px]`}>
            {label}
          </span>
        ))}
        <button className="ml-auto h-10 rounded-full bg-m3-primary px-6 text-sm font-medium text-m3-on-primary transition-transform duration-150 ease-out active:scale-[0.98]">
          + New Audit
        </button>
      </section>
    </main>
  );
}
