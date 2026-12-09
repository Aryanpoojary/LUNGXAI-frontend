import { cn } from '@/utils/helpers';
export function EmptyState({ icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)} data-testid="empty-state">
      <div className="relative mb-5">
        <div className="absolute inset-0 -m-3 rounded-3xl border border-dashed border-border" aria-hidden />
        <span className="relative grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground [&_svg]:size-6">{icon}</span>
      </div>
      <h3 className="text-base font-bold tracking-tight">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
