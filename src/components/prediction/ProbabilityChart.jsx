import { ChartColumn } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { DISEASE_COLORS, DISEASE_LABELS } from '@/constants/diseaseLabels';
import { formatPercent } from '@/utils/helpers';
export function ProbabilityChart({ probabilities, predictedDisease }) {
  const byLabel = new Map(probabilities.map((item) => [item.label, item.probability]));
  const allProbabilities = DISEASE_LABELS.map((label) => ({
    label,
    probability: byLabel.get(label) ?? 0,
    predicted: label === predictedDisease,
  }))
    .sort((a, b) => b.probability - a.probability)
    .map((item) => ({ ...item, pct: Math.round(item.probability * 1000) / 10 }));
  return (
    <Card data-testid="probability-chart">
      <CardHeader icon={<ChartColumn />} title="Disease probability" description="All 15 model classes, ranked by probability" />
      <CardContent>
        <ol className="space-y-2.5">
          {allProbabilities.map((p, i) => (
            <li
              key={p.label}
              className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${p.predicted ? 'bg-primary-soft ring-1 ring-primary/20' : ''}`}
              data-testid={`probability-row-${i + 1}`}
            >
              <span className="w-6 text-right font-mono text-[11px] font-semibold text-muted-foreground">{i + 1}</span>
              <span className="w-36 shrink-0 font-medium">{p.label}{p.predicted ? ' · Predicted' : ''}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                <div className="h-full rounded-full" style={{ width: `${p.pct}%`, backgroundColor: DISEASE_COLORS[p.label] }} />
              </div>
              <span className="w-14 text-right font-mono text-[13px] font-semibold tabular">{formatPercent(p.probability)}</span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
