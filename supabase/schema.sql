-- supabase/schema.sql
-- AuditPulse — tables, Row-Level Security, Storage bucket and Q4 2026 seed data.
-- Safe to re-run: every statement is idempotent.

create extension if not exists "pgcrypto";

-- ───────────────────────── Tables ─────────────────────────
create table if not exists public.audits (
  id                 uuid primary key default gen_random_uuid(),
  vendor_name        text not null,
  system_description text not null,
  framework          text not null check (framework in ('SOC 2 Type II', 'WCAG 2.1 AA', 'ISO 27001')),
  owner_name         text not null,
  last_audit_date    date not null default current_date,
  due_date           date not null default (current_date + interval '14 days'),
  status             text not null check (status in ('Compliant', 'In Review', 'Non-Compliant')),
  created_at         timestamptz not null default now()
);

create table if not exists public.audit_controls (
  id                uuid primary key default gen_random_uuid(),
  audit_id          uuid not null references public.audits(id) on delete cascade,
  control_code      text not null,
  title             text not null,
  evidence_summary  text not null,
  evidence_file_url text,
  status            text not null check (status in ('Compliant', 'In Review', 'Non-Compliant')),
  updated_at        timestamptz not null default now()
);

create index if not exists audit_controls_audit_id_idx on public.audit_controls (audit_id);

-- ─────────────── Row-Level Security (public demo policies) ───────────────
-- Tighten these to auth.uid() ownership checks for multi-tenant use.
alter table public.audits enable row level security;
alter table public.audit_controls enable row level security;

drop policy if exists "Allow public read audits" on public.audits;
create policy "Allow public read audits" on public.audits for select using (true);

drop policy if exists "Allow public insert audits" on public.audits;
create policy "Allow public insert audits" on public.audits for insert with check (true);

drop policy if exists "Allow public update audits" on public.audits;
create policy "Allow public update audits" on public.audits for update using (true);

drop policy if exists "Allow public read controls" on public.audit_controls;
create policy "Allow public read controls" on public.audit_controls for select using (true);

drop policy if exists "Allow public update controls" on public.audit_controls;
create policy "Allow public update controls" on public.audit_controls for update using (true);

-- ─────────────── Storage: SOC 2 PDFs & WCAG VPAT reports ───────────────
insert into storage.buckets (id, name, public)
values ('audit-evidence', 'audit-evidence', true)
on conflict (id) do nothing;

-- The bucket is public-read; these let the anon key upload into it.
-- ⚠ Demo only: the anon key ships in the front-end bundle, so in practice ANYONE
-- can upload files here. Before real use, restrict the insert policy to
-- authenticated users (e.g. `to authenticated` + an owner check on auth.uid()).
drop policy if exists "Allow public read audit evidence" on storage.objects;
create policy "Allow public read audit evidence" on storage.objects
  for select using (bucket_id = 'audit-evidence');

drop policy if exists "Allow public upload audit evidence" on storage.objects;
create policy "Allow public upload audit evidence" on storage.objects
  for insert with check (bucket_id = 'audit-evidence');

-- ─────────────── Seed: Q4 2026 audit cycle ───────────────
-- Fixed UUIDs keep this in sync with src/data/seedAudits.ts (the offline fallback).
insert into public.audits
  (id, vendor_name, system_description, framework, owner_name, last_audit_date, due_date, status)
values
  ('a0000000-0000-4000-8000-000000000001', 'Okta Identity Cloud',      'SSO & identity provider',      'SOC 2 Type II', 'Priya Shah',   '2026-11-18', '2027-05-18', 'Compliant'),
  ('a0000000-0000-4000-8000-000000000002', 'Customer Portal Web App',  'Public customer web app',      'WCAG 2.1 AA',   'Marcus Lee',   '2026-12-02', '2026-12-15', 'In Review'),
  ('a0000000-0000-4000-8000-000000000003', 'Snowflake Data Warehouse', 'Analytics & reporting data',   'SOC 2 Type II', 'Dana Ortiz',   '2026-10-29', '2027-04-29', 'Compliant'),
  ('a0000000-0000-4000-8000-000000000004', 'Legacy Billing Gateway',   'Payment processing (on-prem)', 'ISO 27001',     'Ravi Patel',   '2026-06-14', '2026-12-20', 'Non-Compliant'),
  ('a0000000-0000-4000-8000-000000000005', 'Atlassian Jira Cloud',     'Engineering work tracking',    'ISO 27001',     'Elena Brooks', '2026-11-05', '2027-05-05', 'Compliant'),
  ('a0000000-0000-4000-8000-000000000006', 'Zendesk Support Suite',    'Customer support desk',        'SOC 2 Type II', 'Sam Okafor',   '2026-11-26', '2026-12-30', 'In Review')
on conflict (id) do nothing;

insert into public.audit_controls
  (id, audit_id, control_code, title, evidence_summary, status)
