import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import StepUpload from './components/StepUpload';
import StepJobSearch from './components/StepJobSearch';
import StepCoverLetter from './components/StepCoverLetter';
import StepFavorites from './components/StepFavorites';
import StepFeatures from './components/StepFeatures';
import StepPricing from './components/StepPricing';
import ChatBot from './components/ChatBot';
import AuthModal from './components/AuthModal';
import { CandidateProfile, JobOffer, Step } from './types';
import { authClient } from './lib/auth-client';

const App: React.FC = () => {
  // Auth Session
  // @ts-ignore - Compatibilité types Better-Auth
  const { data: session, isPending } = authClient.useSession();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Load state from local storage if available
  const [profile, setProfile] = useState<CandidateProfile | null>(() => {
    const saved = localStorage.getItem('jobflow_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [favorites, setFavorites] = useState<JobOffer[]>(() => {
    const saved = localStorage.getItem('jobflow_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Gestion des offres vues (persistance)
  const [seenOfferIds, setSeenOfferIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('jobflow_seen_offers');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentStep, setCurrentStep] = useState<Step>(Step.LANDING);
  const [selectedOffer, setSelectedOffer] = useState<JobOffer | null>(null);

  // Sync Step with Session State
  useEffect(() => {
    // Ne rediriger que si le chargement est terminé
    if (!isPending) {
        if (!session?.user) {
            // Si on n'est pas sur une page publique (FEATURES, PRICING), on redirige vers LANDING
            if (currentStep !== Step.FEATURES && currentStep !== Step.PRICING) {
                setCurrentStep(Step.LANDING);
            }
        } else {
            // Si connecté, vérifier le profil, sauf si on est sur FEATURES ou PRICING explicitement
            if (currentStep !== Step.FEATURES && currentStep !== Step.PRICING) {
                if (profile && currentStep === Step.LANDING) {
                    setCurrentStep(Step.SEARCH);
                } else if (!profile && currentStep === Step.LANDING) {
                    setCurrentStep(Step.UPLOAD);
                }
            }
        }
    }
  }, [session, profile, isPending]);

  // Persistence Effects
  useEffect(() => {
    if (profile) {
        localStorage.setItem('jobflow_profile', JSON.stringify(profile));
    } else {
        localStorage.removeItem('jobflow_profile');
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('jobflow_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('jobflow_seen_offers', JSON.stringify(seenOfferIds));
  }, [seenOfferIds]);

  // Handlers
  const handleAuthSuccess = () => {
    window.location.reload(); 
  };

  const handleLogout = async () => {
    await authClient.signOut();
    window.location.reload();
  };

  const handleAnalysisComplete = (newProfile: CandidateProfile) => {
    setProfile(newProfile);
    setCurrentStep(Step.SEARCH);
  };

  const handleMarkAsSeen = (offerId: string) => {
    setSeenOfferIds(prev => {
        if (!prev.includes(offerId)) {
            return [...prev, offerId];
        }
        return prev;
    });
  };

  const handleSelectOffer = (offer: JobOffer) => {
    setSelectedOffer(offer);
    // Marquer comme vu si on génère une lettre
    handleMarkAsSeen(offer.id);
    setCurrentStep(Step.LETTER);
  };

  const toggleFavorite = (offer: JobOffer) => {
    setFavorites(prev => {
      const exists = prev.find(o => o.id === offer.id);
      if (exists) {
        return prev.filter(o => o.id !== offer.id);
      }
      return [...prev, offer];
    });
  };

  const goBackToSearch = () => {
    setSelectedOffer(null);
    setCurrentStep(Step.SEARCH);
  };

  const goBackToUpload = () => {
    setCurrentStep(Step.UPLOAD);
  };

  const goToFeatures = () => {
    setCurrentStep(Step.FEATURES);
  };

  const goToPricing = () => {
    setCurrentStep(Step.PRICING);
  };

  const handlePublicPageBack = () => {
    if (session?.user) {
        profile ? setCurrentStep(Step.SEARCH) : setCurrentStep(Step.UPLOAD);
    } else {
        setCurrentStep(Step.LANDING);
    }
  };

  const handlePublicPageCta = () => {
     if (session?.user) {
         profile ? setCurrentStep(Step.SEARCH) : setCurrentStep(Step.UPLOAD);
     } else {
         setAuthMode('signup');
         setIsAuthModalOpen(true);
     }
  };

  // 1. État de chargement initial (vérification de session)
  if (isPending) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 transition-colors">
              <div className="flex flex-col items-center">
                  <div className="w-8 h-8 border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Connexion sécurisée...</p>
              </div>
          </div>
      );
  }

  // 2. Si page FEATURES demandée (prioritaire, fonctionne loggué ou non)
  if (currentStep === Step.FEATURES) {
      return (
        <>
            <StepFeatures 
                onBack={handlePublicPageBack}
                onCtaClick={handlePublicPageCta}
            />
             <AuthModal 
                isOpen={isAuthModalOpen} 
                onClose={() => setIsAuthModalOpen(false)} 
                defaultMode={authMode}
                onSuccess={handleAuthSuccess}
            />
        </>
      );
  }

  // 3. Si page PRICING demandée
  if (currentStep === Step.PRICING) {
      return (
        <>
            <StepPricing 
                onBack={handlePublicPageBack}
                onCtaClick={handlePublicPageCta}
            />
             <AuthModal 
                isOpen={isAuthModalOpen} 
                onClose={() => setIsAuthModalOpen(false)} 
                defaultMode={authMode}
                onSuccess={handleAuthSuccess}
            />
        </>
      );
  }

  // 4. Si pas de session, afficher Landing Page
  if (!session?.user) {
      return (
        <>
            <LandingPage 
                onLoginClick={() => { setAuthMode('signin'); setIsAuthModalOpen(true); }}
                onRegisterClick={() => { setAuthMode('signup'); setIsAuthModalOpen(true); }}
                onFeaturesClick={goToFeatures}
                onPricingClick={goToPricing}
            />
            <AuthModal 
                isOpen={isAuthModalOpen} 
                onClose={() => setIsAuthModalOpen(false)} 
                defaultMode={authMode}
                onSuccess={handleAuthSuccess}
            />
        </>
      );
  }

  // 5. Application principale (Connecté)
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col font-sans transition-colors duration-200">
      {/* Header (App Header) */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30 shadow-sm transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-3 cursor-pointer"
            onClick={() => profile ? setCurrentStep(Step.SEARCH) : setCurrentStep(Step.UPLOAD)}
          >
            <div className="bg-indigo-600 text-white p-2 rounded-lg shadow-sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight hidden sm:block">JobFlow AI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
              {profile && (
                  <nav className="flex items-center space-x-1 sm:space-x-2 text-sm font-medium bg-gray-50 dark:bg-gray-700 p-1 rounded-lg border border-gray-100 dark:border-gray-600">
                     <button 
                        onClick={() => setCurrentStep(Step.SEARCH)}
                        className={`px-3 py-1.5 rounded-md transition-all ${currentStep === Step.SEARCH ? 'bg-white dark:bg-gray-800 text-indigo-700 dark:text-indigo-400 shadow-sm' : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`}
                     >
                        Offres
                     </button>
                     <button 
                        onClick={() => setCurrentStep(Step.FAVORITES)}
                        className={`px-3 py-1.5 rounded-md transition-all flex items-center ${currentStep === Step.FAVORITES ? 'bg-white dark:bg-gray-800 text-pink-600 dark:text-pink-400 shadow-sm' : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`}
                     >
                        <span className="mr-1.5">Favoris</span>
                        {favorites.length > 0 && (
                            <span className="bg-pink-100 text-pink-600 dark:bg-pink-900 dark:text-pink-300 text-xs py-0.5 px-1.5 rounded-full font-bold">
                                {favorites.length}
                            </span>
                        )}
                     </button>
                  </nav>
              )}
              
              {/* User Dropdown / Logout */}
              <div className="flex items-center space-x-3 pl-3 border-l border-gray-200 dark:border-gray-700">
                 <div className="hidden md:flex flex-col text-right">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{session.user.name}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Candidat</span>
                 </div>
                 {/* Support 'image' (standard) et 'avatar' (legacy) */}
                 {session.user.image || session.user.avatar ? (
                     <img src={session.user.image || session.user.avatar} alt="Profile" className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600" />
                 ) : (
                     <div className="w-9 h-9 bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full flex items-center justify-center font-bold">
                         {session.user.name.charAt(0).toUpperCase()}
                     </div>
                 )}
                 <button onClick={handleLogout} className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1" title="Se déconnecter">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                 </button>
              </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        
        {/* Step 1: Upload */}
        {currentStep === Step.UPLOAD && (
          <div className="animate-fade-in">
             <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
                  Bonjour <span className="text-indigo-600 dark:text-indigo-400">{session.user.name}</span>, <br/>
                  commençons par votre CV.
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
                    Téléversez votre document pour que l'IA personnalise votre recherche d'emploi.
                </p>
             </div>
             <StepUpload onAnalysisComplete={handleAnalysisComplete} />
          </div>
        )}

        {/* Step 2: Search */}
        {currentStep === Step.SEARCH && profile && (
          <div className="animate-fade-in">
             <div className="mb-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm p-6 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors">
                <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Profil détecté : <span className="text-indigo-600 dark:text-indigo-400">{profile.jobTitle}</span></h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{profile.name} • {profile.location} • {profile.experienceYears}</p>
                </div>
                <button onClick={goBackToUpload} className="text-sm font-medium text-gray-500 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-gray-200 dark:border-gray-600 hover:border-indigo-200 dark:hover:border-indigo-900 bg-gray-50 dark:bg-gray-700 hover:bg-white dark:hover:bg-gray-600 px-4 py-2 rounded-lg">
                    Modifier le CV
                </button>
             </div>
             <StepJobSearch 
                profile={profile} 
                onSelectOffer={handleSelectOffer}
                onBack={goBackToUpload}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                seenOfferIds={seenOfferIds}
                onMarkAsSeen={handleMarkAsSeen}
             />
          </div>
        )}

        {/* Step: Favorites */}
        {currentStep === Step.FAVORITES && profile && (
            <div className="animate-fade-in">
                <StepFavorites
                    favorites={favorites}
                    onSelectOffer={handleSelectOffer}
                    onToggleFavorite={toggleFavorite}
                />
            </div>
        )}

        {/* Step 3: Letter */}
        {currentStep === Step.LETTER && profile && selectedOffer && (
           <div className="animate-fade-in">
             <StepCoverLetter 
                profile={profile} 
                offer={selectedOffer} 
                onBack={goBackToSearch} 
             />
           </div>
        )}

      </main>

      <ChatBot profile={profile || undefined} />

    </div>
  );
};

export default App;