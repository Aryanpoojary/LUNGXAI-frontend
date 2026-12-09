export const DISEASE_LABELS = [
  'No Finding',
  'Atelectasis',
  'Cardiomegaly',
  'Effusion',
  'Infiltration',
  'Mass',
  'Nodule',
  'Pneumonia',
  'Pneumothorax',
  'Consolidation',
  'Edema',
  'Emphysema',
  'Fibrosis',
  'Pleural Thickening',
  'Hernia',
] as const;

export type DiseaseLabel = (typeof DISEASE_LABELS)[number];

const DISEASE_PALETTE = [
  '#4E9A72',
  '#0E6B5C',
  '#C8553D',
  '#D49A2A',
  '#8E4A6B',
  '#6F7D74',
  '#597BA3',
  '#8164A8',
  '#B05E69',
  '#5C8A72',
  '#D07A35',
  '#4F758B',
  '#8D7452',
  '#6C6F9B',
  '#A45636',
] as const;

export const DISEASE_COLORS = Object.fromEntries(
  DISEASE_LABELS.map((label, index) => [label, DISEASE_PALETTE[index]]),
) as Record<DiseaseLabel, string>;
