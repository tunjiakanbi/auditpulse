// src/services/auditService.ts
// Dual-mode repository: live Supabase Postgres + Storage when env vars are set,
// otherwise the in-memory Q4 2026 seed dataset for offline previews.
import { supabase } from '../lib/supabase';
import { SEED_AUDITS } from '../data/seedAudits';
import type { ComplianceStatus, VendorAudit } from '../types/audit';

export async function fetchAudits(): Promise<VendorAudit[]> {
  if (!supabase) return SEED_AUDITS;

  const { data, error } = await supabase
    .from('audits')
    .select('*, controls:audit_controls(*)')
    .order('last_audit_date', { ascending: false })
    .order('control_code', { referencedTable: 'audit_controls', ascending: true });

  if (error) console.warn('[auditService] fetchAudits fell back to seed data:', error.message);
  if (error || !data || data.length === 0) return SEED_AUDITS;
  return data as VendorAudit[];
}

export async function toggleControlStatus(
  controlId: string,
  nextStatus: ComplianceStatus
): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase
    .from('audit_controls')
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq('id', controlId);

  if (error) throw error;
}

export async function uploadEvidenceReport(auditId: string, file: File): Promise<string> {
  if (!supabase) {
    // Simulate network scan latency in local fallback mode
    await new Promise((r) => setTimeout(r, 1400));
    return URL.createObjectURL(file);
  }

  const filePath = `${auditId}/${Date.now()}-${file.name}`;
  const { error } = await supabase.storage.from('audit-evidence').upload(filePath, file);
  if (error) throw error;

  const { data } = supabase.storage.from('audit-evidence').getPublicUrl(filePath);
  return data.publicUrl;
}
