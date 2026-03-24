import React, { useState, useEffect } from 'react';
import { Search, MapPin, ExternalLink, Plus, X, Building2, Phone, Loader2, Sparkles, Globe } from 'lucide-react';
import { supabase } from '../lib/supabase';

// --- CONFIGURATION PAYS AFRICAINS ---
const AFRICAN_DATA: Record<string, { code: string, digits: number }> = {
  "Algérie": { code: "+213", digits: 9 },
  "Sénégal": { code: "+221", digits: 9 },
  "Côte d'Ivoire": { code: "+225", digits: 10 },
  "Maroc": { code: "+212", digits: 9 },
  "Cameroun": { code: "+237", digits: 9 },
  "Tunisie": { code: "+216", digits: 8 },
  "Mali": { code: "+223", digits: 8 },
  "Burkina Faso": { code: "+226", digits: 8 },
  "Bénin": { code: "+229", digits: 8 },
  "Togo": { code: "+228", digits: 8 },
  "Guinée": { code: "+224", digits: 9 },
  "RD Congo": { code: "+243", digits: 9 },
  "Gabon": { code: "+241", digits: 8 },
  "Niger": { code: "+227", digits: 8 },
  "Mauritanie": { code: "+222", digits: 8 },
  "Madagascar": { code: "+261", digits: 9 },
};

const COMMON_SECTORS = [
  "Agro-alimentaire", "Automobile", "BTP & Construction", "Commerce général", 
  "Import/Export", "Informatique", "Logistique", "Télécoms", "Santé"
];

interface Entreprise {
  id: number;
  'Nom Entreprise': string;
  Pays: string;
  'Site Web': string;
}

