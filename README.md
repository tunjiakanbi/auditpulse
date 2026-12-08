# AuditPulse

IT compliance, accessibility and vendor-risk tracker built on Google Material Design 3 — tonal surfaces instead of drop shadows, WCAG-compliant color-container pairs, and an M3 Modal Side Sheet for inspecting SOC 2 Type II and WCAG 2.1 AA audit evidence.

**Live demo:** [auditpulse-steel.vercel.app](https://auditpulse-steel.vercel.app)

**Figma prototypes:** [Desktop](https://www.figma.com/proto/PJ8RS8RESgIR30VjJJhhpM/AuditPulse-%E2%80%94-Material-3-Design-System?node-id=14-6394&page-id=61-2387&starting-point-node-id=14-6394&scaling=scale-down&content-scaling=fixed) · [Tablet](https://www.figma.com/proto/PJ8RS8RESgIR30VjJJhhpM/AuditPulse-%E2%80%94-Material-3-Design-System?node-id=14-6713&page-id=61-2388&starting-point-node-id=14-6713&scaling=scale-down&content-scaling=fixed) · [Mobile](https://www.figma.com/proto/PJ8RS8RESgIR30VjJJhhpM/AuditPulse-%E2%80%94-Material-3-Design-System?node-id=14-6830&page-id=61-2389&starting-point-node-id=14-6830&scaling=scale-down&content-scaling=fixed) (each starts in Light; switch to Dark or System from the theme control)

**Stack:** Vite · React · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Storage) · dotLottie · Vercel

## Screenshots

**Desktop (M3 large): navigation drawer, light and dark**

<p>
  <img src="docs/screenshots/desktop-light.png" alt="AuditPulse desktop workspace in light mode: navigation drawer, compliance KPIs, vendor audit table and upcoming deadlines" width="49%">
  <img src="docs/screenshots/desktop-dark.png" alt="AuditPulse desktop workspace in dark mode" width="49%">
</p>

**Audit evidence side sheet**

<img src="docs/screenshots/desktop-side-sheet.png" alt="Modal side sheet showing audit evidence and the control checklist for Customer Portal Web App" width="100%">

**Tablet (M3 medium): navigation rail**

<p>
  <img src="docs/screenshots/tablet-light.png" alt="AuditPulse tablet layout in light mode with a navigation rail" width="40%">
  <img src="docs/screenshots/tablet-dark.png" alt="AuditPulse tablet layout in dark mode" width="40%">
</p>

**Phone (M3 compact): bottom navigation bar and full-screen evidence dialog**

<p>
  <img src="docs/screenshots/mobile-light.png" alt="AuditPulse phone layout in light mode: vendor list, extended FAB and bottom navigation bar" width="30%">
  <img src="docs/screenshots/mobile-dark.png" alt="AuditPulse phone layout in dark mode" width="30%">
  <img src="docs/screenshots/mobile-evidence-dialog.png" alt="Full-screen audit evidence dialog on phone" width="30%">
</p>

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
    ├── lib/format.ts              # dates, natural sort, KPI maths
    ├── components/ui/             # StatusBadge, buttons, Snackbar
    ├── components/audit/          # AuditSideSheet, NewAuditDialog
    └── App.tsx                    # workspace shell: drawer, KPIs, chips, table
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

## How it works

- **Due dates** appear as urgency chips: *Overdue* (red), *Soon* (14 days or less, amber), *Upcoming* (neutral). Within 30 days they read "Due in N days". **Upcoming deadlines** lists open audits due in the next 30 days, overdue first, and each tile opens its audit.
- **Vendor monograms** (initials on a tonal circle) start every row. Seed vendors keep the tones used in Figma; new vendors get a stable tone hashed from their name. The six tones avoid status green, amber and red, and their text contrast is 6.5:1 or better.
- **The compliance ring** on Overall Compliance is decorative (`aria-hidden`), because the percentage is always shown as text.
- **Controls:** checking a control marks it *Compliant*. Unchecking it sets *In Review*, and if the audit was already approved, it reopens the audit too. Changes are optimistic and roll back with an error message if Supabase rejects them.
- **Approve Control** unlocks once every control is verified. It sets the audit to *Compliant* and plays the verification seal.
- **Evidence uploads** (PDF/DOC/DOCX, up to 10 MB) go to `audit-evidence/<audit-id>/` in Supabase Storage, and the list reloads from Storage when the sheet opens.
- **Request Evidence** opens your email client with the outstanding controls already filled in.
- **+ New Audit** adds a vendor or system with status *In Review*. Controls are mapped in Supabase for now.

## Responsive layout (M3 window size classes)

The breakpoints are defined in `src/index.css` as `medium:` (600px) and `large:` (1200px), with `expanded:` (840px) available. They mirror the Figma tablet (834 × 1194) and mobile (390 × 844) frames.

| | Compact < 600px | Medium 600–1199px | Large ≥ 1200px |
|---|---|---|---|
| Navigation | Bottom navigation bar | 80px navigation rail | 240px navigation drawer |
| + New Audit | Extended FAB | Top app bar button | Top app bar button |
| KPIs | Compact 3-up (label + value) | Full cards | Full cards |
| Filter chips | Scroll horizontally | Wrap | Wrap |
| Vendors | Two-line M3 list | Table: Vendor · Framework · Status | Full 5-column table |
| Evidence | Full-screen dialog, rises from the bottom | 540px side sheet | 540px side sheet |

Every clickable element shows a pointer cursor. Tailwind v4's preflight resets buttons to `cursor: default`, so a base rule restores it.

## Dark mode

- **Default:** the app follows the device setting (`prefers-color-scheme`) and updates live if it changes.
- **The control:** a **System / Light / Dark** choice. It's a segmented radio group at the bottom of the navigation drawer on large screens, and a theme button with a menu at the bottom of the rail (medium) or in the top app bar (compact). A manual choice is saved in `localStorage` under `auditpulse-theme`; choosing System clears it.
- **No flash:** an inline script in `index.html` sets `<html data-theme>` before first paint, so a dark-mode user never sees a light frame.
- **Tokens:** the dark values live in `src/index.css` under `html[data-theme='dark']` and mirror the **Dark** mode of the Audit M3 Tokens collection in Figma. Every pair passes WCAG AA, most at 7:1 or better.
- **Overlays:** scrims use `m3-scrim` (#191C20 in light, black in dark) and the snackbar uses inverse-surface tokens, so overlays stay readable in both themes.

## Accessibility (WCAG 2.2 AA)

- The side sheet and New Audit form are native modal `<dialog>`s, so focus stays inside them and **Esc** closes them. Closing returns focus to the row or button that opened it.
- Status changes are announced through a polite live region, rendered inside whichever dialog is open, because content outside a modal dialog is inert.
- Real `<table>` markup, `aria-pressed` filter chips, labelled checkboxes and visible focus rings.
- An axe-core scan (WCAG 2.0/2.1/2.2 A and AA rules) reports no violations in light or dark, at phone, tablet and desktop sizes.
- The theme menu follows the menu-button pattern: arrow keys, Home/End, Enter or Space to choose, and Esc returns focus to the button.
- `prefers-reduced-motion` turns off the sheet slide and the animations.
- **Contrast:** `m3-compliant` is `#047857` in code, darker than the Figma token `#059669`. The Figma green only reaches 3.3:1 on its badge background, below AA's 4.5:1.

## Deployment (Vercel)

1. Import the repository in Vercel. The framework preset is **Vite**, and the default build (`npm run build`) and `dist` output work as-is. `vercel.json` adds the SPA rewrite.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under *Project Settings → Environment Variables* for Production, Preview and Development. The **Config** type is fine because both values are public. Redeploy after you change them, since Vite bakes them in at build time.
3. Pushes to `main` deploy to production automatically.

## Design tokens

All M3 color roles and motion curves live in `src/index.css` under `@theme`, so they're available as Tailwind utilities (`bg-m3-container-high`, `text-m3-on-surface-variant`, `ease-m3-emphasized-decelerate`, …). They mirror the **Audit M3 Tokens** variables in the Figma file *AuditPulse — Material 3 Design System*.
