import { motion } from 'framer-motion';
import { Volume2, Piano, Guitar, Drum, Violin, Music, Zap, Music2 } from 'lucide-react';

const instrumentIcons = {
  piano: Piano,
  guitar: Guitar,
  drums: Drum,
  violin: Violin,
  flute: Music,
  edm: Zap,
  tabla: Music2
};

const instrumentNames = {
  piano: 'Piano',
  guitar: 'Guitar',
  drums: 'Drums',
  violin: 'Violin',
  flute: 'Flute',
  edm: 'EDM',
  tabla: 'Tabla'
};

const InstrumentMixer = ({ instruments, onToggleInstrument, onVolumeChange }) => {
  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-6">Instrument Mixer</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(instruments).map(([key, instrument]) => {
          const Icon = instrumentIcons[key];
          const name = instrumentNames[key];
          
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                instrument.enabled
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-800'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onToggleInstrument(key)}
                    className={`p-2 rounded-lg transition-colors ${
                      instrument.enabled
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 dark:bg-dark-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.button>
                  <span className="font-medium">{name}</span>
                </div>
                
                <motion.div
                  animate={{ 
                    scale: instrument.enabled ? 1 : 0.8,
                    opacity: instrument.enabled ? 1 : 0.5
                  }}
                  className={`w-3 h-3 rounded-full ${
                    instrument.enabled ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                />
              </div>

              <div className="flex items-center space-x-3">
                <Volume2 className="w-4 h-4 text-gray-400" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={instrument.volume}
                  onChange={(e) => onVolumeChange(key, parseFloat(e.target.value))}
                  disabled={!instrument.enabled}
                  className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer transition-opacity ${
                    instrument.enabled
                      ? 'bg-gray-200 dark:bg-dark-700'
                      : 'bg-gray-100 dark:bg-dark-800 opacity-50'
                  }`}
                />
                <span className="text-xs text-gray-600 dark:text-gray-400 w-8">
                  {Math.round(instrument.volume * 100)}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Tip:</strong> Enable multiple instruments to create rich backing tracks. 
          Adjust volumes to balance your mix perfectly.
        </p>
      </div>
    </div>
  );
};

export default InstrumentMixer;