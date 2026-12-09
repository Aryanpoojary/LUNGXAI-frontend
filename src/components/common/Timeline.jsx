import { cn } from '@/utils/helpers';
export function Timeline({ items, className }) {
  return (
    <ol className={cn('relative space-y-1', className)} data-testid="timeline">
      {items.map((item, i) => (
        <li key={item.id} className="relative flex gap-4">
          <div className="flex flex-col items-center">
            <span
              className={cn('mt-4 size-3 shrink-0 rounded-full ring-4 ring-card-solid', item.active && 'ring-primary/20')}
              style={{ backgroundColor: item.color ?? 'var(--muted-foreground)' }}
              aria-hidden
            />
            {i < items.length - 1 && <span className="mt-1 w-px flex-1 bg-border" aria-hidden />}
          </div>
          <button
            type="button"
            onClick={item.onClick}
            disabled={!item.onClick}
            className={cn(
              'mb-2 flex-1 rounded-xl px-3 py-2.5 text-left transition-colors enabled:hover:bg-muted/70',
              item.active && 'bg-primary-soft',
            )}
            data-testid={`timeline-item-${item.id}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold">{item.title}</div>
              {item.meta && <div className="text-xs text-muted-foreground tabular">{item.meta}</div>}
            </div>
            {item.description && <div className="mt-1 text-[13px] text-muted-foreground">{item.description}</div>}
          </button>
        </li>
      ))}
    </ol>
  );
}
