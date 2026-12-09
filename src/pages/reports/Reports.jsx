import { FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { SearchBar } from '@/components/common/SearchBar';
import { Header } from '@/components/layout/Header';
import { ReportCard } from '@/components/report/ReportCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useDeleteReport, useReports } from '@/hooks/usePrediction';
export default function Reports() {
  const { data = [], isLoading } = useReports();
  const del = useDeleteReport();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [toDelete, setToDelete] = useState(null);
  const reports = useMemo(() => {
    const q = search.toLowerCase();
    return data
      .filter((r) => filter === 'all' || r.status === filter)
      .filter((r) => !q || `${r.patientName} ${r.disease} ${r.id}`.toLowerCase().includes(q));
  }, [data, search, filter]);
  const count = (s) => (s === 'all' ? data.length : data.filter((r) => r.status === s).length);
  const confirmDelete = async () => {
    if (!toDelete) return;
    await del.mutateAsync(toDelete.id);
    toast.success('Report deleted');
    setToDelete(null);
  };
  return (
    <div data-testid="reports-page">
      <Header
        title="Reports"
        description="AI-generated PDF reports ready to download, print or share with care teams."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Reports' }]}
      />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v)}>
          <TabsList aria-label="Filter reports">
            {['all', 'Final', 'Draft'].map((f) => (
              <TabsTrigger key={f} value={f} data-testid={`reports-filter-${f.toLowerCase()}`}>
                {f === 'all' ? 'All' : f} <span className="rounded-md bg-muted px-1.5 font-mono text-[11px]">{count(f)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search reports"
          className="sm:max-w-xs"
          testId="reports-search-input"
          label="Search reports"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState icon={<FileText />} title="No reports found" description="Reports appear here once an analysis is saved." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" data-testid="reports-grid">
          {reports.map((r, i) => (
            <ReportCard key={r.id} report={r} index={i} onDelete={setToDelete} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete report?"
        description={`The report for ${toDelete?.patientName ?? ''} will be permanently deleted.`}
        onConfirm={confirmDelete}
        loading={del.isPending}
      />
    </div>
  );
}
