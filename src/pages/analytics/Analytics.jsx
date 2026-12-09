import { BadgeCheck, Brain, Download, ScanSearch, ShieldAlert, Stethoscope } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { axisProps, ChartTooltip } from '@/components/common/ChartTooltip';
import { ConfidenceChart } from '@/components/dashboard/ConfidenceChart';
import { DiseaseChart } from '@/components/dashboard/DiseaseChart';
import { ScanTrendChart } from '@/components/dashboard/ScanTrendChart';
import { StatCard } from '@/components/dashboard/StatCard';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { DISEASE_COLORS } from '@/constants/diseaseLabels';
import { useAnalytics } from '@/hooks/useAnalytics';
import { MODEL_INFO } from '@/utils/constants';
import { formatDateTime } from '@/utils/formatDate';
import { formatPercent } from '@/utils/helpers';
export default function Analytics() {
  const { data, isLoading } = useAnalytics();
  const k = data?.kpis;
  const metrics = data?.modelMetrics
    ? [
        { label: 'AUC-ROC', value: data.modelMetrics.auc },
        { label: 'Sensitivity', value: data.modelMetrics.sensitivity },
        { label: 'Specificity', value: data.modelMetrics.specificity },
        { label: 'F1 score', value: data.modelMetrics.f1 },
      ]
    : [];
  return (
    <div data-testid="analytics-page">
      <Header
        title="Analytics"
        description="Volume, disease mix and model reliability across your institution."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Analytics' }]}
        actions={
          <Button
            variant="secondary"
            onClick={() => toast.success('Export started', { description: 'Analytics CSV will download shortly.' })}
            data-testid="analytics-export-button"
          >
            <Download /> Export
          </Button>
        }
      />

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          index={0}
          testId="analytics-prediction-count"
          label="Prediction count"
          value={data?.totalPredictions?.toLocaleString() ?? '—'}
          delta={9.8}
          hint="year over year"
          icon={<ScanSearch />}
          loading={isLoading}
        />
        <StatCard
          index={1}
          testId="analytics-avg-confidence"
          label="Average confidence"
          value={k?.avgConfidence != null ? formatPercent(k.avgConfidence) : '—'}
          delta={k?.deltas.avgConfidence}
          tone="success"
          icon={<BadgeCheck />}
          loading={isLoading}
        />
        <StatCard
          index={2}
          testId="analytics-avg-uncertainty"
          label="Average uncertainty"
          value={k?.avgUncertainty != null ? `± ${formatPercent(k.avgUncertainty)}` : '—'}
          delta={k?.deltas.avgUncertainty}
          invertDelta
          tone="warning"
          icon={<ShieldAlert />}
          loading={isLoading}
        />
        <StatCard
          index={3}
          testId="analytics-most-common"
          label="Most common disease"
          value={<span className="text-2xl">{data?.mostCommonDisease?.label ?? '—'}</span>}
          hint={data?.mostCommonDisease ? `${data.mostCommonDisease.count} of recorded scans` : undefined}
          tone="danger"
          icon={<Stethoscope />}
          loading={isLoading}
        />
      </section>

      <section className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          index={0}
          testId="analytics-today-count"
          label="Predictions today"
          value={k?.todayPredictions ?? '—'}
          icon={<ScanSearch />}
          loading={isLoading}
        />
        <StatCard
          index={1}
          testId="analytics-month-count"
          label="Predictions this month"
          value={k?.predictionsThisMonth ?? '—'}
          icon={<ScanSearch />}
          loading={isLoading}
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-12">
        <ScanTrendChart className="xl:col-span-8" data={data?.monthly ?? []} loading={isLoading} height={300} />
        <DiseaseChart className="xl:col-span-4" data={data?.diseaseDistribution ?? []} loading={isLoading} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-12">
        <ConfidenceChart className="xl:col-span-7" data={data?.monthly ?? []} loading={isLoading} height={260} />
        <Card className="xl:col-span-5" data-testid="disease-count-chart">
          <CardHeader title="Predictions by disease" description="Absolute counts, recent cohort" />
          <CardContent className="pl-2">
            {isLoading ? (
              <Skeleton className="ml-4 h-[260px]" />
            ) : (
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.diseaseDistribution} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                    <XAxis
                      dataKey="label"
                      {...axisProps}
                      tick={{ ...axisProps.tick, fontSize: 11 }}
                      interval={0}
                      tickFormatter={(v) => v.split(' ')[0]}
                      dy={6}
                    />
                    <YAxis {...axisProps} width={32} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.5 }} />
                    <Bar dataKey="count" name="Predictions" radius={[6, 6, 0, 0]} maxBarSize={42}>
                      {data?.diseaseDistribution.map((d) => (
                        <Cell key={d.label} fill={DISEASE_COLORS[d.label]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card data-testid="weekly-volume-chart">
          <CardHeader title="Weekly volume" description="Average scans per weekday" />
          <CardContent className="pl-2">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.weekly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                  <XAxis dataKey="day" {...axisProps} dy={6} />
                  <YAxis {...axisProps} width={32} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.5 }} />
                  <Bar dataKey="count" name="Scans" fill="var(--secondary)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="model-performance-card">
          <CardHeader
            icon={<Brain />}
            title="Model performance"
            description={`${MODEL_INFO.name} ${MODEL_INFO.version} · held-out test set`}
          />
          <CardContent className="space-y-4">
            {metrics.map((m) => (
              <div key={m.label}>
                <div className="mb-1.5 flex justify-between text-[13px]">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="font-mono font-semibold">{formatPercent(m.value)}</span>
                </div>
                <Progress value={m.value * 100} label={m.label} />
              </div>
            ))}
            {data && (
              data.modelMetrics ? (
                <div className="flex items-center justify-between rounded-xl bg-muted/70 p-3.5 text-[13px]">
                  <span className="text-muted-foreground">Expected calibration error (lower is better)</span>
                  <span className="font-mono font-semibold">{data.modelMetrics.ece.toFixed(3)}</span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Model validation metrics are not provided by this analytics endpoint.</p>
              )
            )}
          </CardContent>
        </Card>
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card data-testid="analytics-top-diseases">
          <CardHeader title="Top diseases" description="Most frequent classes in the current cohort" />
          <CardContent>
            {(data?.topDiseases ?? []).length ? (
              <ol className="space-y-3">
                {data.topDiseases.map((item, index) => (
                  <li key={item.label} className="flex items-center gap-3 text-sm">
                    <span className="w-5 font-mono text-xs text-muted-foreground">{index + 1}</span>
                    <span className="flex-1">{item.label}</span>
                    <span className="font-mono font-semibold">{item.count}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">No predictions recorded yet.</p>
            )}
          </CardContent>
        </Card>
        <Card data-testid="analytics-recent-predictions">
          <CardHeader title="Recent predictions" description="Latest classification records" />
          <CardContent>
            {(data?.recentPredictions ?? []).length ? (
              <ul className="space-y-3">
                {data.recentPredictions.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.patientName}</p>
                      <p className="truncate text-xs text-muted-foreground">{item.disease}</p>
                    </div>
                    <time className="shrink-0 text-xs text-muted-foreground">{formatDateTime(item.createdAt)}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No recent predictions.</p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
