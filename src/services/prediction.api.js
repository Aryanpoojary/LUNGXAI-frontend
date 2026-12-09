import { DISEASE_LABELS } from '@/constants/diseaseLabels';
import { api } from './api';
import { reportApi } from './report.api';

function normalizePrediction(raw) {
  const rawProbabilities = raw.probabilities ?? {};
  const probabilities = DISEASE_LABELS.map((label) => ({
    label,
    probability: Array.isArray(rawProbabilities)
      ? rawProbabilities[DISEASE_LABELS.indexOf(label)] ?? 0
      : rawProbabilities[label] ?? 0,
  })).sort((a, b) => b.probability - a.probability);
  const uncertainty = raw.uncertainty ?? 0;
  const uncertaintyLevel =
    raw.uncertaintyLevel ?? (uncertainty >= 0.09 ? 'High' : uncertainty >= 0.05 ? 'Moderate' : 'Low');
  const source = raw.predictionSource ?? raw.prediction_source ?? raw.source;
  const status = raw.status ?? (source === 'Manual' ? 'Completed' : uncertaintyLevel === 'High' ? 'Flagged' : 'Needs review');
  return {
    ...raw,
    id: raw.id ?? raw.prediction_id,
    patientId: raw.patientId ?? raw.patient_id,
    patientName: raw.patientName ?? raw.patient_name ?? raw.patient_id ?? 'Patient',
    disease: raw.disease ?? raw.predicted_disease,
    classIndex: raw.classIndex ?? raw.class_index ?? DISEASE_LABELS.indexOf(raw.predicted_disease),
    confidence: raw.confidence ?? 0,
    uncertainty,
    uncertaintyLevel,
    status,
    probabilities,
    gradcamUrl: raw.gradcamUrl ?? raw.gradcam_data ?? (raw.gradcam_path?.startsWith('data:') || raw.gradcam_path?.startsWith('http') ? raw.gradcam_path : undefined),
    imageUrl: raw.imageUrl ?? raw.image_data ?? (raw.image_path?.startsWith('data:') || raw.image_path?.startsWith('http') ? raw.image_path : undefined),
    predictionSource: source,
    modelVersion: raw.modelVersion ?? raw.model_version ?? raw.ai_model_version,
    inferenceMs: raw.inferenceMs ?? raw.inference_time ?? raw.inference_time_ms,
    createdAt: raw.createdAt ?? raw.created_at,
    heatmap: raw.heatmap ?? [],
  };
}

function predictionItems(data) {
  return (Array.isArray(data) ? data : data.items ?? []).map(normalizePrediction);
}

const STORAGE_KEY = 'lungxai.local_predictions';
function loadLocalResults() {
  try {
    return new Map(Object.entries(JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}')));
  } catch {
    return new Map();
  }
}
const localResults = loadLocalResults();
function saveLocalResult(id, data) {
  localResults.set(id, data);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(localResults)));
  } catch {
    // ignore storage quota errors
  }
}

