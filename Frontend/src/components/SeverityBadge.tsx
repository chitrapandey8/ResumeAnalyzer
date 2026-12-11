import { getSeverityMeta } from '../lib/format';
import type { Severity } from '../types/api';

export function SeverityBadge({
  severity,
  prefix,
}: {
  severity: Severity;
  prefix?: string;
}) {
  const meta = getSeverityMeta(severity);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {prefix ? `${prefix}: ` : ''}
      {meta.shortLabel}
    </span>
  );
}
