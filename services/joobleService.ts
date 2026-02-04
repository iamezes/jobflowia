import { JobOffer } from "../types";

const API_KEY = process.env.JOOBLE_API_KEY || 'ec149c00-b1f3-48b3-8c22-60e3201c4ac5';
const BASE_URL = 'https://jooble.org/api/';

interface JoobleJob {
    id: string;
    title: string;
    location: string;
    snippet: string;
    salary: string;
    source: string;
    type: string;
    link: string;
    company: string;
    updated: string;
}

interface JoobleResponse {
    totalCount: number;
    jobs: JoobleJob[];
}

/**
 * Service pour l'API Jooble REST
 * Implémente POST, Timeout, et Normalisation
 */
export const fetchJoobleJobs = async (
    keywords: string,
    location: string,
    page: number = 1
): Promise<JobOffer[]> => {

    // 1. URL Construction
    const url = `${BASE_URL}${API_KEY}`;

    // 2. Body Construction
    const body = {
        keywords: keywords,
        location: location,
        page: page,
        resultonpage: 15
    };

    // 3. Timeout Controller (5000ms)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Jooble API Error: ${response.status} ${response.statusText}`);
        }

        const data: JoobleResponse = await response.json();

        if (!data.jobs || data.jobs.length === 0) {
            return [];
        }

        // 4. Normalisation
        return data.jobs.map((job) => ({
            id: String(job.id),
            title: job.title,
            company: job.company || "Non spécifié",
            location: job.location,
            date: "Récemment", // Jooble renvoie une date ISO parfois complexe, on simplifie pour la démo
            snippet: job.snippet.replace(/<\/?[^>]+(>|$)/g, ""), // Clean HTML tags
            description: job.snippet,
            link: job.link,
            salary: job.salary || undefined,
            source: 'jooble'
        }));

    } catch (error: any) {
        if (error.name === 'AbortError') {
            console.error("Jooble API Request timed out");
        } else {
            console.error("Error fetching Jooble jobs:", error);
        }
        return [];
    }
};