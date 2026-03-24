import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Building2, AlertCircle, Users, ArrowRight, 
  CheckCircle2, BarChart3, Globe2, Zap, ShieldAlert,
  Search, MessageSquare, ChevronRight, Star, TrendingUp, Handshake, Landmark
} from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-100">
      
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg text-white shadow-lg">
              <ShieldCheck size={22} />
            </div>
            <span className="text-xl font-black tracking-tighter">Africa<span className="text-emerald-600">Score</span></span>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="bg-slate-900 text-white px-5 py-2 md:px-7 md:py-2.5 rounded-full text-sm font-bold hover:bg-emerald-600 transition-all active:scale-95 shadow-lg"
          >
            Connexion
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-28 md:pt-48 pb-20 px-4 md:px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          
          {/* TEXTE À GAUCHE */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest mb-8">
              <Handshake size={14} /> Le réseau de confiance n°1 en Afrique
            </div>
            <h1 className="text-4xl md:text-7xl lg:text-8xl font-black text-slate-900 leading-[1.05] mb-8 tracking-tighter">
              Bâtissez sur la <span className="text-emerald-500 italic pr-2">transparence.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-500 mb-10 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium">
              Ne soyez plus seul face aux impayés. Rejoignez une communauté de grossistes qui partagent leurs expériences pour assainir le commerce B2B.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button 
                onClick={() => navigate('/login')}
                className="group bg-emerald-600 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-slate-900 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-emerald-600/30"
              >
                Accéder à la plateforme 
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* --- NOUVEAU VISUEL DE CONFIANCE À DROITE --- */}
          <div className="w-full lg:w-1/2 relative mt-12 lg:mt-0 px-4">
            
            {/* Image principale : Collaboration Pro */}
            <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white transform rotate-1 hover:rotate-0 transition-all duration-700">
              <img 
                src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1000" 
                alt="Partenariat Business" 
                className="w-full h-[400px] md:h-[500px] object-cover"
              />
              {/* Overlay Dégradé pour le style Fintech */}
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/40 to-transparent"></div>
            </div>

            {/* Badge Flottant 1 : Statut Vérifié (Confiance) */}
            <div className="absolute -top-6 -right-2 md:-right-6 bg-white p-5 rounded-3xl shadow-2xl border border-emerald-50 flex items-center gap-4 animate-bounce duration-[4000ms]">
               <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                  <ShieldCheck size={28} />
               </div>
               <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut Membre</div>
                  <div className="text-sm font-black text-slate-900 uppercase italic">SOLVABILITÉ VÉRIFIÉE</div>
               </div>
            </div>

            {/* Badge Flottant 2 : Score Financier (Finance) */}
            <div className="absolute -bottom-10 -left-2 md:-left-8 bg-slate-900 p-6 rounded-[2.5rem] shadow-2xl border border-slate-800 max-w-[260px]">
               <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
                    <TrendingUp size={22} />
                  </div>
                  <div className="text-white font-black text-lg tracking-tight italic pr-2">98 / 100</div>
               </div>
               <div className="space-y-2">
                  <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full w-[98%] bg-emerald-500"></div>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Score de fiabilité global</p>
               </div>
               <div className="mt-4 flex items-center gap-2 text-emerald-400 text-[9px] font-black uppercase">
                 <Landmark size={12} /> Information sécurisée par le réseau
               </div>
            </div>
          </div>
          {/* --- FIN DU VISUEL --- */}

        </div>
      </section>

      {/* --- RESTE DES SECTIONS (CONCEPT, STATS, ETC.) --- */}
      <section id="concept" className="py-24 md:py-40 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-emerald-600 font-black uppercase tracking-[0.3em] text-xs mb-4 text-center">Pourquoi AfricaScore ?</h2>
          <p className="text-3xl md:text-5xl font-black text-slate-900 text-center mb-20">Le pouvoir du réseau.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Users size={30} className="text-blue-600" />, title: "Solidarité Grossistes", desc: "Unissez vos forces pour isoler les mauvais payeurs du marché." },
              { icon: <ShieldAlert size={30} className="text-rose-600" />, title: "Risque Zéro", desc: "Consultez les antécédents avant chaque nouvelle ligne de crédit." },
              { icon: <BarChart3 size={30} className="text-emerald-600" />, title: "Finance Saine", desc: "Réduisez vos pertes sèches et stabilisez votre flux de trésorerie." }
            ].map((f, i) => (
              <div key={i} className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-8">{f.icon}</div>
                <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 text-center border-t border-slate-100 text-slate-400">
        <p className="text-xs font-bold uppercase tracking-widest">© 2025 AfricaScore • L'excellence financière</p>
      </footer>
    </div>
  );
}
// version 