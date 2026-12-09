import { ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DownloadButton } from '@/components/report/DownloadButton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { formatRelative } from '@/utils/formatDate';
export function LatestReports({ reports, loading }) {
  return (
    <Card data-testid="latest-reports-card">
      <CardHeader
        title="Latest reports"
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/reports" data-testid="latest-reports-view-all">
              All <ArrowRight />
            </Link>
          </Button>
        }
      />
      <CardContent className="px-3 pt-3">
        {loading ? (
          <SkeletonRows rows={4} />
        ) : (
          <ul>
            {reports.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/70">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-danger/10 text-danger">
                  <FileText className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{r.patientName}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {r.disease} · {formatRelative(r.createdAt)}
                  </p>
                </div>
                <Badge tone={r.status === 'Final' ? 'success' : 'neutral'} className="hidden sm:inline-flex">
                  {r.status}
                </Badge>
                <DownloadButton predictionId={r.predictionId} iconOnly testId={`latest-report-download-${r.id}`} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
