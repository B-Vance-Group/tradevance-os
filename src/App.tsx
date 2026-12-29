import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LandingPage from './LandingPage';
import { AuthProvider, useAuth } from './AuthContext';
import { initAnalytics, trackPageView } from './utils/analytics';

// Route-level code splitting for drastically faster initial page load
const Dashboard = lazy(() => import('./Dashboard'));
const AuthPage = lazy(() => import('./AuthPage'));
const AdminLogin = lazy(() => import('./AdminLogin'));
const AdminDashboard = lazy(() => import('./AdminDashboard'));
const MarketingPage = lazy(() => import('./MarketingPage'));

function FullPageLoader({ label = 'Loading Tradevance OS…' }: { label?: string }) {
  return (
    <div className="min-h-screen bg-[#f6f7f9] dark:bg-[#05080f] text-slate-900 dark:text-white flex flex-col items-center justify-center gap-4 px-6">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-[#d8b65c]/25 border-t-[#d8b65c] animate-spin" />
        <img src="/logo.png" alt="Tradevance" className="w-6 h-6 object-contain absolute inset-0 m-auto" />
      </div>
      <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#d8b65c]">{label}</div>
    </div>
  );
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Tradevance OS ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#05080f] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#d8b65c]/30 bg-[#0a1220] p-7 text-center space-y-4">
            <img src="/logo.png" alt="Tradevance" className="w-12 h-12 object-contain mx-auto" />
            <h1 className="font-display text-xl font-bold">Workspace encountered an error</h1>
            <p className="text-xs text-slate-400 leading-relaxed">{this.state.message}</p>
            <div className="flex gap-2.5 justify-center pt-2">
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl bg-[#d8b65c] text-[#05080f] px-4 py-2 text-xs font-bold"
              >
                Reload Page
              </button>
              <button
                onClick={() => { window.location.href = '/'; }}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <FullPageLoader label="Verifying secure session…" />;
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RouteAnalyticsTracker() {
  const location = useLocation();
  useEffect(() => {
    initAnalytics();
  }, []);
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);
  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <RouteAnalyticsTracker />
          <Suspense fallback={<FullPageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/solutions/:pageId" element={<MarketingPage />} />
              <Route path="/company/:pageId" element={<MarketingPage />} />
              <Route path="/intelligence" element={<MarketingPage />} />
              <Route path="/resources" element={<MarketingPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/signup" element={<AuthPage />} />
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
