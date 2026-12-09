import { ArrowLeft, LayoutDashboard, ScanSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/Button';
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-8 sm:px-12">
      <Logo />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center text-center" data-testid="not-found-page">
        <div className="relative mb-10">
          <p className="font-mono text-[120px] font-semibold leading-none tracking-tighter text-foreground/[0.06] sm:text-[160px]">404</p>
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid size-20 place-items-center rounded-3xl border border-border bg-card-solid shadow-card">
              <ScanSearch className="size-9 text-primary" strokeWidth={1.6} />
            </span>
          </div>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">No findings at this location</h1>
        <p className="mt-3 text-muted-foreground">
          The page you’re looking for doesn’t exist or was moved. Check the URL or head back to your workspace.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={() => window.history.back()} data-testid="not-found-back-button">
            <ArrowLeft /> Go back
          </Button>
          <Button asChild>
            <Link to="/" data-testid="not-found-home-button">
              <LayoutDashboard /> Back to dashboard
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
