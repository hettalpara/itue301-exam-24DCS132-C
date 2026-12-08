import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import NavBar from './components/NavBar';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="main-area">{children}</main>
    </div>
  );
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            path="/book"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agent']}>
                <AppLayout>
                  <BookParcelPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agent']}>
                <AppLayout>
                  <MyParcelsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRoles={['agent']}>
                <AppLayout>
                  <Suspense
                    fallback={
                      <div className="page-container">
                        <div className="state-box">Loading agent tools…</div>
                      </div>
                    }
                  >
                    <AgentPanel />
                  </Suspense>
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
