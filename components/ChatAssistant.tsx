import React, { useState, useEffect, useRef } from 'react';
import { sendMessage, startChat } from '../services/geminiService';
import { PaperAirplaneIcon, Spinner, ChatBubbleLeftRightIcon } from './common/Icons';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const featureSuggestions = [
    { id: 'video', label: 'AI Video Generator' },
    { id: '3d', label: '3D Model Generator' },
    { id: 'code', label: 'Code Assistant Tool' },
    { id: 'voice-clone', label: 'Voice Cloning Feature' },
];

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startChat();
    // Welcome message
    setMessages([{ sender: 'bot', text: 'Hi there! I am your creative assistant. How can I help you spark an idea today?' }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (messageText: string = input) => {
    if (!messageText.trim()) return;

    const userMessage: Message = { sender: 'user', text: messageText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botResponse = await sendMessage(messageText);
      const botMessage: Message = { sender: 'bot', text: botResponse };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: Message = { sender: 'bot', text: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleFeatureSuggestion = () => {
      const prompt = `Tell me more about implementing these features in this app: ${selectedFeatures.join(', ')}. What would be the benefits?`;
      handleSend(prompt);
      setSelectedFeatures([]);
  };

  const handleFeatureToggle = (featureLabel: string) => {
      setSelectedFeatures(prev => 
          prev.includes(featureLabel)
              ? prev.filter(f => f !== featureLabel)
              : [...prev, featureLabel]
      );
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800">
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.length === 1 && ( // Only show on first load
            <div className="mb-4 p-3 bg-indigo-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm font-semibold mb-2 text-gray-800 dark:text-gray-200">What should we build next?</p>
                <div className="space-y-2">
                    {featureSuggestions.map(feature => (
                        <div key={feature.id}>
                            <input
                                type="checkbox"
                                id={`feature-${feature.id}`}
                                checked={selectedFeatures.includes(feature.label)}
                                onChange={() => handleFeatureToggle(feature.label)}
                                className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <label htmlFor={`feature-${feature.id}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">{feature.label}</label>
                        </div>
                    ))}
                </div>
                {selectedFeatures.length > 0 && (
                    <button onClick={handleFeatureSuggestion} className="w-full mt-3 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                        Suggest These Features
                    </button>
                )}
            </div>
        )}
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-lg px-4 py-2 rounded-lg break-words ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-200'}`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-lg px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-200">
                <Spinner className="w-5 h-5" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your message..."
            className="flex-1 p-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="p-3 bg-indigo-600 rounded-full font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-900 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <Spinner className="w-6 h-6 text-white" /> : <PaperAirplaneIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;