values
  -- Okta Identity Cloud
  ('c0000000-0000-4000-8000-000000000101', 'a0000000-0000-4000-8000-000000000001', 'CC6.1', 'Logical access security',            'Evidence: Okta SOC 2 Type II report · no exceptions noted',           'Compliant'),
  ('c0000000-0000-4000-8000-000000000102', 'a0000000-0000-4000-8000-000000000001', 'CC6.2', 'User provisioning & deprovisioning', 'Evidence: SCIM audit log export · 100% of leavers removed < 24h',      'Compliant'),
  ('c0000000-0000-4000-8000-000000000103', 'a0000000-0000-4000-8000-000000000001', 'CC7.2', 'Security event monitoring',          'Evidence: SIEM integration screenshots · alerts routed to SOC',       'Compliant'),
  -- Customer Portal Web App
  ('c0000000-0000-4000-8000-000000000201', 'a0000000-0000-4000-8000-000000000002', 'WCAG 1.4.3', 'Contrast Minimum (AA)',  'Evidence: Lighthouse + Axe Audit · 4.8:1 verified',                    'Compliant'),
  ('c0000000-0000-4000-8000-000000000202', 'a0000000-0000-4000-8000-000000000002', 'WCAG 2.1.1', 'Keyboard (A)',           'Evidence: Manual keyboard walkthrough · 2 focus traps found',          'In Review'),
  ('c0000000-0000-4000-8000-000000000203', 'a0000000-0000-4000-8000-000000000002', 'WCAG 2.4.7', 'Focus Visible (AA)',     'Evidence: Axe DevTools + visual QA · 3:1 focus ring',                  'Compliant'),
  ('c0000000-0000-4000-8000-000000000204', 'a0000000-0000-4000-8000-000000000002', 'WCAG 4.1.2', 'Name, Role, Value (A)',  'Evidence: VoiceOver / NVDA pass pending · 5 unlabeled controls',       'Non-Compliant'),
  -- Snowflake Data Warehouse
  ('c0000000-0000-4000-8000-000000000301', 'a0000000-0000-4000-8000-000000000003', 'CC6.7', 'Encryption in transit & at rest',    'Evidence: Snowflake SOC 2 report · TLS 1.2+ and AES-256 confirmed',   'Compliant'),
  ('c0000000-0000-4000-8000-000000000302', 'a0000000-0000-4000-8000-000000000003', 'CC8.1', 'Change management',                  'Evidence: dbt CI approvals · 42 of 42 changes peer-reviewed',          'Compliant'),
  ('c0000000-0000-4000-8000-000000000303', 'a0000000-0000-4000-8000-000000000003', 'A1.2',  'Backup & recovery',                  'Evidence: Time Travel + Fail-safe restore test · RTO 2h met',          'Compliant'),
  -- Legacy Billing Gateway
  ('c0000000-0000-4000-8000-000000000401', 'a0000000-0000-4000-8000-000000000004', 'A.8.24', 'Use of cryptography',               'Evidence: SSL Labs scan · TLS 1.0 still enabled on gateway',           'Non-Compliant'),
  ('c0000000-0000-4000-8000-000000000402', 'a0000000-0000-4000-8000-000000000004', 'A.8.8',  'Technical vulnerability management', 'Evidence: Nessus scan · 3 critical CVEs unpatched > 90 days',          'Non-Compliant'),
  ('c0000000-0000-4000-8000-000000000403', 'a0000000-0000-4000-8000-000000000004', 'A.5.30', 'ICT readiness for continuity',      'Evidence: DR runbook draft · failover test scheduled Dec 18',         'In Review'),
  -- Atlassian Jira Cloud
  ('c0000000-0000-4000-8000-000000000501', 'a0000000-0000-4000-8000-000000000005', 'A.5.15', 'Access control',                    'Evidence: Atlassian Access SSO enforcement · groups reviewed Q4',      'Compliant'),
  ('c0000000-0000-4000-8000-000000000502', 'a0000000-0000-4000-8000-000000000005', 'A.8.15', 'Logging',                           'Evidence: Audit log retention 180 days · exported to SIEM',           'Compliant'),
  -- Zendesk Support Suite
  ('c0000000-0000-4000-8000-000000000601', 'a0000000-0000-4000-8000-000000000006', 'CC6.1', 'Logical access security',            'Evidence: Zendesk SOC 2 Type II report · bridge letter requested',     'Compliant'),
  ('c0000000-0000-4000-8000-000000000602', 'a0000000-0000-4000-8000-000000000006', 'CC9.2', 'Vendor & subprocessor risk',         'Evidence: Subprocessor list review · 2 new subprocessors pending',     'In Review'),
  ('c0000000-0000-4000-8000-000000000603', 'a0000000-0000-4000-8000-000000000006', 'P4.2',  'Personal data retention',            'Evidence: Ticket redaction policy draft · awaiting legal sign-off',    'In Review')
on conflict (id) do nothing;
