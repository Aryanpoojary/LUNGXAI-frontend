import { Bell, CheckCircle2, CircleHelp, CircleUser, FileText, LogOut, Menu, Moon, Search, Settings, ShieldAlert, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from '@/components/ui/Dropdown';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/helpers';
import { DISEASE_LABELS } from '@/constants/diseaseLabels';
const NOTIFICATIONS = [
  {
    id: 'n1',
    icon: ShieldAlert,
    tone: 'text-danger bg-danger/10',
    title: 'High-uncertainty prediction flagged',
    body: `Marcus Okafor · ${DISEASE_LABELS[7]} · needs radiologist review`,
    time: '12 min ago',
  },
  {
    id: 'n2',
    icon: FileText,
    tone: 'text-primary bg-primary/10',
    title: 'Report ready',
    body: 'AI report for Eleanor Whitfield is ready to download',
    time: '1 h ago',
  },
  {
    id: 'n3',
    icon: CheckCircle2,
    tone: 'text-success bg-success/12',
    title: 'Model updated',
    body: 'LungXAI-DenseNet121 v2.4.1 deployed · ECE 0.032',
    time: 'Yesterday',
  },
];
function GlobalSearch() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const onSubmit = (e) => {
    e.preventDefault();
    navigate(`/patients?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <form onSubmit={onSubmit} role="search" className="relative hidden w-full max-w-md sm:block">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        ref={ref}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search patients, MRN, scans…"
        aria-label="Search patients"
        data-testid="navbar-search-input"
        className="h-10 w-full rounded-xl border border-border bg-muted/60 pl-10 pr-14 text-sm transition-[background-color,border-color,box-shadow] placeholder:text-muted-foreground/80 focus-visible:border-primary focus-visible:bg-card-solid focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/12"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-card-solid px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
        ⌘K
      </kbd>
    </form>
  );
}
function Notifications() {
  const [unread, setUnread] = useState(NOTIFICATIONS.length);
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Notifications, ${unread} unread`}
          data-testid="navbar-notifications-button"
          className="relative"
        >
          <Bell className="size-[18px]" />
          {unread > 0 && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-danger ring-2 ring-card-solid" aria-hidden />}
        </Button>
      </DropdownTrigger>
      <DropdownContent className="w-[340px] p-0" data-testid="notifications-menu">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-bold">Notifications</p>
          <button
            type="button"
            className="text-xs font-semibold text-primary hover:underline"
            onClick={() => setUnread(0)}
            data-testid="notifications-mark-read"
          >
            Mark all as read
          </button>
        </div>
        <div className="p-1.5">
          {NOTIFICATIONS.map((n) => (
            <DropdownItem key={n.id} className="items-start gap-3 p-2.5">
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:!text-current', n.tone)}>
                <n.icon />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold">{n.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/80">{n.time}</p>
              </div>
            </DropdownItem>
          ))}
        </div>
      </DropdownContent>
    </Dropdown>
  );
}
function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login', { replace: true });
  };
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-xl p-1 pr-2 transition-colors hover:bg-muted"
          aria-label="Open user menu"
          data-testid="navbar-user-menu-button"
        >
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          <span className="hidden text-left lg:block">
            <span className="block text-[13px] font-semibold leading-tight">{user.name}</span>
            <span className="block text-[11px] text-muted-foreground">{user.role}</span>
          </span>
        </button>
      </DropdownTrigger>
      <DropdownContent className="w-60" data-testid="user-menu">
        <DropdownLabel>
          <p className="font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownLabel>
        <DropdownSeparator />
        <DropdownItem asChild>
          <Link to="/profile" data-testid="user-menu-profile">
            <CircleUser /> Profile
          </Link>
        </DropdownItem>
        <DropdownItem asChild>
          <Link to="/settings" data-testid="user-menu-settings">
            <Settings /> Settings
          </Link>
        </DropdownItem>
        <DropdownItem asChild>
          <Link to="/help" data-testid="user-menu-help">
            <CircleHelp /> Help & docs
          </Link>
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem onSelect={handleLogout} className="text-danger [&_svg]:text-danger" data-testid="user-menu-logout">
          <LogOut /> Logout
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
export function Navbar({ onOpenMobileNav }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <header
      className="glass sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border px-4 sm:px-6 lg:px-8"
      data-testid="navbar"
    >
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        data-testid="mobile-nav-open-button"
      >
        <Menu className="size-5" />
      </Button>
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-1">
        <Notifications />
        <Tooltip content={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme" data-testid="theme-toggle-button">
            {theme === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </Button>
        </Tooltip>
        <div className="mx-2 hidden h-6 w-px bg-border sm:block" aria-hidden />
        <UserMenu />
      </div>
    </header>
  );
}
