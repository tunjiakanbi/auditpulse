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
3. Copy two values into `.env` (start from `.env.example`):
   - `VITE_SUPABASE_URL` is `https://<project-ref>.supabase.co`. The project ref is the ID in your dashboard URL (`/dashboard/project/<project-ref>`).
   - `VITE_SUPABASE_ANON_KEY` takes your **publishable** key from *Project Settings → API Keys* (it starts with `sb_publishable_…`).

### Which Supabase key to use

Supabase now has two kinds of API key. Use the publishable one:

| Key | Where it is | Use it here? |
|---|---|---|
| **Publishable** (`sb_publishable_…`) | *Settings → API Keys* | **Yes.** This is the key Supabase recommends for browser apps. |
| Legacy **anon** (a long `eyJ…` JWT) | *Settings → API Keys → Legacy API Keys* | It works too, but Supabase labels it legacy and may switch these keys off later. |
| **Secret** (`sb_secret_…`) and legacy **service_role** | same pages | **Never.** These keys bypass Row-Level Security. Keep them out of `.env` and out of any `VITE_` variable, because Vite bundles every `VITE_` variable into the public JavaScript. |

- The variable is still called `VITE_SUPABASE_ANON_KEY` to match the guide, and `supabase-js` accepts either key in it without code changes.
- The publishable key isn't a secret. It's meant to ship in the front end, and your RLS policies are what protect the data.
- `.env` is gitignored. On Vercel, add the same two variables under *Project Settings → Environment Variables*, or connect the project through the Supabase integration.

> **Security note (demo policies):** the RLS and Storage policies are wide open on purpose so the demo works without sign-in. Because the anon key ships in the front-end bundle, anyone who loads the site can read and update audit rows **and upload files to the `audit-evidence` bucket**. Before using real data, tighten the table policies to `auth.uid()` checks and limit the Storage insert policy to authenticated users (see the comments in `schema.sql`).

Without these variables the app reads the same dataset from `src/data/seedAudits.ts`, which is generated from the SQL and uses the same UUIDs.

## dotLottie milestones

Three animations from [LottieFiles](https://lottiefiles.com) are in `public/lottie/`. Each one plays only at a real async milestone (`src/components/motion/LottieMilestone.tsx`):

| File | Milestone | Source animation |
|---|---|---|
| `verification-seal.lottie` | Approve Control confirmed (plays once) | 1080 × 1080 vector, 8.0 s at 24 fps, played at ≈6.7× so it lasts ~1.2 s |
| `document-scan.lottie` | SOC 2 / VPAT evidence uploading (loops) | 600 × 600 vector, 3.8 s at 60 fps |
| `empty-radar.lottie` | Filters return zero rows (loops) | 618 × 618, 3.0 s at 30 fps, includes a 140 KB PNG |

They're decorative: hidden from screen readers (`aria-hidden`), and they don't autoplay when `prefers-reduced-motion` is set. To swap one out, keep the same file name.

## Design tokens

All M3 color roles and motion curves live in `src/index.css` under `@theme`, so they're available as Tailwind utilities (`bg-m3-container-high`, `text-m3-on-surface-variant`, `ease-m3-emphasized-decelerate`, …). They mirror the **Audit M3 Tokens** variables in the Figma file *AuditPulse — Material 3 Design System*.
