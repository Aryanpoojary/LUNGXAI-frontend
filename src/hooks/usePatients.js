import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '@/services/patient.api';
import { QUERY_KEYS } from '@/utils/constants';
export const usePatients = (query = {}) =>
  useQuery({ queryKey: [...QUERY_KEYS.patients, query], queryFn: () => patientApi.list(query), placeholderData: (prev) => prev });
export const usePatient = (id) =>
  useQuery({ queryKey: QUERY_KEYS.patient(id ?? ''), queryFn: () => patientApi.get(id), enabled: Boolean(id), retry: false });
function useInvalidatePatients() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: QUERY_KEYS.patients });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.analytics });
  };
}
export function useCreatePatient() {
  const invalidate = useInvalidatePatients();
  return useMutation({ mutationFn: (input) => patientApi.create(input), onSuccess: invalidate });
}
export function useUpdatePatient(id) {
  const invalidate = useInvalidatePatients();
  return useMutation({ mutationFn: (input) => patientApi.update(id, input), onSuccess: invalidate });
}
export function useDeletePatient() {
  const invalidate = useInvalidatePatients();
  return useMutation({ mutationFn: (id) => patientApi.remove(id), onSuccess: invalidate });
}
