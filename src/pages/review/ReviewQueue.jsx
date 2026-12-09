import { AnimatePresence } from 'framer-motion';
import { AlarmClock, CheckCircle2, ShieldAlert, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { StatCard } from '@/components/dashboard/StatCard';
import { Header } from '@/components/layout/Header';
import { isOverdue, QueueItem } from '@/components/review/QueueItem';
import { ReviewPanel } from '@/components/review/ReviewPanel';
import { Card } from '@/components/ui/Card';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useAuth } from '@/hooks/useAuth';
import { usePatients } from '@/hooks/usePatients';
import { useReviewPrediction, useReviewQueue } from '@/hooks/usePrediction';
import { formatRelative } from '@/utils/formatDate';
import { fullName } from '@/utils/helpers';
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'High', label: 'Urgent' },
  { value: 'Moderate', label: 'Review' },
  { value: 'Low', label: 'Routine' },
];
export default function ReviewQueue() {
  const { user } = useAuth();
  const { data: rawData = [], isLoading } = useReviewQueue();
  const { data: patients = [] } = usePatients();
  const data = useMemo(() => {
    const byId = new Map(patients.map((pt) => [pt.id, fullName(pt)]));
    return rawData.map((p) => ({ ...p, patientName: byId.get(p.patientId) ?? p.patientName }));
  }, [rawData, patients]);
  const review = useReviewPrediction();
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const queue = useMemo(() => data.filter((p) => filter === 'all' || p.uncertaintyLevel === filter), [data, filter]);
  const selected = queue.find((p) => p.id === selectedId) ?? queue[0];
  const oldest = [...data].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  useEffect(() => {
    if (selectedId && !queue.some((p) => p.id === selectedId)) setSelectedId(null);
  }, [queue, selectedId]);
  const onReview = async (correctedLabel) => {
    if (!selected || !user) return;
    const next = queue[queue.indexOf(selected) + 1];
    await review.mutateAsync({ id: selected.id, reviewer: user.name, correctedLabel });
    toast.success(correctedLabel ? `Corrected to ${correctedLabel}` : 'Finding confirmed', {
      description: `${selected.patientName} removed from the queue.`,
    });
    setSelectedId(next?.id ?? null);
  };
  return (
    <div data-testid="review-queue-page">
      <Header
        title="Review queue"
        description="Scans the model was least sure about come first, so the most urgent cases get read sooner."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Review queue' }]}
      />

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard index={0} testId="queue-total" label="Awaiting review" value={data.length} icon={<ShieldAlert />} loading={isLoading} />
        <StatCard
          index={1}
          testId="queue-urgent"
          label="Urgent"
          value={data.filter((p) => p.uncertaintyLevel === 'High').length}
          hint="high uncertainty"
          tone="danger"
          icon={<TriangleAlert />}
          loading={isLoading}
        />
        <StatCard
          index={2}
          testId="queue-overdue"
          label="Past target time"
          value={data.filter(isOverdue).length}
          hint="urgent 2 h · review 12 h"
          tone="warning"
          icon={<AlarmClock />}
          loading={isLoading}
        />
        <StatCard
          index={3}
          testId="queue-oldest"
          label="Oldest waiting"
          value={<span className="text-xl">{oldest ? formatRelative(oldest.createdAt) : '—'}</span>}
          tone="secondary"
          icon={<AlarmClock />}
          loading={isLoading}
        />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:px-5">
            <Tabs value={filter} onValueChange={(v) => setFilter(v)} className="max-w-full overflow-x-auto scrollbar-thin">
              <TabsList aria-label="Filter by priority">
                {FILTERS.map((f) => (
                  <TabsTrigger key={f.value} value={f.value} data-testid={`queue-filter-${f.value.toLowerCase()}`}>
                    {f.label}
                    <span className="rounded-md bg-muted px-1.5 font-mono text-[11px]">
                      {f.value === 'all' ? data.length : data.filter((p) => p.uncertaintyLevel === f.value).length}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <p className="text-xs text-muted-foreground">Sorted by uncertainty, highest first</p>
          </div>
          {isLoading ? (
            <SkeletonRows rows={6} />
          ) : queue.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 />}
              title="Queue is clear"
              description="Every prediction in this group has been reviewed. New uncertain scans will appear here automatically."
            />
          ) : (
            <ul className="space-y-1 p-2 sm:p-3" data-testid="review-queue-list">
              <AnimatePresence initial={false}>
                {queue.map((p, i) => (
                  <QueueItem key={p.id} prediction={p} rank={i + 1} selected={p.id === selected?.id} onSelect={() => setSelectedId(p.id)} />
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Card>

        <div className="xl:col-span-5">
          <div className="xl:sticky xl:top-24">
            {selected && <ReviewPanel key={selected.id} prediction={selected} onReview={onReview} pending={review.isPending} />}
          </div>
        </div>
      </div>
    </div>
  );
}
