import { Activity, BadgeCheck, ScanSearch, ShieldAlert, Target, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfidenceChart } from '@/components/dashboard/ConfidenceChart';
import { DiseaseChart } from '@/components/dashboard/DiseaseChart';
import { LatestReports } from '@/components/dashboard/LatestReports';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentPatients } from '@/components/dashboard/RecentPatients';
import { RecentPredictions } from '@/components/dashboard/RecentPredictions';
import { ScanTrendChart } from '@/components/dashboard/ScanTrendChart';
import { StatCard } from '@/components/dashboard/StatCard';
import { WorklistBanner } from '@/components/dashboard/WorklistBanner';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useAuth } from '@/hooks/useAuth';
import { usePatients } from '@/hooks/usePatients';
import { usePredictions, useReports } from '@/hooks/usePrediction';
import { formatDate } from '@/utils/formatDate';
import { formatPercent } from '@/utils/helpers';
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
export default function Dashboard() {
  const { user } = useAuth();
  const analytics = useAnalytics();
  const predictions = usePredictions();
  const patients = usePatients();
  const reports = useReports();
  const k = analytics.data?.kpis;
  const m = analytics.data?.monthly ?? [];
  const lastName = user?.name.split(' ').slice(-1)[0] ?? '';
  return (
    <div data-testid="dashboard-page">
      <Header
        title={`${greeting()}, Dr. ${lastName}`}
        description={
          <>
            {formatDate(new Date(), 'EEEE, MMMM d')} · {k?.todayPredictions ?? '—'} scans analysed today,{' '}
            <Link
              to="/review"
              className="font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary"
              data-testid="dashboard-review-link"
            >
              {predictions.data?.filter((p) => p.status !== 'Completed').length ?? '—'} awaiting review
            </Link>
            .
          </>
        }
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link to="/analytics" data-testid="dashboard-analytics-button">
                <Activity /> View analytics
              </Link>
            </Button>
            <Button asChild>
              <Link to="/analysis/new" data-testid="dashboard-new-analysis-button">
                <ScanSearch /> New analysis
              </Link>
            </Button>
          </>
        }
      />

      <WorklistBanner />

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          index={0}
          testId="kpi-today-predictions"
          label="Today’s predictions"
          value={k?.todayPredictions ?? 0}
          delta={k?.deltas.todayPredictions}
          hint="vs. yesterday"
          icon={<ScanSearch />}
          loading={analytics.isLoading}
          trend={analytics.data?.weekly.map((w) => w.count)}
        />
        <StatCard
          index={1}
          testId="kpi-total-patients"
          label="Total patients"
          value={k?.totalPatients ?? 0}
          delta={k?.deltas.totalPatients}
          hint="this month"
          tone="secondary"
          icon={<Users />}
          loading={analytics.isLoading}
          trend={[12, 14, 15, 15, 17, 19, 20, 22, 24]}
        />
        <StatCard
          index={2}
          testId="kpi-avg-confidence"
          label="Avg. confidence"
          value={k ? formatPercent(k.avgConfidence) : '—'}
          delta={k?.deltas.avgConfidence}
          hint="30 days"
          tone="success"
          icon={<BadgeCheck />}
          loading={analytics.isLoading}
          trend={m.map((x) => x.confidence)}
        />
        <StatCard
          index={3}
          testId="kpi-avg-uncertainty"
          label="Avg. uncertainty"
          value={k ? `± ${formatPercent(k.avgUncertainty)}` : '—'}
          delta={k?.deltas.avgUncertainty}
          invertDelta
          hint="30 days"
          tone="warning"
          icon={<ShieldAlert />}
          loading={analytics.isLoading}
          trend={m.map((x) => x.uncertainty)}
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-12">
        <ScanTrendChart className="xl:col-span-8" data={analytics.data?.monthly ?? []} loading={analytics.isLoading} />
        <DiseaseChart className="xl:col-span-4" data={analytics.data?.diseaseDistribution ?? []} loading={analytics.isLoading} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <RecentPredictions predictions={(predictions.data ?? []).slice(0, 6)} loading={predictions.isLoading} />
        </div>
        <div className="xl:col-span-4">
          <QuickActions />
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <RecentPatients patients={(patients.data ?? []).slice(0, 5)} loading={patients.isLoading} />
        <LatestReports reports={(reports.data ?? []).slice(0, 5)} loading={reports.isLoading} />
        <ConfidenceChart
          className="lg:col-span-2 xl:col-span-1"
          data={analytics.data?.monthly ?? []}
          loading={analytics.isLoading}
          height={200}
        />
      </section>
    </div>
  );
}
