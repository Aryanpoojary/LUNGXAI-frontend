import { ArrowRight, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DiseaseBadge, StatusBadge } from '@/components/common/StatusBadges';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { formatRelative } from '@/utils/formatDate';
import { formatPercent } from '@/utils/helpers';
export function ConfidenceBar({ value }) {
  const tone = value >= 0.85 ? 'bg-success' : value >= 0.7 ? 'bg-primary' : 'bg-warning';
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${value * 100}%` }} />
      </div>
      <span className="font-mono text-xs font-medium tabular">{formatPercent(value)}</span>
    </div>
  );
}
export function RecentPredictions({ predictions, loading }) {
  const navigate = useNavigate();
  return (
    <Card className="overflow-hidden" data-testid="recent-predictions-card">
      <CardHeader
        title="Recent predictions"
        description="Latest model outputs across your institution"
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/history" data-testid="recent-predictions-view-all">
              View all <ArrowRight />
            </Link>
          </Button>
        }
      />
      <div className="mt-4">
        {loading ? (
          <SkeletonRows rows={5} />
        ) : (
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Patient</TH>
                <TH>Prediction</TH>
                <TH>Confidence</TH>
                <TH className="hidden xl:table-cell">Uncertainty</TH>
                <TH>Status</TH>
                <TH className="text-right">
                  <span className="sr-only">Actions</span>
                </TH>
              </TR>
            </THead>
            <TBody>
              {predictions.map((p) => (
                <TR
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/analysis/${p.id}`)}
                  data-testid={`recent-prediction-row-${p.id}`}
                >
                  <TD>
                    <p className="font-semibold">{p.patientName}</p>
                    <p className="text-xs text-muted-foreground">{formatRelative(p.createdAt)}</p>
                  </TD>
                  <TD>
                    <DiseaseBadge disease={p.disease} />
                  </TD>
                  <TD>
                    <ConfidenceBar value={p.confidence} />
                  </TD>
                  <TD className="hidden font-mono text-xs tabular xl:table-cell">± {formatPercent(p.uncertainty)}</TD>
                  <TD>
                    <StatusBadge status={p.status} />
                  </TD>
                  <TD className="text-right">
                    <Button variant="ghost" size="icon-sm" aria-label={`View prediction for ${p.patientName}`} asChild>
                      <Link to={`/analysis/${p.id}`} onClick={(e) => e.stopPropagation()}>
                        <Eye />
                      </Link>
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>
    </Card>
  );
}