export default function GrossisteRecherche() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '', country: '', address: '', phone: '', sector: '', website: ''
  });

  const [activePrefix, setActivePrefix] = useState('');
  const [maxPhoneLength, setMaxPhoneLength] = useState(10);

  useEffect(() => {
    const countryInfo = AFRICAN_DATA[formData.country];
    if (countryInfo) {
      setActivePrefix(countryInfo.code);
      setMaxPhoneLength(countryInfo.digits);
    } else {
      setActivePrefix('');
      setMaxPhoneLength(10);
    }
  }, [formData.country]);

  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    if (term.length < 3) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    setHasSearched(true);
    try {
      const { data } = await supabase
        .from('Entreprise_Africa')
        .select('id, "Nom Entreprise", Pays, "Site Web"')
        .ilike('"Nom Entreprise"', `%${term}%`)
        .limit(15);
      setResults(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      const fullPhone = `${activePrefix} ${formData.phone}`;
      const { error } = await supabase.from('Entreprise_Africa').insert([{
        "Nom Entreprise": formData.name.trim().toUpperCase(),
        "Pays": formData.country,
        "Adresse": formData.address,
        "Téléphone": fullPhone,
        "secteur": formData.sector,
        "Site Web": formData.website.trim() || "Le site n'existe pas",
        "badge_status": "Nouveau"
      }]);
      if (error) throw error;
      setShowAddModal(false);
      handleSearch(formData.name);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto min-h-screen pb-20">
      <h1 className="text-2xl md:text-3xl font-black text-slate-900 mb-8 tracking-tight">Rechercher une Entreprise</h1>

      {/* RECHERCHE */}
      <div className="bg-white p-4 md:p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-400" />
          <input
            type="text" className="w-full pl-12 pr-6 py-4 rounded-2xl border-none bg-slate-50 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all text-lg font-medium"
            placeholder="Nom de la société..." value={searchTerm} onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {/* RÉSULTATS */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 gap-4">
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Analyse...</p>
          </div>
        ) : results.length > 0 ? (
          <div className="divide-y divide-slate-50">
            {results.map((ent) => (
              <div key={ent.id} className="flex flex-col md:grid md:grid-cols-3 px-6 py-8 md:px-8 md:py-6 items-center gap-4 hover:bg-slate-50/50 transition-colors">
                <div className="w-full text-center md:text-left px-2">
                  <div className="font-black text-slate-900 uppercase text-base md:text-lg leading-tight">{ent["Nom Entreprise"]}</div>
                </div>
                <div className="w-full flex items-center justify-center md:justify-start gap-2 text-slate-500 font-bold uppercase text-[10px] tracking-widest">
                  <MapPin size={14} className="text-emerald-500 shrink-0" /> {ent.Pays}
                </div>
                <div className="w-full text-center md:text-right">
                  {ent['Site Web']?.startsWith('http') ? (
                    <a href={ent['Site Web']} target="_blank" rel="noreferrer" className="inline-flex items-center px-8 py-3 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black border border-emerald-100 uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all w-full md:w-auto justify-center">Visiter le site</a>
                  ) : <span className="text-slate-300 text-[10px] font-black uppercase italic">Aucun site web</span>}
                </div>
              </div>
            ))}
          </div>
        ) : hasSearched ? (
          <div className="flex flex-col items-center justify-center p-12 text-center h-[400px]">
            <X className="w-12 h-12 text-rose-300 mb-4" />
            <h3 className="font-black text-slate-800 uppercase text-sm tracking-widest">Aucun résultat</h3>
            <button onClick={() => setShowAddModal(true)} className="mt-8 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center gap-2 active:scale-95 transition-all w-full md:w-auto">
              <Plus size={16} /> Ajouter à la base
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center h-[400px]">
            <Sparkles className="w-12 h-12 text-emerald-500 mb-4 animate-bounce" />
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em]">Entrez un nom pour commencer</h3>
          </div>
        )}
      </div>

      {/* --- MODAL RESPONSIVE CORRIGÉ --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg my-auto overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-slate-900 px-6 py-5 flex justify-between items-center text-white border-b border-slate-800">
              <div className="flex items-center gap-3">
                <Building2 className="text-emerald-400" size={24} />
                <h3 className="font-black uppercase tracking-widest text-xs">Nouvelle Entreprise</h3>
              </div>
              <button onClick={() => setShowAddModal(false)}><X size={20} className="hover:rotate-90 transition-transform" /></button>
            </div>
            
            {/* Formulaire : Passage en 1 colonne sur Mobile, 2 sur Desktop */}
            <form onSubmit={handleAddCompany} className="p-6 md:p-8 space-y-5 text-slate-900 max-h-[80vh] overflow-y-auto">
              
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom commercial</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold" 
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>

              {/* GRID RESPONSIVE : grid-cols-1 par défaut, grid-cols-2 sur ordinateurs (md:) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pays d'Afrique</label>
                  <select required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold appearance-none cursor-pointer"
                    value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})}>
                    <option value="">Choisir...</option>
                    {Object.keys(AFRICAN_DATA).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secteur</label>
                  <select required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold appearance-none cursor-pointer"
                    value={formData.sector} onChange={e => setFormData({...formData, sector: e.target.value})}>
                    <option value="">Choisir...</option>
                    {COMMON_SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Adresse complète</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium" 
                  value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>

              {/* GRID RESPONSIVE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Téléphone</label>
                  <div className="relative">
                    <div className="absolute left-3 top-4 text-emerald-600 font-bold text-sm">{activePrefix}</div>
                    <input required type="tel" placeholder="000..." className={`w-full ${activePrefix ? 'pl-14' : 'pl-4'} p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold`} 
                      value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, maxPhoneLength)})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Site Web (Optionnel)</label>
                  <input type="text" placeholder="https://..." className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium" 
                    value={formData.website} onChange={e => setFormData({...formData, website: e.target.value})} />
                </div>
              </div>

              <button type="submit" disabled={isAdding} className="w-full py-5 bg-emerald-500 text-white font-black rounded-[2rem] hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50 mt-4">
                {isAdding ? <Loader2 className="animate-spin mx-auto w-6 h-6" /> : "Enregistrer dans AfricaScore"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}