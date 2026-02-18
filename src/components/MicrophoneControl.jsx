import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Volume2, Settings } from 'lucide-react';

const MicrophoneControl = ({ 
  hasMicAccess, 
  onRequestAccess, 
  micGain, 
  onMicGainChange,
  reverbAmount,
  onReverbChange 
}) => {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Microphone</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </motion.button>
      </div>

      <div className="flex items-center space-x-4 mb-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRequestAccess}
          disabled={hasMicAccess}
          className={`p-4 rounded-full ${
            hasMicAccess 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 hover:bg-red-600 text-white'
          } transition-colors`}
        >
          {hasMicAccess ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
        </motion.button>
        
        <div className="flex-1">
          <p className="text-sm font-medium mb-1">
            {hasMicAccess ? 'Microphone Active' : 'Click to enable microphone'}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {hasMicAccess ? 'Recording your voice' : 'Microphone access required'}
          </p>
        </div>
      </div>

      <motion.div
        initial={false}
        animate={{ height: showSettings ? 'auto' : 0, opacity: showSettings ? 1 : 0 }}
        className="overflow-hidden"
      >
        <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-dark-700">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Microphone Gain</label>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {Math.round(micGain * 100)}%
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <Volume2 className="w-4 h-4 text-gray-400" />
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={micGain}
                onChange={(e) => onMicGainChange(parseFloat(e.target.value))}
                className="flex-1 h-2 bg-gray-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Reverb</label>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {Math.round(reverbAmount * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={reverbAmount}
              onChange={(e) => onReverbChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default MicrophoneControl;