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
├── supabase/schema.sql            # tables, RLS, Storage bucket, seed data
├── public/lottie/                 # verification-seal / document-scan / empty-radar .lottie
└── src/
    ├── index.css                  # @import "tailwindcss" + @theme M3 color & motion tokens
    ├── types/audit.ts             # domain types
    ├── data/seedAudits.ts         # Q4 2026 fallback dataset
    ├── lib/supabase.ts            # typed Supabase client
    ├── services/auditService.ts   # dual-mode repository
    ├── components/motion/         # LottieMilestone
    ├── components/audit/          # AuditSideSheet                            (Phase 8)
    └── App.tsx                    # workspace shell                           (Phase 8)
```

## Supabase (optional)

1. Create a free organization and project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste `supabase/schema.sql` and run it. It creates the `audits` and `audit_controls` tables, public demo RLS policies, the public `audit-evidence` Storage bucket (with an upload policy), and the Q4 2026 seed data: 6 vendors and 18 controls. The script is safe to re-run.
3. Copy **Project URL** and the **anon public** key from *Project Settings → API* into `.env`.

> **Security note (demo policies):** the RLS and Storage policies are wide open on purpose so the demo works without sign-in. Because the anon key ships in the front-end bundle, anyone who loads the site can read and update audit rows **and upload files to the `audit-evidence` bucket**. Before using real data, tighten the table policies to `auth.uid()` checks and limit the Storage insert policy to authenticated users (see the comments in `schema.sql`).

Without these variables the app reads the same dataset from `src/data/seedAudits.ts`, which is generated from the SQL and uses the same UUIDs.

## dotLottie milestones

Download three `.lottie` files from LottieFiles into `public/lottie/`: `verification-seal.lottie`, `document-scan.lottie` and `empty-radar.lottie`. They're decorative (`aria-hidden`) and don't autoplay when `prefers-reduced-motion` is set.

## Design tokens

All M3 color roles and motion curves live in `src/index.css` under `@theme`, so they're available as Tailwind utilities (`bg-m3-container-high`, `text-m3-on-surface-variant`, `ease-m3-emphasized-decelerate`, …). They mirror the **Audit M3 Tokens** variables in the Figma file *AuditPulse — Material 3 Design System*.
