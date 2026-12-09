import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { DiseaseBadge } from '@/components/common/StatusBadges';
import { Badge } from '@/components/ui/Badge';
import { formatRelative } from '@/utils/formatDate';
import { cn, formatPercent } from '@/utils/helpers';
export const PRIORITY = {
  High: { label: 'Urgent', tone: 'danger', bar: 'bg-danger', slaHours: 2 },
  Moderate: { label: 'Review', tone: 'warning', bar: 'bg-warning', slaHours: 12 },
  Low: { label: 'Routine', tone: 'neutral', bar: 'bg-muted-foreground/50', slaHours: 48 },
};
export const isOverdue = (p) => Date.now() - new Date(p.createdAt).getTime() > PRIORITY[p.uncertaintyLevel].slaHours * 3_600_000;
export function QueueItem({ prediction: p, rank, selected, onSelect }) {
  const tier = PRIORITY[p.uncertaintyLevel];
  return (
    <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected || undefined}
        data-testid={`queue-item-${p.id}`}
        className={cn(
          'relative flex w-full items-center gap-4 overflow-hidden rounded-xl border px-4 py-3.5 text-left transition-[background-color,border-color]',
          selected ? 'border-primary/40 bg-primary-soft' : 'border-transparent hover:bg-muted/70',
        )}
      >
        <span className={cn('absolute inset-y-0 left-0 w-1', tier.bar)} aria-hidden />
        <span className="w-6 shrink-0 text-center font-mono text-xs font-semibold text-muted-foreground tabular">{rank}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold">{p.patientName}</p>
            <Badge tone={tier.tone}>{tier.label}</Badge>
            {isOverdue(p) && (
              <Badge tone="outline" className="border-danger/40 text-danger">
                Overdue
              </Badge>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <DiseaseBadge disease={p.disease} className="text-xs" />
            <span className="font-mono">{formatPercent(p.confidence)} conf.</span>
            <span className="flex items-center gap-1">
              <Clock className="size-3" aria-hidden /> {formatRelative(p.createdAt)}
            </span>
            <span className="font-mono font-semibold text-foreground sm:hidden">± {formatPercent(p.uncertainty)}</span>
          </div>
        </div>
        <div className="hidden w-24 shrink-0 sm:block">
          <p className="text-right font-mono text-sm font-semibold tabular" data-testid={`queue-item-uncertainty-${p.id}`}>
            ± {formatPercent(p.uncertainty)}
          </p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className={cn('h-full rounded-full', tier.bar)} style={{ width: `${Math.min(p.uncertainty / 0.3, 1) * 100}%` }} />
          </div>
        </div>
      </button>
    </motion.li>
  );
}
