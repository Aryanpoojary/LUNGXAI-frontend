import { cn } from '@/utils/helpers';
export function Card({ className, ...props }) {
  return <div className={cn('glass rounded-2xl border border-border shadow-card', className)} {...props} />;
}
export function CardHeader({ className, title, description, icon, action, children, ...props }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4 px-6 pt-5', className)} {...props}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {title && <h3 className="text-[15px] font-bold tracking-tight text-foreground">{title}</h3>}
          {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
          {children}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
export function CardContent({ className, ...props }) {
  return <div className={cn('px-6 py-5', className)} {...props} />;
}
export function CardFooter({ className, ...props }) {
  return <div className={cn('flex items-center gap-3 border-t border-border px-6 py-4', className)} {...props} />;
}
