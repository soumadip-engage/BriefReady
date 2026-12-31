import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
  User,
  CircleSlash,
} from 'lucide-react';
import type { EvidenceStatus, Finding } from '../types/brief';

interface StatusBadgeProps {
  status: EvidenceStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const styles: Record<
    EvidenceStatus,
    { label: string; bg: string; border: string; text: string; Icon: typeof CheckCircle2 }
  > = {
    confirmed: {
      label: 'Confirmed',
      bg: 'var(--confirmed-bg)',
      border: 'var(--confirmed-border)',
      text: 'var(--confirmed-text)',
      Icon: CheckCircle2,
    },
    unclear: {
      label: 'Unclear',
      bg: 'var(--unclear-bg)',
      border: 'var(--unclear-border)',
      text: 'var(--unclear-text)',
      Icon: AlertTriangle,
    },
    missing: {
      label: 'Missing',
      bg: 'var(--missing-bg)',
      border: 'var(--missing-border)',
      text: 'var(--missing-text)',
      Icon: HelpCircle,
    },
  };
  const cfg = styles[status];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      }`}
      style={{
        backgroundColor: cfg.bg,
        borderColor: cfg.border,
        color: cfg.text,
      }}
    >
      <Icon className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      {cfg.label}
    </span>
  );
}

export function FindingMetaBadges({ finding }: { finding: Finding }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <StatusBadge status={finding.status} compact />
      {finding.inclusion === 'excluded' && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-secondary)',
          }}
        >
          <Ban className="h-3 w-3" aria-hidden="true" />
          Excluded
        </span>
      )}
      {finding.owner === 'client' && finding.status !== 'missing' && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--brand-soft)',
            borderColor: 'color-mix(in srgb, var(--brand-primary) 30%, transparent)',
            color: 'var(--brand-text)',
          }}
        >
          <User className="h-3 w-3" aria-hidden="true" />
          Client-owned
        </span>
      )}
      {finding.phase === 'future' && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--unclear-bg)',
            borderColor: 'var(--unclear-border)',
            color: 'var(--unclear-text)',
          }}
        >
          <Clock className="h-3 w-3" aria-hidden="true" />
          Future phase
        </span>
      )}
      {finding.isHeldForConflict && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          Held for conflict
        </span>
      )}
      {finding.pendingEdit && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          {finding.pendingEdit.annotationType === 'unsupported_change'
            ? 'Unsupported change'
            : 'Draft proposal'}
        </span>
      )}
      {finding.dismissed && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-muted)',
          }}
        >
          <CircleSlash className="h-3 w-3" aria-hidden="true" />
          Dismissed
        </span>
      )}
    </span>
  );
}
