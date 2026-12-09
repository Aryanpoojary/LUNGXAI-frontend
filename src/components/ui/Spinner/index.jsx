import { LoaderCircle } from 'lucide-react';
import { cn } from '@/utils/helpers';
export function Spinner({ className, label = 'Loading' }) {
  return (
    <span role="status" aria-live="polite" className="inline-flex">
      <LoaderCircle className={cn('size-5 animate-spin text-primary', className)} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}
