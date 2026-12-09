import { CircleAlert, ShieldAlert } from 'lucide-react';
import { UncertaintyBadge } from '@/components/common/StatusBadges';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { formatPercent } from '@/utils/helpers';
const GUIDANCE = {
  Low: 'Prediction confidence is well separated from the decision boundary. Suitable for standard reporting workflow.',
  Moderate: 'Prediction is moderately close to the decision boundary. Recommend radiologist confirmation before reporting.',
  High: 'Model is unsure. Treat as indeterminate and prioritise expert review or additional imaging.',
};
export function UncertaintyCard({ prediction }) {
  const uncertainty = prediction.uncertainty ?? 0;
  const uncertaintyLevel =
    prediction.uncertaintyLevel ?? (uncertainty < 0.15 ? 'Low' : uncertainty < 0.3 ? 'Moderate' : 'High');
  const tone = uncertaintyLevel === 'Low' ? 'success' : uncertaintyLevel === 'Moderate' ? 'warning' : 'danger';
  return (
    <Card data-testid="uncertainty-card">
      <CardHeader
        icon={<ShieldAlert />}
        title="Uncertainty"
        description="Decision-boundary variance · DenseNet-121"
        action={<UncertaintyBadge level={uncertaintyLevel} />}
      />
      <CardContent className="space-y-5">
        <div>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-extrabold tracking-tight tabular" data-testid="uncertainty-value">
              ± {formatPercent(uncertainty)}
            </p>
            <p className="pb-1 text-xs text-muted-foreground">0.5 · p · (1 − p)</p>
          </div>
          <div className="relative mt-3">
            <div className="flex h-2 overflow-hidden rounded-full" aria-hidden>
              <span className="w-[26.7%] bg-success/70" />
              <span className="w-[23.3%] bg-warning/70" />
              <span className="flex-1 bg-danger/60" />
            </div>
            <span
              className="absolute -top-1 h-4 w-1 rounded-full bg-foreground ring-2 ring-card-solid"
              style={{ left: `calc(${Math.min(uncertainty / 0.3, 1) * 100}% - 2px)` }}
              aria-hidden
            />
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted-foreground">
              <span>0%</span>
              <span>8%</span>
              <span>15%</span>
              <span>30%+</span>
            </div>
          </div>
        </div>
        <p className="flex gap-2 text-[13px] leading-relaxed text-muted-foreground">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {GUIDANCE[uncertaintyLevel]}
        </p>
      </CardContent>
    </Card>
  );
}
