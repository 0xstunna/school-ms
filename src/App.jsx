import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { SchoolProvider } from './contexts/SchoolContext.jsx';
import RoleGuard from './guards/RoleGuard.jsx';
import { isEnabled } from './utils/featureFlags.js';
import { isSetupComplete, getConfig } from './db/configService.js';
import AppLayout from './components/layout/AppLayout.jsx';
import SetupWizard from './pages/setup/SetupWizard.jsx';
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/auth/Login.jsx';
import Dashboard from './pages/dashboard/Dashboard.jsx';
import Students from './pages/students/Students.jsx';
import ImportStudents from './pages/students/ImportStudents.jsx';
import Attendance from './pages/attendance/Attendance.jsx';
import Exams from './pages/exams/Exams.jsx';
import Fees from './pages/fees/Fees.jsx';
import { Staff, Payroll, Expenses, Settings } from './pages/staff/Staff.jsx';
import UserManagement from './pages/users/UserManagement.jsx';
import Subjects from './pages/settings/Subjects.jsx';
import ProjectWork from './pages/projectWork/ProjectWork.jsx';
import { LoadingScreen } from './components/common/Badge.jsx';
import './index.css';

// ─── Hostname configuration ──────────────────────────────────────────────
// Set VITE_PUBLIC_HOSTNAME in the deployment environment (e.g. "alama.example.com").
// If set, the app is hostname-aware:
//   - window.location.hostname === VITE_PUBLIC_HOSTNAME       → landing page only
//     (Setup Wizard never appears, app never enters)
//   - window.location.hostname === app.VITE_PUBLIC_HOSTNAME   → full platform
//   - Any other hostname                                    → platform blocked (unexpected production host)
// If VITE_PUBLIC_HOSTNAME is not set, the app behaves as before
// (platform on all hostnames, including localhost for dev).
const publicHostname = import.meta.env.VITE_PUBLIC_HOSTNAME || '';
const isPublicHost = publicHostname && window.location.hostname === publicHostname;
const isAppHost = publicHostname && window.location.hostname === `app.${publicHostname}`;
const isDevHost = !publicHostname && (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.hostname === '::1'
);
// ─────────────────────────────────────────────────────────────────────────

// ─── Feature-gated route ────────────────────────────────────────────────
// Renders children only when the feature flag is on; otherwise redirects to
// the dashboard (never a blank page). Placed outside RoleGuard so a disabled
// feature redirects before any role/access check runs.
const FeatureRoute = ({ feature, children }) => {
  if (!isEnabled(feature)) return <Navigate to="/" replace />;
  return children;
};

