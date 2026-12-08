import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import { NavBar } from './components/NavBar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { BookParcelPage } from './pages/BookParcelPage';
import { MyParcelsPage } from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

function App() {
  return (
    <AuthProvider>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
          <Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<main className="app-page"><div className="loading-state">Loading agent tools…</div></main>}><AgentPanel /></Suspense></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
