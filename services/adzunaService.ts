import { JobOffer } from "../types";

// Configuration des clés API Adzuna
// Nous utilisons les clés fournies avec une priorité sur les variables d'environnement pour cet environnement de démo.
const APP_ID = process.env.ADZUNA_APP_ID || '3d0689e7';
const APP_KEY = process.env.ADZUNA_APP_KEY || 'a9710aab71cf45dc1043ab466693bec3';

const BASE_URL = 'https://api.adzuna.com/v1/api/jobs';
const COUNTRY = 'fr'; // Ciblage France

/**
 * Mappe les types de contrats de l'UI vers les paramètres API Adzuna
 */
const mapContractType = (type: string): string[] | undefined => {
    switch (type) {
        case 'CDI': return ['permanent'];
        case 'CDD': return ['contract'];
        default: return undefined;
    }
};

/**
 * Formate la date ISO d'Adzuna en format lisible "Il y a X jours"
 */
const formatAdzunaDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Hier";
    return `Il y a ${diffDays} jours`;
};

/**
 * Service Backend simulé pour l'appel API
 */
export const fetchAdzunaJobs = async (
    what: string, 
    where: string, 
    contractType?: string,
    distance?: number
): Promise<JobOffer[]> => {
    
    // Vérification de sécurité
    if (!APP_ID || !APP_KEY) {
        console.error("Adzuna API Keys are missing! Please check services/adzunaService.ts");
        return [];
    }

    // Gestion intelligente des filtres "Stage" / "Alternance" / "Freelance" dans la requête texte
    let searchQuery = what;
    if (contractType === 'Stage' || contractType === 'Alternance' || contractType === 'Freelance') {
        searchQuery += ` ${contractType}`;
    }

    // Construction de l'URL
    // Note: Pour la pagination, on commence à la page 1
    const page = 1;
    let url = `${BASE_URL}/${COUNTRY}/search/${page}?app_id=${APP_ID}&app_key=${APP_KEY}&results_per_page=15&content-type=application/json`;
    
    // Ajout des paramètres de recherche
    url += `&what=${encodeURIComponent(searchQuery)}`;
    url += `&where=${encodeURIComponent(where)}`;

    // Ajout du rayon de recherche (distance en km)
    if (distance && distance > 0) {
        url += `&distance=${distance}`;
    }

    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            console.error(`Adzuna API returned status: ${response.status}`);
            throw new Error(`Adzuna API Error: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.results) {
            console.warn("Adzuna API returned no results array", data);
            return [];
        }
        
        // Mapping des résultats Adzuna vers notre format JobOffer interne
        return data.results.map((item: any) => {
            const cleanDescription = item.description.replace(/<\/?[^>]+(>|$)/g, "");
            
            return {
                id: String(item.id),
                title: item.title.replace(/<\/?[^>]+(>|$)/g, ""), // Nettoyage des balises HTML
                company: item.company?.display_name || "Entreprise confidentielle",
                location: item.location?.display_name || where,
                date: formatAdzunaDate(item.created),
                snippet: cleanDescription.substring(0, 180) + "...",
                description: cleanDescription, // Texte complet
                link: item.redirect_url,
                salary: item.salary_min ? `${Math.round(item.salary_min)}€` : undefined,
                source: 'adzuna'
            };
        });

    } catch (error) {
        console.error("Erreur lors de l'appel Adzuna:", error);
        return [];
    }
};