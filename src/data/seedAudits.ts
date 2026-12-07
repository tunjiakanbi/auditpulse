// src/data/seedAudits.ts
// Q4 2026 fallback dataset — generated from supabase/schema.sql (same UUIDs).
import type { VendorAudit } from '../types/audit';

export const SEED_AUDITS: VendorAudit[] = [
  {
    "id": "a0000000-0000-4000-8000-000000000002",
    "vendor_name": "Customer Portal Web App",
    "system_description": "Public customer web app",
    "framework": "WCAG 2.1 AA",
    "owner_name": "Marcus Lee",
    "last_audit_date": "2026-12-02",
    "due_date": "2026-12-15",
    "status": "In Review",
    "controls": [
      {
        "id": "c0000000-0000-4000-8000-000000000201",
        "audit_id": "a0000000-0000-4000-8000-000000000002",
        "control_code": "WCAG 1.4.3",
        "title": "Contrast Minimum (AA)",
        "evidence_summary": "Evidence: Lighthouse + Axe Audit · 4.8:1 verified",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000202",
        "audit_id": "a0000000-0000-4000-8000-000000000002",
        "control_code": "WCAG 2.1.1",
        "title": "Keyboard (A)",
        "evidence_summary": "Evidence: Manual keyboard walkthrough · 2 focus traps found",
        "evidence_file_url": null,
        "status": "In Review"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000203",
        "audit_id": "a0000000-0000-4000-8000-000000000002",
        "control_code": "WCAG 2.4.7",
        "title": "Focus Visible (AA)",
        "evidence_summary": "Evidence: Axe DevTools + visual QA · 3:1 focus ring",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000204",
        "audit_id": "a0000000-0000-4000-8000-000000000002",
        "control_code": "WCAG 4.1.2",
        "title": "Name, Role, Value (A)",
        "evidence_summary": "Evidence: VoiceOver / NVDA pass pending · 5 unlabeled controls",
        "evidence_file_url": null,
        "status": "Non-Compliant"
      }
    ]
  },
  {
    "id": "a0000000-0000-4000-8000-000000000006",
    "vendor_name": "Zendesk Support Suite",
    "system_description": "Customer support desk",
    "framework": "SOC 2 Type II",
    "owner_name": "Sam Okafor",
    "last_audit_date": "2026-11-26",
    "due_date": "2026-12-30",
    "status": "In Review",
    "controls": [
      {
        "id": "c0000000-0000-4000-8000-000000000601",
        "audit_id": "a0000000-0000-4000-8000-000000000006",
        "control_code": "CC6.1",
        "title": "Logical access security",
        "evidence_summary": "Evidence: Zendesk SOC 2 Type II report · bridge letter requested",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000602",
        "audit_id": "a0000000-0000-4000-8000-000000000006",
        "control_code": "CC9.2",
        "title": "Vendor & subprocessor risk",
        "evidence_summary": "Evidence: Subprocessor list review · 2 new subprocessors pending",
        "evidence_file_url": null,
        "status": "In Review"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000603",
        "audit_id": "a0000000-0000-4000-8000-000000000006",
        "control_code": "P4.2",
        "title": "Personal data retention",
        "evidence_summary": "Evidence: Ticket redaction policy draft · awaiting legal sign-off",
        "evidence_file_url": null,
        "status": "In Review"
      }
    ]
  },
  {
    "id": "a0000000-0000-4000-8000-000000000001",
    "vendor_name": "Okta Identity Cloud",
    "system_description": "SSO & identity provider",
    "framework": "SOC 2 Type II",
    "owner_name": "Priya Shah",
    "last_audit_date": "2026-11-18",
    "due_date": "2027-05-18",
    "status": "Compliant",
    "controls": [
      {
        "id": "c0000000-0000-4000-8000-000000000101",
        "audit_id": "a0000000-0000-4000-8000-000000000001",
        "control_code": "CC6.1",
        "title": "Logical access security",
        "evidence_summary": "Evidence: Okta SOC 2 Type II report · no exceptions noted",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000102",
        "audit_id": "a0000000-0000-4000-8000-000000000001",
        "control_code": "CC6.2",
        "title": "User provisioning & deprovisioning",
        "evidence_summary": "Evidence: SCIM audit log export · 100% of leavers removed < 24h",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000103",
        "audit_id": "a0000000-0000-4000-8000-000000000001",
        "control_code": "CC7.2",
        "title": "Security event monitoring",
        "evidence_summary": "Evidence: SIEM integration screenshots · alerts routed to SOC",
        "evidence_file_url": null,
        "status": "Compliant"
      }
    ]
  },
  {
    "id": "a0000000-0000-4000-8000-000000000005",
    "vendor_name": "Atlassian Jira Cloud",
    "system_description": "Engineering work tracking",
    "framework": "ISO 27001",
    "owner_name": "Elena Brooks",
    "last_audit_date": "2026-11-05",
    "due_date": "2027-05-05",
    "status": "Compliant",
    "controls": [
      {
        "id": "c0000000-0000-4000-8000-000000000501",
        "audit_id": "a0000000-0000-4000-8000-000000000005",
        "control_code": "A.5.15",
        "title": "Access control",
        "evidence_summary": "Evidence: Atlassian Access SSO enforcement · groups reviewed Q4",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000502",
        "audit_id": "a0000000-0000-4000-8000-000000000005",
        "control_code": "A.8.15",
        "title": "Logging",
        "evidence_summary": "Evidence: Audit log retention 180 days · exported to SIEM",
        "evidence_file_url": null,
        "status": "Compliant"
      }
    ]
  },
  {
    "id": "a0000000-0000-4000-8000-000000000003",
    "vendor_name": "Snowflake Data Warehouse",
    "system_description": "Analytics & reporting data",
    "framework": "SOC 2 Type II",
    "owner_name": "Dana Ortiz",
    "last_audit_date": "2026-10-29",
    "due_date": "2027-04-29",
    "status": "Compliant",
    "controls": [
      {
        "id": "c0000000-0000-4000-8000-000000000301",
        "audit_id": "a0000000-0000-4000-8000-000000000003",
        "control_code": "CC6.7",
        "title": "Encryption in transit & at rest",
        "evidence_summary": "Evidence: Snowflake SOC 2 report · TLS 1.2+ and AES-256 confirmed",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000302",
        "audit_id": "a0000000-0000-4000-8000-000000000003",
        "control_code": "CC8.1",
        "title": "Change management",
        "evidence_summary": "Evidence: dbt CI approvals · 42 of 42 changes peer-reviewed",
        "evidence_file_url": null,
        "status": "Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000303",
        "audit_id": "a0000000-0000-4000-8000-000000000003",
        "control_code": "A1.2",
        "title": "Backup & recovery",
        "evidence_summary": "Evidence: Time Travel + Fail-safe restore test · RTO 2h met",
        "evidence_file_url": null,
        "status": "Compliant"
      }
    ]
  },
  {
    "id": "a0000000-0000-4000-8000-000000000004",
    "vendor_name": "Legacy Billing Gateway",
    "system_description": "Payment processing (on-prem)",
    "framework": "ISO 27001",
    "owner_name": "Ravi Patel",
    "last_audit_date": "2026-06-14",
    "due_date": "2026-12-20",
    "status": "Non-Compliant",
    "controls": [
      {
        "id": "c0000000-0000-4000-8000-000000000401",
        "audit_id": "a0000000-0000-4000-8000-000000000004",
        "control_code": "A.8.24",
        "title": "Use of cryptography",
        "evidence_summary": "Evidence: SSL Labs scan · TLS 1.0 still enabled on gateway",
        "evidence_file_url": null,
        "status": "Non-Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000402",
        "audit_id": "a0000000-0000-4000-8000-000000000004",
        "control_code": "A.8.8",
        "title": "Technical vulnerability management",
        "evidence_summary": "Evidence: Nessus scan · 3 critical CVEs unpatched > 90 days",
        "evidence_file_url": null,
        "status": "Non-Compliant"
      },
      {
        "id": "c0000000-0000-4000-8000-000000000403",
        "audit_id": "a0000000-0000-4000-8000-000000000004",
        "control_code": "A.5.30",
        "title": "ICT readiness for continuity",
        "evidence_summary": "Evidence: DR runbook draft · failover test scheduled Dec 18",
        "evidence_file_url": null,
        "status": "In Review"
      }
    ]
  }
];
