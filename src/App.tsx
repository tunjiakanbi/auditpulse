// src/App.tsx — M3 workspace shell, responsive across M3 window size classes:
//   compact (<600px):   bottom navigation bar, extended FAB, KPI 3-up, scrolling chips, vendor list,
//                       full-screen evidence dialog
//   medium (600–1199):  80px navigation rail, 3-column table (Owner folded into the vendor cell)
//   large (≥1200px):    240px navigation drawer, full 5-column table
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import {
  Accessibility,
  ChartLine,
  Check,
  ClipboardList,
  FolderCog,
  LayoutDashboard,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AuditControl, ComplianceFramework, ComplianceStatus, VendorAudit } from './types/audit';
import { fetchAudits, toggleControlStatus, updateAuditStatus } from './services/auditService';
import { isSupabaseConfigured } from './lib/supabase';
import { computeKpis, formatShortDate, monthAbbr, parseDate } from './lib/format';
import { dueInfo } from './lib/vendor';
import { errorMessage } from './lib/errors';
import { StatusBadge } from './components/ui/StatusBadge';
import { Monogram } from './components/ui/Monogram';
import { ComplianceRing } from './components/ui/ComplianceRing';
import { UrgencyChip } from './components/ui/UrgencyChip';
import { FilledButton, OutlinedButton, focusRing } from './components/ui/buttons';
import { Snackbar } from './components/ui/Snackbar';
import { ThemeMenuButton, ThemeSegmented } from './components/ui/ThemeToggle';
import type { Toast } from './components/ui/Snackbar';
import { AuditSideSheet } from './components/audit/AuditSideSheet';
import { NewAuditDialog } from './components/audit/NewAuditDialog';
import { LottieMilestone } from './components/motion/LottieMilestone';

type FrameworkFilter = 'All Frameworks' | ComplianceFramework;
const FILTERS: FrameworkFilter[] = ['All Frameworks', 'SOC 2 Type II', 'WCAG 2.1 AA', 'ISO 27001'];

interface NavItem {
  label: string;
  short: string;
  Icon: LucideIcon;
  active?: boolean;
}
const NAV: NavItem[] = [
  { label: 'Overview', short: 'Overview', Icon: LayoutDashboard },
  { label: 'Vendors & Audits', short: 'Vendors', Icon: ShieldCheck, active: true },
  { label: 'Accessibility', short: 'Accessibility', Icon: Accessibility },
  { label: 'Evidence Library', short: 'Evidence', Icon: FolderCog },
];

