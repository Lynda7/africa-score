import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserRole = 'admin' | 'grossiste' | null;

interface AuthContextType {
  userRole: UserRole;
  userEmail: string | null;
  loading: boolean;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Récupérer la session sauvegardée au démarrage
    const savedEmail = localStorage.getItem('africa_score_email');
    const savedRole = localStorage.getItem('africa_score_role') as UserRole;

    if (savedEmail && savedRole) {
      setUserEmail(savedEmail);
      setUserRole(savedRole);
    }
    setLoading(false);
  }, []);

  const login = (email: string, role: UserRole) => {
    setUserEmail(email);
    setUserRole(role);
    localStorage.setItem('africa_score_email', email);
    localStorage.setItem('africa_score_role', role || '');
  };

  const logout = () => {
    setUserRole(null);
    setUserEmail(null);
    localStorage.removeItem('africa_score_email');
    localStorage.removeItem('africa_score_role');
  };

  const isAuthenticated = userRole !== null;

  return (
    <AuthContext.Provider value={{ userRole, userEmail, loading, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within AuthProvider');
  return context;
}