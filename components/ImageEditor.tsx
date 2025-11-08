import React, { useState, useRef, useCallback } from 'react';
import { editImage } from '../services/geminiService';
import { PencilIcon, Spinner, DownloadIcon, UploadIcon, SparklesIcon, ArrowUturnLeftIcon, ArrowUturnRightIcon } from './common/Icons';
import PromptSuggestions from './common/PromptSuggestions';
import { PROMPT_SUGGESTIONS } from '../constants';

interface ImageState {
  url: string;
  data: string;
  mimeType: string;
}

const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState<ImageState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<'edit' | 'enhance' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentImage = history[historyIndex];

  const updateHistory = useCallback((newImage: ImageState) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newImage);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        const initialImage = { url: URL.createObjectURL(file), data: base64String, mimeType: file.type };
        setHistory([initialImage]);
        setHistoryIndex(0);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleImageModification = async (modificationPrompt: string, action: 'edit' | 'enhance') => {
    if (!modificationPrompt.trim() || !currentImage) return;
    setIsLoading(true);
    setLoadingAction(action);
    setError(null);
    try {
      const url = await editImage(modificationPrompt, { data: currentImage.data, mimeType: currentImage.mimeType });
      
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          updateHistory({ url, data: base64String, mimeType: blob.type });
      };
      reader.readAsDataURL(blob);

    } catch (err) {
      setError('Failed to modify image. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold mb-2">Image Editor</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Upload an image and edit it with text instructions. Undo/Redo your changes.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-96">
          {currentImage ? (
            <img src={currentImage.url} alt="Current" className="max-h-full max-w-full rounded-md" />
          ) : (
             <>
              <UploadIcon className="w-12 h-12 text-gray-400" />
              <p className="mt-2 text-gray-500">Upload an image to start editing</p>
              <button onClick={() => fileInputRef.current?.click()} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                Select Image
              </button>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            </>
          )}
        </div>
        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-96 bg-gray-50 dark:bg-gray-800">
          {isLoading && (
            <div className="text-center">
              <Spinner className="w-10 h-10 text-indigo-500 mx-auto" />
              <p className="mt-2">{loadingAction === 'enhance' ? 'Enhancing your image...' : 'Applying your edits...'}</p>
            </div>
          )}
          {!isLoading && error && <p className="text-red-500">{error}</p>}
          {!isLoading && !currentImage && <p className="text-gray-500">Your edited image will appear here</p>}
          {!isLoading && currentImage && (
             <div className="relative group w-full h-full flex items-center justify-center">
              <img src={currentImage.url} alt="Edited" className="max-h-full max-w-full rounded-md" />
              <a
                href={currentImage.url}
                download={`ai-edited-image-${Date.now()}.png`}
                className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                title="Download Image"
              >
                <DownloadIcon className="w-6 h-6" />
              </a>
            </div>
          )}
        </div>
      </div>
      
      {currentImage && (
        <div className="flex justify-center items-center gap-4 mt-4">
            <button onClick={handleUndo} disabled={historyIndex <= 0 || isLoading} className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
                <ArrowUturnLeftIcon className="w-6 h-6"/>
            </button>
            <span className="text-sm text-gray-500 dark:text-gray-400">History: {historyIndex + 1} / {history.length}</span>
            <button onClick={handleRedo} disabled={historyIndex >= history.length - 1 || isLoading} className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
                <ArrowUturnRightIcon className="w-6 h-6"/>
            </button>
        </div>
      )}

      <div className="mt-6">
        <div className="flex items-center space-x-2">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Add a pair of sunglasses to the person"
            className="flex-1 p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
            rows={2}
            disabled={isLoading || !currentImage}
          />
           <button
            onClick={() => handleImageModification('Subtly enhance the lighting, clarity, and color balance of the image.', 'enhance')}
            disabled={isLoading || !currentImage}
            className="p-3 h-full bg-purple-600 rounded-lg font-semibold text-white hover:bg-purple-700 disabled:bg-purple-400 dark:disabled:bg-purple-900 disabled:cursor-not-allowed flex items-center justify-center"
            title="Enhance Image"
          >
             {isLoading && loadingAction === 'enhance' ? <Spinner className="w-6 h-6" /> : <SparklesIcon className="w-6 h-6" />}
          </button>
          <button
            onClick={() => handleImageModification(prompt, 'edit')}
            disabled={isLoading || !prompt.trim() || !currentImage}
            className="p-3 h-full bg-indigo-600 rounded-lg font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading && loadingAction === 'edit' ? <Spinner className="w-6 h-6" /> : <PencilIcon className="w-6 h-6" />}
             <span className="ml-2 hidden sm:inline">Edit</span>
          </button>
        </div>
        {currentImage && <PromptSuggestions suggestions={PROMPT_SUGGESTIONS['image-editor']} onSelect={(p) => {
          setPrompt(p);
          handleImageModification(p, 'edit');
        }}/>}
      </div>
    </div>
  );
};

export default ImageEditor;