import { Badge } from '@/components/ui/Badge';
import { DISEASE_COLORS } from '@/constants/diseaseLabels';
import { cn } from '@/utils/helpers';
export function DiseaseBadge({ disease, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-[13px] font-semibold text-foreground', className)}>
      <span className="size-2 rounded-full" style={{ backgroundColor: DISEASE_COLORS[disease] }} aria-hidden />
      {disease}
    </span>
  );
}
const STATUS_TONE = { Completed: 'success', 'Needs review': 'warning', Flagged: 'danger' };
const LEVEL_TONE = { Low: 'success', Moderate: 'warning', High: 'danger' };
export function StatusBadge({ status }) {
  return (
    <Badge tone={STATUS_TONE[status]} dot>
      {status}
    </Badge>
  );
}
export function UncertaintyBadge({ level }) {
  return <Badge tone={LEVEL_TONE[level]}>{level} uncertainty</Badge>;
}
