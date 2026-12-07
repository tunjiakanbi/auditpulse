// src/services/auditService.ts
// Dual-mode repository: live Supabase Postgres + Storage when env vars are set,
// otherwise the in-memory Q4 2026 seed dataset for offline previews.
import { supabase } from '../lib/supabase';
import { SEED_AUDITS } from '../data/seedAudits';
import type { ComplianceFramework, ComplianceStatus, VendorAudit } from '../types/audit';

const BUCKET = 'audit-evidence';

export async function fetchAudits(): Promise<VendorAudit[]> {
  if (!supabase) return structuredClone(SEED_AUDITS);

  const { data, error } = await supabase
    .from('audits')
    .select('*, controls:audit_controls(*)')
    .order('last_audit_date', { ascending: false });

  if (error) console.warn('[auditService] fetchAudits fell back to seed data:', error.message);
  if (error || !data || data.length === 0) return structuredClone(SEED_AUDITS);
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

export async function updateAuditStatus(auditId: string, status: ComplianceStatus): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('audits').update({ status }).eq('id', auditId);
  if (error) throw error;
}

export interface NewAuditInput {
  vendor_name: string;
  system_description: string;
  framework: ComplianceFramework;
  owner_name: string;
  due_date: string; // YYYY-MM-DD
}

export async function createAudit(input: NewAuditInput): Promise<VendorAudit> {
  const today = new Date().toISOString().slice(0, 10);
  const row = { ...input, last_audit_date: today, status: 'In Review' as const };

  if (!supabase) {
    await new Promise((r) => setTimeout(r, 400));
    return { ...row, id: crypto.randomUUID(), controls: [] };
  }

  const { data, error } = await supabase.from('audits').insert(row).select().single();
  if (error) throw error;
  return { ...(data as Omit<VendorAudit, 'controls'>), controls: [] };
}

// ───────────── Evidence files (Supabase Storage) ─────────────

export interface EvidenceFile {
  name: string;
  url: string;
}

const offlineEvidence = new Map<string, EvidenceFile[]>();

/** Strip the `<timestamp>-` prefix added on upload. */
const displayName = (objectName: string) => objectName.replace(/^\d+-/, '');

export async function listEvidence(auditId: string): Promise<EvidenceFile[]> {
  if (!supabase) return offlineEvidence.get(auditId) ?? [];

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(auditId, { sortBy: { column: 'created_at', order: 'desc' } });
  if (error) throw error;

  return (data ?? [])
    .filter((f) => f.name !== '.emptyFolderPlaceholder')
    .map((f) => ({
      name: displayName(f.name),
      url: supabase!.storage.from(BUCKET).getPublicUrl(`${auditId}/${f.name}`).data.publicUrl,
    }));
}

export async function uploadEvidenceReport(auditId: string, file: File): Promise<string> {
  if (!supabase) {
    // Simulate network scan latency in local fallback mode
    await new Promise((r) => setTimeout(r, 1400));
    const url = URL.createObjectURL(file);
    offlineEvidence.set(auditId, [{ name: file.name, url }, ...(offlineEvidence.get(auditId) ?? [])]);
    return url;
  }

  const safeName = file.name.replace(/[^\w.\- ]+/g, '_');
  const filePath = `${auditId}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, { contentType: file.type || undefined });
  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}
