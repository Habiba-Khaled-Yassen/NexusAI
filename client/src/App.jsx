import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Auth routes (Member 1)
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Route guards (Member 1)
import PrivateRoute from './components/PrivateRoute';
import RoleRoute from './components/RoleRoute';

// Member 2 — Job Browsing
import HomePage from './pages/HomePage';
import JobListPage from './pages/jobs/JobListPage';
import JobDetailPage from './pages/jobs/JobDetailPage';
import RecommendedJobsPage from './pages/jobs/RecommendedJobsPage';

// Member 3 — Job Seeker Profile & Applications
import ProfilePage from './pages/profile/ProfilePage';
import EditProfilePage from './pages/profile/EditProfilePage';
import ChangePasswordPage from './pages/profile/ChangePasswordPage';
import SavedJobsPage from './pages/jobs/SavedJobsPage';
import MyApplicationsPage from './pages/applications/MyApplicationsPage';

// Member 4 — Recruiter Flow
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CreateJobPage from './pages/recruiter/CreateJobPage';
import EditJobPage from './pages/recruiter/EditJobPage';
import ApplicantsPage from './pages/recruiter/ApplicantsPage';

// Member 5 — Admin Panel
import AdminDashboard from './pages/admin/AdminDashboard';
import PendingRecruitersPage from './pages/admin/PendingRecruitersPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

// Shared layout components (Member 5 will implement)
import Navbar from './components/Navbar';
import Footer from './components/Footer';

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <div className="flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1">
          <Routes>
            {/* ── Public Auth Routes ── */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            {/* ── Public Job Browsing ── */}
            <Route path="/" element={<HomePage />} />
            <Route path="/jobs" element={<JobListPage />} />
            {/* NOTE: /jobs/recommended must come BEFORE /jobs/:id */}
            <Route
              path="/jobs/recommended"
              element={
                <RoleRoute roles={['jobSeeker']}>
                  <RecommendedJobsPage />
                </RoleRoute>
              }
            />
            <Route path="/jobs/:id" element={<JobDetailPage />} />

            {/* ── Job Seeker Routes ── */}
            <Route
              path="/jobs/saved"
              element={
                <RoleRoute roles={['jobSeeker']}>
                  <SavedJobsPage />
                </RoleRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <RoleRoute roles={['jobSeeker']}>
                  <ProfilePage />
                </RoleRoute>
              }
            />
            <Route
              path="/profile/edit"
              element={
                <PrivateRoute>
                  <EditProfilePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile/change-password"
              element={
                <PrivateRoute>
                  <ChangePasswordPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/applications/my"
              element={
                <RoleRoute roles={['jobSeeker']}>
                  <MyApplicationsPage />
                </RoleRoute>
              }
            />

            {/* ── Recruiter Routes ── */}
            <Route
              path="/recruiter/dashboard"
              element={
                <RoleRoute roles={['recruiter']}>
                  <RecruiterDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/recruiter/jobs/create"
              element={
                <RoleRoute roles={['recruiter']}>
                  <CreateJobPage />
                </RoleRoute>
              }
            />
            <Route
              path="/recruiter/jobs/:id/edit"
              element={
                <RoleRoute roles={['recruiter']}>
                  <EditJobPage />
                </RoleRoute>
              }
            />
            <Route
              path="/recruiter/applicants/:jobId"
              element={
                <RoleRoute roles={['recruiter']}>
                  <ApplicantsPage />
                </RoleRoute>
              }
            />

            {/* ── Admin Routes ── */}
            <Route
              path="/admin/dashboard"
              element={
                <RoleRoute roles={['admin']}>
                  <AdminDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/recruiters"
              element={
                <RoleRoute roles={['admin']}>
                  <PendingRecruitersPage />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/jobs"
              element={
                <RoleRoute roles={['admin']}>
                  <AdminJobsPage />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <RoleRoute roles={['admin']}>
                  <AdminUsersPage />
                </RoleRoute>
              }
            />

            {/* Catch-all — redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </>
  );
}