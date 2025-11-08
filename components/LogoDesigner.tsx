import React, { useState } from 'react';
import { generateLogoPrompt, generateImages } from '../services/geminiService';
import { SparklesIcon, Spinner, DownloadIcon } from './common/Icons';
import PromptSuggestions from './common/PromptSuggestions';
import { PROMPT_SUGGESTIONS } from '../constants';

const LogoDesigner: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (p: string) => {
    if (!p.trim()) return;
    setIsLoading(true);
    setError(null);
    setImageUrls([]);
    try {
      // 1. Generate a detailed prompt for the logo
      const detailedPrompt = await generateLogoPrompt(p);
      console.log("Generated detailed prompt:", detailedPrompt);

      // 2. Generate 4 image variations based on the detailed prompt
      const urls = await generateImages(detailedPrompt, 4);
      setImageUrls(urls);
    } catch (err) {
      setError('Failed to generate logos. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h2 className="text-3xl font-bold mb-2">Logo Designer</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Describe your brand, and we'll generate professional logo concepts for you.</p>
      
      <div className="flex items-center space-x-2 mb-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A coffee shop called 'The Daily Grind' with a rustic, mountainous theme"
          className="flex-1 p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
          rows={2}
          disabled={isLoading}
        />
        <button
          onClick={() => handleGenerate(prompt)}
          disabled={isLoading || !prompt.trim()}
          className="p-3 h-full bg-indigo-600 rounded-lg font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? <Spinner className="w-6 h-6" /> : <SparklesIcon className="w-6 h-6" />}
          <span className="ml-2 hidden sm:inline">Generate</span>
        </button>
      </div>

      <PromptSuggestions suggestions={PROMPT_SUGGESTIONS['logo-designer']} onSelect={(p) => {
        setPrompt(p);
        handleGenerate(p);
      }}/>
      
      <div className="mt-8">
        {isLoading && (
          <div className="flex justify-center items-center p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <Spinner className="w-10 h-10 text-indigo-500" />
            <p className="ml-4">Designing your logos...</p>
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {imageUrls.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {imageUrls.map((url, index) => (
              <div key={index} className="relative group">
                <img src={url} alt={`Logo concept ${index + 1}`} className="rounded-lg shadow-lg w-full" />
                <a
                  href={url}
                  download={`ai-logo-${index + 1}-${Date.now()}.jpg`}
                  className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Download Logo"
                >
                  <DownloadIcon className="w-6 h-6" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LogoDesigner;
