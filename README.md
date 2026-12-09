# LungXAI Frontend

React + Vite web client for the LungXAI thoracic disease classification and Grad-CAM explainability platform.

## Prerequisites

- Node.js 18+
- Running LungXAI FastAPI backend (default `http://localhost:8000`)

## Setup

```bash
cd LUNGXAI-frontend
npm install
```

Create a `.env` file in `LUNGXAI-frontend/`:

```env
VITE_API_URL=http://localhost:8000
VITE_USE_MOCK=false
```

Start the development server:

```bash
npm run dev
```

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — build production bundle into `dist/`
- `npm run preview` — preview the production build locally

## Structure

```text
src/
├── components/
│   ├── common/       # Badges, search bar, pagination, dialogs
│   ├── dashboard/    # KPI stat cards, recent predictions/patients
│   ├── layout/       # Navbar, Sidebar, AuthLayout, Footer
│   ├── patient/      # Patient table, cards, forms, search
│   ├── prediction/   # UploadPanel, GradCamViewer, PredictionCard, ProbabilityChart, UncertaintyCard
│   ├── report/       # ReportCard, DownloadButton (printable A4 PDF)
│   ├── review/       # ReviewPanel, QueueItem
│   └── ui/           # Base primitives (Button, Card, Input, Select, Table, Tabs)
├── constants/        # 15-class disease labels and color palette
├── context/          # AuthContext
├── hooks/            # React Query hooks (useAuth, usePatients, usePrediction)
├── pages/            # Route views (analysis, analytics, auth, dashboard, help, history, patients, profile, reports, review, settings)
├── services/         # Axios client and API modules (auth, patient, prediction, report, analytics)
├── store/            # Lightweight local stores (authStore, patientStore, predictionStore)
└── utils/            # Validators (Zod), date formatters, report HTML builder
```

## Backend Integration

- **Authentication:** `POST /auth/login` (OAuth2 form), `POST /auth/register`, `GET /auth/me`, `PATCH /auth/me`, `POST /auth/logout`
- **Inference & Explainability:** `POST /api/analyze`, `POST /api/gradcam`, `POST /api/predictions`
- **Clinical Records:** `/patients`, `/predictions`, `/predictions/{id}/report`, `/reports`, `/analytics/dashboard`
