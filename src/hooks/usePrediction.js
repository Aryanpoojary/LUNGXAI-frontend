import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { predictionApi } from '@/services/prediction.api';
import { reportApi } from '@/services/report.api';
import { predictionStore } from '@/store/predictionStore';
import { QUERY_KEYS } from '@/utils/constants';
import { sleep } from '@/utils/helpers';
export const usePredictions = (query = {}) =>
  useQuery({ queryKey: [...QUERY_KEYS.predictions, query], queryFn: () => predictionApi.list(query), placeholderData: (prev) => prev });
export const usePredictionById = (id) =>
  useQuery({ queryKey: QUERY_KEYS.prediction(id ?? ''), queryFn: () => predictionApi.get(id), enabled: Boolean(id), retry: false });
export const usePatientPredictions = (patientId) =>
  useQuery({
    queryKey: QUERY_KEYS.patientPredictions(patientId ?? ''),
    queryFn: () => predictionApi.byPatient(patientId),
    enabled: Boolean(patientId),
  });
function useInvalidateAll() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: QUERY_KEYS.predictions });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.patients });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.analytics });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.reports });
  };
}
/** Runs the full analysis pipeline and mirrors each stage into predictionStore. */
export function useAnalyze() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async (payload) => {
      predictionStore.set({ stage: 'uploading', uploadProgress: 0 });
      const resultPromise = predictionApi.analyze(payload, (pct) => {
        predictionStore.set({ uploadProgress: pct });
        if (pct >= 100) predictionStore.set({ stage: 'preprocessing' });
      });
      const result = await resultPromise;
      predictionStore.set({ stage: 'inference' });
      await sleep(900);
      predictionStore.set({ stage: 'explaining' });
      await sleep(700);
      predictionStore.set({ stage: 'done' });
      return result;
    },
    onSuccess: invalidate,
    onError: () => predictionStore.set({ stage: 'error' }),
  });
}
export function useDeletePrediction() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: (id) => predictionApi.remove(id), onSuccess: invalidate });
}
/** Unreviewed predictions, most uncertain first. */
export const useReviewQueue = () =>
  useQuery({
    queryKey: [...QUERY_KEYS.predictions, 'review-queue'],
    queryFn: async () => (await predictionApi.list()).filter((p) => p.status !== 'Completed').sort((a, b) => b.uncertainty - a.uncertainty),
  });
export function useReviewPrediction() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: (payload) => predictionApi.review(payload), onSuccess: invalidate });
}
export const useReports = () => useQuery({ queryKey: QUERY_KEYS.reports, queryFn: reportApi.list });
export const usePatientReports = (patientId) =>
  useQuery({ queryKey: [...QUERY_KEYS.reports, patientId], queryFn: () => reportApi.byPatient(patientId), enabled: Boolean(patientId) });
export function useGenerateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (predictionId) => reportApi.generate(predictionId),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.reports }),
  });
}
export function useDeleteReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => reportApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.reports }),
  });
}
