import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, Users, AlertTriangle, X, Search, Flag, User, Bell } from 'lucide-react';
import { UserRole } from '../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
}

export default function Sidebar({ isOpen, onClose, role }: SidebarProps) {
  const adminNavItems = [
    { path: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/admin/entreprises', label: 'Entreprises Africaines', icon: Building2 },
    { path: '/admin/grossistes', label: 'Grossistes', icon: Users },
    { path: '/admin/signalements', label: 'Signalements', icon: AlertTriangle },
  ];

  const grossisteNavItems = [
    { path: '/grossiste/recherche', label: 'Rechercher Entreprises', icon: Search },
    { path: '/grossiste/signaler', label: 'Signaler', icon: Flag },
    { path: '/grossiste/mes-signalements', label: 'Mes Signalements', icon: Bell },
    { path: '/grossiste/profil', label: 'Mon Profil', icon: User },
  ];

  const navItems = role === 'admin' ? adminNavItems : grossisteNavItems;
  const roleLabel = role === 'admin' ? 'Admin' : 'Espace Grossiste';

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-16 px-6 border-b border-slate-800 justify-center">
          <h1 className="text-xl font-bold">AfricaScore</h1>
          <p className="text-xs text-slate-400 mt-1">{roleLabel}</p>
          <button
            onClick={onClose}
            className="lg:hidden absolute right-6 top-4 text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
