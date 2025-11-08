import React, { useState } from 'react';
import { TOOLS } from './constants';
import { Tool, ToolId } from './types';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import StoryWriter from './components/StoryWriter';
import MusicCreator from './components/MusicCreator';
import LogoDesigner from './components/LogoDesigner';
import ChatAssistant from './components/ChatAssistant';
import { SunIcon, MoonIcon, ChatBubbleLeftRightIcon } from './components/common/Icons';

const toolComponentMap: Record<ToolId, React.ComponentType> = {
  'image-generator': ImageGenerator,
  'image-editor': ImageEditor,
  'story-writer': StoryWriter,
  'music-creator': MusicCreator,
  'logo-designer': LogoDesigner,
};

const App: React.FC = () => {
  const [selectedToolId, setSelectedToolId] = useState<ToolId>('image-generator');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const SelectedToolComponent = toolComponentMap[selectedToolId];

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 p-4 flex flex-col shadow-lg">
        <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-8">GenAI Studio</h1>
        <nav className="flex-1">
          <ul>
            {TOOLS.map((tool: Tool) => (
              <li key={tool.id} className="mb-2">
                <button
                  onClick={() => setSelectedToolId(tool.id)}
                  className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                    selectedToolId === tool.id
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <tool.icon className="w-6 h-6 mr-3" />
                  <span>{tool.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto">
           <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="w-full flex items-center p-3 rounded-lg text-left hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            {isDarkMode ? <SunIcon className="w-6 h-6 mr-3" /> : <MoonIcon className="w-6 h-6 mr-3" />}
            <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <SelectedToolComponent />
      </main>

      {/* Chat Assistant Toggle */}
      <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="p-4 bg-indigo-600 rounded-full text-white shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <ChatBubbleLeftRightIcon className="w-8 h-8" />
          </button>
      </div>

       {/* Chat Assistant Panel */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[600px] bg-white dark:bg-gray-800 rounded-lg shadow-2xl z-40 flex flex-col">
           <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
             <h2 className="font-semibold">Chat Assistant</h2>
             <button onClick={() => setIsChatOpen(false)} className="text-gray-500 hover:text-gray-800 dark:hover:text-white">&times;</button>
           </div>
           <div className="flex-1">
             <ChatAssistant />
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
