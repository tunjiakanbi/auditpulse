// src/lib/format.ts — date formatting, natural sorting and KPI maths.
import type { AuditControl, VendorAudit } from '../types/audit';

/** Parse 'YYYY-MM-DD' as a local date (avoids the UTC off-by-one). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
export const formatDate = (iso: string) => dateFmt.format(parseDate(iso));
const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
export const formatShortDate = (iso: string) => shortFmt.format(parseDate(iso));
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short' });
export const monthAbbr = (iso: string) => monthFmt.format(parseDate(iso)).toUpperCase();

/** Natural sort so A.8.8 comes before A.8.24 and WCAG 1.4.3 before WCAG 2.1.1. */
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
export const sortControls = (controls: AuditControl[]) =>
  [...controls].sort((a, b) => collator.compare(a.control_code, b.control_code));

export interface Kpis {
  compliancePct: number;
  compliantControls: number;
  totalControls: number;
  activeAudits: number;
  dueSoon: number;
  openFindings: number;
  findingVendors: number;
}

export function computeKpis(audits: VendorAudit[], today = new Date()): Kpis {
  const controls = audits.flatMap((a) => a.controls);
  const compliantControls = controls.filter((c) => c.status === 'Compliant').length;
  const in30 = new Date(today);
  in30.setDate(in30.getDate() + 30);
  const open = audits.filter((a) => a.status !== 'Compliant');
  const findings = controls.filter((c) => c.status === 'Non-Compliant');

  return {
    compliancePct: controls.length ? (compliantControls / controls.length) * 100 : 0,
    compliantControls,
    totalControls: controls.length,
    activeAudits: open.length,
    dueSoon: open.filter((a) => {
      const due = parseDate(a.due_date);
      return due >= new Date(today.toDateString()) && due <= in30;
    }).length,
    openFindings: findings.length,
    findingVendors: new Set(findings.map((c) => c.audit_id)).size,
  };
}