export const predictionApi = {
  list: async (query = {}) => {
    const { from, to, status, ...filters } = query;
    const rawParams = {
      ...filters,
      date_from: from || undefined,
      date_to: to || undefined,
      search: filters.search || undefined,
      disease: filters.disease === 'all' || !filters.disease ? undefined : filters.disease,
      source: filters.source === 'all' || !filters.source ? undefined : filters.source,
    };
    const params = Object.fromEntries(Object.entries(rawParams).filter(([, v]) => v !== undefined && v !== ''));
    return api.get('/predictions', { params }).then((r) => predictionItems(r.data));
  },
  get: (id) => {
    if (localResults.has(id)) return Promise.resolve(localResults.get(id));
    return api.get(`/predictions/${id}`).then((r) => normalizePrediction(r.data));
  },
  byPatient: (patientId) =>
    api.get('/predictions', { params: { patient_id: patientId } }).then((r) => predictionItems(r.data)),
  /** Uploads the scan to /api/analyze and /api/gradcam. `onProgress` receives 0–100 for the upload phase. */
  analyze: async ({ file, patientId, view, previewUrl }, onProgress) => {
    const t0 = performance.now();
    const form = new FormData();
    form.append('file', file);
    const { data: analysis } = await api.post('/api/analyze', form, {
      onUploadProgress: (e) => onProgress?.(Math.round(((e.loaded ?? 0) / (e.total ?? 1)) * 100)),
    });

    const detected = analysis.detected_pathologies ?? [];
    const topPathology = detected[0];
    const primaryDisease = topPathology?.label ?? 'No Finding';
    const combinedConfidence = detected.length
      ? Math.min(1, detected.reduce((sum, d) => sum + d.probability, 0))
      : (analysis.no_finding_score ?? 0);
    const combinedUncertainty = detected.length
      ? detected.reduce((sum, d) => sum + 0.5 * d.probability * (1 - d.probability), 0) / detected.length
      : 0.5 * combinedConfidence * (1 - combinedConfidence);
    const primaryConfidence = Number(combinedConfidence.toFixed(4));
    const targetIndex = DISEASE_LABELS.indexOf(primaryDisease.replace(/_/g, ' '));

    const gradcamForm = new FormData();
    gradcamForm.append('file', file);
    const { data: gradcam } = await api.post('/api/gradcam', gradcamForm, {
      params: targetIndex >= 0 ? { target_index: targetIndex } : undefined,
    });

    const inferenceMs = Math.round(performance.now() - t0);
    const probabilities = (analysis.all_predictions ?? [])
      .map((item) => ({ label: item.label, probability: item.probability }))
      .sort((a, b) => b.probability - a.probability);

    const probabilitiesMap = Object.fromEntries(probabilities.map((item) => [item.label, item.probability]));
    const classIndex = targetIndex >= 0 ? targetIndex : 0;
    const uncertainty = Number(combinedUncertainty.toFixed(4));

    const imageData = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(file);
    });
    const gradcamData = gradcam.gradcam_base64 ? `data:image/png;base64,${gradcam.gradcam_base64}` : undefined;

    const { data: saved } = await api.post('/api/predictions', {
      patient_id: patientId,
      predicted_disease: primaryDisease,
      class_index: classIndex,
      confidence: primaryConfidence,
      uncertainty,
      probabilities: probabilitiesMap,
      gradcam_path: gradcam.gradcam_path ?? 'outputs/gradcam.png',
      image_data: imageData,
      gradcam_data: gradcamData,
      inference_time_ms: inferenceMs,
    });
    const id = saved.id;
    await reportApi.generate(id).catch(() => {});

    const detectedList = (analysis.detected_pathologies ?? []).map(
      (d) => `${d.label} (${(d.probability * 100).toFixed(1)}%)`,
    );
    const findings = detectedList.length
      ? `Detected pathologies above threshold: ${detectedList.join(', ')}.`
      : `No pathology exceeded its detection threshold (No Finding score: ${(analysis.no_finding_score * 100).toFixed(1)}%).`;

    const normalized = {
      id,
      patientId,
      patientName: 'Patient',
      disease: primaryDisease.replace(/_/g, ' '),
      detectedClasses: detected.map((d) => ({ label: d.label.replace(/_/g, ' '), probability: d.probability })),
      classIndex,
      confidence: primaryConfidence,
      uncertainty,
      probabilities,
      gradcamUrl: gradcamData,
      imageUrl: imageData ?? previewUrl,
      predictionSource: 'DenseNet-121',
      modelVersion: 'densenet121_v1',
      inferenceMs,
      view: view ?? 'PA',
      status: 'Pending review',
      findings,
      createdAt: new Date().toISOString(),
      heatmap: [],
    };
    saveLocalResult(id, normalized);
    return normalized;
  },
  remove: (id) => api.delete(`/predictions/${id}`).then(() => id),
  /** Radiologist sign-off: confirms the AI label or records a corrected one. */
  review: ({ id, reviewer, correctedLabel }) =>
    api.post(`/api/predictions/${id}/review`, { reviewer, corrected_label: correctedLabel }).then((r) => r.data),
};
