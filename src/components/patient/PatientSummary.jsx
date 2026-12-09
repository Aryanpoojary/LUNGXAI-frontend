import { cn } from '@/utils/helpers';
import { DISEASE_LABELS } from '@/constants/diseaseLabels';
const SEGMENTS = [
  { key: 'Active', label: 'Active', color: 'bg-primary' },
  { key: 'Follow-up', label: 'Follow-up', color: 'bg-warning' },
  { key: 'Discharged', label: 'Discharged', color: 'bg-muted-foreground/40' },
];
/** Compact cohort overview shown above the patient table. */
export function PatientSummary({ patients }) {
  const total = patients.length || 1;
  const scanned = patients.filter((p) => p.lastPrediction).length;
  const abnormal = patients.filter((p) => p.lastPrediction && p.lastPrediction.disease !== DISEASE_LABELS[0]).length;
  return (
    <div
      className="glass mb-6 grid gap-6 rounded-2xl border border-border p-5 shadow-card sm:grid-cols-[1.4fr_1fr_1fr] sm:items-center sm:gap-0 sm:divide-x sm:divide-border"
      data-testid="patient-summary"
    >
      <div className="sm:pr-6">
        <div className="flex items-baseline justify-between">
          <p className="text-[13px] font-semibold text-muted-foreground">Cohort status</p>
          <p className="text-xs text-muted-foreground">
            <span className="text-lg font-extrabold text-foreground tabular">{patients.length}</span> patients
          </p>
        </div>
        <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {SEGMENTS.map((s) => (
            <span
              key={s.key}
              className={cn('h-full', s.color)}
              style={{ width: `${(patients.filter((p) => p.status === s.key).length / total) * 100}%` }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          {SEGMENTS.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className={cn('size-2 rounded-full', s.color)} aria-hidden />
              {s.label} <span className="font-semibold text-foreground tabular">{patients.filter((p) => p.status === s.key).length}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="sm:px-6">
        <p className="text-[13px] font-semibold text-muted-foreground">Scanned at least once</p>
        <p className="mt-1 text-2xl font-extrabold tabular">
          {scanned}
          <span className="ml-1 text-sm font-medium text-muted-foreground">/ {patients.length}</span>
        </p>
      </div>
      <div className="sm:pl-6">
        <p className="text-[13px] font-semibold text-muted-foreground">Abnormal latest finding</p>
        <p className="mt-1 text-2xl font-extrabold text-secondary tabular">
          {abnormal}
          <span className="ml-1 text-sm font-medium text-muted-foreground">patients</span>
        </p>
      </div>
    </div>
  );
}
