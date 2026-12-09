import { BadgeCheck, Brain, Clock } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadges';
import { Card } from '@/components/ui/Card';
import { DISEASE_COLORS } from '@/constants/diseaseLabels';
import { formatDateTime } from '@/utils/formatDate';
import { formatPercent } from '@/utils/helpers';
function ConfidenceRing({ value, color, segments = [] }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const totalArc = c * value;
  const totalProb = segments.reduce((s, seg) => s + seg.probability, 0);
  let offset = 0;
  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`Confidence ${formatPercent(value)}`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--muted)" strokeWidth="8" />
        {segments.length > 1 && totalProb > 0 ? (
          segments.map((seg) => {
            const segLen = (seg.probability / totalProb) * totalArc;
            const dashOffset = -offset;
            offset += segLen;
            return (
              <circle
                key={seg.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={DISEASE_COLORS[seg.label] ?? color}
                strokeWidth="8"
                strokeLinecap="butt"
                strokeDasharray={`${segLen} ${c - segLen}`}
                strokeDashoffset={dashOffset}
                className="transition-all duration-1000 ease-out"
              />
            );
          })
        ) : (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - value)}
            className="transition-[stroke-dashoffset] duration-1000 ease-out"
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-xl font-extrabold tabular">
            {(value * 100).toFixed(1)}
            <span className="text-sm">%</span>
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">confidence</p>
        </div>
      </div>
    </div>
  );
}
export function PredictionCard({ prediction }) {
  const color = DISEASE_COLORS[prediction.disease];
  const second = prediction.probabilities[1];
  return (
    <Card className="relative overflow-hidden p-6" data-testid="prediction-card">
      <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: color }} aria-hidden />
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Primary prediction</p>
        <StatusBadge status={prediction.status} />
      </div>
      <div className="mt-4 flex items-center gap-6">
        <ConfidenceRing value={prediction.confidence} color={color} segments={prediction.detectedClasses} />
        <div className="min-w-0">
          <h2 className="text-[26px] font-extrabold leading-tight tracking-tight" data-testid="prediction-disease">
            {prediction.disease}
          </h2>
          {prediction.detectedClasses?.length > 1 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {prediction.detectedClasses.map((c) => (
                <span
                  key={c.label}
                  className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary"
                >
                  {c.label} · {formatPercent(c.probability)}
                </span>
              ))}
            </div>
          )}
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <BadgeCheck className="size-4 text-success" aria-hidden />
            Probability{' '}
            <span className="font-mono font-semibold text-foreground" data-testid="prediction-probability">
              {prediction.aiDisease ? '—' : formatPercent(prediction.confidence)}
            </span>
          </p>
          {prediction.aiDisease && (
            <p
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-secondary/12 px-2 py-1 text-xs font-semibold text-secondary"
              data-testid="prediction-corrected-note"
            >
              Corrected by {prediction.reviewedBy} · AI said {prediction.aiDisease} ({formatPercent(prediction.confidence)})
            </p>
          )}
          {!prediction.aiDisease && second && (
            <p className="mt-1 text-xs text-muted-foreground">
              Next most likely: <span className="font-semibold text-foreground">{second.label}</span> ({formatPercent(second.probability)})
            </p>
          )}
        </div>
      </div>
      <p className="mt-5 rounded-xl bg-muted/70 p-3.5 text-[13px] leading-relaxed text-foreground/90">{prediction.findings}</p>
      <dl className="mt-5 grid grid-cols-3 gap-3 text-xs">
        <div>
          <dt className="flex items-center gap-1 text-muted-foreground">
            <Brain className="size-3.5" /> Model
          </dt>
          <dd className="mt-1 truncate font-mono font-medium">{prediction.modelVersion}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-muted-foreground">
            <Clock className="size-3.5" /> Inference
          </dt>
          <dd className="mt-1 font-mono font-medium tabular">{prediction.inferenceMs} ms</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Prediction source</dt>
          <dd className="mt-1 font-medium">{prediction.predictionSource ?? 'AI'}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Analysed</dt>
          <dd className="mt-1 font-medium">{formatDateTime(prediction.createdAt)}</dd>
        </div>
      </dl>
    </Card>
  );
}
