import { api } from './api';

function normalizeReport(raw) {
  return {
    ...raw,
    id: raw.id ?? raw.report_id,
    predictionId: raw.predictionId ?? raw.prediction_id,
    patientId: raw.patientId ?? raw.patient_id,
    patientName: raw.patientName ?? raw.patient_name,
    disease: raw.disease ?? raw.predicted_disease,
    title: raw.title ?? 'Chest X-ray classification report',
    createdAt: raw.createdAt ?? raw.generated_at,
    confidence: raw.confidence,
    status: raw.status ?? 'Final',
    sizeKb: raw.sizeKb ?? (raw.file_size_bytes ? raw.file_size_bytes / 1024 : undefined),
    pages: raw.pages,
  };
}

function reportItems(data) {
  return (Array.isArray(data) ? data : data.items ?? []).map(normalizeReport);
}

export const reportApi = {
  list: () => api.get('/reports').then((r) => reportItems(r.data)),
  byPatient: (patientId) => api.get('/reports', { params: { patient_id: patientId } }).then((r) => reportItems(r.data)),
  generate: (predictionId) => api.post(`/predictions/${predictionId}/report`).then((r) => r.data),
  remove: (id) => api.delete(`/reports/${id}`).then(() => id),
};
