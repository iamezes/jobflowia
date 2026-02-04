import React, { useState } from 'react';

interface Props {
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onFeaturesClick: () => void;
  onPricingClick: () => void;
}

const LandingPage: React.FC<Props> = ({ onLoginClick, onRegisterClick, onFeaturesClick, onPricingClick }) => {
  const [email, setEmail] = useState('');

  const handleQuickStart = (e: React.FormEvent) => {
    e.preventDefault();
    onRegisterClick();
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 font-sans text-gray-900 dark:text-white flex flex-col transition-colors duration-200">
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => window.location.reload()}>
          <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">JOBFLOW</span>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-500 dark:text-gray-400">
          <button onClick={onFeaturesClick} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Fonctionnalités</button>
          <button onClick={onPricingClick} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Tarifs & Coaching</button>
          <button onClick={onRegisterClick} className="hover:text-gray-900 dark:hover:text-white transition-colors">Comment ça marche</button>
        </nav>

        <div className="flex items-center space-x-4">
          <button 
            onClick={onLoginClick}
            className="hidden sm:block text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            Se connecter
          </button>
          <button 
            onClick={onRegisterClick}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg"
          >
            Commencer
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center mt-10 md:mt-20 mb-20">
        
        {/* Badge */}
        <div className="inline-flex items-center bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 rounded-full px-4 py-1.5 mb-8 animate-fade-in-up">
          <svg className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
          </svg>
          <span className="text-xs sm:text-sm font-bold text-indigo-600 dark:text-indigo-400 tracking-wide uppercase">
            Nouveau : Auth Sécurisée & Moteur IA
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1] mb-2 max-w-5xl">
          Ne cherchez plus l'offre <br className="hidden md:block"/> idéale.
        </h1>
        <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-500 leading-[1.1] mb-8">
          L'IA la trouve pour vous.
        </h2>

        {/* Subtext */}
        <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          JobFlow analyse votre CV, scanne le marché en temps réel pour trouver les jobs compatibles, et rédige vos <span className="font-semibold text-indigo-600 dark:text-indigo-400">lettres de motivation</span> en 30 secondes.
        </p>

        {/* CTA Form */}
        <form onSubmit={handleQuickStart} className="w-full max-w-md flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            {/* INPUT EMAIL MODIFIÉ POUR LE MODE SOMBRE */}
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Votre email professionnel" 
              className="w-full pl-11 pr-4 py-3.5 border border-gray-200 dark:border-gray-700 rounded-full text-gray-900 dark:text-white placeholder-gray-400 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent shadow-sm transition-all"
            />
          </div>
          <button 
            type="submit"
            className="bg-[#0f172a] dark:bg-gray-700 text-white px-6 py-3.5 rounded-full font-semibold hover:bg-gray-800 dark:hover:bg-gray-600 transition-all flex items-center justify-center shadow-lg hover:scale-[1.02] whitespace-nowrap"
          >
            S'inscrire
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </form>

        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
            Gratuit pour les candidats • Aucune carte requise
        </p>

      </main>
    </div>
  );
};

export default LandingPage;