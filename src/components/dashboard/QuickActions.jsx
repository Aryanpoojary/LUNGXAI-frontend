import { ChartColumn, FileText, ScanSearch, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
const ACTIONS = [
  { label: 'New analysis', desc: 'Upload a chest X-ray', to: '/analysis/new', icon: ScanSearch, primary: true },
  { label: 'Add patient', desc: 'Register a new record', to: '/patients/new', icon: UserPlus },
  { label: 'Reports', desc: 'Download & share PDFs', to: '/reports', icon: FileText },
  { label: 'Analytics', desc: 'Model & cohort trends', to: '/analytics', icon: ChartColumn },
];
export function QuickActions() {
  return (
    <Card data-testid="quick-actions-card">
      <CardHeader title="Quick actions" />
      <CardContent className="grid grid-cols-2 gap-3">
        {ACTIONS.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            data-testid={`quick-action-${a.label.toLowerCase().replace(/\s+/g, '-')}`}
            className={
              a.primary
                ? 'group flex flex-col gap-3 rounded-xl bg-primary p-4 text-white shadow-[0_8px_24px_-12px_color-mix(in_srgb,var(--primary)_70%,transparent)] transition-[transform,box-shadow] hover:-translate-y-0.5'
                : 'group flex flex-col gap-3 rounded-xl border border-border bg-card-solid/70 p-4 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-primary/40'
            }
          >
            <span
              className={
                a.primary
                  ? 'grid size-10 place-items-center rounded-lg bg-white/15'
                  : 'grid size-9 place-items-center rounded-lg bg-muted text-foreground'
              }
            >
              <a.icon className="size-[18px]" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-bold">{a.label}</span>
              <span className={a.primary ? 'text-xs text-white/75' : 'text-xs text-muted-foreground'}>{a.desc}</span>
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
