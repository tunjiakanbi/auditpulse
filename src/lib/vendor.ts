// src/lib/vendor.ts — monogram initials + stable tone per vendor, and due-date urgency.
import { parseDate } from './format';

export const TONES = ['indigo', 'sky', 'violet', 'slate', 'fuchsia', 'cyan'] as const;
export type Tone = (typeof TONES)[number];

// Seed vendors keep the tones chosen in the Figma refresh; anything else hashes to a stable tone.
const TONE_OVERRIDES: Record<string, Tone> = {
  'Customer Portal Web App': 'indigo',
  'Zendesk Support Suite': 'fuchsia',
  'Okta Identity Cloud': 'sky',
  'Atlassian Jira Cloud': 'violet',
  'Snowflake Data Warehouse': 'cyan',
  'Legacy Billing Gateway': 'slate',
};

export function toneFor(name: string): Tone {
  if (TONE_OVERRIDES[name]) return TONE_OVERRIDES[name];
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

export function initialsFor(name: string): string {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export type Urgency = 'Overdue' | 'Soon' | 'Upcoming';
export interface DueInfo {
  urgency: Urgency;
  label: string;
  days: number;
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

/** Overdue (<0 days), Soon (≤14 days), Upcoming otherwise. Relative label within 30 days. */
export function dueInfo(dueIso: string, today = new Date()): DueInfo {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((parseDate(dueIso).getTime() - start.getTime()) / 86_400_000);
  const urgency: Urgency = days < 0 ? 'Overdue' : days <= 14 ? 'Soon' : 'Upcoming';
  const label =
    days < 0
      ? `Overdue ${-days} day${days === -1 ? '' : 's'}`
      : days === 0
        ? 'Due today'
        : days === 1
          ? 'Due tomorrow'
          : days <= 30
            ? `Due in ${days} days`
            : `Due ${shortDate.format(parseDate(dueIso))}`;
  return { urgency, label, days };
}