// ─── Inner app (needs auth context) ──────────────────────────────────────────
const AppRoutes = ({ setupDone, schoolName, onSetupComplete }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen message="Starting up..." />;
  if (!setupDone) return <SetupWizard onComplete={onSetupComplete} />;
  if (!user) return <Login schoolName={schoolName} />;

  // Helper: gating NLSC features. If nlscGrading is off, redirect to dashboard.
  const nlscGate = () => isEnabled('nlscGrading') || <Navigate to="/" replace />;

  return (
    <Routes>
      <Route path="/" element={<AppLayout schoolName={schoolName} />}>
        <Route index element={<Dashboard />} />

        {/* Academic — Admin + Teacher */}
        <Route path="students" element={<FeatureRoute feature="students"><RoleGuard roles={['admin','teacher']}><Students /></RoleGuard></FeatureRoute>} />
        <Route path="students/import" element={<FeatureRoute feature="studentImport"><RoleGuard roles={['admin']}><ImportStudents /></RoleGuard></FeatureRoute>} />
        <Route path="attendance" element={<FeatureRoute feature="attendance"><RoleGuard roles={['admin','teacher']}><Attendance /></RoleGuard></FeatureRoute>} />
        <Route path="exams" element={<FeatureRoute feature="exams"><RoleGuard roles={['admin','teacher']}><Exams /></RoleGuard></FeatureRoute>} />

        {/* Finance — Admin + Bursar (hidden by default) */}
        <Route path="fees" element={<FeatureRoute feature="fees"><RoleGuard roles={['admin','bursar']}><Fees /></RoleGuard></FeatureRoute>} />
        <Route path="payroll" element={<FeatureRoute feature="payroll"><RoleGuard roles={['admin','bursar']}><Payroll /></RoleGuard></FeatureRoute>} />
        <Route path="expenses" element={<FeatureRoute feature="expenses"><RoleGuard roles={['admin','bursar']}><Expenses /></RoleGuard></FeatureRoute>} />

        {/* Admin only */}
        <Route path="staff" element={<FeatureRoute feature="staff"><RoleGuard roles={['admin']}><Staff /></RoleGuard></FeatureRoute>} />
        <Route path="users" element={<FeatureRoute feature="userAccounts"><RoleGuard roles={['admin']}><UserManagement /></RoleGuard></FeatureRoute>} />
        <Route path="settings" element={<FeatureRoute feature="settings"><RoleGuard roles={['admin']}><Settings /></RoleGuard></FeatureRoute>} />
        <Route path="subjects" element={<FeatureRoute feature="subjects"><RoleGuard roles={['admin']}><Subjects /></RoleGuard></FeatureRoute>} />

        {/* NLSC-gated route: project work only visible when NLSC grading is enabled */}
        <Route
          path="project-work"
          render={() =>
            isEnabled('nlscGrading') ? (
              <RoleGuard roles={['admin','teacher']}><ProjectWork /></RoleGuard>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

// ─── Root App ─────────────────────────────────────────────────────────────────
// The marketing landing page is the public entry point. The actual school
// management app (setup wizard / login / dashboards) is mounted after the
// visitor clicks "Live Demo" on the landing page.
const App = () => {
  // On the public hostname, never enter the app — keep landing page visible
  // and prevent the setup wizard from appearing for public visitors.
  if (isPublicHost) {
    return <LandingPage onEnterApp={() => {}} />;
  }

  // If hostname-aware mode is active (VITE_PUBLIC_HOSTNAME is set) but the
  // current hostname does not match the expected public or app subdomain, block
  // the platform with a redirect to the landing page. This prevents the app
  // from loading on unexpected production hostnames.
  if (publicHostname && !isAppHost && !isPublicHost && !isDevHost) {
    return <Navigate to="/" replace />;
  }

  const [enterApp, setEnterApp] = useState(false);
  const [setupDone, setSetupDone] = useState(false);
  const [schoolName, setSchoolName] = useState('');
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Only touch Firestore once the visitor actually enters the app, so the
    // marketing landing page loads instantly and never depends on the network.
    if (!enterApp) return;
    const init = async () => {
      try {
        // isSetupComplete reads config/setup (the first-admin guard flag).
        // Firestore rules allow this read without authentication so the app can
        // detect setup status on every cold boot before any user is signed in.
        const done = await isSetupComplete();
        setSetupDone(done);
        if (done) {
          const cfg = await getConfig();
          setSchoolName(cfg?.schoolName || '');
        }
      } catch (e) {
        // Most likely cause: Firestore rules not yet published, or no network on
        // first run before any data is cached locally. Treat as "setup not done"
        // so the wizard is shown rather than being stuck on a loading screen.
        console.error('[App init] Firestore read failed:', e?.code, e?.message);
        setSetupDone(false);
      } finally {
        setInitializing(false);
      }
    };
    init();
  }, [enterApp]);

  const handleSetupComplete = async () => {
    const cfg = await getConfig();
    setSchoolName(cfg?.schoolName || '');
    setSetupDone(true);
  };

  // Public marketing site.
  if (!enterApp) {
    return <LandingPage onEnterApp={() => setEnterApp(true)} />;
  }

  return (
    <SchoolProvider>
      <BrowserRouter>
        <AuthProvider>
          {initializing ? (
            <div className="min-h-screen bg-navy-950 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-navy-600 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-navy-400 text-sm">Loading Alama…</p>
              </div>
            </div>
          ) : (
            <AppRoutes
              setupDone={setupDone}
              schoolName={schoolName}
              onSetupComplete={handleSetupComplete}
            />
          )}
        </AuthProvider>
      </BrowserRouter>
    </SchoolProvider>
  );
};

export default App;
