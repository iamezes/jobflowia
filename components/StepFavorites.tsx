import React from 'react';
import { JobOffer } from '../types';

interface Props {
  favorites: JobOffer[];
  onSelectOffer: (offer: JobOffer) => void;
  onToggleFavorite: (offer: JobOffer) => void;
}

const StepFavorites: React.FC<Props> = ({ favorites, onSelectOffer, onToggleFavorite }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Mes Offres Favoris <span className="text-pink-600 dark:text-pink-400 ml-2">({favorites.length})</span>
        </h2>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-16 text-center shadow-sm transition-colors">
             <div className="mx-auto h-16 w-16 bg-pink-50 dark:bg-pink-900/20 text-pink-300 dark:text-pink-500 rounded-full flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
             </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Aucun favori pour le moment</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                Parcourez les offres et cliquez sur le cœur pour les retrouver ici et postuler plus tard.
            </p>
        </div>
      ) : (
        <div className="grid gap-5">
            {favorites.map((offer) => (
                <div key={offer.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 group relative">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{offer.title}</h3>
                            <div className="text-indigo-600 dark:text-indigo-400 font-medium text-sm mt-1">{offer.company} • {offer.location}</div>
                            {offer.date && (
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center bg-gray-100 dark:bg-gray-700 w-fit px-2 py-1 rounded">
                                    <svg className="w-3 h-3 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Détecté : {offer.date}
                                </div>
                            )}
                        </div>
                        <div className="flex space-x-2">
                             {/* Remove Favorite Button */}
                             <button
                                onClick={() => onToggleFavorite(offer)}
                                className="p-2.5 rounded-lg text-pink-500 bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/40 border border-pink-100 dark:border-pink-900/50 transition-colors"
                                title="Retirer des favoris"
                             >
                                <svg className="w-5 h-5" fill="currentColor" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                             </button>

                             {offer.link && (
                                <a 
                                    href={offer.link} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="p-2.5 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors border border-transparent hover:border-blue-100 dark:hover:border-blue-900/30"
                                    title="Voir l'offre originale"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                </a>
                            )}
                        </div>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-5 leading-relaxed">{offer.snippet}</p>
                    
                    <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4 mt-2">
                        <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Sauvegardé localement</span>
                        <button 
                            onClick={() => onSelectOffer(offer)}
                            className="bg-gray-900 dark:bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-600 dark:hover:bg-indigo-700 transition-colors shadow-sm flex items-center"
                        >
                            Générer la Lettre
                            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                        </button>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default StepFavorites;