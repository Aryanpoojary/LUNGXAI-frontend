import * as LabelPrimitive from '@radix-ui/react-label';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/utils/helpers';
const fieldBase =
  'w-full rounded-xl border border-input bg-card-solid px-3.5 text-sm text-foreground shadow-[0_1px_1px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-muted-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/12 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/10';
export function Input({ className, icon, ...props }) {
  if (!icon) return <input className={cn(fieldBase, 'h-10', className)} {...props} />;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <input className={cn(fieldBase, 'h-10 pl-10', className)} {...props} />
    </div>
  );
}
export function Textarea({ className, ...props }) {
  return <textarea className={cn(fieldBase, 'min-h-24 py-2.5', className)} {...props} />;
}
export function Label({ className, ...props }) {
  return <LabelPrimitive.Root className={cn('text-[13px] font-semibold text-foreground', className)} {...props} />;
}
export function Field({ label, htmlFor, error, hint, children, className, action }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between">
        <Label htmlFor={htmlFor}>{label}</Label>
        {action}
      </div>
      {children}
      {error ? (
        <p role="alert" className="flex items-center gap-1 text-xs font-medium text-danger" data-testid={`${htmlFor}-error`}>
          <CircleAlert className="size-3.5" aria-hidden /> {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
