import {
  ChartColumn,
  CircleHelp,
  CircleUser,
  FileText,
  History,
  LayoutDashboard,
  ScanSearch,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
export const APP_NAME = 'LungXAI';
export const NAV_MAIN = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'New Analysis', to: '/analysis/new', icon: ScanSearch },
  { label: 'Review Queue', to: '/review', icon: ShieldAlert },
  { label: 'Patients', to: '/patients', icon: Users },
  { label: 'Prediction History', to: '/history', icon: History },
  { label: 'Analytics', to: '/analytics', icon: ChartColumn },
  { label: 'Reports', to: '/reports', icon: FileText },
];
export const NAV_SECONDARY = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Help', to: '/help', icon: CircleHelp },
  { label: 'Profile', to: '/profile', icon: CircleUser },
];
export const MODEL_INFO = {
  name: 'LungXAI-DenseNet121',
  version: 'v1',
  architecture: 'DenseNet-121 · 15-class classification',
  explainability: 'Grad-CAM++',
  dataset: 'NIH ChestX-ray14',
  inputSize: '224 × 224 · grayscale',
  mcSamples: 30,
  updated: '2026-11-18',
};
export const ACCEPTED_FORMATS = ['PNG', 'JPEG', 'DICOM'];
export const ACCEPTED_MIME = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'application/dicom': ['.dcm', '.dicom'],
};
export const MAX_UPLOAD_MB = 25;
export const QUERY_KEYS = {
  patients: ['patients'],
  patient: (id) => ['patients', id],
  predictions: ['predictions'],
  prediction: (id) => ['predictions', id],
  patientPredictions: (id) => ['predictions', 'patient', id],
  reports: ['reports'],
  analytics: ['analytics'],
};
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const PAGE_SIZE = 8;
