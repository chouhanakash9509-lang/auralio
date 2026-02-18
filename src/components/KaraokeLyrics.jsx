import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Music, Play, Pause } from 'lucide-react';

const sampleLyrics = [
  { time: 0, text: "Welcome to Auralio" },
  { time: 3, text: "Where your voice meets music" },
  { time: 6, text: "Sing along with the rhythm" },
  { time: 9, text: "Let your creativity flow" },
  { time: 12, text: "Every note tells a story" },
  { time: 15, text: "Make it yours, make it beautiful" },
  { time: 18, text: "This is your moment to shine" },
  { time: 21, text: "Keep singing, keep dreaming" }
];

const KaraokeLyrics = ({ isActive = false }) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);

  useEffect(() => {
    let interval;
    if (isPlaying && isActive) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 0.1;
          
          // Find current line
          const lineIndex = sampleLyrics.findIndex((line, index) => {
            const nextLine = sampleLyrics[index + 1];
            return newTime >= line.time && (!nextLine || newTime < nextLine.time);
          });
          
          if (lineIndex !== -1 && lineIndex !== currentLineIndex) {
            setCurrentLineIndex(lineIndex);
          }
          
          // Reset after last line
          if (newTime > sampleLyrics[sampleLyrics.length - 1].time + 3) {
            return 0;
          }
          
          return newTime;
        });
      }, 100);
    }
    
    return () => clearInterval(interval);
  }, [isPlaying, isActive, currentLineIndex]);

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const resetLyrics = () => {
    setCurrentTime(0);
    setCurrentLineIndex(0);
    setIsPlaying(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Music className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold">Karaoke Mode</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={togglePlayback}
            disabled={!isActive}
            className={`p-2 rounded-lg transition-colors ${
              isActive
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-200 dark:bg-dark-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={resetLyrics}
            className="px-3 py-2 text-sm bg-gray-200 dark:bg-dark-700 hover:bg-gray-300 dark:hover:bg-dark-600 rounded-lg transition-colors"
          >
            Reset
          </motion.button>
        </div>
      </div>

      <div className="relative">
        <div className="h-64 overflow-hidden bg-gradient-to-b from-transparent via-gray-50 dark:via-dark-800 to-transparent rounded-lg p-6">
          <div className="space-y-4">
            {sampleLyrics.map((line, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0.3, scale: 0.95 }}
                animate={{
                  opacity: index === currentLineIndex ? 1 : 0.3,
                  scale: index === currentLineIndex ? 1 : 0.95,
                  y: index === currentLineIndex ? 0 : (index - currentLineIndex) * 40
                }}
                transition={{ duration: 0.3 }}
                className={`text-center transition-all duration-300 ${
                  index === currentLineIndex
                    ? 'text-2xl font-bold text-primary-600 dark:text-primary-400'
                    : 'text-lg text-gray-600 dark:text-gray-400'
                }`}
              >
                {line.text}
              </motion.div>
            ))}
          </div>
        </div>

        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-dark-900/80 rounded-lg">
            <div className="text-center">
              <Music className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">
                Enable microphone to start karaoke mode
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Karaoke Tips:</strong> Follow the highlighted lyrics and sing along. 
          The text will scroll automatically to match the rhythm.
        </p>
      </div>
    </motion.div>
  );
};

export default KaraokeLyrics;