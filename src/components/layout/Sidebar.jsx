import { Brain, ChevronsLeft, ChevronsRight, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuth } from '@/hooks/useAuth';
import { useReviewQueue } from '@/hooks/usePrediction';
import { MODEL_INFO, NAV_MAIN, NAV_SECONDARY } from '@/utils/constants';
import { cn } from '@/utils/helpers';
import { Logo } from './Logo';
function SidebarLink({ item, collapsed, onNavigate }) {
  const Icon = item.icon;
  return (
    <Tooltip content={item.label} side="right" disabled={!collapsed}>
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        data-testid={`sidebar-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
        className={({ isActive }) =>
          cn(
            'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-[background-color,color]',
            collapsed && 'justify-center px-0',
            isActive ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <span className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r-full bg-primary" aria-hidden />}
            <Icon className="size-[18px] shrink-0" strokeWidth={isActive ? 2.2 : 1.9} aria-hidden />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {item.to === '/review' && <ReviewCount collapsed={collapsed} />}
          </>
        )}
      </NavLink>
    </Tooltip>
  );
}
function ReviewCount({ collapsed }) {
  const { data = [] } = useReviewQueue();
  if (!data.length) return null;
  return collapsed ? (
    <span
      className="absolute right-3 top-2 size-2 rounded-full bg-danger ring-2 ring-card-solid"
      aria-label={`${data.length} awaiting review`}
    />
  ) : (
    <span
      className="ml-auto rounded-md bg-danger/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-danger"
      data-testid="sidebar-review-count"
    >
      {data.length}
    </span>
  );
}
export function Sidebar({ collapsed, onNavigate, onToggleCollapse }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    toast.success('Signed out', { description: 'Your session has ended securely.' });
    navigate('/login', { replace: true });
  };
  return (
    <div className="flex h-full flex-col" data-testid="sidebar">
      <div className={cn('flex h-16 items-center px-5', collapsed && 'justify-center px-0')}>
        <Logo collapsed={collapsed} />
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        {!collapsed && <p className="eyebrow mb-2 px-3">Workspace</p>}
        <ul className="space-y-1">
          {NAV_MAIN.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} collapsed={collapsed} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        <div className="my-5 h-px bg-border" role="separator" />

        {!collapsed && <p className="eyebrow mb-2 px-3">Account</p>}
        <ul className="space-y-1">
          {NAV_SECONDARY.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} collapsed={collapsed} onNavigate={onNavigate} />
            </li>
          ))}
          <li>
            <Tooltip content="Logout" side="right" disabled={!collapsed}>
              <button
                type="button"
                onClick={handleLogout}
                data-testid="sidebar-logout-button"
                className={cn(
                  'flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-[background-color,color] hover:bg-danger/10 hover:text-danger',
                  collapsed && 'justify-center px-0',
                )}
              >
                <LogOut className="size-[18px]" aria-hidden />
                {!collapsed && 'Logout'}
              </button>
            </Tooltip>
          </li>
        </ul>
      </nav>

      <div className="space-y-3 p-3">
        {!collapsed && (
          <div className="rounded-xl border border-border bg-card-solid/60 p-3.5" data-testid="sidebar-model-status">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Brain className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{MODEL_INFO.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                  </span>
                  Online · {MODEL_INFO.version}
                </p>
              </div>
            </div>
          </div>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            data-testid="sidebar-collapse-toggle"
            className={cn(
              'flex h-9 w-full items-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground',
              collapsed && 'justify-center px-0',
            )}
          >
            {collapsed ? (
              <ChevronsRight className="size-4" />
            ) : (
              <>
                <ChevronsLeft className="size-4" /> Collapse
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
