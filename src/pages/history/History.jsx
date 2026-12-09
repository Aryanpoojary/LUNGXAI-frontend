import { CalendarDays, Eye, History as HistoryIcon, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { SearchBar } from '@/components/common/SearchBar';
import { DiseaseBadge, StatusBadge } from '@/components/common/StatusBadges';
import { ConfidenceBar } from '@/components/dashboard/RecentPredictions';
import { Header } from '@/components/layout/Header';
import { DownloadButton } from '@/components/report/DownloadButton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { SimpleSelect } from '@/components/ui/Select';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { Tooltip } from '@/components/ui/Tooltip';
import { usePatients } from '@/hooks/usePatients';
import { useDeletePrediction, usePredictions } from '@/hooks/usePrediction';
import { PAGE_SIZE } from '@/utils/constants';
import { DISEASE_LABELS } from '@/constants/diseaseLabels';
import { formatDate, formatTime } from '@/utils/formatDate';
import { formatPercent, fullName, paginate } from '@/utils/helpers';
const DISEASE_OPTIONS = [{ label: 'All diseases', value: 'all' }, ...DISEASE_LABELS.map((d) => ({ label: d, value: d }))];
const STATUS_OPTIONS = [
  { label: 'All statuses', value: 'all' },
  ...['Completed', 'Needs review', 'Flagged'].map((s) => ({ label: s, value: s })),
];
const SOURCE_OPTIONS = [
  { label: 'All sources', value: 'all' },
  { label: 'AI', value: 'AI' },
  { label: 'Manual', value: 'Manual' },
  { label: 'Imported', value: 'Imported' },
];
function DateRange({ from, to, onChange }) {
  const label = from || to ? `${from ? formatDate(from, 'MMM d') : '…'} – ${to ? formatDate(to, 'MMM d') : '…'}` : 'Any date';
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" className="justify-start font-medium" data-testid="history-date-picker-button">
          <CalendarDays /> {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="space-y-3" data-testid="history-date-picker">
        <Field label="From" htmlFor="from">
          <Input
            id="from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => onChange(e.target.value, to)}
            data-testid="history-date-from"
          />
        </Field>
        <Field label="To" htmlFor="to">
          <Input
            id="to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => onChange(from, e.target.value)}
            data-testid="history-date-to"
          />
        </Field>
        <Button variant="ghost" size="sm" className="w-full" onClick={() => onChange('', '')} data-testid="history-date-clear">
          Clear dates
        </Button>
      </PopoverContent>
    </Popover>
  );
}
export default function History() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [disease, setDisease] = useState('all');
  const [status, setStatus] = useState('all');
  const [source, setSource] = useState('all');
  const [minConfidence, setMinConfidence] = useState('');
  const [maxConfidence, setMaxConfidence] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const { data: patients = [] } = usePatients();
  const patientNameById = new Map(patients.map((pt) => [pt.id, fullName(pt)]));
  const { data = [], isLoading } = usePredictions({
    search,
    disease,
    status,
    source,
    min_confidence: minConfidence || undefined,
    max_confidence: maxConfidence || undefined,
    from: range.from || undefined,
    to: range.to || undefined,
  });
  const del = useDeletePrediction();
  const update = (setter) => (v) => (setter(v), setPage(1));
  const confirmDelete = async () => {
    if (!toDelete) return;
    await del.mutateAsync(toDelete.id);
    toast.success('Prediction deleted');
    setToDelete(null);
  };
  return (
    <div data-testid="history-page">
      <Header
        title="Prediction history"
        description="Every model output, searchable and auditable."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Prediction history' }]}
      />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:p-5 xl:flex-row xl:items-center">
          <SearchBar
            value={search}
            onChange={update(setSearch)}
            placeholder="Search patient, ID or disease"
            className="xl:max-w-sm"
            testId="history-search-input"
            label="Search predictions"
          />
          <div className="flex flex-wrap gap-3 xl:ml-auto">
            <SimpleSelect
              value={disease}
              onValueChange={(v) => update(setDisease)(v)}
              options={DISEASE_OPTIONS}
              className="w-44"
              aria-label="Filter by disease"
              data-testid="history-disease-filter"
            />
            <SimpleSelect
              value={status}
              onValueChange={(v) => update(setStatus)(v)}
              options={STATUS_OPTIONS}
              className="w-40"
              aria-label="Filter by status"
              data-testid="history-status-filter"
            />
            <SimpleSelect
              value={source}
              onValueChange={(v) => update(setSource)(v)}
              options={SOURCE_OPTIONS}
              className="w-36"
              aria-label="Filter by prediction source"
              data-testid="history-source-filter"
            />
            <DateRange from={range.from} to={range.to} onChange={(from, to) => update(setRange)({ from, to })} />
          </div>
          <div className="flex flex-wrap items-end gap-3 xl:ml-auto" aria-label="Confidence filters">
            <Field label="Min confidence (0–1)" htmlFor="min-confidence">
              <Input
                id="min-confidence"
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={minConfidence}
                onChange={(event) => update(setMinConfidence)(event.target.value)}
                data-testid="history-min-confidence"
              />
            </Field>
            <Field label="Max confidence (0–1)" htmlFor="max-confidence">
              <Input
                id="max-confidence"
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={maxConfidence}
                onChange={(event) => update(setMaxConfidence)(event.target.value)}
                data-testid="history-max-confidence"
              />
            </Field>
          </div>
        </div>
        <div className="border-t border-border">
          {isLoading ? (
            <SkeletonRows rows={6} />
          ) : data.length === 0 ? (
            <EmptyState
              icon={<HistoryIcon />}
              title="No predictions match"
              description="Adjust filters or date range to see more results."
            />
          ) : (
            <Table data-testid="history-table">
              <THead>
                <TR className="hover:bg-transparent">
                  <TH>Patient</TH>
                  <TH>Prediction</TH>
                  <TH>Confidence</TH>
                  <TH className="hidden lg:table-cell">Uncertainty</TH>
                  <TH>Status</TH>
                  <TH className="hidden md:table-cell">Date</TH>
                  <TH className="text-right">Actions</TH>
                  <TH className="text-right">ID</TH>
                </TR>
              </THead>
              <TBody>
                {paginate(data, page, PAGE_SIZE).map((p) => (
                  <TR
                    key={p.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/analysis/${p.id}`)}
                    data-testid={`history-row-${p.id}`}
                  >
                    <TD className="font-semibold">{patientNameById.get(p.patientId) ?? p.patientName}</TD>
                    <TD>
                      <DiseaseBadge disease={p.disease} />
                    </TD>
                    <TD>
                      <ConfidenceBar value={p.confidence} />
                    </TD>
                    <TD className="hidden font-mono text-xs lg:table-cell">± {formatPercent(p.uncertainty)}</TD>
                    <TD>
                      <StatusBadge status={p.status} />
                    </TD>
                    <TD className="hidden md:table-cell">
                      <p className="text-[13px]">{formatDate(p.createdAt)}</p>
                      <p className="text-[11px] text-muted-foreground">{formatTime(p.createdAt)}</p>
                    </TD>
                    <TD className="text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-0.5">
                        <Tooltip content="View">
                          <Button variant="ghost" size="icon-sm" asChild aria-label="View prediction">
                            <Link to={`/analysis/${p.id}`} data-testid={`history-view-${p.id}`}>
                              <Eye />
                            </Link>
                          </Button>
                        </Tooltip>
                        <DownloadButton predictionId={p.id} iconOnly testId={`history-download-${p.id}`} />
                        <Tooltip content="Delete">
                          <Button
                            variant="danger-ghost"
                            size="icon-sm"
                            onClick={() => setToDelete(p)}
                            aria-label="Delete prediction"
                            data-testid={`history-delete-${p.id}`}
                          >
                            <Trash2 />
                          </Button>
                        </Tooltip>
                      </div>
                    </TD>
                    <TD className="text-right font-mono text-xs text-muted-foreground">{p.id.toUpperCase()}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={data.length} onPageChange={setPage} />
      </Card>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete prediction?"
        description={`The ${toDelete?.disease ?? ''} prediction for ${toDelete?.patientName ?? ''} will be removed from the audit history.`}
        onConfirm={confirmDelete}
        loading={del.isPending}
      />
    </div>
  );
}
