import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader, AlertCircle, Library, Upload, Keyboard, Volume2 } from 'lucide-react';
import SafeFallbackUI from './SafeFallbackUI';
import AudioUnlockScreen from './AudioUnlockScreen';
import LegalSongLibrary from './songs/LegalSongLibrary';
import LegalKaraokePlayer from './songs/LegalKaraokePlayer';
import UserUploadModal from './songs/UserUploadModal';

// Realistic instrument components
import RealisticPiano from './instruments/RealisticPiano';
import RealisticDrums from './instruments/RealisticDrums';
import RealisticGuitar from './instruments/RealisticGuitar';
import RealisticViolin from './instruments/RealisticViolin';
import RealisticFlute from './instruments/RealisticFlute';
import RealisticSynth from './instruments/RealisticSynth';
import RealisticTabla from './instruments/RealisticTabla';
import RealisticSitar from './instruments/RealisticSitar';
import RealisticUkulele from './instruments/RealisticUkulele';
import RealisticHarmonium from './instruments/RealisticHarmonium';
import RealisticDholak from './instruments/RealisticDholak';
import RealisticCajon from './instruments/RealisticCajon';

// Audio engine
import { getProfessionalAudioEngine, destroyProfessionalAudioEngine } from '../services/professionalAudioEngine';

// Instrument configuration with visual details
const INSTRUMENTS = [
  { 
    id: 'piano', 
    name: 'Grand Piano', 
    icon: '🎹', 
    gradient: 'from-amber-800 to-amber-950',
    keys: 'A S D F G H J K L ; \''
  },
  { 
    id: 'drums', 
    name: 'Drum Kit', 
    icon: '🥁', 
    gradient: 'from-gray-700 to-gray-900',
    keys: 'Q W E R T Y U'
  },
  { 
    id: 'guitar', 
    name: 'Acoustic Guitar', 
    icon: '🎸', 
    gradient: 'from-orange-700 to-amber-950',
    keys: '1 2 3 4 5 6'
  },
  { 
    id: 'ukulele', 
    name: 'Ukulele', 
    icon: '🎸', 
    gradient: 'from-orange-600 to-amber-800',
    keys: '1 2 3 4 (strings)'
  },
  { 
    id: 'harmonium', 
    name: 'Harmonium', 
    icon: '🎹', 
    gradient: 'from-amber-700 to-amber-950',
    keys: 'A S D F G H J K L ;'
  },
  { 
    id: 'violin', 
    name: 'Concert Violin', 
    icon: '🎻', 
    gradient: 'from-amber-700 to-amber-900',
    keys: 'Z X C V (strings) A S D F G H J K (frets)'
  },
  { 
    id: 'flute', 
    name: 'Concert Flute', 
    icon: '🪈', 
    gradient: 'from-silver-400 to-gray-600',
    keys: 'Q W E R T Y U I O (finger holes)'
  },
  { 
    id: 'synth', 
    name: 'Analog Synth', 
    icon: '🎛️', 
    gradient: 'from-gray-700 to-gray-950',
    keys: 'Z X C V B N M , (white) S D G H J (black)'
  },
  { 
    id: 'tabla', 
    name: 'Tabla', 
    icon: '🪘', 
    gradient: 'from-amber-800 to-amber-950',
    keys: 'F D S A G H (strokes)'
  },
  { 
    id: 'dholak', 
    name: 'Dholak', 
    icon: '🥁', 
    gradient: 'from-amber-700 to-amber-950',
    keys: 'Q W E A S D (strokes)'
  },
  { 
    id: 'cajon', 
    name: 'Cajon', 
    icon: '🪵', 
    gradient: 'from-amber-600 to-amber-900',
    keys: 'Q W E A S D (zones)'
  },
  { 
    id: 'sitar', 
    name: 'Sitar', 
    icon: '🎵', 
    gradient: 'from-purple-800 to-indigo-950',
    keys: 'Q W E R T Y (strings) Shift (meend)'
  }
];

