import { cn } from '@/utils/helpers';
export function Table({ className, ...props }) {
  return (
    <div className="w-full overflow-x-auto scrollbar-thin">
      <table className={cn('w-full caption-bottom border-collapse text-sm', className)} {...props} />
    </div>
  );
}
export function THead({ className, ...props }) {
  return <thead className={cn('[&_tr]:border-b [&_tr]:border-border', className)} {...props} />;
}
export function TBody({ className, ...props }) {
  return <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}
export function TR({ className, ...props }) {
  return <tr className={cn('border-b border-border/70 transition-colors hover:bg-muted/50', className)} {...props} />;
}
export function TH({ className, ...props }) {
  return (
    <th
      scope="col"
      className={cn(
        'h-11 whitespace-nowrap px-4 text-left align-middle text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground first:pl-6 last:pr-6',
        className,
      )}
      {...props}
    />
  );
}
export function TD({ className, ...props }) {
  return <td className={cn('whitespace-nowrap px-4 py-3.5 align-middle first:pl-6 last:pr-6', className)} {...props} />;
}
