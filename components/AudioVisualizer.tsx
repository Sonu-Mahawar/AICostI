import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isPlaying: boolean;
  audioContext: AudioContext;
  analyserNode: AnalyserNode | null;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isPlaying, audioContext, analyserNode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();
  const dataArray = useRef<Uint8Array | null>(null);

  useEffect(() => {
    if (analyserNode && !dataArray.current) {
        dataArray.current = new Uint8Array(analyserNode.frequencyBinCount);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const draw = () => {
      if (!analyserNode || !dataArray.current || !ctx || !canvas) {
        animationFrameId.current = requestAnimationFrame(draw);
        return;
      }
      
      analyserNode.getByteFrequencyData(dataArray.current);
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#6366f1'); // indigo-500
      gradient.addColorStop(1, '#a855f7'); // purple-500
      ctx.fillStyle = gradient;

      const barCount = 32;
      const barWidth = canvas.width / barCount / 2;
      const barGap = barWidth;

      for (let i = 0; i < barCount; i++) {
        // Use a slice of the frequency data for each bar
        const sliceWidth = Math.floor(dataArray.current.length / barCount);
        const start = i * sliceWidth;
        const end = start + sliceWidth;
        let sum = 0;
        for (let j = start; j < end; j++) {
            sum += dataArray.current[j];
        }
        const avg = sum / sliceWidth;
        const barHeight = isPlaying ? (avg / 255) * canvas.height : 2;
        
        const x = i * (barWidth + barGap);
        const y = (canvas.height - barHeight) / 2;
        ctx.fillRect(x, y, barWidth, barHeight);
      }
      animationFrameId.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, analyserNode]);

  return (
    <div className="w-full h-24 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
      <canvas ref={canvasRef} width="600" height="96" className="w-full h-full" />
    </div>
  );
};

export default AudioVisualizer;