import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Clock, CheckCircle, XCircle, Loader2, Download, 
  Trash2, Edit3, X, Save, Upload, FileText 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as XLSX from 'xlsx';

export default function GrossisteMesSignalements() {
  const { userEmail } = useAuth();
  const [signalements, setSignalements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // ÉTATS MODIFICATION
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSig, setSelectedSig] = useState<any>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [editFormData, setEditFormData] = useState({ motif: '', description: '' });

  useEffect(() => {
    fetchMesSignalements();
  }, [userEmail]);

  const fetchMesSignalements = async () => {
    if (!userEmail) return;
    try {
      setLoading(true);
      const { data: grossiste } = await supabase.from('grossistes').select('id').eq('email', userEmail).single();
      if (grossiste) {
        const { data, error } = await supabase
          .from('signalements')
          .select('*')
          .eq('grossiste_id', grossiste.id)
          .order('created_at', { ascending: false }); // Ordre UI : Plus récent en haut
        if (error) throw error;
        setSignalements(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("⚠️ Supprimer définitivement ce signalement ?")) return;
    try {
      await supabase.from('signalements').delete().eq('id', id);
      fetchMesSignalements();
    } catch (err) { alert("Erreur suppression"); }
  };

  const openEditModal = (sig: any) => {
    setSelectedSig(sig);
    setEditFormData({ motif: sig.motif, description: sig.description });
    setNewFile(null);
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      let finalPreuveUrl = selectedSig.preuve_url;
      if (newFile) {
        const fileExt = newFile.name.split('.').pop();
        const fileName = `${Date.now()}_upd.${fileExt}`;
        const { error: upError } = await supabase.storage.from('preuves').upload(fileName, newFile);
        if (upError) throw upError;
        const { data } = supabase.storage.from('preuves').getPublicUrl(fileName);
        finalPreuveUrl = data.publicUrl;
      }
      const { error } = await supabase.from('signalements').update({
        motif: editFormData.motif,
        description: editFormData.description,
        preuve_url: finalPreuveUrl
      }).eq('id', selectedSig.id);
      if (error) throw error;
      setShowEditModal(false);
      fetchMesSignalements();
      alert("✅ Signalement mis à jour !");
    } catch (err: any) {
      alert("Erreur : " + err.message);
    } finally { setIsUpdating(false); }
  };

  // --- EXPORT EXCEL AVEC ORDRE CHRONOLOGIQUE ---
  const downloadExcel = async () => {
    try {
      setIsExporting(true);
      
      // On récupère les données triées par date (Du plus récent au plus ancien)
      const { data, error } = await supabase
        .from('signalements')
        .select('nom_entreprise, nom_grossiste, motif, description, created_at')
        .order('created_at', { ascending: false }); // <--- ICI : ORDRE CHRONOLOGIQUE

      if (error) throw error;

      const excelData = data.map(sig => ({
        'CLIENT (ENTREPRISE)': sig.nom_entreprise?.toUpperCase() || '-',
        'FOURNISSEUR (GROSSISTE)': sig.nom_grossiste || '-',
        'MOTIF DU LITIGE': sig.motif || '-',
        'DESCRIPTION DÉTAILLÉE': sig.description || '-',
        'DATE DU SIGNALEMENT': new Date(sig.created_at).toLocaleDateString('fr-FR')
      }));

      const ws = XLSX.utils.json_to_sheet(excelData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Signalements AfricaScore");

      // RÉGLAGE LARGEUR
      ws['!cols'] = [
        { wch: 60 }, // Client
        { wch: 30 }, // Fournisseur
        { wch: 30 }, // Motif
        { wch: 50 }, // Description
        { wch: 20 }, // Date
      ];

      const dateExport = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `Rapport_Signalement_AfricaScore_${dateExport}.xlsx`);

    } catch (err) {
      alert("Erreur export");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto min-h-screen font-sans">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Mes Signalements</h1>
          <p className="text-slate-500 font-medium">Gestion et historique de vos dossiers</p>
        </div>
        <button onClick={downloadExcel} disabled={isExporting}
          className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black shadow-xl hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50">
          {isExporting ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
          Exporter en Excel
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Entreprise</th>
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Motif</th>
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Date</th>
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Statut</th>
                <th className="px-8 py-5 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={5} className="py-32 text-center"><Loader2 className="animate-spin mx-auto text-emerald-500 w-10 h-10" /></td></tr>
              ) : signalements.length === 0 ? (
                <tr><td colSpan={5} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Aucun signalement</td></tr>
              ) : (
                signalements.map((sig) => (
                  <tr key={sig.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 font-black text-slate-900 uppercase text-sm">{sig.nom_entreprise}</td>
                    <td className="px-8 py-6 text-slate-500 font-semibold">{sig.motif}</td>
                    <td className="px-8 py-6 text-slate-400 text-xs font-bold">{new Date(sig.created_at).toLocaleDateString()}</td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${
                        sig.statut === 'Validé' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                        sig.statut === 'Rejeté' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                        'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>{sig.statut}</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => openEditModal(sig)} className="p-2.5 text-blue-500 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm border border-blue-100"><Edit3 size={16} /></button>
                        <button onClick={() => handleDelete(sig.id)} className="p-2.5 text-rose-500 bg-rose-50 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm border border-rose-100"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE MODIFICATION */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-slate-900">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            <div className="bg-slate-900 p-6 flex justify-between items-center text-white border-b border-slate-800">
              <h3 className="font-black uppercase tracking-widest text-xs text-emerald-400">Modifier le signalement</h3>
              <button onClick={() => setShowEditModal(false)} className="hover:rotate-90 transition-transform"><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdate} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest ml-1">Motif du litige</label>
                <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                  value={editFormData.motif} onChange={(e) => setEditFormData({...editFormData, motif: e.target.value})}>
                  <option value="Non-paiement">Non-paiement</option>
                  <option value="Retard de paiement">Retard de paiement</option>
                  <option value="Fraude présumée">Fraude présumée</option>
                  <option value="Communication difficile">Communication difficile</option>
                  <option value="Non respect des délais">Non respect des délais</option>
                  <option value="Rupture de contrat">Rupture de contrat</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest ml-1">Description</label>
                <textarea className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-32 resize-none outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium"
                  value={editFormData.description} onChange={(e) => setEditFormData({...editFormData, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest ml-1">Preuve</label>
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-3xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition shadow-inner">
                  <Upload className="w-6 h-6 mb-2 text-slate-400" />
                  <span className="text-[10px] font-black text-slate-500 text-center px-6 leading-tight uppercase tracking-tighter">
                    {newFile ? newFile.name : "Remplacer le document"}
                  </span>
                  <input type="file" className="hidden" onChange={(e) => setNewFile(e.target.files?.[0] || null)} />
                </label>
              </div>
              <button type="submit" disabled={isUpdating} className="w-full bg-emerald-500 text-white font-black py-4 rounded-[2rem] hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3 uppercase tracking-widest text-sm">
                {isUpdating ? <Loader2 className="animate-spin h-5 w-5" /> : <><Save size={18} /> Sauvegarder</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}