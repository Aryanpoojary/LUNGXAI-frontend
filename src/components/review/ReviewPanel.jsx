import { CheckCircle2, ExternalLink, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UncertaintyBadge } from '@/components/common/StatusBadges';
import { ImagePreview } from '@/components/prediction/ImagePreview';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { SimpleSelect } from '@/components/ui/Select';
import { DISEASE_COLORS, DISEASE_LABELS } from '@/constants/diseaseLabels';
import { formatDateTime } from '@/utils/formatDate';
import { formatPercent } from '@/utils/helpers';
export function ReviewPanel({ prediction: p, onReview, pending }) {
  const [correcting, setCorrecting] = useState(false);
  const [label, setLabel] = useState(p.probabilities[1]?.label ?? p.disease);
  return (
    <Card className="overflow-hidden" data-testid="review-panel">
      <div className="p-4 pb-0">
        <ImagePreview
          key={p.id}
          src={p.gradcamUrl || p.imageUrl}
          alt={`Chest X-ray for ${p.patientName}`}
          caption={p.id.toUpperCase()}
          testId="review-image"
        />
      </div>
      <CardContent className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">AI finding</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight" data-testid="review-panel-disease">
              {p.disease}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {p.patientName} · {formatDateTime(p.createdAt)}
            </p>
          </div>
          <UncertaintyBadge level={p.uncertaintyLevel} />
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          {[
            ['Confidence', formatPercent(p.confidence)],
            ['Uncertainty', `± ${formatPercent(p.uncertainty ?? 0)}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-muted/70 px-2 py-2.5">
              <p className="text-[11px] text-muted-foreground">{k}</p>
              <p className="mt-0.5 font-mono text-sm font-semibold">{v}</p>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Competing classes</p>
          <ul className="space-y-2">
            {p.probabilities.slice(0, 3).map((c) => (
              <li key={c.label} className="flex items-center gap-3 text-[13px]">
                <span className="w-28 truncate">{c.label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${c.probability * 100}%`, backgroundColor: DISEASE_COLORS[c.label] }}
                  />
                </div>
                <span className="w-12 text-right font-mono text-xs">{formatPercent(c.probability)}</span>
              </li>
            ))}
          </ul>
        </div>

        {correcting ? (
          <div className="space-y-3 rounded-xl border border-border p-3.5" data-testid="review-correct-form">
            <p className="text-[13px] font-semibold">Correct the label</p>
            <SimpleSelect
              value={label}
              onValueChange={(v) => setLabel(v)}
              options={DISEASE_LABELS.map((d) => ({ label: d, value: d }))}
              aria-label="Corrected diagnosis"
              data-testid="review-correct-select"
            />
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setCorrecting(false)} data-testid="review-correct-cancel">
                Cancel
              </Button>
              <Button size="sm" className="flex-1" loading={pending} onClick={() => onReview(label)} data-testid="review-correct-submit">
                Save as {label}
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button loading={pending} onClick={() => onReview()} data-testid="review-confirm-button">
              {!pending && <CheckCircle2 />} Confirm finding
            </Button>
            <Button variant="secondary" onClick={() => setCorrecting(true)} data-testid="review-correct-button">
              <Pencil /> Correct label
            </Button>
          </div>
        )}
        <Button variant="ghost" size="sm" className="w-full" asChild>
          <Link to={`/analysis/${p.id}`} data-testid="review-open-analysis">
            <ExternalLink /> Open full analysis
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
