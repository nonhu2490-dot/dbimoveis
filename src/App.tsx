import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWidgets } from './components/FloatingWidgets';
import { MagneticCursor } from './components/MagneticCursor';
import { HomePage } from './pages/HomePage';

const PropertyDetailPage = React.lazy(() =>
  import('./pages/PropertyDetailPage').then((m) => ({ default: m.PropertyDetailPage }))
);
const DevelopmentDetailPage = React.lazy(() =>
  import('./pages/DevelopmentDetailPage').then((m) => ({ default: m.DevelopmentDetailPage }))
);
const LandingPageView = React.lazy(() =>
  import('./pages/LandingPageView').then((m) => ({ default: m.LandingPageView }))
);
const PrivacyPolicyPage = React.lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const AdminPage = React.lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-screen bg-white flex items-center justify-center p-6">
    <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
      <span className="w-2.5 h-2.5 rounded-full bg-[#B91C1C] animate-pulse" />
      <span>Carregando...</span>
    </div>
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/imovel/:slug" element={<PropertyDetailPage />} />
              <Route path="/empreendimento/:slug" element={<DevelopmentDetailPage />} />
              <Route path="/oferta/:slug" element={<LandingPageView />} />
              <Route path="/privacidade" element={<PrivacyPolicyPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <MagneticCursor />
          <FloatingWidgets />
        </AppProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
