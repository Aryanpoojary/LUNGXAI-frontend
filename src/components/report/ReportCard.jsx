import { motion } from 'framer-motion';
import { Eye, Share2, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tooltip } from '@/components/ui/Tooltip';
import { DISEASE_COLORS } from '@/constants/diseaseLabels';
import { formatDate } from '@/utils/formatDate';
import { formatPercent, shareLink } from '@/utils/helpers';
import { DownloadButton } from './DownloadButton';
function PdfThumb({ report }) {
  return (
    <div className="relative mx-auto h-40 w-full overflow-hidden rounded-xl border border-border bg-muted/60 p-4">
      <div className="mx-auto h-full w-[72%] rounded-md bg-card-solid p-3 shadow-card transition-transform duration-300 group-hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[8px] font-extrabold">
            Lung<span className="text-primary">XAI</span>
          </span>
          <span className="h-1 w-8 rounded bg-muted" />
        </div>
        <div className="mt-1.5 h-px bg-primary/60" />
        <div className="mt-2 flex gap-2">
          <div className="size-9 rounded bg-[#1f2422]" />
          <div className="flex-1 space-y-1">
            <div className="h-1.5 w-3/4 rounded" style={{ backgroundColor: DISEASE_COLORS[report.disease] }} />
            <div className="h-1 w-full rounded bg-muted" />
            <div className="h-1 w-5/6 rounded bg-muted" />
          </div>
        </div>
        <div className="mt-2 space-y-1">
          {[90, 60, 40, 25].map((w) => (
            <div key={w} className="h-1 rounded bg-primary/25" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
      <span className="absolute right-3 top-3 rounded-md bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">PDF</span>
    </div>
  );
}
export function ReportCard({ report, index = 0, onDelete }) {
  const onShare = async () => {
    try {
      const res = await shareLink(report.title, `/analysis/${report.predictionId}`);
      if (res === 'copied') toast.success('Link copied to clipboard');
    } catch {
      toast.error('Sharing was cancelled');
    }
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.04 }}>
      <Card className="group flex h-full flex-col p-4 transition-shadow hover:shadow-pop" data-testid={`report-card-${report.id}`}>
        <PdfThumb report={report} />
        <div className="mt-4 flex-1 px-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold leading-snug">{report.patientName}</p>
            <Badge tone={report.status === 'Final' ? 'success' : 'neutral'}>{report.status}</Badge>
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {report.disease}
            {report.confidence !== undefined ? ` · ${formatPercent(report.confidence)} confidence` : ''}
          </p>
          <p className="mt-3 font-mono text-[11px] text-muted-foreground">
            {formatDate(report.createdAt)}
            {report.pages ? ` · ${report.pages} pages` : ''}
            {report.sizeKb != null
              ? ` · ${report.sizeKb >= 1024 ? `${(report.sizeKb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(report.sizeKb))} KB`}`
              : ''}
          </p>
        </div>
        <div className="mt-4 flex items-center gap-1 border-t border-border px-1 pt-3">
          <DownloadButton
            predictionId={report.predictionId}
            size="sm"
            variant="soft"
            label="Download"
            testId={`report-download-${report.id}`}
          />
          <DownloadButton predictionId={report.predictionId} mode="print" iconOnly testId={`report-print-${report.id}`} />
          <Tooltip content="Share">
            <Button variant="ghost" size="icon-sm" onClick={onShare} aria-label="Share report" data-testid={`report-share-${report.id}`}>
              <Share2 />
            </Button>
          </Tooltip>
          <Tooltip content="Open analysis">
            <Button variant="ghost" size="icon-sm" asChild aria-label="Open analysis">
              <Link to={`/analysis/${report.predictionId}`} data-testid={`report-view-${report.id}`}>
                <Eye />
              </Link>
            </Button>
          </Tooltip>
          {onDelete && (
            <Tooltip content="Delete">
              <Button
                variant="danger-ghost"
                size="icon-sm"
                className="ml-auto"
                onClick={() => onDelete(report)}
                aria-label="Delete report"
                data-testid={`report-delete-${report.id}`}
              >
                <Trash2 />
              </Button>
            </Tooltip>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
