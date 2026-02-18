import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const AudioVisualizer = ({ visualizerData, isActive }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      if (!visualizerData || !isActive) {
        // Draw idle state
        ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
        for (let i = 0; i < 32; i++) {
          const barHeight = 4 + Math.sin(Date.now() * 0.001 + i * 0.5) * 2;
          const x = (i * width) / 32;
          const barWidth = width / 32 - 2;
          ctx.fillRect(x, height - barHeight, barWidth, barHeight);
        }
      } else {
        // Draw active visualization
        const barWidth = width / visualizerData.length;
        
        for (let i = 0; i < visualizerData.length; i++) {
          const barHeight = (visualizerData[i] / 255) * height * 0.8;
          const x = i * barWidth;
          
          // Create gradient
          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
          gradient.addColorStop(0.5, 'rgba(147, 51, 234, 0.6)');
          gradient.addColorStop(1, 'rgba(236, 72, 153, 0.4)');
          
          ctx.fillStyle = gradient;
          ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [visualizerData, isActive]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Audio Visualizer</h3>
        <motion.div
          animate={{ 
            scale: isActive ? [1, 1.2, 1] : 1,
            opacity: isActive ? 1 : 0.5
          }}
          transition={{ 
            scale: { repeat: Infinity, duration: 1.5 },
            opacity: { duration: 0.3 }
          }}
          className={`w-3 h-3 rounded-full ${
            isActive ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={120}
          className="w-full h-30 bg-gray-50 dark:bg-dark-800 rounded-lg"
        />
        
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enable microphone to see audio visualization
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
        <span>Low</span>
        <span>Frequency Range</span>
        <span>High</span>
      </div>
    </motion.div>
  );
};

export default AudioVisualizer;