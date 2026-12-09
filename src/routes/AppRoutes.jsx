import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Spinner } from '@/components/ui/Spinner';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
const Login = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'));
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'));
const PatientList = lazy(() => import('@/pages/patients/PatientList'));
const AddPatient = lazy(() => import('@/pages/patients/AddPatient'));
const EditPatient = lazy(() => import('@/pages/patients/EditPatient'));
const PatientProfile = lazy(() => import('@/pages/patients/PatientProfile'));
const UploadScan = lazy(() => import('@/pages/analysis/UploadScan'));
const AnalysisResult = lazy(() => import('@/pages/analysis/AnalysisResult'));
const CompareScans = lazy(() => import('@/pages/analysis/CompareScans'));
const History = lazy(() => import('@/pages/history/History'));
const ReviewQueue = lazy(() => import('@/pages/review/ReviewQueue'));
const Analytics = lazy(() => import('@/pages/analytics/Analytics'));
const Reports = lazy(() => import('@/pages/reports/Reports'));
const Settings = lazy(() => import('@/pages/settings/Settings'));
const Profile = lazy(() => import('@/pages/profile/Profile'));
const Help = lazy(() => import('@/pages/help/Help'));
const NotFound = lazy(() => import('@/pages/NotFound'));
function PageFallback({ children }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-[50vh] place-items-center">
          <Spinner className="size-6" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
export function AppRoutes() {
  return (
    <PageFallback>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<PatientList />} />
            <Route path="patients/new" element={<AddPatient />} />
            <Route path="patients/:id" element={<PatientProfile />} />
            <Route path="patients/:id/edit" element={<EditPatient />} />
            <Route path="analysis/new" element={<UploadScan />} />
            <Route path="analysis/compare" element={<CompareScans />} />
            <Route path="analysis/:id" element={<AnalysisResult />} />
            <Route path="history" element={<History />} />
            <Route path="review" element={<ReviewQueue />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="help" element={<Help />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </PageFallback>
  );
}
