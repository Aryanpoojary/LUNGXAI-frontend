import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3" data-testid="breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            {c.to ? (
              <Link to={c.to} className="rounded transition-colors hover:text-foreground">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-foreground">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
/** Page header: breadcrumb, title, description and actions. */
export function Header({ title, description, breadcrumbs, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {breadcrumbs && <Breadcrumb items={breadcrumbs} />}
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] sm:text-[32px]" data-testid="page-title">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
