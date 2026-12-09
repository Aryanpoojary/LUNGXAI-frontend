import { CircleAlert, FileText, ScanSearch, User } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { Header } from '@/components/layout/Header';
import { GradCamViewer } from '@/components/prediction/GradCamViewer';
import { ImagePreview } from '@/components/prediction/ImagePreview';
import { PredictionCard } from '@/components/prediction/PredictionCard';
import { ProbabilityChart } from '@/components/prediction/ProbabilityChart';
import { UncertaintyCard } from '@/components/prediction/UncertaintyCard';
import { DownloadButton } from '@/components/report/DownloadButton';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePatient } from '@/hooks/usePatients';
import { useGenerateReport, usePredictionById } from '@/hooks/usePrediction';
import { fullName } from '@/utils/helpers';
import { predictionStore, initialDraft } from '@/store/predictionStore';
export default function AnalysisResult() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: p, isLoading, isError } = usePredictionById(id);
  const { data: patient } = usePatient(p?.patientId);
  const displayName = patient ? fullName(patient) : p?.patientName;
  const generate = useGenerateReport();
  if (isLoading)
    return (
      <div className="grid gap-6 xl:grid-cols-12">
        <Skeleton className="h-[640px] rounded-2xl xl:col-span-7" />
        <div className="space-y-6 xl:col-span-5">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  if (isError || !p)
    return (
      <EmptyState
        icon={<ScanSearch />}
        title="Prediction not found"
        description="It may have been deleted."
        action={
          <Button asChild>
            <Link to="/history">Prediction history</Link>
          </Button>
        }
      />
    );
  const newPrediction = () => {
    predictionStore.set({ ...initialDraft, patientId: p.patientId });
    navigate('/analysis/new');
  };
  const saveReport = async () => {
    await generate.mutateAsync(p.id);
    toast.success('Report saved', { description: 'Available in Reports.' });
  };
  return (
    <div data-testid="analysis-result-page">
      <Header
        title="Analysis result"
        description={
          <>
            Patient{' '}
            <Link
              to={`/patients/${p.patientId}`}
              className="font-semibold text-foreground hover:text-primary"
              data-testid="result-patient-link"
            >
              {displayName}
            </Link>{' '}
            · <span className="font-mono text-sm">{p.id.toUpperCase()}</span>
          </>
        }
        breadcrumbs={[{ label: 'Prediction history', to: '/history' }, { label: p.id.toUpperCase() }]}
        actions={
          <>
            <Button variant="secondary" onClick={saveReport} loading={generate.isPending} data-testid="result-save-report-button">
              <FileText /> Save to reports
            </Button>
            <DownloadButton predictionId={p.id} testId="result-download-pdf-button" />
            <Button onClick={newPrediction} data-testid="result-new-prediction-button">
              <ScanSearch /> New prediction
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <GradCamViewer
            imageUrl={p.imageUrl}
            gradcamUrl={p.gradcamUrl}
            regions={p.heatmap}
            disease={p.aiDisease ?? p.disease}
          />
        </div>
        <div className="space-y-6 xl:col-span-5">
          <PredictionCard prediction={p} />
          <UncertaintyCard prediction={p} />
        </div>

        <div className="xl:col-span-7">
          <ProbabilityChart probabilities={p.probabilities} predictedDisease={p.aiDisease ?? p.disease} />
        </div>
        <div className="xl:col-span-5">
          <Card data-testid="uploaded-xray-card">
            <CardHeader icon={<User />} title="Uploaded X-ray" description="Original input" />
            <CardContent>
              <ImagePreview
                src={p.imageUrl}
                alt={`Original chest X-ray for ${p.patientName}`}
                caption={`${p.view} · ${p.id}`}
                testId="result-original-image"
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <div role="note" className="mt-6 flex gap-4 rounded-2xl border border-warning/30 bg-warning/8 p-5" data-testid="medical-disclaimer">
        <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
        <div>
          <p className="text-sm font-bold">Medical disclaimer</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            LungXAI is a clinical decision-support tool and does not provide a diagnosis. Predictions, uncertainty estimates and heatmaps
            must be reviewed and confirmed by a qualified radiologist or physician before informing any clinical decision.
          </p>
        </div>
      </div>
    </div>
  );
}
