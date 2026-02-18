import { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, AlertCircle, Loader, Music, Shield } from 'lucide-react';

const AudioUnlockScreen = ({ onAudioUnlocked, onError, isLoading = false, error = null }) => {
  const [attempts, setAttempts] = useState(0);

  const handleUnlockClick = async () => {
    try {
      setAttempts(prev => prev + 1);
      console.log(`🎵 Audio unlock attempt ${attempts + 1}`);
      
      await onAudioUnlocked();
      
    } catch (err) {
      console.error('❌ Audio unlock failed:', err);
      if (onError) {
        onError(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center text-white max-w-2xl w-full"
      >
        {/* Main Icon */}
        <motion.div
          animate={{ 
            scale: isLoading ? [1, 1.1, 1] : 1,
            rotate: isLoading ? 360 : 0
          }}
          transition={{ 
            scale: { duration: 2, repeat: isLoading ? Infinity : 0 },
            rotate: { duration: 3, repeat: isLoading ? Infinity : 0, ease: "linear" }
          }}
          className="w-32 h-32 mx-auto mb-8 text-8xl"
        >
          {isLoading ? '🎵' : error ? '⚠️' : '🎤'}
        </motion.div>

        {/* Title */}
        <h1 className="text-5xl font-bold mb-4 font-serif">
          Auralio <span className="text-purple-400">Studio</span>
        </h1>
        
        {/* Status Message */}
        {isLoading ? (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Initializing Audio System...</h2>
            <p className="text-purple-200 mb-4">Setting up professional audio engine</p>
            <div className="flex items-center justify-center space-x-2">
              <Loader className="w-6 h-6 animate-spin" />
              <span className="text-purple-300">Please wait...</span>
            </div>
          </div>
        ) : error ? (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-red-300">Audio System Error</h2>
            <div className="bg-red-900/30 border border-red-600 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-red-200">{error}</p>
              </div>
            </div>
            <p className="text-purple-200">Don't worry - you can still try again!</p>
          </div>
        ) : (
          <div className="mb-8">
            <h2 className="text-3xl font-semibold mb-4">Enable Audio to Start</h2>
            <p className="text-purple-200 text-lg mb-6">
              Click below to unlock professional audio and start your musical journey
            </p>
            
            {/* Features Preview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-purple-800/30 rounded-lg p-4 border border-purple-600/30">
                <div className="text-3xl mb-2">🎹</div>
                <h3 className="font-semibold mb-1">Virtual Instruments</h3>
                <p className="text-sm text-purple-200">Piano, Guitar, Drums & more</p>
              </div>
              <div className="bg-blue-800/30 rounded-lg p-4 border border-blue-600/30">
                <div className="text-3xl mb-2">🎤</div>
                <h3 className="font-semibold mb-1">Legal Karaoke</h3>
                <p className="text-sm text-blue-200">Multi-language songs</p>
              </div>
              <div className="bg-indigo-800/30 rounded-lg p-4 border border-indigo-600/30">
                <div className="text-3xl mb-2">🎵</div>
                <h3 className="font-semibold mb-1">Professional Audio</h3>
                <p className="text-sm text-indigo-200">High-quality sound</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Action Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleUnlockClick}
          disabled={isLoading}
          className={`px-12 py-6 rounded-2xl font-bold text-xl shadow-2xl transition-all ${
            isLoading 
              ? 'bg-gray-600 cursor-not-allowed' 
              : error
                ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700'
                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center space-x-3">
              <Loader className="w-6 h-6 animate-spin" />
              <span>Initializing...</span>
            </div>
          ) : error ? (
            <div className="flex items-center space-x-3">
              <VolumeX className="w-6 h-6" />
              <span>Try Again</span>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Volume2 className="w-6 h-6" />
              <span>Tap to Enable Audio</span>
            </div>
          )}
        </motion.button>

        {/* Help Text */}
        <div className="mt-8 text-sm text-purple-300">
          {attempts > 0 && (
            <p className="mb-2">Attempt {attempts} - Audio unlock is required by browsers for security</p>
          )}
          <p>🔒 Your browser requires user interaction to enable audio</p>
          <p>✅ This unlocks professional-grade audio processing</p>
          <p>🎵 No downloads required - everything runs in your browser</p>
        </div>

        {/* Technical Info */}
        <div className="mt-8 bg-black/20 backdrop-blur-sm rounded-lg p-4 border border-white/10">
          <div className="flex items-center justify-center space-x-6 text-xs text-gray-300">
            <div className="flex items-center space-x-1">
              <Shield className="w-3 h-3 text-green-400" />
              <span>Secure</span>
            </div>
            <div className="flex items-center space-x-1">
              <Music className="w-3 h-3 text-blue-400" />
              <span>Professional Audio</span>
            </div>
            <div className="flex items-center space-x-1">
              <Volume2 className="w-3 h-3 text-purple-400" />
              <span>Web Audio API</span>
            </div>
          </div>
        </div>

        {/* Browser Compatibility Note */}
        <div className="mt-4 text-xs text-gray-400">
          <p>Compatible with Chrome, Firefox, Safari, and Edge</p>
          <p>Best experience on desktop with headphones</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AudioUnlockScreen;