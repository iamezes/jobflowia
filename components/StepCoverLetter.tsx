import React, { useState, useEffect } from 'react';
import { generateCoverLetter } from '../services/geminiService';
import { CandidateProfile, JobOffer, Tone } from '../types';

interface Props {
  profile: CandidateProfile;
  offer: JobOffer;
  onBack: () => void;
}

const StepCoverLetter: React.FC<Props> = ({ profile, offer, onBack }) => {
  const [tone, setTone] = useState<Tone>(Tone.PROFESSIONAL);
  const [letter, setLetter] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Generate on mount or tone change
  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tone]); // Regenerate when tone changes

  const handleGenerate = async () => {
    setIsGenerating(true);
    setLetter("");
    try {
      const result = await generateCoverLetter(profile, offer, tone);
      setLetter(result);
    } catch (error) {
      setLetter("Erreur lors de la génération. Veuillez réessayer.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = () => {
    // Simple client-side print trick
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`
            <html>
                <head>
                    <title>Lettre de Motivation - ${profile.name}</title>
                    <style>
                        body { font-family: 'Times New Roman', serif; padding: 40px; line-height: 1.6; max-width: 800px; margin: 0 auto; color: #111827; }
                        p { margin-bottom: 15px; }
                        pre { white-space: pre-wrap; font-family: inherit; }
                    </style>
                </head>
                <body>
                    <pre>${letter}</pre>
                    <script>
                        window.onload = function() { window.print(); }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <button onClick={onBack} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center mb-6 font-medium transition-colors">
        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Retour aux offres
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls */}
        <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
                <h3 className="font-bold text-gray-900 dark:text-white mb-5">Configuration de la lettre</h3>
                
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Ton souhaité</label>
                    <div className="space-y-2.5">
                        {Object.values(Tone).map((t) => (
                            <button
                                key={t}
                                onClick={() => !isGenerating && setTone(t)}
                                className={`w-full text-left px-4 py-3 rounded-lg border flex items-center justify-between transition-all duration-200 ${
                                    tone === t 
                                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold shadow-sm' 
                                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                                disabled={isGenerating}
                            >
                                <span>{t}</span>
                                {tone === t && (
                                    <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="pt-5 border-t border-gray-100 dark:border-gray-700">
                     <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Offre Ciblée</p>
                     <p className="font-medium text-gray-900 dark:text-white text-sm">{offer.title}</p>
                     <p className="text-indigo-600 dark:text-indigo-400 text-sm mt-0.5">{offer.company}</p>
                </div>
            </div>
        </div>

        {/* Editor / Preview */}
        <div className="lg:col-span-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col h-[700px] relative overflow-hidden transition-colors">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-700/50">
                    <h3 className="font-bold text-gray-700 dark:text-gray-200 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        Aperçu du document
                    </h3>
                    <div className="flex space-x-3">
                        <button 
                            onClick={handleCopy}
                            className="text-sm px-4 py-2 rounded-lg bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-500 hover:text-indigo-600 dark:hover:text-white transition-colors shadow-sm"
                        >
                            {copied ? 'Copié !' : 'Copier le texte'}
                        </button>
                        <button 
                            onClick={handleExportPDF}
                            className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                        >
                            Exporter PDF
                        </button>
                    </div>
                </div>
                
                <div className="flex-1 p-8 overflow-y-auto bg-gray-50/30 dark:bg-gray-900/50">
                     {isGenerating && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 dark:bg-gray-800/90 z-20 backdrop-blur-sm transition-opacity">
                             <div className="w-12 h-12 border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                            <span className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Rédaction en cours par l'IA...</span>
                        </div>
                    )}
                    
                    <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 min-h-full p-8 sm:p-12 mx-auto max-w-3xl">
                        <textarea 
                            className="w-full h-full resize-none outline-none text-gray-800 dark:text-gray-200 leading-relaxed font-serif text-lg bg-transparent"
                            value={letter}
                            onChange={(e) => setLetter(e.target.value)}
                            placeholder="Votre lettre apparaîtra ici..."
                            style={{ minHeight: '500px' }}
                        />
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default StepCoverLetter;