import { api } from './api';

export const analyticsApi = {
  overview: () =>
    api.get('/analytics/dashboard').then((r) => {
      const value = r.data;
      const diseaseDistribution = value.disease_distribution.map((item) => ({
        label: item.disease,
        count: item.count,
      }));
      const recentPredictions = (value.recent_predictions ?? []).map((item) => ({
        ...item,
        id: item.prediction_id,
        patientId: item.patient_id,
        patientName: item.patient_name,
        disease: item.predicted_disease,
        createdAt: item.created_at,
        predictionSource: item.prediction_source ?? item.source,
        modelVersion: item.model_version ?? item.ai_model_version,
      }));
      return {
        ...value,
        kpis: {
          todayPredictions: value.predictions_today,
          predictionsThisMonth: value.predictions_this_month,
          totalPatients: value.total_patients,
          avgConfidence: value.average_confidence,
          avgUncertainty: value.average_uncertainty,
          deltas: {},
        },
        diseaseDistribution,
        monthly: value.monthly_predictions.map((item) => ({
          month: item.month,
          predictions: item.count,
          avgConfidence: item.count > 0 ? (item.average_confidence ?? value.average_confidence ?? 0) : 0,
          avgUncertainty: item.count > 0 ? (item.average_uncertainty ?? value.average_uncertainty ?? 0) : 0,
        })),
        weekly: [],
        mostCommonDisease: value.most_common_disease
          ? { label: value.most_common_disease.disease, count: value.most_common_disease.count }
          : null,
        topDiseases: (value.top_diseases ?? []).map((item) => ({ label: item.disease, count: item.count })),
        recentPredictions,
        totalPredictions:
          value.total_predictions ?? value.monthly_predictions.reduce((sum, item) => sum + (item.count ?? 0), 0),
      };
    }),
};
