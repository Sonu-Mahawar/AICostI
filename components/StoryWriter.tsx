import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { generateStoryPage, generateImage } from '../services/geminiService';
import { StoryPage } from '../types';
import { SparklesIcon, Spinner, ArrowUturnLeftIcon, ArrowPathIcon, DocumentArrowDownIcon } from './common/Icons';

const StoryWriter: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [pages, setPages] = useState<StoryPage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storyContainerRef = useRef<HTMLDivElement>(null);

  // Load from localStorage on initial render
  useEffect(() => {
    try {
        const savedStory = localStorage.getItem('storyWriterProgress');
        if (savedStory) {
            const { topic: savedTopic, pages: savedPages } = JSON.parse(savedStory);
            if (savedTopic && savedPages) {
                setTopic(savedTopic);
                setPages(savedPages);
            }
        }
    } catch (e) {
        console.error("Failed to load story from localStorage", e);
    }
  }, []);

  // Save to localStorage whenever pages or topic changes
  useEffect(() => {
    if (topic || pages.length > 0) {
        const progress = JSON.stringify({ topic, pages });
        localStorage.setItem('storyWriterProgress', progress);
    } else {
        localStorage.removeItem('storyWriterProgress');
    }
  }, [topic, pages]);

  const handleStartStory = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setError(null);
    setPages([]);
    try {
      const firstPageData = await generateStoryPage(`Start a children's story about: ${topic}`);
      const imageUrl = await generateImage(firstPageData.imagePrompt);
      setPages([{ page: 1, ...firstPageData, imageUrl }]);
    } catch (err) {
      setError('Failed to start the story. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleExportToPdf = async () => {
    if (!storyContainerRef.current) return;
    setIsExporting(true);
    const storyElement = storyContainerRef.current;
    
    // Temporarily make all elements visible for capture
    const hiddenElements: HTMLElement[] = Array.from(storyElement.querySelectorAll('.export-hidden'));
    hiddenElements.forEach(el => el.style.opacity = '1');

    const canvas = await html2canvas(storyElement, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        backgroundColor: document.documentElement.classList.contains('dark') ? '#111827' : '#f9fafb',
    });

    // Restore visibility
    hiddenElements.forEach(el => el.style.opacity = '');
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
    });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save(`story-${topic.replace(/\s+/g, '-') || 'export'}.pdf`);
    setIsExporting(false);
  };

  const handleAddPage = async () => {
    if (pages.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const storySoFar = pages.map(p => p.text).join('\n\n');
      const nextPageData = await generateStoryPage(`Continue this story:\n\n${storySoFar}`);
      const newPage: StoryPage = { page: pages.length + 1, ...nextPageData, isRegenerating: true };
      setPages(prev => [...prev, newPage]);
      const imageUrl = await generateImage(nextPageData.imagePrompt);
      setPages(prev => prev.map(p => p.page === newPage.page ? { ...p, imageUrl, isRegenerating: false } : p));
    } catch (err) {
      setError('Failed to add a page. Please try again.');
      setPages(prev => prev.slice(0, -1)); // Remove the placeholder page
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateImage = async (pageNumber: number) => {
    const pageIndex = pages.findIndex(p => p.page === pageNumber);
    if (pageIndex === -1) return;
    
    setPages(prev => prev.map(p => p.page === pageNumber ? { ...p, isRegenerating: true } : p));
    try {
        const imageUrl = await generateImage(pages[pageIndex].imagePrompt);
        setPages(prev => prev.map(p => p.page === pageNumber ? { ...p, imageUrl, isRegenerating: false } : p));
    } catch(err) {
        console.error("Failed to regenerate image", err);
        setPages(prev => prev.map(p => p.page === pageNumber ? { ...p, isRegenerating: false } : p));
    }
  };
  
  const handleStartOver = () => {
    setPages([]);
    setTopic('');
    localStorage.removeItem('storyWriterProgress');
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h2 className="text-3xl font-bold mb-2">Story Writer</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Generate illustrated stories. Your progress is saved automatically.</p>

      <div className="flex items-center space-x-2 mb-8">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="What should the story be about?"
          className="flex-1 p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          disabled={isLoading || pages.length > 0}
        />
        <button
          onClick={pages.length === 0 ? handleStartStory : handleAddPage}
          disabled={isLoading || (pages.length === 0 && !topic.trim())}
          className="p-3 bg-indigo-600 rounded-lg font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? <Spinner className="w-6 h-6" /> : <SparklesIcon className="w-6 h-6" />}
          <span className="ml-2">{pages.length === 0 ? 'Start Story' : 'Add Page'}</span>
        </button>
        {pages.length > 0 && !isLoading && (
          <>
            <button onClick={handleStartOver} className="p-3 bg-gray-500 rounded-lg text-white hover:bg-gray-600 flex items-center justify-center">
                <ArrowUturnLeftIcon className="w-6 h-6" />
                <span className="ml-2 hidden sm:inline">Start Over</span>
            </button>
             <button onClick={handleExportToPdf} disabled={isExporting} className="p-3 bg-green-600 rounded-lg text-white hover:bg-green-700 disabled:bg-green-400 flex items-center justify-center">
                {isExporting ? <Spinner className="w-6 h-6" /> : <DocumentArrowDownIcon className="w-6 h-6" />}
                <span className="ml-2 hidden sm:inline">{isExporting ? 'Exporting...' : 'Export PDF'}</span>
            </button>
          </>
        )}
      </div>

      {error && <p className="text-red-500 text-center mb-4">{error}</p>}
      
      <div ref={storyContainerRef} className="space-y-12">
        {pages.map(page => (
          <div key={page.page} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="relative group">
              {(page.imageUrl && !page.isRegenerating) ? (
                <>
                  <img src={page.imageUrl} alt={`Page ${page.page}`} className="rounded-lg w-full" />
                  <button 
                    onClick={() => handleRegenerateImage(page.page)} 
                    className="absolute top-2 right-2 p-2 bg-black bg-opacity-50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity export-hidden"
                    title="Regenerate Image"
                  >
                    <ArrowPathIcon className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <div className="w-full aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <Spinner className="w-10 h-10 text-indigo-500" />
                </div>
              )}
            </div>
            <div>
              <p className="text-lg leading-relaxed">{page.text}</p>
              <p className="text-sm text-gray-400 mt-4">Page {page.page}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoryWriter;