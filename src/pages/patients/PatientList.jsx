import { Download, UserPlus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { Header } from '@/components/layout/Header';
import { PatientCard } from '@/components/patient/PatientCard';
import { PatientSearch } from '@/components/patient/PatientSearch';
import { PatientSummary } from '@/components/patient/PatientSummary';
import { PatientTable } from '@/components/patient/PatientTable';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { useDeletePatient, usePatients } from '@/hooks/usePatients';
import { patientStore } from '@/store/patientStore';
import { useStore } from '@/store/createStore';
import { PAGE_SIZE } from '@/utils/constants';
import { fullName, paginate } from '@/utils/helpers';
export default function PatientList() {
  const [params, setParams] = useSearchParams();
  const search = useStore(patientStore, (s) => s.search);
  const gender = useStore(patientStore, (s) => s.gender);
  const status = useStore(patientStore, (s) => s.status);
  const view = useStore(patientStore, (s) => s.view);
  const page = useStore(patientStore, (s) => s.page);
  const { data = [], isLoading } = usePatients({ search, gender, status });
  const { data: allPatients = [] } = usePatients();
  const del = useDeletePatient();
  const [toDelete, setToDelete] = useState(null);
  useEffect(() => {
    const q = params.get('q');
    if (q !== null) {
      patientStore.set({ search: q, page: 1 });
      setParams({}, { replace: true });
    }
  }, [params, setParams]);
  const confirmDelete = async () => {
    if (!toDelete) return;
    await del.mutateAsync(toDelete.id);
    toast.success(`${fullName(toDelete)} removed`);
    setToDelete(null);
  };
  const rows = paginate(data, page, PAGE_SIZE);
  return (
    <div data-testid="patients-page">
      <Header
        title="Patients"
        description="Manage patient records, scan history and AI findings."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Patients' }]}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => toast.info('Export queued', { description: 'A CSV will be ready in a few seconds.' })}
              data-testid="patients-export-button"
            >
              <Download /> Export
            </Button>
            <Button asChild>
              <Link to="/patients/new" data-testid="patients-add-button">
                <UserPlus /> Add patient
              </Link>
            </Button>
          </>
        }
      />

      {!isLoading && <PatientSummary patients={allPatients} />}

      <Card className="overflow-hidden">
        <PatientSearch />
        <div className="border-t border-border">
          {isLoading ? (
            <SkeletonRows rows={6} />
          ) : data.length === 0 ? (
            <EmptyState
              icon={<Users />}
              title="No patients found"
              description="Try a different search or clear your filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => patientStore.set({ search: '', gender: 'all', status: 'all' })}
                  data-testid="patients-clear-filters"
                >
                  Clear filters
                </Button>
              }
            />
          ) : view === 'table' ? (
            <PatientTable patients={rows} onDelete={setToDelete} />
          ) : (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4" data-testid="patients-grid">
              {rows.map((p, i) => (
                <PatientCard key={p.id} patient={p} index={i} />
              ))}
            </div>
          )}
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={data.length} onPageChange={(p) => patientStore.set({ page: p })} />
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete patient record?"
        description={`${toDelete ? fullName(toDelete) : ''} and their scan history will be permanently removed. This cannot be undone.`}
        onConfirm={confirmDelete}
        loading={del.isPending}
      />
    </div>
  );
}