export default function App() {
  const [audits, setAudits] = useState<VendorAudit[] | null>(null);
  const [filter, setFilter] = useState<FrameworkFilter>('All Frameworks');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const openerEl = useRef<HTMLElement | null>(null);
  const newAuditTrigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    fetchAudits().then(setAudits);
  }, []);

  const announce = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (audits ?? []).filter(
      (a) =>
        (filter === 'All Frameworks' || a.framework === filter) &&
        (!q || [a.vendor_name, a.system_description, a.owner_name].some((s) => s.toLowerCase().includes(q)))
    );
  }, [audits, filter, query]);

  const kpis = useMemo(() => computeKpis(audits ?? []), [audits]);
  // Upcoming deadlines: open audits due within 30 days (overdue first), independent of filters.
  const deadlines = useMemo(
    () =>
      (audits ?? [])
        .filter((a) => a.status !== 'Compliant' && dueInfo(a.due_date).days <= 30)
        .sort((a, b) => parseDate(a.due_date).getTime() - parseDate(b.due_date).getTime()),
    [audits]
  );
  const selected = audits?.find((a) => a.id === selectedId) ?? null;

  // ───────── mutations (optimistic, reverted on failure) ─────────
  const patchAudit = (id: string, fn: (a: VendorAudit) => VendorAudit) =>
    setAudits((list) => list?.map((a) => (a.id === id ? fn(a) : a)) ?? null);

  const onToggleControl = async (control: AuditControl, checked: boolean) => {
    const audit = audits?.find((a) => a.id === control.audit_id);
    if (!audit) return;
    const next: ComplianceStatus = checked ? 'Compliant' : 'In Review';
    const reopen = !checked && audit.status === 'Compliant';
    const snapshot = audit;

    patchAudit(audit.id, (a) => ({
      ...a,
      status: reopen ? 'In Review' : a.status,
      controls: a.controls.map((c) => (c.id === control.id ? { ...c, status: next } : c)),
    }));
    try {
      await toggleControlStatus(control.id, next);
      if (reopen) await updateAuditStatus(audit.id, 'In Review');
      announce(`${control.control_code} marked ${next}.${reopen ? ` ${audit.vendor_name} reopened for review.` : ''}`);
    } catch (e) {
      patchAudit(audit.id, () => snapshot);
      announce(`Couldn't save ${control.control_code}: ${errorMessage(e)}`, 'error');
    }
  };

  const onApprove = async (audit: VendorAudit) => {
    const prev = audit.status;
    patchAudit(audit.id, (a) => ({ ...a, status: 'Compliant' }));
    try {
      await updateAuditStatus(audit.id, 'Compliant');
      announce(`${audit.vendor_name} approved as Compliant.`);
    } catch (e) {
      patchAudit(audit.id, (a) => ({ ...a, status: prev }));
      announce(`Couldn't approve ${audit.vendor_name}: ${errorMessage(e)}`, 'error');
      throw e;
    }
  };

  // Focus returns to whichever control opened the sheet (list item or table row button).
  const openAudit = (id: string, e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    openerEl.current = el.tagName === 'TR' ? el.querySelector('button') : el;
    setSelectedId(id);
  };
  const closeSheet = useCallback(() => {
    setSelectedId(null);
    requestAnimationFrame(() => openerEl.current?.focus());
  }, []);

  const openNewAudit = (e: MouseEvent<HTMLElement>) => {
    newAuditTrigger.current = e.currentTarget;
    setNewOpen(true);
  };
  const clearFilters = () => {
    setFilter('All Frameworks');
    setQuery('');
  };

  return (
    <div className="flex min-h-dvh bg-m3-background">
      <NavDrawer />
      <NavRail />

      <div className="flex min-w-0 grow flex-col">
        {/* M3 Top App Bar */}
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 bg-m3-background px-4 medium:static medium:px-6">
          <div className="flex items-center gap-2.5 medium:hidden">
            <ShieldCheck className="size-7 text-m3-primary" aria-hidden />
            <span className="text-[22px] font-semibold">AuditPulse</span>
          </div>
          <div className="hidden grow medium:block large:grow-0">
            <SearchField query={query} setQuery={setQuery} />
          </div>
          <div className="ml-auto medium:hidden">
            <ThemeMenuButton placement="down-left" />
          </div>
          <div className="ml-auto hidden medium:block">
            <FilledButton icon={<Plus className="relative size-[18px]" aria-hidden />} onClick={openNewAudit}>
              New Audit
            </FilledButton>
          </div>
        </header>

        <main
          className="flex flex-col gap-4 px-4 pt-2 pb-44 medium:gap-5 medium:px-6 medium:pt-4 medium:pb-10"
          aria-busy={audits === null}
        >
          <div className="medium:hidden">
            <SearchField query={query} setQuery={setQuery} tall />
          </div>

          <div>
            <h1 className="text-2xl leading-8 font-semibold">Vendors &amp; Audits</h1>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-m3-on-surface-variant medium:text-sm">
              <span className="medium:hidden">Q4 2026 cycle · 3 frameworks</span>
              <span className="hidden medium:inline">Q4 2026 audit cycle · SOC 2 Type II · WCAG 2.1 AA · ISO 27001</span>
              <span className="rounded-full bg-m3-container-low px-2 py-0.5 text-xs">
                {isSupabaseConfigured ? 'Live · Supabase' : 'Offline seed data'}
              </span>
            </p>
          </div>

          {/* KPI cards: compact 3-up on phones, full cards from medium up */}
          <section aria-label="Key metrics" className="grid grid-cols-3 gap-2 medium:gap-3 large:gap-4">
            <KpiCard
              label="Overall Compliance"
              short="Compliance"
              value={`${kpis.compliancePct.toFixed(1)}%`}
              note={`${kpis.compliantControls} of ${kpis.totalControls} controls compliant`}
              Icon={ChartLine}
              ringPct={kpis.compliancePct}
            />
            <KpiCard
              label="Active Audits"
              short="Active audits"
              value={String(kpis.activeAudits)}
              note={`${kpis.dueSoon} due in the next 30 days`}
              Icon={ClipboardList}
            />
            <KpiCard
              label="Open Findings"
              short="Open findings"
              value={String(kpis.openFindings)}
              valueClass="text-m3-error medium:text-m3-on-surface"
              note={`Non-compliant controls across ${kpis.findingVendors} vendor${kpis.findingVendors === 1 ? '' : 's'}`}
              noteClass="text-m3-error"
              Icon={ShieldAlert}
            />
          </section>

          {/* M3 Filter chips: scroll horizontally on compact, wrap from medium */}
          <div
            role="group"
            aria-label="Filter by framework"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] medium:mx-0 medium:flex-wrap medium:overflow-visible medium:px-0"
          >
            {FILTERS.map((f) => (
              <FilterChip key={f} label={f} selected={filter === f} onClick={() => setFilter(f)} />
            ))}
          </div>

          <section
            aria-label="Vendor audits"
            className="overflow-hidden rounded-xl border border-m3-outline-variant bg-m3-container-lowest"
          >
            {audits === null ? (
              <p className="p-6 text-sm text-m3-on-surface-variant">Loading audits…</p>
            ) : visible.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <LottieMilestone variant="empty" />
                <p className="font-semibold">No audits match these filters</p>
                <p className="text-sm text-m3-on-surface-variant">Zero records to review. Try another framework or search.</p>
                <OutlinedButton className="mt-1 pl-6" onClick={clearFilters}>
                  Clear filters
                </OutlinedButton>
              </div>
            ) : (
              <>
                {/* Compact: M3 two-line list */}
                <ul className="divide-y divide-m3-outline-variant medium:hidden" aria-label={`${visible.length} vendor audits`}>
                  {visible.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={(e) => openAudit(a.id, e)}
                        aria-haspopup="dialog"
                        className={`flex min-h-[72px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-m3-on-surface/[0.04] focus-visible:-outline-offset-2 ${focusRing}`}
                      >
                        <Monogram name={a.vendor_name} size={40} />
                        <span className="flex min-w-0 grow flex-col gap-1">
                          <span className="text-sm font-semibold text-m3-on-surface">{a.vendor_name}</span>
                          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-m3-on-surface-variant">
                            <UrgencyChip due={a.due_date} />
                            {a.framework}
                          </span>
                        </span>
                        <StatusBadge status={a.status} />
                      </button>
                    </li>
                  ))}
                </ul>

                {/* Medium+: data table (Owner / Last audit columns from large) */}
                <table className="hidden w-full border-collapse text-left medium:table">
                  <caption className="sr-only">
                    Vendor audits, {visible.length} shown. Select a vendor to review its evidence.
                  </caption>
                  <thead className="bg-m3-container-low text-xs font-medium tracking-[0.5px] text-m3-on-surface-variant">
                    <tr className="h-12">
                      <th scope="col" className="px-5 font-medium large:px-6">Vendor / System</th>
                      <th scope="col" className="hidden w-36 px-4 font-medium large:table-cell">Framework</th>
                      <th scope="col" className="hidden w-36 px-4 font-medium large:table-cell">Owner</th>
                      <th scope="col" className="w-40 px-4 font-medium">Due</th>
                      <th scope="col" className="w-40 px-4 pr-6 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((a) => (
                      <tr
                        key={a.id}
                        onClick={(e) => openAudit(a.id, e)}
                        className="h-16 cursor-pointer border-t border-m3-outline-variant transition-colors hover:bg-m3-on-surface/[0.04]"
                      >
                        <td className="px-5 large:px-6">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAudit(a.id, e);
                            }}
                            aria-haspopup="dialog"
                            className={`flex items-center gap-3 rounded text-left ${focusRing}`}
                          >
                            <Monogram name={a.vendor_name} />
                            <span className="flex flex-col">
                              <span className="text-sm font-semibold text-m3-on-surface">{a.vendor_name}</span>
                              <span className="text-xs text-m3-on-surface-variant">
                                <span className="large:hidden">
                                  {a.framework} · {a.owner_name}
                                </span>
                                <span className="hidden large:inline">
                                  {a.system_description} · audited {formatShortDate(a.last_audit_date)}
                                </span>
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="hidden px-4 text-sm text-m3-on-surface-variant large:table-cell">{a.framework}</td>
                        <td className="hidden px-4 text-sm text-m3-on-surface-variant large:table-cell">{a.owner_name}</td>
                        <td className="px-4">
                          <UrgencyChip due={a.due_date} />
                        </td>
                        <td className="px-4 pr-6">
                          <StatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </section>

          {audits !== null && (
            <section
              aria-labelledby="deadlines-heading"
              className="flex flex-col gap-4 rounded-xl border border-m3-outline-variant bg-m3-container-lowest p-4 medium:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="deadlines-heading" className="text-base font-semibold">
                  Upcoming deadlines
                </h2>
                <p className="text-xs text-m3-on-surface-variant">
                  Next 30 days · {deadlines.length} audit{deadlines.length === 1 ? '' : 's'}
                </p>
              </div>
              {deadlines.length === 0 ? (
                <p className="text-sm text-m3-on-surface-variant">No open audits are due in the next 30 days.</p>
              ) : (
                <ul className="grid gap-3 large:grid-cols-3">
                  {deadlines.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={(e) => openAudit(a.id, e)}
                        aria-haspopup="dialog"
                        className={`flex w-full items-center gap-3 rounded-xl border border-m3-outline-variant p-3 text-left transition-colors hover:bg-m3-on-surface/[0.04] ${focusRing}`}
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-[52px] w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-m3-secondary-container text-m3-on-secondary-container"
                        >
                          <span className="text-[11px] leading-4 font-medium tracking-[0.5px]">{monthAbbr(a.due_date)}</span>
                          <span className="text-[22px] leading-6 font-semibold">{parseDate(a.due_date).getDate()}</span>
                        </span>
                        <span className="flex min-w-0 grow flex-col gap-1">
                          <span className="text-sm font-semibold text-m3-on-surface">{a.vendor_name}</span>
                          <span className="text-xs text-m3-on-surface-variant">
                            {a.framework} · {a.owner_name}
                          </span>
                          <span className="flex">
                            <UrgencyChip due={a.due_date} />
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Compact: extended FAB + bottom navigation bar */}
      <button
        type="button"
        onClick={openNewAudit}
        className={`fixed right-4 bottom-24 z-20 inline-flex h-14 items-center gap-3 rounded-2xl bg-m3-primary pr-5 pl-4 text-sm font-medium tracking-[0.1px] text-m3-on-primary transition-transform duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none medium:hidden ${focusRing}`}
      >
        <Plus className="size-6" aria-hidden />
        New Audit
      </button>
      <NavBar />

      <AuditSideSheet
        audit={selected}
        onClose={closeSheet}
        onToggleControl={onToggleControl}
        onApprove={onApprove}
        announce={announce}
        toast={toast}
      />

      <NewAuditDialog
        open={newOpen}
        onClose={() => {
          setNewOpen(false);
          newAuditTrigger.current?.focus();
        }}
        onCreated={(audit) => {
          setAudits((list) => [audit, ...(list ?? [])]);
          clearFilters();
          setNewOpen(false);
          announce(`Added ${audit.vendor_name} (${audit.framework}).`);
        }}
      />

      {/* Page-level snackbar; the side sheet renders its own while open (outside content is inert). */}
      {!selected && <Snackbar toast={toast} />}
    </div>
  );
}

function SearchField({ query, setQuery, tall }: { query: string; setQuery: (q: string) => void; tall?: boolean }) {
  return (
    <label className={`relative flex w-full items-center large:w-[420px] ${tall ? 'h-12' : 'h-11'}`}>
      <span className="sr-only">Search vendors, systems and owners</span>
      <Search className="pointer-events-none absolute left-4 size-5 text-m3-on-surface-variant" aria-hidden />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search vendors, systems, owners"
        className={`h-full w-full rounded-full bg-m3-container-high pr-4 pl-12 text-base text-m3-on-surface placeholder:text-m3-on-surface-variant ${focusRing}`}
      />
    </label>
  );
}

const navLinkProps = (item: NavItem) => ({
  href: item.active ? '/' : undefined,
  'aria-current': item.active ? ('page' as const) : undefined,
  'aria-disabled': item.active ? undefined : true,
  title: item.active ? undefined : `${item.label} — coming soon`,
});

/** Large (≥1200px): 240px navigation drawer with full-pill active indicator. */
function NavDrawer() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 bg-m3-container-low px-3 py-4 large:flex"
    >
      <div className="flex items-center gap-2.5 px-4 pt-2 pb-6">
        <ShieldCheck className="size-7 text-m3-primary" aria-hidden />
        <span className="text-[22px] font-semibold">AuditPulse</span>
      </div>
      <ul className="flex flex-col gap-1">
        {NAV.map((item) => (
          <li key={item.label}>
            <a
              {...navLinkProps(item)}
              className={`flex h-12 items-center gap-3 rounded-full px-4 text-[13px] font-semibold transition-colors duration-200 ease-m3-standard ${focusRing} ${
                item.active
                  ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                  : 'cursor-default text-m3-on-surface-variant'
              }`}
            >
              <item.Icon className="size-5" aria-hidden />
              {item.label}
              {!item.active && <span className="sr-only">(coming soon)</span>}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-auto px-1 pb-2">
        <ThemeSegmented />
      </div>
    </nav>
  );
}

/** Shared stacked destination (icon in a pill indicator above a 12px label). */
function StackedNavItem({ item, indicator }: { item: NavItem; indicator: string }) {
  return (
    <a
      {...navLinkProps(item)}
      className={`flex flex-col items-center gap-1 rounded-xl py-1 text-xs ${focusRing} ${
        item.active ? 'font-semibold text-m3-on-surface' : 'cursor-default font-medium text-m3-on-surface-variant'
      }`}
    >
      <span
        className={`flex h-8 items-center justify-center rounded-full transition-colors duration-200 ease-m3-standard ${indicator} ${
          item.active ? 'bg-m3-secondary-container text-m3-on-secondary-container' : ''
        }`}
      >
        <item.Icon className="size-6" aria-hidden />
      </span>
      {item.short}
      {!item.active && <span className="sr-only">(coming soon)</span>}
    </a>
  );
}

/** Medium (600–1199px): 80px navigation rail. */
function NavRail() {
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col items-center gap-3 bg-m3-container-low py-5 medium:flex large:hidden"
    >
      <ShieldCheck className="mb-5 size-8 text-m3-primary" role="img" aria-label="AuditPulse" />
      <ul className="flex flex-col gap-3">
        {NAV.map((item) => (
          <li key={item.label}>
            <StackedNavItem item={item} indicator="w-14" />
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <ThemeMenuButton placement="right-up" />
      </div>
    </nav>
  );
}

/** Compact (<600px): bottom navigation bar. */
function NavBar() {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-20 bg-m3-container-low px-2 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] medium:hidden"
    >
      <ul className="grid grid-cols-4">
        {NAV.map((item) => (
          <li key={item.label} className="flex justify-center">
            <StackedNavItem item={item} indicator="w-16" />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function KpiCard({
  label,
  short,
  value,
  valueClass = 'text-m3-on-surface',
  note,
  noteClass = 'text-m3-on-surface-variant',
  Icon,
  ringPct,
}: {
  label: string;
  short: string;
  value: string;
  valueClass?: string;
  note: string;
  noteClass?: string;
  Icon: LucideIcon;
  /** When set, this is the hero card: a compliance ring replaces the icon. */
  ringPct?: number;
}) {
  const hero = ringPct !== undefined;
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-m3-outline-variant bg-m3-container-lowest p-3 medium:p-4 large:gap-4 large:p-5">
      <div className="flex min-w-0 grow flex-col gap-1 medium:gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="truncate text-[11px] font-medium tracking-[0.5px] text-m3-on-surface-variant medium:overflow-visible medium:text-sm medium:tracking-normal medium:whitespace-normal">
            <span className="medium:hidden">{short}</span>
            <span className="hidden medium:inline">{label}</span>
          </h2>
          {!hero && <Icon className="hidden size-5 shrink-0 text-m3-on-surface-variant medium:block" aria-hidden />}
        </div>
        <p className="flex items-center gap-1.5">
          <span className={`text-[22px] leading-7 font-semibold tabular-nums medium:text-[32px] medium:leading-10 ${valueClass}`}>
            {value}
          </span>
          {hero && (
            <span className="medium:hidden">
              <ComplianceRing pct={ringPct} size={22} />
            </span>
          )}
        </p>
        <p className={`hidden text-xs medium:block ${noteClass}`}>{note}</p>
      </div>
      {hero && (
        <>
          <span className="hidden medium:block large:hidden">
            <ComplianceRing pct={ringPct} size={40} />
          </span>
          <span className="hidden large:block">
            <ComplianceRing pct={ringPct} size={64} />
          </span>
        </>
      )}
    </div>
  );
}

function FilterChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`relative inline-flex h-8 shrink-0 items-center gap-2 overflow-hidden rounded-lg text-sm font-medium tracking-[0.1px] whitespace-nowrap transition-colors duration-200 ease-m3-standard before:absolute before:inset-0 before:bg-current before:opacity-0 hover:before:opacity-[0.08] active:before:opacity-[0.12] ${focusRing} ${
        selected
          ? 'bg-m3-secondary-container pr-3 pl-2 text-m3-on-secondary-container'
          : 'border border-m3-outline bg-m3-container-lowest px-3 text-m3-on-surface-variant'
      }`}
    >
      {selected && <Check className="relative size-4" aria-hidden />}
      <span className="relative">{label}</span>
    </button>
  );
}
