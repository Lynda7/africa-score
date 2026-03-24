import { useEffect, useState } from 'react';
import { Mail, MapPin, User, UserPlus, X, Save, Building2, Lock, Loader2, Trash2, Edit } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Grossiste {
  id: number;
  societe: string;
  contact_nom: string;
  email: string;
  pays: string;
  statut: string;
}

export default function Grossistes() {
  const [grossistes, setGrossistes] = useState<Grossiste[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [oldEmail, setOldEmail] = useState<string>(''); // Pour garder la trace avant modif
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    societe: '',
    contact_nom: '',
    email: '',
    password: '',
    pays: ''
  });

  useEffect(() => { fetchGrossistes(); }, []);

  const fetchGrossistes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('grossistes').select('*').order('id', { ascending: false });
      if (error) throw error;
      if (data) setGrossistes(data);
    } finally { setLoading(false); }
  };

  const openAddModal = () => {
    setIsEditing(false);
    setFormData({ societe: '', contact_nom: '', email: '', password: '', pays: '' });
    setShowModal(true);
  };

  const openEditModal = (g: Grossiste) => {
    setIsEditing(true);
    setSelectedId(g.id);
    setOldEmail(g.email); // On mémorise l'email actuel pour le retrouver en base
    setFormData({
      societe: g.societe,
      contact_nom: g.contact_nom,
      email: g.email,
      password: '', // On laisse vide, à remplir seulement si on veut changer
      pays: g.pays
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number, email: string) => {
    if (!confirm(`⚠️ Supprimer définitivement ${email} ?`)) return;
    try {
      await supabase.from('grossistes').delete().eq('id', id);
      await supabase.from('profiles').delete().eq('email', email);
      fetchGrossistes();
    } catch (err) { alert("Erreur suppression"); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const cleanEmail = formData.email.trim().toLowerCase();

      if (isEditing && selectedId) {
        // 1. Mise à jour de la table 'profiles' (Email et Password)
        const profileUpdates: any = { email: cleanEmail };
        if (formData.password.trim() !== '') {
          profileUpdates.password = formData.password;
        }
        
        const { error: pError } = await supabase
          .from('profiles')
          .update(profileUpdates)
          .eq('email', oldEmail); // On cible via l'ancien email

        if (pError) throw pError;

        // 2. Mise à jour de la table 'grossistes'
        const { error: gError } = await supabase
          .from('grossistes')
          .update({
            societe: formData.societe,
            contact_nom: formData.contact_nom,
            email: cleanEmail,
            pays: formData.pays
          })
          .eq('id', selectedId);

        if (gError) throw gError;

      } else {
        // AJOUT NOUVEAU
        await supabase.from('profiles').insert([{ email: cleanEmail, password: formData.password, role: 'grossiste' }]);
        await supabase.from('grossistes').insert([{
          societe: formData.societe,
          contact_nom: formData.contact_nom,
          email: cleanEmail,
          pays: formData.pays,
          statut: 'Actif'
        }]);
      }

      setShowModal(false);
      fetchGrossistes();
      alert("✅ Enregistré avec succès !");
    } catch (err: any) {
      alert("❌ Erreur : " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Gestion des Grossistes</h1>
          <p className="text-slate-500">Gérez les accès et les informations des partenaires</p>
        </div>
        <button onClick={openAddModal} className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-xl font-bold transition-all shadow-lg">
          <UserPlus className="w-5 h-5" /> Ajouter un Grossiste
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">Société / Email</th>
                <th className="px-6 py-4">Responsable / Pays</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {grossistes.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm">
                    <div className="font-bold text-slate-900">{g.societe}</div>
                    <div className="text-slate-400">{g.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="font-medium text-slate-700">{g.contact_nom}</div>
                    <div className="text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {g.pays}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEditModal(g)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Modifier">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDelete(g.id, g.email)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg" title="Supprimer">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-slate-900 px-6 py-5 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">
                {isEditing ? <Edit className="w-5 h-5 text-emerald-400" /> : <UserPlus className="w-5 h-5 text-emerald-400" />}
                {isEditing ? 'Modifier les accès' : 'Nouveau Grossiste'}
              </h3>
              <button onClick={() => setShowModal(false)}><X className="w-6 h-6 hover:text-emerald-400" /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Société</label>
                <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 font-semibold"
                  value={formData.societe} onChange={(e) => setFormData({...formData, societe: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Responsable</label>
                  <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500"
                    value={formData.contact_nom} onChange={(e) => setFormData({...formData, contact_nom: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Pays</label>
                  <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500"
                    value={formData.pays} onChange={(e) => setFormData({...formData, pays: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Email (Identifiant de connexion)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-300" />
                  <input type="email" required className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                    value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                  {isEditing ? 'Nouveau Mot de passe (Laisser vide pour ne pas changer)' : 'Mot de passe'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-300" />
                  <input type="text" required={!isEditing} placeholder={isEditing ? "••••••••" : ""} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 font-mono"
                    value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 mt-6 shadow-lg transition-all active:scale-95">
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (isEditing ? "Sauvegarder les modifications" : "Créer le compte")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}