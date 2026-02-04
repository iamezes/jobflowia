import React, { useState, useEffect, useMemo } from 'react';
import { searchJobs, getCompanyLocation } from '../services/geminiService';
import { CandidateProfile, JobOffer } from '../types';

interface Props {
  profile: CandidateProfile;
  onSelectOffer: (offer: JobOffer) => void;
  onBack: () => void;
  favorites: JobOffer[];
  onToggleFavorite: (offer: JobOffer) => void;
  seenOfferIds: string[];
  onMarkAsSeen: (offerId: string) => void;
}

type SortOption = 'relevance' | 'date' | 'location';

const StepJobSearch: React.FC<Props> = ({ 
    profile, 
    onSelectOffer, 
    onBack, 
    favorites, 
    onToggleFavorite,
    seenOfferIds,
    onMarkAsSeen
}) => {
  const [offers, setOffers] = useState<JobOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationFilter, setLocationFilter] = useState(profile.location || "");
  const [distanceFilter, setDistanceFilter] = useState<number>(10);
  const [contractTypeFilter, setContractTypeFilter] = useState("Tous");
  const [mapLinks, setMapLinks] = useState<Record<string, string | null>>({});
  const [loadingMap, setLoadingMap] = useState<string | null>(null);
  
  // Sorting state
  const [sortBy, setSortBy] = useState<SortOption>('relevance');

  // Expanded offers state
  const [expandedOfferIds, setExpandedOfferIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Initial search
    handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    setExpandedOfferIds(new Set()); // Collapse all on new search
    try {
      const results = await searchJobs(profile, locationFilter, contractTypeFilter, distanceFilter);
      setOffers(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowMap = async (offerId: string, company: string, location: string) => {
    if (mapLinks[offerId]) {
        window.open(mapLinks[offerId]!, '_blank');
        return;
    }

    setLoadingMap(offerId);
    const link = await getCompanyLocation(company, location);
    setLoadingMap(null);

    if (link) {
        setMapLinks(prev => ({ ...prev, [offerId]: link }));
        window.open(link, '_blank');
    } else {
        alert("Emplacement précis non trouvé sur la carte.");
    }
  };

  const handleApply = (offer: JobOffer) => {
    onMarkAsSeen(offer.id);
    if (offer.link) {
        window.open(offer.link, '_blank');
    }
  };

  const toggleDetails = (offerId: string) => {
    const newSet = new Set(expandedOfferIds);
    if (newSet.has(offerId)) {
        newSet.delete(offerId);
    } else {
        newSet.add(offerId);
        onMarkAsSeen(offerId); // Reading details counts as seeing the offer
    }
    setExpandedOfferIds(newSet);
  };

  const isFavorite = (offerId: string) => favorites.some(fav => fav.id === offerId);
  const isSeen = (offerId: string) => seenOfferIds.includes(offerId);
  const isExpanded = (offerId: string) => expandedOfferIds.has(offerId);

  // Helper to approximate days ago for sorting
  const parseRelativeDate = (dateStr?: string): number => {
      if (!dateStr) return 999; // Unknown dates go to bottom
      const s = dateStr.toLowerCase();
      
      // Handle standard "Today" / "Yesterday"
      if (s.includes("aujourd") || s.includes("today")) return 0;
      if (s.includes("hier") || s.includes("yesterday")) return 1;

      // Extract number
      const match = s.match(/(\d+)/);
      const val = match ? parseInt(match[0], 10) : 0;
      
      if (s.includes("heure") || s.includes("hour")) return 0.5; // less than a day
      if (s.includes("jour") || s.includes("day")) return val;
      if (s.includes("semaine") || s.includes("week")) return val * 7;
      if (s.includes("mois") || s.includes("month")) return val * 30;
      
      return 999;
  };

  const sortedOffers = useMemo(() => {
      const sorted = [...offers];
      if (sortBy === 'location') {
          sorted.sort((a, b) => a.location.localeCompare(b.location));
      } else if (sortBy === 'date') {
          sorted.sort((a, b) => {
              const daysA = parseRelativeDate(a.date);
              const daysB = parseRelativeDate(b.date);
              return daysA - daysB; // Ascending days ago (0 = today = first)
          });
      }
      // 'relevance' keeps original order
      return sorted;
  }, [offers, sortBy]);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center transition-colors font-medium">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Retour
        </button>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Offres pour <span className="text-indigo-600 dark:text-indigo-400">{profile.jobTitle}</span></h2>
      </div>

      {/* Filters & Sorting */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8 transition-colors">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            
            {/* Location Filter */}
            <div className="md:col-span-4 w-full">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Localisation</label>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10">
                        <svg className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <input 
                        type="text" 
                        value={locationFilter}
                        onChange={(e) => setLocationFilter(e.target.value)}
                        className="w-full pl-11 h-12 border border-gray-300 dark:border-gray-600 rounded-xl px-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition-all shadow-sm"
                        placeholder="Ex: Paris, Lyon..."
                    />
                </div>
            </div>

            {/* Radius Filter - Visual Segmented Control */}
             <div className="md:col-span-3 w-full">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Rayon <span className="text-gray-400 font-normal text-xs ml-1">(Km)</span>
                </label>
                <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-xl h-12 items-stretch border border-gray-200 dark:border-gray-600">
                    {[0, 10, 30, 50, 100].map((dist) => {
                        const isSelected = distanceFilter === dist;
                        return (
                            <button
                                key={dist}
                                onClick={() => setDistanceFilter(dist)}
                                className={`flex-1 text-xs font-medium rounded-lg transition-all duration-200 flex items-center justify-center ${
                                    isSelected 
                                    ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-black/5' 
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/50 dark:hover:bg-gray-600/50'
                                }`}
                                title={dist === 0 ? "Ville exacte" : `+${dist} km autour`}
                            >
                                {dist === 0 ? '0' : `+${dist}`}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Contract Type Filter */}
            <div className="md:col-span-3 w-full">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Type de contrat</label>
                <div className="relative">
                    <select
                        value={contractTypeFilter}
                        onChange={(e) => setContractTypeFilter(e.target.value)}
                        className="w-full h-12 appearance-none border border-gray-300 dark:border-gray-600 rounded-xl px-4 pr-10 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition-all shadow-sm cursor-pointer"
                    >
                        <option value="Tous">Tous</option>
                        <option value="CDI">CDI</option>
                        <option value="CDD">CDD</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Alternance">Alternance</option>
                        <option value="Stage">Stage</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            </div>

            {/* Action Button */}
            <div className="md:col-span-2 w-full">
                <button 
                    onClick={handleSearch}
                    disabled={loading}
                    className="w-full h-12 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg active:scale-95 flex justify-center items-center"
                >
                    {loading ? (
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                        <div className="flex items-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            <span>Rechercher</span>
                        </div>
                    )}
                </button>
            </div>
        </div>

        {/* Secondary Sort Row */}
        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <span className="text-xs text-gray-400 dark:text-gray-500">
                {sortedOffers.length} résultats trouvés
            </span>
            <div className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-700/50 px-3 py-1.5 rounded-lg border border-gray-100 dark:border-gray-600">
                 <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Trier par</label>
                 <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none bg-transparent font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 focus:outline-none text-sm cursor-pointer pr-5 bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%236b7280%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:0.6em] bg-no-repeat bg-right"
                >
                    <option value="relevance">Pertinence</option>
                    <option value="date">Date (récent)</option>
                    <option value="location">Localisation (A-Z)</option>
                </select>
            </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-5">
            {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm animate-pulse">
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-3"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-5"></div>
                    <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                </div>
            ))}
        </div>
      ) : sortedOffers.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-12 text-center">
             <div className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-4">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Aucune offre trouvée</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Essayez d'élargir votre recherche ou de modifier la localisation.</p>
        </div>
      ) : (
        <div className="grid gap-5">
            {sortedOffers.map((offer) => {
                const seen = isSeen(offer.id);
                const expanded = isExpanded(offer.id);

                return (
                <div 
                    key={offer.id} 
                    className={`p-6 rounded-xl border transition-all duration-200 group relative
                        ${seen 
                            ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700' 
                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-900'
                        }`}
                >
                    <div className="flex justify-between items-start mb-3">
                        <div className="pr-4">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                <h3 className={`text-xl font-bold transition-colors ${seen ? 'text-gray-700 dark:text-gray-400' : 'text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400'}`}>
                                    {offer.title}
                                </h3>
                                {seen && (
                                    <span className="bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide flex items-center">
                                        <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        Vue
                                    </span>
                                )}
                            </div>
                            <div className="text-indigo-600 dark:text-indigo-400 font-medium text-sm flex items-center flex-wrap gap-2">
                                <span>{offer.company} • {offer.location}</span>
                                {offer.source && (
                                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                                        offer.source === 'jooble' 
                                            ? 'text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-900/50' 
                                            : 'text-green-600 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-900/50'
                                    }`}>
                                        via {offer.source}
                                    </span>
                                )}
                            </div>
                            {offer.date && (
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center bg-gray-100 dark:bg-gray-700 w-fit px-2 py-1 rounded">
                                    <svg className="w-3 h-3 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Publié : {offer.date}
                                </div>
                            )}
                        </div>
                        <div className="flex space-x-2 flex-shrink-0">
                             {/* Favorites Button */}
                             <button
                                onClick={() => onToggleFavorite(offer)}
                                className={`p-2.5 rounded-lg transition-colors border border-transparent ${
                                    isFavorite(offer.id) 
                                    ? 'text-pink-500 bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/40 border-pink-100 dark:border-pink-900/50' 
                                    : 'text-gray-300 dark:text-gray-600 hover:text-pink-500 hover:bg-pink-50 dark:hover:bg-pink-900/20'
                                }`}
                                title={isFavorite(offer.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                             >
                                <svg className="w-5 h-5" fill={isFavorite(offer.id) ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                             </button>

                             <button 
                                onClick={() => handleShowMap(offer.id, offer.company, offer.location)}
                                className="p-2.5 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors border border-transparent hover:border-green-100 dark:hover:border-green-900/30"
                                title="Voir sur la carte (Google Maps)"
                            >
                                {loadingMap === offer.id ? (
                                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                )}
                            </button>
                        </div>
                    </div>
                    
                    {/* Content Section */}
                    <div className="mb-5">
                        <div className={`text-sm leading-relaxed ${seen ? 'text-gray-500 dark:text-gray-500' : 'text-gray-600 dark:text-gray-300'}`}>
                            {expanded ? (
                                <span className="whitespace-pre-line animate-fade-in">{offer.description || offer.snippet}</span>
                            ) : (
                                <span>{offer.snippet}</span>
                            )}
                        </div>
                        
                        <button 
                            onClick={() => toggleDetails(offer.id)}
                            className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center focus:outline-none"
                        >
                            {expanded ? (
                                <>
                                    Voir moins
                                    <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                                </>
                            ) : (
                                <>
                                    Voir détails
                                    <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </>
                            )}
                        </button>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Generer Lettre */}
                        <button 
                            onClick={() => onSelectOffer(offer)}
                            className="flex-1 bg-gray-900 dark:bg-gray-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors shadow-sm flex items-center justify-center border border-transparent"
                        >
                            Générer Lettre
                        </button>
                        
                        {/* Postuler Button (Enhanced) */}
                        {offer.link && (
                            <button
                                onClick={() => handleApply(offer)}
                                className="sm:w-auto bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:from-indigo-700 hover:to-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center group-hover:scale-[1.02]"
                            >
                                <span>Postuler</span>
                                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                            </button>
                        )}
                    </div>
                </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StepJobSearch;