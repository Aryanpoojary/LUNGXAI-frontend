import { Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { Header } from '@/components/layout/Header';
import { PatientForm } from '@/components/patient/PatientForm';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { usePatient, useUpdatePatient } from '@/hooks/usePatients';
import { fullName } from '@/utils/helpers';
export default function EditPatient() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: patient, isLoading, isError } = usePatient(id);
  const update = useUpdatePatient(id);
  const onSubmit = async (values) => {
    await update.mutateAsync(values);
    toast.success('Patient updated');
    navigate(`/patients/${id}`);
  };
  if (isLoading) return <Skeleton className="h-[480px] w-full rounded-2xl" />;
  if (isError || !patient)
    return (
      <EmptyState
        icon={<Users />}
        title="Patient not found"
        action={
          <Button asChild>
            <Link to="/patients">Back to patients</Link>
          </Button>
        }
      />
    );
  return (
    <div data-testid="edit-patient-page">
      <Header
        title={`Edit ${fullName(patient)}`}
        description={<span className="font-mono text-sm">{patient.mrn}</span>}
        breadcrumbs={[{ label: 'Patients', to: '/patients' }, { label: fullName(patient), to: `/patients/${id}` }, { label: 'Edit' }]}
      />
      <PatientForm
        onSubmit={onSubmit}
        submitLabel="Save changes"
        defaultValues={{
          ...patient,
          referringPhysician: patient.referringPhysician || user?.name || '',
          conditions: patient.conditions.join(', '),
        }}
      />
    </div>
  );
}
