import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageTransition } from '@/components/common/PageTransition';
import { Dialog, DialogDescription, DialogTitle, SheetContent } from '@/components/ui/Dialog';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/helpers';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
export function DashboardLayout() {
  const location = useLocation();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userCollapsed, setUserCollapsed] = useState(() => localStorage.getItem('lungxai.sidebar') === 'collapsed');
  const collapsed = !isDesktop || userCollapsed;
  const toggleCollapse = () => {
    localStorage.setItem('lungxai.sidebar', userCollapsed ? 'expanded' : 'collapsed');
    setUserCollapsed((c) => !c);
  };
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <aside
        className={cn(
          'glass fixed inset-y-0 left-0 z-40 hidden border-r border-border transition-[width] duration-300 md:block',
          collapsed ? 'w-[76px]' : 'w-[264px]',
        )}
      >
        <Sidebar collapsed={collapsed} onToggleCollapse={isDesktop ? toggleCollapse : undefined} />
      </aside>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent data-testid="mobile-nav-drawer">
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <DialogDescription className="sr-only">Main navigation menu</DialogDescription>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Dialog>

      <div className={cn('flex min-h-screen flex-col transition-[padding] duration-300', collapsed ? 'md:pl-[76px]' : 'md:pl-[264px]')}>
        <Navbar onOpenMobileNav={() => setMobileOpen(true)} />
        <main id="main" className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 [&_.grid>*]:min-w-0">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </div>
  );
}
