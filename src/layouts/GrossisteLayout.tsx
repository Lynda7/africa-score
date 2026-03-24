import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';

const pageTitles: Record<string, string> = {
  '/grossiste/recherche': 'Rechercher Entreprises',
  '/grossiste/signaler': 'Signaler une Entreprise',
  '/grossiste/mes-signalements': 'Mes Signalements',
  '/grossiste/profil': 'Mon Profil',
};

export default function GrossisteLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { userRole } = useAuth();
  const pageTitle = pageTitles[location.pathname] || 'Espace Grossiste';

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} role={userRole} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={pageTitle} onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
