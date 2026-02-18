import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Volume2, VolumeX, Music, Piano, Drum, Guitar } from 'lucide-react';

const SafeFallbackUI = ({ error, onRetry, onEnableAudio, audioEnabled = false }) => {
  const [selectedInstrument, setSelectedInstrument] = useState(null);

  const instruments = [
    { id: 'piano', name: 'Piano', icon: Piano, color: 'from-blue-600 to-blue-800' },
    { id: 'drums', name: 'Drums', icon: Drum, color: 'from-red-600 to-red-800' },
    { id: 'guitar', name: 'Guitar', icon: Guitar, color: 'from-green-600 to-green-800' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Status Bar */}
      <div className="bg-black/30 backdrop-blur-sm p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-2xl">🎵</div>
            <div>
              <h1 className="text-xl font-bold text-white">Auralio Studio</h1>
              <p className="text-gray-300 text-sm">Safe Mode - UI Always Visible</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-300 text-sm">UI Loaded</span>
            </div>
            <div className="flex items-center space-x-2">
              {audioEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-green-400" />
                  <span className="text-green-300 text-sm">Audio Ready</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-yellow-400" />
                  <span className="text-yellow-300 text-sm">Audio Disabled</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-red-900/30 border border-red-600 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <div>
                <h3 className="text-red-300 font-semibold">Audio System Error</h3>
                <p className="text-red-200 text-sm">{error}</p>
              </div>
              <button
                onClick={onRetry}
                className="ml-auto px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
              >
                Retry
              </button>
            </div>
          </motion.div>
        )}

        {/* Audio Enable Section */}
        {!audioEnabled && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-12"
          >
            <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-600/30">
              <div className="text-6xl mb-4">🎤</div>
              <h2 className="text-3xl font-bold text-white mb-4">Enable Audio to Start</h2>
              <p className="text-gray-300 mb-6">Click below to unlock audio and start playing instruments</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onEnableAudio}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl font-semibold text-lg shadow-lg transition-all"
              >
                <Volume2 className="w-6 h-6 inline mr-2" />
                Tap to Enable Audio
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Instruments Grid - Always Visible */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Virtual Instruments</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {instruments.map((instrument) => (
              <motion.button
                key={instrument.id}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedInstrument(instrument.id)}
                disabled={!audioEnabled}
                className={`bg-gradient-to-b ${instrument.color} rounded-2xl p-6 text-white transition-all shadow-xl border border-white/10 ${
                  !audioEnabled ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-110'
                }`}
              >
                <instrument.icon className="w-12 h-12 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">{instrument.name}</h3>
                <p className="text-sm opacity-90">
                  {audioEnabled ? 'Click to play' : 'Enable audio first'}
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Simple Instrument Display */}
        {selectedInstrument && audioEnabled && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700"
          >
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">
                {instruments.find(i => i.id === selectedInstrument)?.name}
              </h3>
              <p className="text-gray-300">Click the keys/pads below to play</p>
            </div>

            {/* Simple Piano Keys */}
            {selectedInstrument === 'piano' && (
              <div className="flex justify-center space-x-1">
                {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((note, index) => (
                  <button
                    key={note}
                    className="w-12 h-32 bg-white hover:bg-gray-200 border border-gray-300 rounded-b-lg shadow-lg transition-colors flex items-end justify-center pb-2 text-black font-semibold"
                    onClick={() => console.log(`Playing ${note}`)}
                  >
                    {note}
                  </button>
                ))}
              </div>
            )}

            {/* Simple Drum Pads */}
            {selectedInstrument === 'drums' && (
              <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                {['Kick', 'Snare', 'Hi-Hat', 'Crash'].map((drum) => (
                  <button
                    key={drum}
                    className="w-24 h-24 bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 rounded-full text-white font-bold shadow-lg transition-all transform hover:scale-105"
                    onClick={() => console.log(`Playing ${drum}`)}
                  >
                    {drum}
                  </button>
                ))}
              </div>
            )}

            {/* Simple Guitar Strings */}
            {selectedInstrument === 'guitar' && (
              <div className="space-y-2 max-w-md mx-auto">
                {['E', 'A', 'D', 'G', 'B', 'E'].map((string, index) => (
                  <button
                    key={`${string}-${index}`}
                    className="w-full h-8 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 rounded-full text-white font-semibold shadow-lg transition-all transform hover:scale-105"
                    onClick={() => console.log(`Playing ${string} string`)}
                  >
                    {string} String
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Status Footer */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-4 bg-black/30 backdrop-blur-sm rounded-lg px-6 py-3 border border-white/10">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-300 text-sm">UI Active</span>
            </div>
            <div className="w-px h-4 bg-gray-600"></div>
            <div className="flex items-center space-x-2">
              <Music className="w-4 h-4 text-blue-400" />
              <span className="text-blue-300 text-sm">Safe Mode</span>
            </div>
            <div className="w-px h-4 bg-gray-600"></div>
            <span className="text-gray-400 text-sm">Always Visible</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafeFallbackUI;