import type { Severity, TailoredResume } from '../types/api';

export function extractJobTitle(jobDescription: string): string {
  if (!jobDescription) return 'Untitled Role Analysis';
  const lines = jobDescription
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return 'Untitled Role Analysis';

  const first = lines[0]
    .replace(/^(job\s*title|role|position)\s*[:\-–]\s*/i, '')
    .trim();

  if (first.length <= 72) return first;
  return `${first.slice(0, 69).trimEnd()}...`;
}

export function formatDate(iso?: string): string {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function formatRelativeDate(iso?: string): string {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(iso);
}

export function getScoreTier(score: number) {
  const clamped = Math.max(0, Math.min(100, Math.round(score || 0)));
  if (clamped >= 75) {
    return {
      label: 'Strong Fit',
      stroke: '#10b981',
      track: '#d1fae5',
      text: 'text-emerald-700 dark:text-emerald-400',
      badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300',
    };
  }
  if (clamped >= 50) {
    return {
      label: 'Competitive Fit',
      stroke: '#f59e0b',
      track: '#fef3c7',
      text: 'text-amber-700 dark:text-amber-400',
      badgeBg: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800/70 dark:text-amber-300',
    };
  }
  return {
    label: 'Growth Opportunity',
    stroke: '#ef4444',
    track: '#fee2e2',
    text: 'text-rose-700 dark:text-rose-400',
    badgeBg: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/60 dark:border-rose-800/70 dark:text-rose-300',
  };
}

export function getSeverityMeta(severity: Severity) {
  switch (severity) {
    case 'high':
      return {
        label: 'High Priority',
        shortLabel: 'High',
        className: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
        dot: 'bg-rose-500',
      };
    case 'medium':
      return {
        label: 'Medium Priority',
        shortLabel: 'Medium',
        className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
        dot: 'bg-amber-500',
      };
    case 'low':
    default:
      return {
        label: 'Low Priority',
        shortLabel: 'Low',
        className: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70',
        dot: 'bg-sky-500',
      };
  }
}

export function resumeToMarkdown(r: TailoredResume): string {
  const lines: string[] = [];
  lines.push(`# ${r.name || 'Candidate Name'}`);
  if (r.title) lines.push(`**${r.title}**`);

  const contact = [r.email, r.phone, r.location, r.linkedin].filter(Boolean);
  if (contact.length) lines.push(contact.join(' | '));
  lines.push('');

  if (r.summary) {
    lines.push('## Professional Summary');
    lines.push(r.summary);
    lines.push('');
  }

  if (r.skills.length) {
    lines.push('## Core Skills');
    lines.push(r.skills.join(' • '));
    lines.push('');
  }

  if (r.experience.length) {
    lines.push('## Experience');
    for (const exp of r.experience) {
      lines.push(`### ${exp.role}${exp.company ? ` — ${exp.company}` : ''}`);
      if (exp.duration) lines.push(`*${exp.duration}*`);
      for (const b of exp.bullets) {
        lines.push(`- ${b}`);
      }
      lines.push('');
    }
  }

  if (r.projects.length) {
    lines.push('## Projects');
    for (const proj of r.projects) {
      lines.push(`### ${proj.name}${proj.tech ? ` (${proj.tech})` : ''}`);
      if (proj.description) lines.push(proj.description);
      lines.push('');
    }
  }

  if (r.education.length) {
    lines.push('## Education');
    for (const edu of r.education) {
      lines.push(
        `- **${edu.degree || 'Degree'}** — ${edu.institution}${edu.year ? ` (${edu.year})` : ''}`
      );
    }
    lines.push('');
  }

  if (r.certifications.length) {
    lines.push('## Certifications');
    for (const cert of r.certifications) {
      lines.push(`- ${cert}`);
    }
  }

  return lines.join('\n').trim();
}
