import { useState, useEffect } from 'react';
import { Mail, Building2, MapPin, Save, Loader2, User, Edit2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export default function GrossisteProfil() {
  const { userEmail } = useAuth();
  
  const [formData, setFormData] = useState({
    societe: '',
    contact: '',
    email: '',
    pays: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfil() {
      if (!userEmail) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('grossistes')
          .select('societe, contact_nom, email, pays')
          .eq('email', userEmail)
          .single();

        if (error) throw error;
        if (data) {
          setFormData({
            societe: data.societe || '',
            contact: data.contact_nom || '',
            email: data.email || userEmail,
            pays: data.pays || '',
          });
        }
      } catch (err) {
        console.error('Erreur profil:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfil();
  }, [userEmail]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('grossistes')
        .update({
          societe: formData.societe,
          contact_nom: formData.contact,
          pays: formData.pays
        })
        .eq('email', userEmail);

      if (error) throw error;
      setSaved(true);
      setIsEditing(false);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert('Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !isEditing) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-2 md:p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden transition-all">
        
        {/* HEADER RESPONSIVE */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 px-6 py-8 md:px-8 md:py-10 relative">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="w-20 h-20 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 rotate-3 shrink-0">
              <Building2 className="w-10 h-10 text-white -rotate-3" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight truncate">{formData.societe || 'Chargement...'}</h2>
              <p className="text-emerald-400 font-medium flex items-center justify-center md:justify-start gap-2 mt-1">
                <User className="w-4 h-4" /> {formData.contact}
              </p>
            </div>
            
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all duration-300 ${
                isEditing 
                ? 'bg-rose-500 text-white hover:bg-rose-600' 
                : 'bg-white text-slate-900 hover:bg-slate-100'
              }`}
            >
              {isEditing ? <><X className="w-4 h-4" /> Annuler</> : <><Edit2 className="w-4 h-4" /> Modifier</>}
            </button>
          </div>
        </div>

        {saved && (
          <div className="mx-6 md:mx-8 mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 animate-bounce">
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            <p className="text-emerald-700 font-bold text-sm">Profil mis à jour !</p>
          </div>
        )}

        <div className="p-6 md:p-8">
          {/* GRID RESPONSIVE : 1 colonne sur mobile, 2 sur desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Société</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="societe"
                  value={formData.societe}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:opacity-70 font-semibold text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Responsable</label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:opacity-70 font-semibold text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                <input
                  type="email"
                  value={formData.email}
                  disabled={true}
                  className="w-full pl-12 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-400 font-medium cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Pays</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="pays"
                  value={formData.pays}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all disabled:opacity-70 font-semibold text-slate-700"
                />
              </div>
            </div>

          </div>

          {isEditing && (
            <div className="mt-10 flex justify-center md:justify-end">
              <button
                onClick={handleSave}
                disabled={loading}
                className="w-full md:w-auto flex items-center justify-center gap-2 px-10 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Enregistrer</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}