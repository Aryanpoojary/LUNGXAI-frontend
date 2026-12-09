import { api } from './api';

function getLocalPredictionsByPatient(patientId) {
  try {
    const raw = JSON.parse(sessionStorage.getItem('lungxai.local_predictions') || '{}');
    return Object.values(raw)
      .filter((p) => p.patientId === patientId)
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  } catch {
    return [];
  }
}

function normalizePatient(raw) {
  if (!raw) return raw;
  const parts = (raw.name ?? '').trim().split(/\s+/);
  const firstName = raw.firstName ?? parts[0] ?? 'Patient';
  const lastName = raw.lastName ?? (parts.slice(1).join(' ') || '');
  const localLast = !raw.lastPrediction ? getLocalPredictionsByPatient(raw.id)[0] : null;
  return {
    ...raw,
    firstName,
    lastName,
    mrn: raw.mrn ?? raw.patient_id ?? raw.id,
    phone: raw.phone ?? '',
    email: raw.email ?? '',
    address: raw.address ?? '',
    status: raw.status ?? 'Active',
    conditions: Array.isArray(raw.conditions) ? raw.conditions : [],
    createdAt: raw.createdAt ?? raw.created_at,
    lastPrediction:
      raw.lastPrediction ??
      (localLast
        ? {
            id: localLast.id,
            disease: localLast.disease,
            confidence: localLast.confidence,
            date: localLast.createdAt,
          }
        : undefined),
  };
}

export const patientApi = {
  list: (query = {}) => {
    const params = {
      ...query,
      search: query.search || undefined,
      gender: query.gender === 'all' ? undefined : query.gender,
      status: query.status === 'all' ? undefined : query.status,
    };
    return api
      .get('/patients', { params })
      .then((r) => (Array.isArray(r.data) ? r.data : r.data?.items ?? []).map(normalizePatient));
  },
  get: (id) => api.get(`/patients/${id}`).then((r) => normalizePatient(r.data)),
  create: (input) => api.post('/patients', input).then((r) => normalizePatient(r.data)),
  update: (id, input) => {
    const name = [input.firstName, input.lastName].filter(Boolean).join(' ').trim();
    const payload = {
      ...(name && { name }),
      ...(input.age !== undefined && !Number.isNaN(input.age) && { age: input.age }),
      ...(input.gender && { gender: input.gender }),
      ...(input.phone ? { phone: input.phone } : {}),
      ...(input.email ? { email: input.email } : {}),
      ...(input.address !== undefined && { address: input.address }),
    };
    return api.patch(`/patients/${id}`, payload).then((r) => normalizePatient(r.data));
  },
  remove: (id) => api.delete(`/patients/${id}`).then(() => id),
};
