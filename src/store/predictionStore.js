import { createStore } from './createStore';
export const initialDraft = {
  file: null,
  previewUrl: null,
  patientId: '',
  view: 'PA',
  stage: 'idle',
  uploadProgress: 0,
};
export const predictionStore = createStore(initialDraft);
