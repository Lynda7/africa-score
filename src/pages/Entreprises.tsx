import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Search, Globe, ExternalLink, Building2, MapPin, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Entreprises() {
  const [entreprises, setEntreprises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 20; // On affiche par lots de 20 pour la rapidité

  useEffect(() => {
    fetchEntreprises();
  }, [currentPage, searchTerm]);

  async function fetchEntreprises() {
    try {
      setLoading(true);
      
      // 1. Récupérer le nombre total pour le compteur en bas
      const { count } = await supabase
        .from('Entreprise_Africa')
        .select('*', { count: 'exact', head: true });
      
      setTotalCount(count || 0);

      // 2. Récupérer les données avec pagination et recherche
      let query = supabase
        .from('Entreprise_Africa')
        .select('*')
        .order('Nom Entreprise', { ascending: true })
        .range(currentPage * pageSize, (currentPage + 1) * pageSize - 1);

      if (searchTerm) {
        query = query.ilike('Nom Entreprise', `%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setEntreprises(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Fonction pour vérifier si le site web est valide
  const renderWebsiteButton = (url: string) => {
    const isInvalid = !url || url === '' || url === 'Le site n\'existe pas' || url === 'Pas de site';
    
    if (isInvalid) {
      return <span className="text-slate-400 text-xs italic">Pas de site</span>;
    }

    return (
      <a
        href={url.startsWith('http') ? url : `https://${url}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 font-bold text-sm bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors border border-emerald-100"
      >
        <ExternalLink className="w-4 h-4" />
        Visiter
      </a>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Entreprises Africaines</h1>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher parmi les 11 000+ entreprises..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-emerald-500 transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(0); }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Entreprise</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Pays</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Badge</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto" />
                  </td>
                </tr>
              ) : entreprises.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">Aucune entreprise trouvée</td>
                </tr>
              ) : (
                entreprises.map((ent) => (
                  <tr key={ent.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{ent["Nom Entreprise"]}</div>
                      <div className="text-xs text-slate-500">{ent["Téléphone"] || 'Pas de téléphone'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {ent.Pays}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        ent.badge_status === 'Payeur à Risque' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-slate-50 text-slate-600'
                      }`}>
                        {ent.badge_status || 'Nouveau'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {renderWebsiteButton(ent["Site Web"])}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FOOTER AVEC PAGINATION */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="text-sm text-slate-500 font-medium">
          Affichage de <span className="text-slate-900">{entreprises.length}</span> sur <span className="text-slate-900">{totalCount.toLocaleString()}</span> entreprises
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
            disabled={currentPage === 0 || loading}
            className="p-2 bg-white border rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-slate-700 px-4">
            Page {currentPage + 1}
          </span>
          <button
            onClick={() => setCurrentPage(prev => prev + 1)}
            disabled={(currentPage + 1) * pageSize >= totalCount || loading}
            className="p-2 bg-white border rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}