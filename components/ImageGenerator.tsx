import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { SparklesIcon, Spinner, DownloadIcon } from './common/Icons';
import PromptSuggestions from './common/PromptSuggestions';
import { PROMPT_SUGGESTIONS } from '../constants';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (p: string) => {
    if (!p.trim()) return;
    setIsLoading(true);
    setError(null);
    setImageUrl(null);
    try {
      const url = await generateImage(p);
      setImageUrl(url);
    } catch (err) {
      setError('Failed to generate image. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-2">Image Generator</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Create stunning images from text descriptions.</p>
      
      <div className="flex items-center space-x-2 mb-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A photo of an astronaut riding a horse on the moon"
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

      <PromptSuggestions suggestions={PROMPT_SUGGESTIONS['image-generator']} onSelect={(p) => {
        setPrompt(p);
        handleGenerate(p);
      }}/>
      
      <div className="mt-8">
        {isLoading && (
          <div className="flex justify-center items-center p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <Spinner className="w-10 h-10 text-indigo-500" />
            <p className="ml-4">Generating your masterpiece...</p>
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {imageUrl && (
          <div className="relative group">
            <img src={imageUrl} alt={prompt} className="rounded-lg shadow-lg w-full" />
            <a
              href={imageUrl}
              download={`ai-image-${Date.now()}.jpg`}
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              title="Download Image"
            >
              <DownloadIcon className="w-6 h-6" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;