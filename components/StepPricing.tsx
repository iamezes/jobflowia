import React, { useState } from 'react';
import PaymentModal from './PaymentModal';

interface Props {
  onBack: () => void;
  onCtaClick: () => void; // Used for Free plan fallback
}

interface Plan {
    id: string;
    name: string;
    price: string;
    period?: string;
}

const StepPricing: React.FC<Props> = ({ onBack, onCtaClick }) => {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const handleSelectPlan = (plan: Plan) => {
    if (plan.price === 'Gratuit') {
        onCtaClick(); // Redirect to login/signup directly
    } else {
        setSelectedPlan(plan);
        setIsPaymentOpen(true);
    }
  };

  const handlePaymentSuccess = () => {
    setIsPaymentOpen(false);
    alert(`Paiement pour ${selectedPlan?.name} réussi ! Votre compte a été mis à niveau.`);
    onCtaClick(); // Redirect to auth/dashboard
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col font-sans animate-fade-in transition-colors duration-200">
      {/* Navbar simplifiée */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={onBack}>
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">JOBFLOW</span>
          </div>
          <button 
            onClick={onBack}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 font-medium text-sm flex items-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Retour
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Header Section */}
        <div className="bg-indigo-700 dark:bg-indigo-900 py-16 sm:py-20 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-base font-bold text-indigo-200 tracking-wide uppercase">Investissez dans votre avenir</h2>
            <p className="mt-2 text-4xl font-extrabold text-white sm:text-5xl tracking-tight">
              Des solutions pour chaque étape <br/> de votre recherche.
            </p>
            <p className="mt-4 max-w-2xl text-xl text-indigo-100 mx-auto">
              Du moteur IA gratuit au coaching sur-mesure pour décrocher votre alternance ou votre CDI.
            </p>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-16 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Plan 1: Starter */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex flex-col border-t-8 border-gray-200 dark:border-gray-600 overflow-hidden transform hover:-translate-y-1 transition-all duration-300">
                <div className="p-8 flex-1">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Découverte</h3>
                    <div className="mt-4 flex items-baseline">
                        <span className="text-4xl font-extrabold text-gray-900 dark:text-white">Gratuit</span>
                    </div>
                    <p className="mt-5 text-gray-500 dark:text-gray-400">Idéal pour tester la puissance de l'IA et trouver vos premières offres.</p>
                    <ul className="mt-8 space-y-4">
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">Analyse CV par IA</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">Recherche d'offres illimitée</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">3 Lettres de motivation / jour</span>
                        </li>
                    </ul>
                </div>
                <div className="p-8 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700">
                    <button 
                        onClick={() => handleSelectPlan({ id: 'free', name: 'Découverte', price: 'Gratuit' })}
                        className="w-full block bg-gray-800 dark:bg-gray-700 border border-transparent rounded-lg py-3 px-4 text-center font-bold text-white hover:bg-gray-900 dark:hover:bg-gray-600 transition-colors"
                    >
                        S'inscrire gratuitement
                    </button>
                </div>
            </div>

            {/* Plan 2: Pro IA (Highlighted) */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col border-t-8 border-indigo-600 overflow-hidden relative transform scale-105 z-10 transition-colors">
                <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                    POPULAIRE
                </div>
                <div className="p-8 flex-1">
                    <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">Boost IA</h3>
                    <div className="mt-4 flex items-baseline">
                        <span className="text-4xl font-extrabold text-gray-900 dark:text-white">9.99€</span>
                        <span className="ml-1 text-xl font-medium text-gray-500 dark:text-gray-400">/mois</span>
                    </div>
                    <p className="mt-5 text-gray-500 dark:text-gray-400">Automatisez vos candidatures et accédez aux fonctionnalités avancées.</p>
                    <ul className="mt-8 space-y-4">
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">Tout du pack Découverte</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300 font-medium">Lettres de motivation illimitées</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">ChatBot Carrière illimité</span>
                        </li>
                         <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">Export PDF Pro</span>
                        </li>
                    </ul>
                </div>
                <div className="p-8 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700">
                    <button 
                         onClick={() => handleSelectPlan({ id: 'pro', name: 'Boost IA', price: '9.99€', period: 'Mensuel' })}
                        className="w-full block bg-indigo-600 border border-transparent rounded-lg py-3 px-4 text-center font-bold text-white hover:bg-indigo-700 transition-colors shadow-lg"
                    >
                        Choisir Boost IA
                    </button>
                </div>
            </div>

            {/* Plan 3: Coaching (Premium) */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex flex-col border-t-8 border-pink-500 overflow-hidden transform hover:-translate-y-1 transition-all duration-300">
                <div className="p-8 flex-1">
                    <h3 className="text-lg font-semibold text-pink-600 dark:text-pink-400 uppercase tracking-wide">Coaching Expert</h3>
                    <div className="mt-4 flex items-baseline">
                        <span className="text-4xl font-extrabold text-gray-900 dark:text-white">149€</span>
                        <span className="ml-1 text-xl font-medium text-gray-500 dark:text-gray-400">/unique</span>
                    </div>
                    <p className="mt-5 text-gray-500 dark:text-gray-400">Un accompagnement humain pour maximiser vos chances de succès.</p>
                    <ul className="mt-8 space-y-4">
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">Accès Premium 3 mois inclus</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-900 dark:text-white font-bold">Correction manuelle du CV</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-900 dark:text-white font-bold">1h de simulation d'entretien</span>
                        </li>
                        <li className="flex items-start">
                            <svg className="flex-shrink-0 h-5 w-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span className="ml-3 text-base text-gray-700 dark:text-gray-300">Optimisation profil LinkedIn</span>
                        </li>
                    </ul>
                </div>
                <div className="p-8 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700">
                    <button 
                        onClick={() => handleSelectPlan({ id: 'coaching', name: 'Coaching Expert', price: '149€', period: 'Unique' })}
                        className="w-full block bg-pink-600 border border-transparent rounded-lg py-3 px-4 text-center font-bold text-white hover:bg-pink-700 transition-colors"
                    >
                        Réserver un coach
                    </button>
                    <p className="text-center text-xs text-gray-400 mt-3">Places limitées chaque mois</p>
                </div>
            </div>

          </div>
        </div>

        {/* Feature Comparison / Details for Coaching */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 pb-24">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-10">Pourquoi choisir l'accompagnement personnalisé ?</h3>
            
            <div className="grid md:grid-cols-2 gap-8">
                <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-xl flex items-center justify-center text-pink-600 dark:text-pink-400">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Audit CV & Lettre</h4>
                        <p className="text-gray-600 dark:text-gray-400">L'IA est puissante, mais l'œil humain capte les nuances. Un recruteur expert analyse votre CV et corrige la mise en page et les formulations pour passer les filtres ATS et séduire les RH.</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-xl flex items-center justify-center text-pink-600 dark:text-pink-400">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Préparation Entretien Visio</h4>
                        <p className="text-gray-600 dark:text-gray-400">45 minutes de simulation d'entretien avec un coach. Questions pièges, présentation, soft-skills : recevez un feedback immédiat pour briller le jour J.</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-xl flex items-center justify-center text-pink-600 dark:text-pink-400">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Chasse à l'Alternance</h4>
                        <p className="text-gray-600 dark:text-gray-400">Spécialement pour les étudiants : nous vous aidons à identifier les entreprises qui recrutent, à structurer votre rythme d'alternance et à négocier votre contrat.</p>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-xl flex items-center justify-center text-pink-600 dark:text-pink-400">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Stratégie LinkedIn</h4>
                        <p className="text-gray-600 dark:text-gray-400">80% du marché caché se trouve sur LinkedIn. Nous optimisons votre titre, votre résumé et vous donnons les clés pour réseauter efficacement.</p>
                    </div>
                </div>
            </div>
        </div>
      </main>

      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 md:flex md:items-center md:justify-between">
          <div className="flex justify-center space-x-6 md:order-2">
            <span className="text-gray-400 text-sm">© 2024 JobFlow AI. Tous droits réservés.</span>
          </div>
          <div className="mt-8 md:mt-0 md:order-1">
             <p className="text-center text-base text-gray-400 flex items-center justify-center">
               <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1c-6.075 0-11 4.925-11 11s4.925 11 11 11 11-4.925 11-11-4.925-11-11-11zm0 20c-4.97 0-9-4.03-9-9s4.03-9 9-9 9 4.03 9 9-4.03 9-9 9z"/><path d="M12 11c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 4c-.552 0-1-.448-1-1s.448-1 1-1 1 .448 1 1-.448 1-1 1z"/></svg>
               Paiement sécurisé via Stripe
             </p>
          </div>
        </div>
      </footer>

      <PaymentModal 
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        plan={selectedPlan}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default StepPricing;