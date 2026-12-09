import { Brain, CircleAlert, ScanSearch, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Header } from '@/components/layout/Header';
import { AnalysisStatus } from '@/components/prediction/AnalysisStatus';
import { ImagePreview } from '@/components/prediction/ImagePreview';
import { UploadPanel } from '@/components/prediction/UploadPanel';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { useAnalyze } from '@/hooks/usePrediction';
import { patientApi } from '@/services/patient.api';
import { useStore } from '@/store/createStore';
import { initialDraft, predictionStore } from '@/store/predictionStore';
import { MODEL_INFO } from '@/utils/constants';
import { formatFileSize } from '@/utils/helpers';
const TIPS = [
  'Avoid cropped, rotated or annotated images',
  'Remove burned-in patient identifiers where possible',
];
export default function UploadScan() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId');
  const draft = useStore(predictionStore, (s) => s);
  const [patientName, setPatientName] = useState(searchParams.get('patientName') ?? '');
  const analyze = useAnalyze();
  const cancelled = useRef(false);
  const running = !['idle', 'done', 'error'].includes(draft.stage);
  const isDicom = draft.file ? /\.(dcm|dicom)$/i.test(draft.file.name) : false;
  useEffect(
    () => () => {
      if (['done', 'error'].includes(predictionStore.get().stage)) predictionStore.set({ ...initialDraft });
    },
    [],
  );
  const onFile = (file) => predictionStore.set({ file, previewUrl: URL.createObjectURL(file), stage: 'idle', uploadProgress: 0 });
  const reset = () => {
    cancelled.current = true;
    predictionStore.set({ ...initialDraft });
  };
  const run = async () => {
    if (!draft.file || !patientName.trim()) return;
    cancelled.current = false;
    try {
      let patientId = preselectedPatientId;
      if (!patientId) {
        const uniquePatientCode = `P-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        const patient = await patientApi.create({
          patient_id: uniquePatientCode,
          name: patientName.trim(),
          age: 0,
          gender: 'Other',
        });
        patientId = patient.id;
      }
      const result = await analyze.mutateAsync({
        file: draft.file,
        patientId,
        view: 'PA',
        previewUrl: draft.previewUrl ?? undefined,
      });
      if (cancelled.current) return;
      toast.success('Analysis complete', { description: `${result.disease} · ${(result.confidence * 100).toFixed(1)}% confidence` });
      navigate(`/analysis/${result.id}`);
    } catch {
      toast.error('Analysis failed', { description: 'Please try again or contact support.' });
    }
  };
  return (
    <div data-testid="new-analysis-page">
      <Header
        title="New analysis"
        description="Upload a chest X-ray to get a prediction with confidence, uncertainty and a Grad-CAM explanation."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'New analysis' }]}
        actions={
          <Button variant="secondary" asChild>
            <Link to="/analysis/compare" data-testid="new-analysis-compare-link">
              Compare scans
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          {draft.file ? (
            <Card className="p-4 sm:p-5" data-testid="upload-preview-card">
              <div className="mb-4 flex items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold" data-testid="upload-file-name">
                    {draft.file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(draft.file.size)} · {isDicom ? 'DICOM' : draft.file.type.replace('image/', '').toUpperCase()}
                  </p>
                </div>
                <Button variant="danger-ghost" size="sm" onClick={reset} disabled={running} data-testid="upload-remove-file">
                  <Trash2 /> Remove
                </Button>
              </div>
              <div className="mx-auto max-w-[560px]">
                <ImagePreview
                  src={draft.previewUrl}
                  isDicom={isDicom}
                  alt="Uploaded chest X-ray preview"
                  caption={`${draft.view} · ${draft.file.name}`}
                  testId="upload-image-preview"
                />
              </div>
            </Card>
          ) : (
            <UploadPanel onFile={onFile} disabled={running} />
          )}
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card>
            <CardHeader icon={<ScanSearch />} title="Scan details" />
            <CardContent className="space-y-4">
              <Field label="Patient name" htmlFor="patient-name">
                <Input
                  id="patient-name"
                  placeholder="Enter patient full name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  disabled={running}
                  data-testid="analysis-patient-name-input"
                />
              </Field>
              {draft.stage !== 'idle' && (
                <div className="border-t border-border pt-4">
                  <AnalysisStatus stage={draft.stage} uploadProgress={draft.uploadProgress} />
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button variant="secondary" onClick={reset} disabled={!draft.file && !running} data-testid="analysis-cancel-button">
                <X /> Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={run}
                disabled={!draft.file || !patientName.trim()}
                loading={running}
                data-testid="analysis-analyze-button"
              >
                {!running && <Brain />} {running ? 'Analysing…' : 'Analyze scan'}
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader icon={<Brain />} title="Model" description={MODEL_INFO.architecture} />
            <CardContent className="space-y-2 text-[13px]">
              {[
                ['Version', MODEL_INFO.version],
                ['Input', MODEL_INFO.inputSize],
                ['Explainability', MODEL_INFO.explainability],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="text-right font-medium">{v}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="rounded-2xl border border-warning/30 bg-warning/8 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-400">
              <CircleAlert className="size-4" /> For best results
            </p>
            <ul className="mt-3 space-y-1.5 text-[13px] text-muted-foreground">
              {TIPS.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-current" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
