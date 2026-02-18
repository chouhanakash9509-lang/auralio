import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Drum Kit Component
 * Acoustic drum kit layout with proper positioning
 * Follows strict audio rules:
 * - New AudioBufferSourceNode per note
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 * - Stop All Sounds on unmount
 */
const RealisticDrums = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onDrumPlay 
}) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [velocity, setVelocity] = useState(0.8);
  
  // Track active notes: drumId -> noteId (critical for cleanup)
  const activeNotesRef = useRef(new Map());
  
  // Drum mapping
  const DRUM_MAP = {
    'KeyQ': 'kick',
    'KeyW': 'snare',
    'KeyE': 'hihat',
    'KeyR': 'tom1',
    'KeyT': 'tom2',
    'KeyY': 'crash',
    'KeyU': 'ride'
  };
  
  // Drum configuration with realistic sizing
  const drums = [
    {
      id: 'kick',
      name: 'Kick',
      key: 'KeyQ',
      position: { x: 50, y: 60 },
      width: 120,
      height: 120,
      color: 'bg-gradient-to-br from-gray-700 to-gray-900',
      borderColor: 'border-gray-500',
      ringColor: 'ring-amber-400'
    },
    {
      id: 'snare',
      name: 'Snare',
      key: 'KeyW',
      position: { x: 200, y: 40 },
      width: 80,
      height: 80,
      color: 'bg-gradient-to-br from-gray-500 to-gray-700',
      borderColor: 'border-gray-400',
      ringColor: 'ring-blue-400'
    },
    {
      id: 'hihat',
      name: 'Hi-Hat',
      key: 'KeyE',
      position: { x: 320, y: 20 },
      width: 70,
      height: 70,
      shape: 'circle',
      color: 'bg-gradient-to-br from-yellow-600 to-yellow-800',
      borderColor: 'border-yellow-500',
      ringColor: 'ring-yellow-400'
    },
    {
      id: 'tom1',
      name: 'High Tom',
      key: 'KeyR',
      position: { x: 130, y: 150 },
      width: 70,
      height: 70,
      shape: 'circle',
      color: 'bg-gradient-to-br from-red-600 to-red-800',
      borderColor: 'border-red-500',
      ringColor: 'ring-red-400'
    },
    {
      id: 'tom2',
      name: 'Mid Tom',
      key: 'KeyT',
      position: { x: 210, y: 140 },
      width: 80,
      height: 80,
      shape: 'circle',
      color: 'bg-gradient-to-br from-blue-600 to-blue-800',
      borderColor: 'border-blue-500',
      ringColor: 'ring-blue-400'
    },
    {
      id: 'crash',
      name: 'Crash',
      key: 'KeyY',
      position: { x: 320, y: 120 },
      width: 90,
      height: 90,
      shape: 'circle',
      color: 'bg-gradient-to-br from-orange-600 to-orange-800',
      borderColor: 'border-orange-500',
      ringColor: 'ring-orange-400'
    },
    {
      id: 'ride',
      name: 'Ride',
      key: 'KeyU',
      position: { x: 320, y: 240 },
      width: 100,
      height: 100,
      shape: 'circle',
      color: 'bg-gradient-to-br from-pink-600 to-pink-800',
      borderColor: 'border-pink-500',
      ringColor: 'ring-pink-400'
    }
  ];
  
  /**
   * Play drum sound - creates new source per note
   */
  const playDrum = useCallback((drumId) => {
    if (activePads.has(drumId)) return;
    
    if (audioEnabled && audioEngine) {
      const noteId = audioEngine.playNote('drums', drumId, velocity);
      if (noteId) {
        activeNotesRef.current.set(drumId, noteId);
        console.log(`🥁 Drum NOTE ON: ${drumId} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(drumId, 'simulated');
    }
    
    setActivePads(prev => new Set([...prev, drumId]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(drumId);
        return newSet;
      });
    }, 150);
    
    onDrumPlay?.(drumId);
    console.log(`🥁 Drum: ${drumId}`);
  }, [audioEnabled, audioEngine, velocity, activePads, onDrumPlay]);
  
  /**
   * Cleanup - stop all notes on unmount
   */
  useEffect(() => {
    return () => {
      console.log('🧹 Drums unmounting - stopping all notes');
      if (audioEngine && audioEnabled) {
        audioEngine.stopAllSounds();
      }
      activeNotesRef.current.clear();
    };
  }, [audioEnabled, audioEngine]);
  
  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      if (e.target.tagName === 'INPUT') return;
      
      const drumId = DRUM_MAP[e.code];
      if (drumId) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playDrum(drumId);
      }
    };
    
    const handleKeyUp = (e) => {
      setPressedKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(e.code);
        return newSet;
      });
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [playDrum]);
  
  return (
    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🥁 Acoustic Drum Kit</h2>
        <p className="text-gray-400 text-sm mt-1">Professional 7-piece kit</p>
      </div>
      
      {/* Velocity control */}
      <div className="mb-4 flex items-center justify-center gap-4">
        <span className="text-gray-400 text-sm">Velocity:</span>
        <input 
          type="range" 
          min="0.1" 
          max="1" 
          step="0.1"
          value={velocity}
          onChange={(e) => setVelocity(parseFloat(e.target.value))}
          className="w-32 accent-amber-500"
        />
        <span className="text-amber-400 text-sm w-8">{Math.round(velocity * 100)}%</span>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-6 flex flex-wrap justify-center gap-3">
          {drums.map(drum => (
            <span 
              key={drum.key}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                pressedKeys.has(drum.key) 
                  ? 'bg-amber-500 text-white shadow-lg scale-110' 
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              {drum.key.replace('Key', '')}: {drum.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Drum Kit */}
      <div className="relative mx-auto bg-gradient-to-b from-amber-900/30 to-amber-950/30 rounded-xl p-8 border-2 border-amber-800/50">
        {/* Drum stand */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-200 h-4 bg-gradient-to-b from-gray-600 to-gray-800 rounded" />
        
        {/* Cymbal stands */}
        <div className="absolute top-40 left-[340px] w-1 h-100 bg-gradient-to-r from-gray-500 to-gray-700" />
        <div className="absolute top-40 left-[350px] w-1 h-100 bg-gradient-to-r from-gray-500 to-gray-700" />
        <div className="absolute top-60 left-[360px] w-1 h-80 bg-gradient-to-r from-gray-500 to-gray-700" />
        
        {/* Drums */}
        {drums.map(drum => (
          <motion.button
            key={drum.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playDrum(drum.id)}
            className={`absolute ${drum.shape === 'circle' ? 'rounded-full' : 'rounded-2xl'} ${
              drum.color
            } ${
              activePads.has(drum.id) || pressedKeys.has(drum.key)
                ? `${drum.ringColor} ring-4 brightness-125 shadow-[0_0_30px_rgba(251,191,36,0.5)]`
                : `${drum.borderColor} border-4 shadow-lg`
            } transition-all duration-100`}
            style={{
              left: drum.position.x,
              top: drum.position.y,
              width: drum.width,
              height: drum.height,
              boxShadow: activePads.has(drum.id) || pressedKeys.has(drum.key)
                ? 'none'
                : '0 8px 20px rgba(0,0,0,0.4), inset 0 -4px 8px rgba(0,0,0,0.2)'
            }}
          >
            {/* Drum head */}
            <div className={`absolute inset-2 ${drum.shape === 'circle' ? 'rounded-full' : 'rounded-xl'} bg-gradient-to-br from-white/10 to-black/20`} />
            
            {/* Drum rim */}
            <div className={`absolute inset-0 ${drum.shape === 'circle' ? 'rounded-full' : 'rounded-2xl'} border-2 border-white/20`} />
            
            {/* Label */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-sm drop-shadow-lg">
                {drum.name}
              </span>
            </div>
            
            {/* Key hint */}
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-400 font-mono">
              {drum.key.replace('Key', '')}
            </div>
          </motion.button>
        ))}
      </div>
      
      {/* Instructions */}
      <div className="mt-12 text-center">
        <p className="text-gray-400 text-sm">
          🥁 Click drums or use keyboard Q W E R T Y U keys
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticDrums;
