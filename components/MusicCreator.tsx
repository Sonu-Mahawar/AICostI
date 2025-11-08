import React, { useState, useRef, useEffect } from 'react';
import { generateMusicDescription, generateSoundEffectPrompt, generateSpeech } from '../services/geminiService';
import { MusicalNoteIcon, Spinner, PlayIcon, StopIcon, SpeakerWaveIcon, SparklesIcon } from './common/Icons';
import PromptSuggestions from './common/PromptSuggestions';
import AudioVisualizer from './AudioVisualizer';
import { PROMPT_SUGGESTIONS } from '../constants';

type Mode = 'music' | 'sfx';

const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
let audioSource: AudioBufferSourceNode | null = null;

// Helper to decode base64 string to Uint8Array as per guidelines
function decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

// Helper to decode raw PCM data into an AudioBuffer as per guidelines
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const MusicCreator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [description, setDescription] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('music');
  const [isLoading, setIsLoading] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const analyserNode = useRef<AnalyserNode | null>(null);
  const audioBuffer = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    // Cleanup audio source on component unmount
    return () => {
      if (audioSource) {
        audioSource.stop();
      }
      if(audioContext.state === 'running') {
        // Do not close context, as it might be shared or reused.
        // Re-creating it on every render can lead to issues.
      }
    };
  }, []);

  if (!analyserNode.current) {
    analyserNode.current = audioContext.createAnalyser();
    analyserNode.current.fftSize = 256;
  }

  const handlePlay = () => {
    if (audioBuffer.current && audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    if (audioBuffer.current && !isPlaying) {
      audioSource = audioContext.createBufferSource();
      audioSource.buffer = audioBuffer.current;
      audioSource.connect(analyserNode.current!);
      analyserNode.current!.connect(audioContext.destination);
      audioSource.start(0);
      setIsPlaying(true);
      audioSource.onended = () => {
        setIsPlaying(false);
      };
    }
  };

  const handleStop = () => {
    if (audioSource && isPlaying) {
      audioSource.stop();
      setIsPlaying(false);
    }
  };

  const handleGenerate = async (p: string) => {
    if (!p.trim()) return;
    setIsLoading(true);
    setIsAudioLoading(true);
    setError(null);
    setDescription(null);
    handleStop();
    audioBuffer.current = null;

    try {
      const result = mode === 'music' 
        ? await generateMusicDescription(p)
        : await generateSoundEffectPrompt(p);
      setDescription(result);
      
      const audioData = await generateSpeech(result);
      const decodedData = decode(audioData);
      
      // Use the guideline-recommended function to create the buffer
      const newBuffer = await decodeAudioData(decodedData, audioContext, 24000, 1);

      audioBuffer.current = newBuffer;

    } catch (err) {
      setError(`Failed to generate ${mode} description. Please try again.`);
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsAudioLoading(false);
    }
  };

  const currentSuggestions = mode === 'music' ? PROMPT_SUGGESTIONS['music-creator'] : PROMPT_SUGGESTIONS['sound-effects'];

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-2">Music & Sound Creator</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Generate detailed prompts for music or sound effects, and hear them narrated.</p>

      <div className="mb-4 flex justify-center border-b border-gray-300 dark:border-gray-600">
        <button onClick={() => setMode('music')} className={`px-4 py-2 text-lg font-medium ${mode === 'music' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`}><MusicalNoteIcon className="w-5 h-5 inline-block mr-2"/>Music Prompts</button>
        <button onClick={() => setMode('sfx')} className={`px-4 py-2 text-lg font-medium ${mode === 'sfx' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`}><SpeakerWaveIcon className="w-5 h-5 inline-block mr-2"/>Sound Effects</button>
      </div>
      
      <div className="flex items-center space-x-2 mb-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={mode === 'music' ? "e.g., A synthwave track for a nighttime drive..." : "e.g., A magical 'power up' sound..."}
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

      <PromptSuggestions suggestions={currentSuggestions} onSelect={(p) => { setPrompt(p); handleGenerate(p); }}/>
      
      <div className="mt-8">
        {isLoading && (
          <div className="flex justify-center items-center p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
            <Spinner className="w-10 h-10 text-indigo-500" />
            <p className="ml-4">Generating your concept...</p>
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {description && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <AudioVisualizer audioContext={audioContext} analyserNode={analyserNode.current} isPlaying={isPlaying} />
            <div className="flex items-center justify-between mt-4">
                <h3 className="text-xl font-semibold">{mode === 'music' ? 'Musical Concept' : 'Sound Effect Prompt'}</h3>
                <div>
                  {isAudioLoading ? (
                    <Spinner className="w-6 h-6" />
                  ) : isPlaying ? (
                    <button onClick={handleStop} className="p-2 rounded-full bg-red-500 text-white"><StopIcon className="w-6 h-6"/></button>
                  ) : (
                    <button onClick={handlePlay} disabled={!audioBuffer.current} className="p-2 rounded-full bg-green-500 text-white disabled:opacity-50"><PlayIcon className="w-6 h-6"/></button>
                  )}
                </div>
            </div>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap mt-2">{description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicCreator;