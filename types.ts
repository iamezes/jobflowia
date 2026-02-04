export interface User {
  id: string;
  email: string;
  name: string;
  image?: string; // Standard Better-Auth
  avatar?: string; // Compatibilité
}

export interface CandidateProfile {
  name: string;
  jobTitle: string;
  skills: string[];
  experienceYears: string;
  location: string;
  summary: string;
}

export interface JobOffer {
  id: string;
  title: string;
  company: string;
  location: string;
  date?: string;
  snippet: string;
  description?: string; // Description complète
  link?: string;
  contractType?: string;
  salary?: string;
  source?: string; // 'jooble' | 'adzuna'
}

export interface GeneratedLetter {
  text: string;
  jobId: string;
  tone?: Tone;
}

export enum Step {
  LANDING = 'LANDING',
  FEATURES = 'FEATURES',
  PRICING = 'PRICING',
  UPLOAD = 'UPLOAD',
  SEARCH = 'SEARCH',
  LETTER = 'LETTER',
  FAVORITES = 'FAVORITES',
}

export enum Tone {
  FORMAL = 'Formel',
  PROFESSIONAL = 'Professionnel',
  DYNAMIC = 'Dynamique',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}