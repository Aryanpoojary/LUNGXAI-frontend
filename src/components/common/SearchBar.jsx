import { Search, X } from 'lucide-react';
import { cn } from '@/utils/helpers';
export function SearchBar({ value, onChange, placeholder = 'Search…', className, testId = 'search-input', label = 'Search' }) {
  return (
    <div className={cn('relative w-full', className)} role="search">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        data-testid={testId}
        className="h-10 w-full rounded-xl border border-input bg-card-solid pl-10 pr-9 text-sm shadow-[0_1px_1px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/12 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
