import { Link } from 'react-router-dom';
import { cn } from '@/utils/helpers';
export function LogoMark({ className }) {
  return <img src="/logo.svg" alt="" aria-hidden className={cn('size-8 rounded-[9px]', className)} />;
}
export function Logo({ collapsed, className }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 rounded-lg', className)} aria-label="LungXAI home" data-testid="app-logo">
      <LogoMark />
      {!collapsed && (
        <span className="text-[17px] font-extrabold tracking-tight text-foreground">
          Lung<span className="text-primary">XAI</span>
        </span>
      )}
    </Link>
  );
}