// Key mappings display
const KEY_MAPPINGS = {
  piano: {
    label: 'Keyboard Keys',
    description: 'White keys: A S D F G H J K L ; \'  |  Black keys: W E T Y U O P'
  },
  drums: {
    label: 'Drum Pads',
    description: 'Q: Kick | W: Snare | E: Hi-Hat | R: Tom1 | T: Tom2 | Y: Crash | U: Ride'
  },
  guitar: {
    label: 'String Keys',
    description: '1: Low E | 2: A | 3: D | 4: G | 5: B | 6: High E | Click frets to change notes'
  },
  ukulele: {
    label: 'String Keys',
    description: '1: G | 2: C | 3: E | 4: A | Click frets to change notes'
  },
  harmonium: {
    label: 'Keyboard Keys',
    description: 'White keys: A S D F G H J K L ; | Black keys: W E T Y U O'
  },
  violin: {
    label: 'String & Frets',
    description: 'Z X C V: Open strings | A S D F G H J K: Fingered notes'
  },
  flute: {
    label: 'Finger Holes',
    description: 'Q: B | W: A | E: G | R: F# | T: F | Y: E | U: D | I: C# | O: C'
  },
  synth: {
    label: 'Piano Keys',
    description: 'Z X C V B N M , : C D E F G A B | S D G H J : C# D# F# G# A#'
  },
  tabla: {
    label: 'Stroke Keys',
    description: 'F: Dha | D: Dhin | S: Ta | A: Tin | G: Na | H: Tun'
  },
  dholak: {
    label: 'Stroke Keys',
    description: 'Q: Ta | W: Tu | E: Na | A: Dhin | S: Dhigh | D: Ge'
  },
  cajon: {
    label: 'Playing Zones',
    description: 'Q: Kick | W: Slap | E: Hi-Hat | A: Bass | S: Tip | D: Heel'
  },
  sitar: {
    label: 'String Keys',
    description: 'Q W E R T Y: Main strings | Click frets for notes | Shift: Meend (bending)'
  }
};

// Instrument card component
const InstrumentCard = ({ instrument, isSelected, onClick, audioEnabled }) => (
  <motion.button
    key={instrument.id}
    whileHover={{ scale: 1.05, y: -4 }}
    whileTap={{ scale: 0.95 }}
    onClick={() => onClick(instrument.id)}
    className={`relative bg-gradient-to-b ${instrument.gradient} rounded-2xl p-6 text-white transition-all duration-300 shadow-2xl border-2 ${
      isSelected 
        ? 'border-amber-400 ring-4 ring-amber-400/30 brightness-110' 
        : 'border-amber-600/30 hover:border-amber-500/50'
    }`}
  >
    {/* Selection indicator */}
    {isSelected && (
      <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center shadow-lg">
        <span className="text-white text-sm">✓</span>
      </div>
    )}
    
    {/* Instrument icon */}
    <div className="text-5xl mb-4">{instrument.icon}</div>
    
    {/* Name */}
    <h3 className="text-lg font-bold mb-3 font-serif">{instrument.name}</h3>
    
    {/* Key mapping */}
    <div className="text-xs text-amber-200/80 bg-black/30 rounded-lg p-2 mb-2">
      <span className="block mb-1">⌨️ {instrument.keys}</span>
    </div>
    
    {/* Status */}
    <div className={`text-xs px-2 py-1 rounded ${
      audioEnabled 
        ? 'bg-green-500/20 text-green-300' 
        : 'bg-yellow-500/20 text-yellow-300'
    }`}>
      {audioEnabled ? '✓ Audio Ready' : '🔇 Enable Audio'}
    </div>
  </motion.button>
);

