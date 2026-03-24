import { useEffect, useState } from 'react';
import { Building2, Users, AlertTriangle, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface KPICardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
}

function KPICard({ title, value, icon, color, loading }: KPICardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-900">
            {loading ? (
              <span className="text-slate-400">...</span>
            ) : (
              value
            )}
          </p>
        </div>
        <div className={`p-4 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    entreprises: 0,
    grossistes: 0,
    signalements: 0,
    badges: 156,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [entreprisesRes, grossistesRes, signalementsRes] = await Promise.all([
        supabase.from('Entreprise_Africa').select('*', { count: 'exact', head: true }),
        supabase.from('grossistes').select('*', { count: 'exact', head: true }).eq('statut', 'Actif'),
        supabase.from('signalements').select('*', { count: 'exact', head: true }).eq('statut', 'En attente'),
      ]);

      setStats({
        entreprises: entreprisesRes.count || 0,
        grossistes: grossistesRes.count || 0,
        signalements: signalementsRes.count || 0,
        badges: 156,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Entreprises"
          value={stats.entreprises}
          icon={<Building2 className="w-8 h-8 text-blue-600" />}
          color="bg-blue-100"
          loading={loading}
        />
        <KPICard
          title="Grossistes Actifs"
          value={stats.grossistes}
          icon={<Users className="w-8 h-8 text-emerald-600" />}
          color="bg-emerald-100"
          loading={loading}
        />
        <KPICard
          title="Signalements en attente"
          value={stats.signalements}
          icon={<AlertTriangle className="w-8 h-8 text-orange-600" />}
          color="bg-orange-100"
          loading={loading}
        />
        <KPICard
          title="Badges Attribués"
          value={stats.badges}
          icon={<Award className="w-8 h-8 text-purple-600" />}
          color="bg-purple-100"
          loading={loading}
        />
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Activité Récente</h3>
        <p className="text-slate-600">
          Bienvenue sur votre tableau de bord AfricaScore. Consultez les statistiques ci-dessus pour avoir une vue d'ensemble de la plateforme.
        </p>
      </div>
    </div>
  );
}
