import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Header } from '@/components/layout/Header';
import { PatientForm } from '@/components/patient/PatientForm';
import { useCreatePatient } from '@/hooks/usePatients';
export default function AddPatient() {
  const navigate = useNavigate();
  const create = useCreatePatient();
  const onSubmit = async (values) => {
    const patient = await create.mutateAsync(values);
    toast.success('Patient added', { description: `${patient.firstName} ${patient.lastName} · ${patient.mrn}` });
    navigate(`/patients/${patient.id}`);
  };
  return (
    <div data-testid="add-patient-page">
      <Header
        title="Add patient"
        description="Create a record before uploading their first chest X-ray."
        breadcrumbs={[{ label: 'Patients', to: '/patients' }, { label: 'Add patient' }]}
      />
      <PatientForm onSubmit={onSubmit} submitLabel="Create patient" />
    </div>
  );
}
