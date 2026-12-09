import { LayoutGrid, List } from 'lucide-react';
import { SearchBar } from '@/components/common/SearchBar';
import { SimpleSelect } from '@/components/ui/Select';
import { patientStore } from '@/store/patientStore';
import { useStore } from '@/store/createStore';
import { cn } from '@/utils/helpers';
const STATUSES = [
  { label: 'All statuses', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Follow-up', value: 'Follow-up' },
  { label: 'Discharged', value: 'Discharged' },
];
export function PatientSearch() {
  const search = useStore(patientStore, (s) => s.search);
  const status = useStore(patientStore, (s) => s.status);
  const view = useStore(patientStore, (s) => s.view);
  return (
    <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center" data-testid="patient-search-toolbar">
      <SearchBar
        value={search}
        onChange={(v) => patientStore.set({ search: v, page: 1 })}
        placeholder="Search by name, MRN or phone"
        className="lg:max-w-sm"
        testId="patients-search-input"
        label="Search patients"
      />
      <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
        <SimpleSelect
          value={status}
          onValueChange={(v) => patientStore.set({ status: v, page: 1 })}
          options={STATUSES}
          className="w-40"
          aria-label="Filter by status"
          data-testid="patients-status-filter"
        />
        <div className="flex rounded-xl bg-muted p-1" role="group" aria-label="View mode">
          {['table', 'grid'].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => patientStore.set({ view: v })}
              aria-pressed={view === v}
              aria-label={v === 'table' ? 'Table view' : 'Grid view'}
              data-testid={`patients-view-${v}`}
              className={cn(
                'grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors',
                view === v && 'bg-card-solid text-foreground shadow-sm',
              )}
            >
              {v === 'table' ? <List className="size-4" /> : <LayoutGrid className="size-4" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
