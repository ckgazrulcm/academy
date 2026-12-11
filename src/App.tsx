import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { CourseCataloguePage } from './pages/CourseCataloguePage';
import { CourseLearningPage } from './pages/CourseLearningPage';
import { QuizPage } from './pages/QuizPage';
import { ProjectSubmissionPage } from './pages/ProjectSubmissionPage';
import { CommunityGalleryPage } from './pages/CommunityGalleryPage';
import { MyCertificatesPage } from './pages/MyCertificatesPage';
import { CertificateVerificationPage } from './pages/CertificateVerificationPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminCertificatesPage } from './pages/admin/AdminCertificatesPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfUsePage } from './pages/TermsOfUsePage';

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/courses" element={<CourseCataloguePage />} />
                <Route path="/courses/:code" element={<CourseLearningPage />} />
                <Route path="/community" element={<CommunityGalleryPage />} />
                <Route path="/verify" element={<CertificateVerificationPage />} />
                <Route path="/verify/:token" element={<CertificateVerificationPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsOfUsePage />} />

                {/* Authenticated Student Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <StudentDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:code/quiz/:moduleId"
                  element={
                    <ProtectedRoute>
                      <QuizPage mode="module" />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:code/final-exam"
                  element={
                    <ProtectedRoute>
                      <QuizPage mode="final" />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/courses/:code/project"
                  element={
                    <ProtectedRoute>
                      <ProjectSubmissionPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/certificates"
                  element={
                    <ProtectedRoute>
                      <MyCertificatesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Super Admin Routes */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/courses"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminCoursesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminProjectsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/certificates"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminCertificatesPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
