import { ArrowRight, GitCompare } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { DiseaseBadge } from '@/components/common/StatusBadges';
import { Header } from '@/components/layout/Header';
import { heatmapGradient } from '@/components/prediction/GradCamViewer';
import { ImagePreview } from '@/components/prediction/ImagePreview';
import { Card, CardContent } from '@/components/ui/Card';
import { Field } from '@/components/ui/Input';
import { SimpleSelect } from '@/components/ui/Select';
import { usePatients } from '@/hooks/usePatients';
import { usePatientPredictions } from '@/hooks/usePrediction';
import { formatDate } from '@/utils/formatDate';
import { cn, formatPercent, fullName } from '@/utils/helpers';
function ScanPanel({ scan, label }) {
  return (
    <Card className="p-4" data-testid={`compare-panel-${label.toLowerCase()}`}>
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="eyebrow">{label}</p>
        <span className="text-xs text-muted-foreground">{formatDate(scan.createdAt)}</span>
      </div>
      <ImagePreview
        src={scan.imageUrl}
        alt={`${label} scan`}
        caption={`${scan.view} · ${scan.id}`}
        testId={`compare-image-${label.toLowerCase()}`}
        overlay={
          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: heatmapGradient(scan.heatmap), mixBlendMode: 'screen', opacity: 0.7, filter: 'blur(6px)' }}
          />
        }
      />
      <div className="mt-4 flex items-center justify-between px-1">
        <DiseaseBadge disease={scan.disease} />
        <span className="font-mono text-xs">
          {formatPercent(scan.confidence)} · ± {formatPercent(scan.uncertainty)}
        </span>
      </div>
    </Card>
  );
}
function Delta({ label, a, b, invert }) {
  const d = (b - a) * 100;
  const good = invert ? d < 0 : d > 0;
  return (
    <div className="rounded-xl bg-muted/70 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-1 font-mono text-lg font-semibold tabular',
          d === 0 ? '' : good ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
        )}
      >
        {d > 0 ? '+' : ''}
        {d.toFixed(1)} pts
      </p>
    </div>
  );
}
export default function CompareScans() {
  const [params] = useSearchParams();
  const { data: patients = [] } = usePatients();
  const [patientId, setPatientId] = useState(params.get('patient') ?? '');
  const { data: scans = [] } = usePatientPredictions(patientId);
  const [aId, setAId] = useState('');
  const [bId, setBId] = useState('');
  useEffect(() => {
    if (!patientId) {
      const withScans = patients.find((p) => (p.scanCount ?? 0) > 1);
      if (withScans) setPatientId(withScans.id);
    }
  }, [patientId, patients]);
  useEffect(() => {
    setBId(scans[0]?.id ?? '');
    setAId(scans[1]?.id ?? scans[0]?.id ?? '');
  }, [scans]);
  const a = useMemo(() => scans.find((s) => s.id === aId), [scans, aId]);
  const b = useMemo(() => scans.find((s) => s.id === bId), [scans, bId]);
  const scanOptions = scans.map((s) => ({ label: `${formatDate(s.createdAt)} · ${s.disease}`, value: s.id }));
  return (
    <div data-testid="compare-scans-page">
      <Header
        title="Compare scans"
        description="Review disease progression and model attention between two studies."
        breadcrumbs={[{ label: 'New analysis', to: '/analysis/new' }, { label: 'Compare' }]}
      />
      <Card className="mb-6">
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Field label="Patient" htmlFor="cmp-patient">
            <SimpleSelect
              id="cmp-patient"
              value={patientId}
              onValueChange={setPatientId}
              options={patients.map((p) => ({ label: `${fullName(p)} (${p.scanCount ?? 0})`, value: p.id }))}
              placeholder="Select patient"
              data-testid="compare-patient-select"
            />
          </Field>
          <Field label="Baseline" htmlFor="cmp-a">
            <SimpleSelect
              id="cmp-a"
              value={aId}
              onValueChange={setAId}
              options={scanOptions}
              placeholder="Select scan"
              data-testid="compare-baseline-select"
            />
          </Field>
          <Field label="Follow-up" htmlFor="cmp-b">
            <SimpleSelect
              id="cmp-b"
              value={bId}
              onValueChange={setBId}
              options={scanOptions}
              placeholder="Select scan"
              data-testid="compare-followup-select"
            />
          </Field>
        </CardContent>
      </Card>

      {a && b ? (
        <>
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
            <ScanPanel scan={a} label="Baseline" />
            <ArrowRight className="mx-auto hidden size-6 text-muted-foreground lg:block" aria-hidden />
            <ScanPanel scan={b} label="Follow-up" />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Delta label="Confidence change" a={a.confidence} b={b.confidence} />
            <Delta label="Uncertainty change" a={a.uncertainty} b={b.uncertainty} invert />
            <div className="rounded-xl bg-muted/70 p-4">
              <p className="text-xs text-muted-foreground">Diagnosis</p>
              <p className="mt-1 text-sm font-semibold">
                {a.disease === b.disease ? `Unchanged · ${b.disease}` : `${a.disease} → ${b.disease}`}
              </p>
            </div>
          </div>
        </>
      ) : (
        <Card>
          <EmptyState
            icon={<GitCompare />}
            title="Select two scans"
            description="Choose a patient with at least one scan on record to compare studies."
          />
        </Card>
      )}
    </div>
  );
}
