import { cva } from 'class-variance-authority';
import { cn } from '@/utils/helpers';
const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold [&_svg]:size-3.5',
  {
    variants: {
      tone: {
        neutral: 'bg-muted text-muted-foreground',
        primary: 'bg-primary/10 text-primary',
        info: 'bg-secondary/12 text-secondary',
        success: 'bg-success/12 text-green-700 dark:text-green-400',
        warning: 'bg-warning/15 text-amber-700 dark:text-amber-400',
        danger: 'bg-danger/10 text-red-600 dark:text-red-400',
        outline: 'border border-border bg-transparent text-foreground',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);
export function Badge({ className, tone, dot, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}
