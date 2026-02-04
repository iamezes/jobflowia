import { GoogleGenAI, Type } from "@google/genai";
import { CandidateProfile, JobOffer, Tone } from "../types";
import { fetchAdzunaJobs } from "./adzunaService";
import { fetchJoobleJobs } from "./joobleService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to clean JSON string if markdown code blocks are present
const cleanJson = (text: string): string => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

/**
 * 1. Analyze CV using gemini-3-flash-preview
 * Supports PDF/Word via base64
 */
export const analyzeCV = async (base64Data: string, mimeType: string): Promise<CandidateProfile> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: `Analyse ce CV et extrait les informations suivantes au format JSON :
            - name (string)
            - jobTitle (string : le poste recherché ou actuel)
            - skills (array of strings)
            - experienceYears (string : estimation globale)
            - location (string : ville/région)
            - summary (string : court résumé du profil)
            
            Si une information est manquante, met "Non spécifié".`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            jobTitle: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            experienceYears: { type: Type.STRING },
            location: { type: Type.STRING },
            summary: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error analyzing CV:", error);
    throw new Error("Impossible d'analyser le CV. Veuillez réessayer.");
  }
};

/**
 * 2. Search Jobs (Backend Logic Orchestrator)
 * Aggregates results from Adzuna AND Jooble APIs
 */
export const searchJobs = async (
    profile: CandidateProfile, 
    filterLocation?: string, 
    filterContractType?: string,
    filterDistance?: number
): Promise<JobOffer[]> => {
  try {
    const what = profile.jobTitle || "Développeur";
    const where = filterLocation || profile.location || "France";
    const contract = filterContractType && filterContractType !== 'Tous' ? filterContractType : undefined;
    
    // Execute both API calls in parallel
    const [adzunaOffers, joobleOffers] = await Promise.all([
        fetchAdzunaJobs(what, where, contract, filterDistance),
        fetchJoobleJobs(what, where, 1)
    ]);

    // Merge and shuffle slightly to mix sources (simple interleave)
    const combinedOffers = [...adzunaOffers, ...joobleOffers];
    
    // Simple deduplication based on ID if collisions occur (unlikely between different APIs but good practice)
    const uniqueOffers = Array.from(new Map(combinedOffers.map(item => [item.id, item])).values());

    return uniqueOffers;
  } catch (error) {
    console.error("Error searching jobs:", error);
    // If one fails, we might still want to return empty or cached, but here we throw
    throw new Error("Erreur lors de la recherche d'emploi.");
  }
};

/**
 * 3. Generate Cover Letter using gemini-3-pro-preview
 */
export const generateCoverLetter = async (
  profile: CandidateProfile,
  offer: JobOffer,
  tone: Tone
): Promise<string> => {
  try {
    const prompt = `
      Tu es un expert en recrutement. Rédige une lettre de motivation pour ce candidat.
      
      PROFIL CANDIDAT:
      Nom: ${profile.name}
      Poste: ${profile.jobTitle}
      Compétences: ${profile.skills.join(', ')}
      Expérience: ${profile.experienceYears}
      
      OFFRE D'EMPLOI CIBLÉE:
      Poste: ${offer.title}
      Entreprise: ${offer.company}
      Lieu: ${offer.location}
      Détails: ${offer.snippet}
      
      CONSIGNE:
      Ton: ${tone}
      La lettre doit être bien structurée, convaincante, sans fautes d'orthographe, et adaptée au marché français.
      Ne mets pas de placeholders [Entre crochets], remplis les informations avec ce que tu sais ou tourne les phrases intelligemment.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    return response.text || "Erreur de génération.";
  } catch (error) {
    console.error("Error generating letter:", error);
    throw new Error("Impossible de générer la lettre.");
  }
};

/**
 * 4. Get Map Location using gemini-2.5-flash with Google Maps Grounding
 */
export const getCompanyLocation = async (company: string, location: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Where is the company "${company}" located in "${location}"? Return the map link.`,
      config: {
        tools: [{ googleMaps: {} }]
      }
    });

    // Extract map URI from grounding chunks
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      for (const chunk of chunks) {
        if (chunk.web?.uri && chunk.web.uri.includes('google.com/maps')) {
            return chunk.web.uri;
        }
      }
    }
    
    // If structured chunk extraction is complex, sometimes the model puts it in text
    // But for 2.5 flash maps tool, metadata is best.
    return null;
  } catch (error) {
    console.error("Maps error:", error);
    return null;
  }
};

/**
 * 5. Chat Bot using gemini-3-pro-preview
 */
export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string, context?: string) => {
    try {
        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            history: [
                {
                    role: 'user',
                    parts: [{ text: `System Context: You are a helpful career assistant integrated into the 'JobFlow AI' app. 
                    The user's current profile context is: ${context || 'Not yet uploaded'}. 
                    Answer questions about job search, resume improvement, and interview tips.` }]
                },
                {
                    role: 'model',
                    parts: [{ text: "Understood. I am ready to help with career advice."}]
                },
                ...history
            ]
        });

        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (error) {
        console.error("Chat error", error);
        return "Désolé, je rencontre des difficultés pour répondre pour le moment.";
    }
}