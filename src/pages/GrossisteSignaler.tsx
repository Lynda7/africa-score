import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Search, Upload, AlertTriangle, CheckCircle, X, Loader2, ShieldOff, ShieldCheck, ArrowRight, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import emailjs from '@emailjs/browser';

export default function GrossisteSignaler() {
  const navigate = useNavigate();
  const { userEmail } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  
  const [motif, setMotif] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [masquerNom, setMasquerNom] = useState(false);

  // 1. RECHERCHE DYNAMIQUE (On récupère Nom + Pays)
  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    if (term.length < 3) {
      setSearchResults([]);
      return;
    }
    const { data } = await supabase
      .from('Entreprise_Africa')
      .select('id, "Nom Entreprise", Pays')
      .ilike('"Nom Entreprise"', `%${term}%`)
      .limit(5);
    if (data) setSearchResults(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompany || !motif || !description) return;

    setLoading(true);
    try {
      const { data: reporter } = await supabase
        .from('grossistes')
        .select('id, societe')
        .eq('email', userEmail)
        .single();

      if (!reporter) throw new Error("Profil introuvable");

      let preuveUrl = null;
      if (file) {
        const fileName = `${Date.now()}_${selectedCompany.id}.${file.name.split('.').pop()}`;
        await supabase.storage.from('preuves').upload(fileName, file);
        const { data } = supabase.storage.from('preuves').getPublicUrl(fileName);
        preuveUrl = data.publicUrl;
      }

      const { error: insertError } = await supabase
        .from('signalements')
        .insert([{
          entreprise_id: selectedCompany.id,
          nom_entreprise: selectedCompany["Nom Entreprise"],
          grossiste_id: reporter.id,
          nom_grossiste: reporter.societe,
          motif: motif,
          description: description,
          preuve_url: preuveUrl,
          statut: 'En attente',
          masquer_nom: masquerNom
        }]);

      if (insertError) throw insertError;

      const nomEmetteurMail = masquerNom ? "Un membre anonyme du réseau" : reporter.societe;
      const { data: grossistesActifs } = await supabase.from('grossistes').select('email').eq('statut', 'Actif').not('email', 'eq', userEmail);

      if (grossistesActifs) {
        const emailPromises = grossistesActifs.map((g) => {
          return emailjs.send('service_3y3q0ip', 'template_a9bkavp', {
            nom_entreprise: selectedCompany["Nom Entreprise"],
            motif: motif,
            nom_du_grossiste: nomEmetteurMail,
            to_email: g.email 
          }, 'O4peza27m4KnAU1jv');
        });
        await Promise.allSettled(emailPromises);
      }

      alert("✅ Signalement envoyé !");
      navigate('/grossiste/mes-signalements');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Signaler une Entreprise</h1>
        <p className="text-slate-500 font-medium mt-1">Identifiez l'entreprise et décrivez l'incident de paiement.</p>
      </div>
      
      <div className="bg-white p-6 md:p-10 rounded-[2.5rem] shadow-xl border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-8 text-slate-900">
          
          {/* RECHERCHE ENTREPRISE VISÉE */}
          <div className="relative">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Entreprise concernée *</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
              <input 
                type="text" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold border-none transition-all"
                placeholder="Chercher le nom de la société..." 
                value={searchTerm} 
                onChange={(e) => handleSearch(e.target.value)} 
                disabled={!!selectedCompany} 
              />
              {selectedCompany && (
                <button type="button" onClick={() => {setSelectedCompany(null); setSearchTerm('');}} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-rose-500 font-black text-[10px] uppercase bg-rose-50 px-3 py-1 rounded-lg transition-transform active:scale-95">Modifier</button>
              )}
            </div>

            {/* RÉSULTATS DE RECHERCHE : MODIFIÉ POUR AFFICHER LE PAYS */}
            {searchResults.length > 0 && !selectedCompany && (
              <div className="absolute z-20 w-full bg-white border border-slate-100 rounded-2xl shadow-2xl mt-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
                {searchResults.map((ent) => (
                  <div key={ent.id} onClick={() => {setSelectedCompany(ent); setSearchTerm(ent["Nom Entreprise"]); setSearchResults([]);}} 
                    className="p-5 hover:bg-emerald-50 cursor-pointer border-b border-slate-50 last:border-0 font-bold text-slate-700 flex justify-between items-center transition-colors">
                    <span className="uppercase">{ent["Nom Entreprise"]}</span>
                    <span className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                      <MapPin size={10} className="text-emerald-500" />
                      {ent.Pays}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Motif de l'incident *</label>
              <select className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700 appearance-none cursor-pointer" 
                value={motif} onChange={(e) => setMotif(e.target.value)}>
                <option value="">Sélectionner un motif</option>
                <option value="Non-paiement">Non-paiement</option>
                <option value="Retard de paiement">Retard de paiement</option>
                <option value="Fraude présumée">Fraude présumée</option>
                <option value="Communication difficile">Communication difficile</option>
                <option value="Non respect des délais">Non respect des délais</option>
                <option value="Qualité non conforme">Qualité non conforme</option>
                <option value="Rupture de contrat">Rupture de contrat</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Document de preuve</label>
              <label className="flex items-center gap-4 w-full p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-all border-2 border-dashed border-slate-200 group">
                <Upload size={22} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
                <span className="text-[11px] font-black text-slate-500 uppercase truncate">
                  {file ? file.name : "Joindre un PDF / Capture d'écran"}
                </span>
                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Description détaillée *</label>
            <textarea 
              className="w-full p-5 bg-slate-50 rounded-3xl h-40 outline-none focus:ring-4 focus:ring-emerald-500/10 font-medium text-slate-700 resize-none border-none shadow-inner" 
              placeholder="Détaillez les faits (dates, montants, échanges)..." 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
            />
          </div>

          {/* MODE ANONYMAT */}
          <div 
            onClick={() => setMasquerNom(!masquerNom)}
            className={`flex items-center justify-between p-6 rounded-3xl cursor-pointer transition-all border-2 ${
              masquerNom ? 'bg-slate-900 border-slate-900 text-white shadow-2xl' : 'bg-white border-slate-100 text-slate-900 hover:border-emerald-200'
            }`}
          >
            <div className="flex items-center gap-5">
              <div className={`p-3 rounded-2xl ${masquerNom ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-400'}`}>
                {masquerNom ? <ShieldOff size={24} /> : <ShieldCheck size={24} />}
              </div>
              <div>
                <div className="font-black uppercase tracking-tight text-sm">Mode Anonymat</div>
                <div className="text-[10px] font-bold uppercase opacity-50 tracking-widest">
                  {masquerNom ? "Votre identité est cachée au réseau" : "Votre nom sera visible dans l'alerte"}
                </div>
              </div>
            </div>
            <div className={`w-14 h-7 rounded-full relative transition-colors ${masquerNom ? 'bg-emerald-500' : 'bg-slate-200'}`}>
              <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm transition-all ${masquerNom ? 'left-8' : 'left-1'}`}></div>
            </div>
          </div>

          {/* SUBMIT */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full py-5 bg-emerald-500 text-white font-black rounded-[2rem] hover:bg-emerald-600 transition-all shadow-2xl shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg"
          >
            {loading ? <Loader2 className="animate-spin" size={24} /> : "Finaliser le signalement"}
          </button>
        </form>
      </div>
    </div>
  );
}