import React, { useState } from 'react';
import { analyzeCV } from '../services/geminiService';
import { CandidateProfile } from '../types';

interface Props {
  onAnalysisComplete: (profile: CandidateProfile) => void;
}

const StepUpload: React.FC<Props> = ({ onAnalysisComplete }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (file.type !== 'application/pdf' && !file.type.includes('word') && file.type !== 'text/plain') {
        setError("Format non supporté. Veuillez utiliser PDF, Word ou Texte.");
        return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Remove data URL prefix
        const base64Content = base64String.split(',')[1];
        
        try {
            const profile = await analyzeCV(base64Content, file.type);
            onAnalysisComplete(profile);
        } catch (err) {
            setError("Erreur lors de l'analyse IA. Assurez-vous que le document est lisible.");
        } finally {
            setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Erreur de lecture du fichier.");
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 text-center transition-colors">
      <div className="mb-8">
        <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-indigo-100 dark:border-indigo-800">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Analysez votre CV</h2>
        <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
          Téléversez votre CV (PDF, Word) pour que notre IA identifie votre profil et trouve les meilleures opportunités.
        </p>
      </div>

      <div className="relative group">
        <input
          type="file"
          id="cv-upload"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading}
        />
        <label
          htmlFor="cv-upload"
          className={`block w-full py-8 px-6 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300
            ${isUploading ? 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 cursor-wait' : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 group-hover:scale-[1.01]'}`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center space-y-3 text-gray-500 dark:text-gray-400">
              <svg className="animate-spin h-6 w-6 text-indigo-600 dark:text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="font-medium">Analyse intelligente en cours...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-lg mb-1">Cliquez pour choisir un fichier</span>
                <span className="text-gray-400 dark:text-gray-500 text-sm">ou glissez-déposez ici</span>
            </div>
          )}
        </label>
      </div>
      
      {error && (
        <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm border border-red-100 dark:border-red-900/30 flex items-center justify-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {error}
        </div>
      )}
    </div>
  );
};

export default StepUpload;