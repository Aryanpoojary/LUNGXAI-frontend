import { Calendar, Droplet, FileText, Mail, MapPin, Pencil, Phone, ScanSearch, Stethoscope, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { DiseaseBadge, StatusBadge } from '@/components/common/StatusBadges';
import { Timeline } from '@/components/common/Timeline';
import { Header } from '@/components/layout/Header';
import { PATIENT_STATUS_TONE } from '@/components/patient/PatientTable';
import { GradCamViewer } from '@/components/prediction/GradCamViewer';
import { ReportCard } from '@/components/report/ReportCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePatient } from '@/hooks/usePatients';
import { usePatientPredictions, usePatientReports } from '@/hooks/usePrediction';
import { predictionStore } from '@/store/predictionStore';
import { DISEASE_COLORS } from '@/constants/diseaseLabels';
import { formatDate, formatDateTime } from '@/utils/formatDate';
import { formatPercent, fullName } from '@/utils/helpers';
function InfoCard({ patient }) {
  return (
    <Card data-testid="patient-info-card">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <Avatar name={fullName(patient)} size="lg" />
          <div className="min-w-0">
            <p className="text-lg font-bold">{fullName(patient)}</p>
            <p className="font-mono text-xs text-muted-foreground">{patient.mrn}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone={PATIENT_STATUS_TONE[patient.status]}>{patient.status}</Badge>
        </div>
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Prediction summary</p>
          {patient.lastPrediction ? (
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <DiseaseBadge disease={patient.lastPrediction.disease} />
                <span className="font-mono text-xs font-semibold text-foreground">
                  {formatPercent(patient.lastPrediction.confidence)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, Math.round((patient.lastPrediction.confidence ?? 0) * 100))}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">Last analysed: {formatDateTime(patient.lastPrediction.date)}</p>
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="secondary" className="flex-1" asChild>
                  <Link to={`/analysis/${patient.lastPrediction.id}`}>View analysis</Link>
                </Button>
                <Button size="sm" className="flex-1" asChild>
                  <Link to={`/analysis/new?patientId=${patient.id}&patientName=${encodeURIComponent(fullName(patient))}`}>New scan</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-muted-foreground">No scans yet</p>
              <Button size="sm" className="w-full" asChild>
                <Link to={`/analysis/new?patientId=${patient.id}&patientName=${encodeURIComponent(fullName(patient))}`}>Run first scan</Link>
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
export default function PatientProfile() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: patient, isLoading, isError } = usePatient(id);
  const { data: scans = [] } = usePatientPredictions(id);
  const { data: reports = [] } = usePatientReports(id);
  const [selectedId, setSelectedId] = useState(null);
  const current = useMemo(() => scans.find((s) => s.id === selectedId) ?? scans[0], [scans, selectedId]);
  if (isLoading)
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
      </div>
    );
  if (isError || !patient)
    return (
      <EmptyState
        icon={<Users />}
        title="Patient not found"
        description="This record may have been removed."
        action={
          <Button asChild>
            <Link to="/patients">Back to patients</Link>
          </Button>
        }
      />
    );
  const startAnalysis = () => {
    predictionStore.set({ patientId: patient.id });
    navigate('/analysis/new');
  };
  return (
    <div data-testid="patient-profile-page">
      <Header
        title={fullName(patient)}
        description={
          <span className="font-mono text-sm">
            {patient.mrn} · registered {formatDate(patient.createdAt)}
          </span>
        }
        breadcrumbs={[{ label: 'Patients', to: '/patients' }, { label: fullName(patient) }]}
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link to={`/patients/${patient.id}/edit`} data-testid="patient-profile-edit-button">
                <Pencil /> Edit
              </Link>
            </Button>
            {scans.length > 1 && (
              <Button variant="secondary" asChild>
                <Link to={`/analysis/compare?patient=${patient.id}`} data-testid="patient-profile-compare-button">
                  Compare scans
                </Link>
              </Button>
            )}
            <Button onClick={startAnalysis} data-testid="patient-profile-new-scan-button">
              <ScanSearch /> New scan
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          <InfoCard patient={patient} />
          <Card data-testid="prediction-timeline-card">
            <CardHeader title="Prediction timeline" description={`${scans.length} scan${scans.length === 1 ? '' : 's'} on record`} />
            <CardContent>
              {scans.length ? (
                <Timeline
                  items={scans.map((s) => ({
                    id: s.id,
                    title: <DiseaseBadge disease={s.disease} />,
                    meta: formatDate(s.createdAt, 'MMM d, yyyy'),
                    description: `${formatPercent(s.confidence)} confidence · ± ${formatPercent(s.uncertainty ?? 0)} · ${s.view}`,
                    color: DISEASE_COLORS[s.disease],
                    active: s.id === current?.id,
                    onClick: () => setSelectedId(s.id),
                  }))}
                />
              ) : (
                <p className="text-sm text-muted-foreground">No scans yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-8">
          {current ? (
            <>
              <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
                {current.imageUrl || current.gradcamUrl ? (
                  <GradCamViewer
                    imageUrl={current.imageUrl}
                    gradcamUrl={current.gradcamUrl}
                    regions={current.heatmap}
                    disease={current.disease}
                  />
                ) : (
                  <Card className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
                    <div className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
                      <ScanSearch className="size-7" />
                    </div>
                    <p className="mt-4 text-base font-semibold">No scan image stored</p>
                    <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                      This scan was recorded before image storage was enabled. New scans will display their X-ray and Grad-CAM here.
                    </p>
                  </Card>
                )}
                <Card data-testid="current-scan-card">
                  <CardHeader
                    title="Current scan"
                    description={formatDateTime(current.createdAt)}
                    action={<StatusBadge status={current.status} />}
                  />
                  <CardContent className="space-y-5">
                    <div>
                      <p className="eyebrow">Prediction</p>
                      <p className="mt-1 text-2xl font-extrabold tracking-tight">{current.disease}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-muted/70 p-3">
                        <p className="text-xs text-muted-foreground">Confidence</p>
                        <p className="mt-1 font-mono font-semibold">{formatPercent(current.confidence)}</p>
                      </div>
                      <div className="rounded-xl bg-muted/70 p-3">
                        <p className="text-xs text-muted-foreground">Uncertainty</p>
                        <p className="mt-1 font-mono font-semibold">± {formatPercent(current.uncertainty ?? 0)}</p>
                      </div>
                    </div>
                    <p className="text-[13px] leading-relaxed text-muted-foreground">{current.findings}</p>
                    <Button className="w-full" variant="soft" asChild>
                      <Link to={`/analysis/${current.id}`} data-testid="current-scan-open-button">
                        Open full analysis
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <Card>
              <EmptyState
                icon={<ScanSearch />}
                title="No scans yet"
                description="Upload this patient’s first chest X-ray to get an AI-assisted read."
                action={<Button onClick={startAnalysis}>Start analysis</Button>}
              />
            </Card>
          )}

          <Card data-testid="patient-reports-card">
            <CardHeader icon={<FileText />} title="Reports" description="Generated AI reports for this patient" />
            <CardContent>
              {reports.length ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {reports.map((r, i) => (
                    <ReportCard key={r.id} report={r} index={i} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No reports generated yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
