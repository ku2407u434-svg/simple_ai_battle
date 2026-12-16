import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import Navbar from './components/Navbar';
import LaalPaarBorder from './components/heritage/LaalPaarBorder';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const NewVisit = lazy(() => import('./pages/NewVisit'));
const DraftReview = lazy(() => import('./pages/DraftReview'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Contact = lazy(() => import('./pages/Contact'));

function RouteFallback() {
  const { t } = usePreferences();
  return (
    <div className="page narrow">
      <div className="card muted" role="status">
        {t.loading}
      </div>
    </div>
  );
}

function AppShell() {
  const { t } = usePreferences();
  return (
    <BrowserRouter>
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          {t.skipToContent}
        </a>
        <LaalPaarBorder />
        <Navbar />
        <main id="main-content" className="container main-content">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Login />} />
              <Route path="/new-visit" element={<NewVisit />} />
              <Route path="/review/:id" element={<DraftReview />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <LaalPaarBorder flip />
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </PreferencesProvider>
  );
}