// Main instrument panel
const InstrumentPanel = ({ instrumentId, audioEngine, audioEnabled, onClose }) => {
  const keyMapping = KEY_MAPPINGS[instrumentId] || { label: 'Keys', description: 'Use keyboard' };
  
  const getInstrumentComponent = () => {
    const props = { audioEngine, audioEnabled, showKeyMapping: true };
    
    switch (instrumentId) {
      case 'piano':
        return <RealisticPiano {...props} />;
      case 'drums':
        return <RealisticDrums {...props} />;
      case 'guitar':
        return <RealisticGuitar {...props} />;
      case 'ukulele':
        return <RealisticUkulele {...props} />;
      case 'harmonium':
        return <RealisticHarmonium {...props} />;
      case 'violin':
        return <RealisticViolin {...props} />;
      case 'flute':
        return <RealisticFlute {...props} />;
      case 'synth':
        return <RealisticSynth {...props} />;
      case 'tabla':
        return <RealisticTabla {...props} />;
      case 'dholak':
        return <RealisticDholak {...props} />;
      case 'cajon':
        return <RealisticCajon {...props} />;
      case 'sitar':
        return <RealisticSitar {...props} />;
      default:
        return (
          <div className="bg-gray-900 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">
              {instrumentId.charAt(0).toUpperCase() + instrumentId.slice(1)}
            </h2>
            <p className="text-gray-400">Instrument interface</p>
          </div>
        );
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="relative"
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute -top-4 -right-4 z-50 w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
      
      {/* Key mapping header */}
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-2 bg-gray-800/80 backdrop-blur rounded-lg px-4 py-2">
          <Keyboard className="w-4 h-4 text-amber-400" />
          <span className="text-amber-300 font-semibold">{keyMapping.label}:</span>
          <span className="text-gray-300 text-sm hidden sm:inline">{keyMapping.description}</span>
        </div>
      </div>
      
      {/* Instrument */}
      {getInstrumentComponent()}
      
      {/* Audio status */}
      <div className="mt-4 text-center">
        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm ${
          audioEnabled 
            ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
            : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
        }`}>
          <Volume2 className="w-4 h-4" />
          {audioEnabled ? 'Audio Enabled - Play now!' : 'Enable audio for sound'}
        </span>
      </div>
    </motion.div>
  );
};

const VirtualStudio = () => {
  // UI State
  const [uiLoaded, setUiLoaded] = useState(true);
  const [selectedInstrument, setSelectedInstrument] = useState(null);
  const [showSongLibrary, setShowSongLibrary] = useState(false);
  const [showUserUpload, setShowUserUpload] = useState(false);
  const [userUploadedSongs, setUserUploadedSongs] = useState([]);
  
  // Audio State
  const [audioContext, setAudioContext] = useState(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [hasMicAccess, setHasMicAccess] = useState(false);
  
  // Audio engine
  const audioEngineRef = useRef(null);
  
  // Karaoke State
  const [currentSong, setCurrentSong] = useState(null);
  const [isKaraokeMode, setIsKaraokeMode] = useState(false);
  
  // Initialize UI
  useEffect(() => {
    console.log('✅ VirtualStudio UI loaded');
    setUiLoaded(true);
  }, []);
  
  // Initialize audio engine
  useEffect(() => {
    audioEngineRef.current = getProfessionalAudioEngine();
    
    return () => {
      if (audioEngineRef.current) {
        destroyProfessionalAudioEngine();
        audioEngineRef.current = null;
      }
    };
  }, []);
  
  // Unlock audio
  const handleAudioUnlock = async () => {
    try {
      setAudioLoading(true);
      setAudioError(null);
      
      console.log('🎵 Attempting to unlock audio...');
      
      // Create audio context if not exists
      if (!audioContext) {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        setAudioContext(ctx);
      }
      
      // Initialize audio engine
      if (audioEngineRef.current) {
        const success = await audioEngineRef.current.initialize();
        
        if (success) {
          // Resume if suspended
          if (audioContext?.state === 'suspended') {
            await audioContext.resume();
          }
          
          setAudioUnlocked(true);
          setAudioLoading(false);
          console.log('✅ Audio unlocked successfully');
          
          // Try microphone access
          try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            setHasMicAccess(true);
            console.log('🎤 Microphone access granted');
          } catch (micError) {
            console.warn('⚠️ Microphone access denied:', micError.message);
          }
        } else {
          throw new Error('Failed to initialize audio engine');
        }
      }
    } catch (error) {
      console.error('❌ Audio unlock failed:', error);
      setAudioError(`Audio failed: ${error.message}`);
      setAudioLoading(false);
    }
  };
  
  // Handle instrument selection
  const handleInstrumentSelect = useCallback((instrumentId) => {
    // CRITICAL: Stop all sounds before switching
    if (audioEngineRef.current) {
      audioEngineRef.current.stopAllSounds();
    }
    
    console.log(`🎹 Selected instrument: ${instrumentId}`);
    setSelectedInstrument(instrumentId);
  }, []);
  
  // Handle song selection
  const handleSongSelect = (song) => {
    if (!audioUnlocked) {
      setAudioError('Please enable audio first');
      return;
    }
    setShowSongLibrary(false);
    setCurrentSong(song);
    setIsKaraokeMode(true);
  };
  
  // Exit karaoke
  const exitKaraokeMode = () => {
    setIsKaraokeMode(false);
    setCurrentSong(null);
  };
  
  // Try karaoke mode
  if (isKaraokeMode && currentSong && audioUnlocked) {
    return (
      <LegalKaraokePlayer
        song={currentSong}
        audioContext={audioContext}
        hasMicAccess={hasMicAccess}
        onClose={exitKaraokeMode}
      />
    );
  }
  
  // Show unlock screen if audio not enabled
  if (!audioUnlocked) {
    return (
      <AudioUnlockScreen 
        onAudioUnlocked={handleAudioUnlock}
        onError={(error) => setAudioError(error.message)}
        isLoading={audioLoading}
        error={audioError}
      />
    );
  }
  
  // Main studio interface
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-amber-900/20 to-gray-900">
      {/* Error Banner */}
      <AnimatePresence>
        {audioError && (
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="bg-red-600 text-white p-4 flex items-center justify-between z-50"
          >
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5" />
              <span>{audioError}</span>
            </div>
            <button 
              onClick={() => setAudioError(null)} 
              className="text-white hover:text-gray-200"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-6xl font-bold text-white mb-4 font-serif">
            Auralio <span className="text-amber-400">Studio</span>
          </h1>
          <p className="text-amber-200 text-xl">Professional Virtual Instruments</p>
          
          {/* Status Indicators */}
          <div className="mt-4 flex items-center justify-center space-x-8 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-300">UI Ready</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${audioUnlocked ? 'bg-blue-400' : 'bg-gray-400'}`}></div>
              <span className={audioUnlocked ? 'text-blue-300' : 'text-gray-400'}>
                {audioUnlocked ? 'Audio Ready' : 'Audio Off'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${selectedInstrument ? 'bg-amber-400 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className={selectedInstrument ? 'text-amber-300' : 'text-gray-400'}>
                {selectedInstrument ? `Playing: ${selectedInstrument}` : 'Select instrument'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center justify-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSongLibrary(true)}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-semibold shadow-lg transition-all"
            >
              <Library className="w-5 h-5 inline mr-2" />
              Song Library
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowUserUpload(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-xl font-semibold shadow-lg transition-all"
            >
              <Upload className="w-5 h-5 inline mr-2" />
              Upload Track
            </motion.button>
          </div>
        </motion.div>

        {/* Instruments Section */}
        <div className="mb-8">
          <AnimatePresence mode="wait">
            {selectedInstrument ? (
              <motion.div
                key={selectedInstrument}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <InstrumentPanel
                  instrumentId={selectedInstrument}
                  audioEngine={audioEngineRef.current}
                  audioEnabled={audioUnlocked}
                  onClose={() => setSelectedInstrument(null)}
                />
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h2 className="text-3xl font-bold text-amber-100 mb-8 text-center font-serif">
                  Virtual Instruments
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {INSTRUMENTS.map(instrument => (
                    <InstrumentCard
                      key={instrument.id}
                      instrument={instrument}
                      isSelected={selectedInstrument === instrument.id}
                      onClick={handleInstrumentSelect}
                      audioEnabled={audioUnlocked}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="inline-flex items-center space-x-4 bg-gradient-to-r from-amber-800/20 to-amber-900/20 backdrop-blur-lg rounded-lg px-6 py-3 border border-amber-700/30">
            <span className="text-amber-200 font-medium">Auralio Studio</span>
            <span className="text-amber-600">•</span>
            <span className="text-amber-300 text-sm">Professional Virtual Instruments</span>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showSongLibrary && (
          <LegalSongLibrary
            onSongSelect={handleSongSelect}
            onClose={() => setShowSongLibrary(false)}
            userUploadedSongs={userUploadedSongs}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showUserUpload && (
          <UserUploadModal
            onClose={() => setShowUserUpload(false)}
            onUpload={(song) => {
              setUserUploadedSongs(prev => [...prev, song]);
              setShowUserUpload(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default VirtualStudio;
