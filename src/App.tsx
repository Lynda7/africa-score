import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing from './pages/Landing'; // La nouvelle page
import Login from './pages/Login';
import AdminLayout from './layouts/AdminLayout';
import GrossisteLayout from './layouts/GrossisteLayout';
import Dashboard from './pages/Dashboard';
import Entreprises from './pages/Entreprises';
import Grossistes from './pages/Grossistes';
import Signalements from './pages/Signalements';
import GrossisteRecherche from './pages/GrossisteRecherche';
import GrossisteSignaler from './pages/GrossisteSignaler';
import GrossisteMesSignalements from './pages/GrossisteMesSignalements';
import GrossisteProfil from './pages/GrossisteProfil';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role: 'admin' | 'grossiste' }) {
  const { userRole, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Chargement...</div>;
  if (userRole !== role) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* L'adresse principale affiche maintenant la Vitrine */}
          <Route path="/" element={<Landing />} />
          
          {/* L'adresse /login affiche le formulaire de connexion */}
          <Route path="/login" element={<Login />} />

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="entreprises" element={<Entreprises />} />
            <Route path="grossistes" element={<Grossistes />} />
            <Route path="signalements" element={<Signalements />} />
          </Route>

          <Route path="/grossiste" element={<ProtectedRoute role="grossiste"><GrossisteLayout /></ProtectedRoute>}>
            <Route path="recherche" element={<GrossisteRecherche />} />
            <Route path="signaler" element={<GrossisteSignaler />} />
            <Route path="mes-signalements" element={<GrossisteMesSignalements />} />
            <Route path="profil" element={<GrossisteProfil />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}