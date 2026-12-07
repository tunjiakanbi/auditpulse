# AuditPulse

IT compliance, accessibility and vendor-risk tracker built on Google Material Design 3 — tonal surfaces instead of drop shadows, WCAG-compliant color-container pairs, and an M3 Modal Side Sheet for inspecting SOC 2 Type II and WCAG 2.1 AA audit evidence.

**Stack:** Vite · React · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Storage) · dotLottie · Vercel

## Getting started

```bash
npm install
cp .env.example .env   # optional — leave empty to use the offline seed data
npm run dev
```

## Project layout

```
auditpulse/
├── vercel.json                    # SPA routing rewrite
├── .env.example                   # VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
├── supabase/schema.sql            # tables, RLS, Storage bucket, seed data   (Phase 6)
├── public/lottie/                 # verification-seal / document-scan / empty-radar .lottie
└── src/
    ├── index.css                  # @import "tailwindcss" + @theme M3 color & motion tokens
    ├── types/audit.ts             # domain types                              (Phase 7)
    ├── data/seedAudits.ts         # Q4 2026 fallback dataset                  (Phase 7)
    ├── lib/supabase.ts            # typed Supabase client                     (Phase 7)
    ├── services/auditService.ts   # dual-mode repository                      (Phase 7)
    ├── components/motion/         # LottieMilestone                           (Phase 7)
    ├── components/audit/          # AuditSideSheet                            (Phase 8)
    └── App.tsx                    # workspace shell                           (Phase 8)
```

## Design tokens

All M3 color roles and motion curves live in `src/index.css` under `@theme`, so they're available as Tailwind utilities (`bg-m3-container-high`, `text-m3-on-surface-variant`, `ease-m3-emphasized-decelerate`, …). They mirror the **Audit M3 Tokens** variables in the Figma file *AuditPulse — Material 3 Design System*.
