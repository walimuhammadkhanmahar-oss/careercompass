import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import UserProtectedRoute from './components/common/UserProtectedRoute';

import HomePage from './pages/public/HomePage';
import CategoryPage from './pages/public/CategoryPage';
import SearchPage from './pages/public/SearchPage';
import OpportunityDetailPage from './pages/public/OpportunityDetailPage';
import ApplyOpportunityPage from './pages/public/ApplyOpportunityPage';
import AboutPage from './pages/public/AboutPage';
import NotFoundPage from './pages/public/NotFoundPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UserDashboardPage from './pages/user/UserDashboardPage';
import UserSubmitOpportunityPage from './pages/user/UserSubmitOpportunityPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminOpportunitiesPage from './pages/admin/AdminOpportunitiesPage';
import AdminOpportunityFormPage from './pages/admin/AdminOpportunityFormPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/category/:category" element={<CategoryPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/opportunities/:slug" element={<OpportunityDetailPage />} />
              <Route path="/opportunities/:slug/apply" element={<ApplyOpportunityPage />} />
              <Route path="/opportunity/:slug" element={<OpportunityDetailPage />} />
              <Route path="/opportunity/:slug/apply" element={<ApplyOpportunityPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/dashboard"
                element={
                  <UserProtectedRoute>
                    <UserDashboardPage />
                  </UserProtectedRoute>
                }
              />
              <Route
                path="/submit"
                element={
                  <UserProtectedRoute>
                    <UserSubmitOpportunityPage />
                  </UserProtectedRoute>
                }
              />
              <Route
                path="/submit/:id/edit"
                element={
                  <UserProtectedRoute>
                    <UserSubmitOpportunityPage />
                  </UserProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Auth Route */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="opportunities" element={<AdminOpportunitiesPage />} />
              <Route path="opportunities/new" element={<AdminOpportunityFormPage />} />
              <Route path="opportunities/:id/edit" element={<AdminOpportunityFormPage />} />
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
