// src/types/audit.ts
export type ComplianceStatus = 'Compliant' | 'In Review' | 'Non-Compliant';
export type ComplianceFramework = 'SOC 2 Type II' | 'WCAG 2.1 AA' | 'ISO 27001';

export interface AuditControl {
  id: string;
  audit_id: string;
  control_code: string;
  title: string;
  evidence_summary: string;
  evidence_file_url?: string | null;
  status: ComplianceStatus;
}

export interface VendorAudit {
  id: string;
  vendor_name: string;
  system_description: string;
  framework: ComplianceFramework;
  owner_name: string;
  last_audit_date: string;
  due_date: string;
  status: ComplianceStatus;
  controls: AuditControl[];
}
