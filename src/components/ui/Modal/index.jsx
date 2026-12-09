import { cn } from '@/utils/helpers';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../Dialog';
export function Modal({ open, onOpenChange, title, description, icon, footer, children, className, testId }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('max-w-md', className)} data-testid={testId}>
        <div className="flex items-start gap-4">
          {icon && <span className="grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5">{icon}</span>}
          <div className="min-w-0 pr-6">
            <DialogTitle>{title}</DialogTitle>
            {description ? (
              <DialogDescription>{description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">{title}</DialogDescription>
            )}
          </div>
        </div>
        {children && <div className="mt-5">{children}</div>}
        {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}
