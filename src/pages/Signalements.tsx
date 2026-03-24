import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  CheckCircle, XCircle, FileText, Calendar, 
  ArrowRight, Loader2, Trash2, Edit3, X, Save 
} from 'lucide-react';

export default function Signalements() {
  const [signalements, setSignalements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ÉTATS POUR LA MODIFICATION
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSig, setSelectedSig] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({ motif: '', description: '' });

  const fetchSignalements = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('signalements')
        .select(`*, grossistes ( societe )`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSignalements(data || []);
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSignalements(); }, []);

  // --- ACTION : VALIDER (OU RE-VALIDER) ---
  const handleValider = async (id: number, entrepriseId: number) => {
    if (!confirm("✅ Confirmer la validation ? L'entreprise sera marquée comme 'Payeur à Risque'.")) return;
    try {
      // Met à jour le signalement
      await supabase.from('signalements').update({ statut: 'Validé' }).eq('id', id);
      // Applique la sanction à l'entreprise
      await supabase.from('Entreprise_Africa').update({ badge_status: 'Payeur à Risque' }).eq('id', entrepriseId);
      fetchSignalements();
    } catch (error) { console.error(error); }
  };

  // --- ACTION : REJETER (OU ANNULER UNE VALIDATION) ---
  const handleRejeter = async (id: number, entrepriseId: number) => {
    if (!confirm("❌ Rejeter ce signalement ? Si l'entreprise était sanctionnée, son badge sera réinitialisé.")) return;
    try {
      // Met à jour le signalement
      await supabase.from('signalements').update({ statut: 'Rejeté' }).eq('id', id);
      // Retire la sanction de l'entreprise (on remet à Nouveau)
      await supabase.from('Entreprise_Africa').update({ badge_status: 'Nouveau' }).eq('id', entrepriseId);
      fetchSignalements();
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("⚠️ Supprimer définitivement ce signalement ?")) return;
    try {
      await supabase.from('signalements').delete().eq('id', id);
      fetchSignalements();
    } catch (error) { console.error(error); }
  };

  const openEditModal = (sig: any) => {
    setSelectedSig(sig);
    setEditFormData({ motif: sig.motif, description: sig.description });
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await supabase.from('signalements').update({
        motif: editFormData.motif,
        description: editFormData.description
      }).eq('id', selectedSig.id);
      setShowEditModal(false);
      fetchSignalements();
    } catch (err) { alert("Erreur mise à jour"); }
  };

  if (loading) return <div className="min-h-[400px] flex items-center justify-center"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;

  return (
    <div className="p-4 md:p-8 font-sans">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">GESTION DES LITIGES</h1>
        <p className="text-slate-500 font-medium uppercase text-[10px] tracking-[0.2em]">Espace Modération AfricaScore</p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
              <tr>
                <th className="px-8 py-5 text-left">Date</th>
                <th className="px-8 py-5 text-left">Conflit</th>
                <th className="px-8 py-5 text-left">Motif</th>
                <th className="px-8 py-5 text-left">Statut</th>
                <th className="px-8 py-5 text-right">Actions Admin</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-50">
              {signalements.map((sig) => (
                <tr key={sig.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-8 whitespace-nowrap text-sm text-slate-500 font-bold">
                    {new Date(sig.created_at).toLocaleDateString()}
                  </td>

                  <td className="px-8 py-8 min-w-[280px]">
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-black text-slate-300 uppercase">Plaignant</span>
                      <span className={`font-black text-sm uppercase ${sig.masquer_nom ? 'text-slate-400 italic' : 'text-slate-900'}`}>
                        {sig.masquer_nom ? "🤫 Anonyme" : (sig.grossistes?.societe || sig.nom_grossiste)}
                      </span>
                      <ArrowRight size={14} className="text-slate-200" />
                      <div className="font-black text-slate-900 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 inline-block text-xs uppercase w-fit">
                        {sig.nom_entreprise}
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-8 min-w-[250px]">
                    <div className="font-black text-rose-600 text-sm uppercase mb-2">{sig.motif}</div>
                    <div className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-2xl border border-slate-100 line-clamp-2">"{sig.description}"</div>
                  </td>

                  <td className="px-8 py-8 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest
                      ${sig.statut === 'Validé' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        sig.statut === 'Rejeté' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-amber-50 text-amber-600 border-amber-100'}
                    `}>{sig.statut}</span>
                  </td>

                  <td className="px-8 py-8 text-right">
                    <div className="flex flex-col gap-4 items-end">
                      {/* BOUTONS DE DÉCISION TOUJOURS DISPONIBLES */}
                      <div className="flex gap-2">
                        {sig.statut !== 'Validé' && (
                          <button onClick={() => handleValider(sig.id, sig.entreprise_id)} className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl hover:bg-emerald-600 hover:text-white transition-all border border-emerald-200 shadow-sm" title="Valider">
                            <CheckCircle size={18} />
                          </button>
                        )}
                        {sig.statut !== 'Rejeté' && (
                          <button onClick={() => handleRejeter(sig.id, sig.entreprise_id)} className="p-2.5 bg-rose-100 text-rose-700 rounded-xl hover:bg-rose-600 hover:text-white transition-all border border-rose-200 shadow-sm" title="Rejeter">
                            <XCircle size={18} />
                          </button>
                        )}
                      </div>
                      
                      {/* BOUTONS DE GESTION TECHNIQUE */}
                      <div className="flex gap-2 pt-3 border-t border-slate-100 w-full justify-end">
                        <button onClick={() => openEditModal(sig)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-all"><Edit3 size={16} /></button>
                        <button onClick={() => handleDelete(sig.id)} className="p-2 text-rose-400 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE MODIFICATION */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-slate-900">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            <div className="bg-slate-900 p-6 flex justify-between items-center text-white">
              <h3 className="font-black uppercase tracking-widest text-xs text-emerald-400">Corriger le signalement</h3>
              <button onClick={() => setShowEditModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdate} className="p-8 space-y-6">
              <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold"
                value={editFormData.motif} onChange={(e) => setEditFormData({...editFormData, motif: e.target.value})}>
                <option value="Non-paiement">Non-paiement</option>
                <option value="Retard de paiement">Retard de paiement</option>
                <option value="Fraude présumée">Fraude présumée</option>
                <option value="Communication difficile">Communication difficile</option>
                <option value="Non respect des délais">Non respect des délais</option>
                <option value="Qualité non conforme">Qualité non conforme</option>
                <option value="Rupture de contrat">Rupture de contrat</option>
                <option value="Autre">Autre</option>
              </select>
              <textarea className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-32 resize-none outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium"
                value={editFormData.description} onChange={(e) => setEditFormData({...editFormData, description: e.target.value})} />
              <button type="submit" className="w-full bg-emerald-500 text-white font-black py-4 rounded-[2rem] hover:bg-emerald-600 transition-all flex items-center justify-center gap-3">
                <Save size={18} /> Enregistrer les corrections
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}