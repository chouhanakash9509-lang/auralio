import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Tabla Component
 * Traditional Indian percussion with dayan and bayan
 * Follows the same audio pattern as piano:
 * - New AudioBufferSourceNode per note (oscillator in this case)
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticTabla = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay 
}) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Track active notes: padId -> noteId (same pattern as piano)
  const activeNotesRef = useRef(new Map());
  
  // Tabla key mapping
  const TABLA_MAP = {
    'KeyF': 'dha',    // Dayan - main stroke
    'KeyD': 'dhin',   // Bayan - main stroke
    'KeyS': 'ta',     // Dayan - light stroke
    'KeyA': 'tin',    // Bayan - light stroke
    'KeyG': 'na',     // Dayan - open
    'KeyH': 'tun',    // Bayan - open
    'KeyR': 'ge',     // Bayan - bass edge
    'KeyT': 'ket'     // Dayan - edge
  };
  
  // Tabla pads configuration
  const pads = [
    {
      id: 'dha',
      name: 'Dha',
      sound: 'Full stroke (both)',
      dayan: true,
      key: 'KeyF',
      position: { x: 20, y: 50 },
      width: 70,
      height: 70,
      color: 'bg-gradient-to-br from-orange-600 to-red-800',
      borderColor: 'border-orange-500'
    },
    {
      id: 'dhin',
      name: 'Dhin',
      sound: 'Bayan main',
      bayan: true,
      key: 'KeyD',
      position: { x: 200, y: 30 },
      width: 100,
      height: 100,
      color: 'bg-gradient-to-br from-red-600 to-red-900',
      borderColor: 'border-red-500'
    },
    {
      id: 'ta',
      name: 'Ta',
      sound: 'Dayan light',
      dayan: true,
      key: 'KeyS',
      position: { x: 110, y: 50 },
      width: 60,
      height: 60,
      color: 'bg-gradient-to-br from-yellow-600 to-amber-800',
      borderColor: 'border-yellow-500'
    },
    {
      id: 'tin',
      name: 'Tin',
      sound: 'Bayan light',
      bayan: true,
      key: 'KeyA',
      position: { x: 140, y: 100 },
      width: 70,
      height: 70,
      color: 'bg-gradient-to-br from-green-600 to-green-900',
      borderColor: 'border-green-500'
    },
    {
      id: 'na',
      name: 'Na',
      sound: 'Dayan open',
      dayan: true,
      key: 'KeyG',
      position: { x: 110, y: 130 },
      width: 50,
      height: 50,
      color: 'bg-gradient-to-br from-blue-600 to-blue-800',
      borderColor: 'border-blue-500'
    },
    {
      id: 'tun',
      name: 'Tun',
      sound: 'Bayan open',
      bayan: true,
      key: 'KeyH',
      position: { x: 260, y: 80 },
      width: 80,
      height: 80,
      color: 'bg-gradient-to-br from-purple-600 to-purple-900',
      borderColor: 'border-purple-500'
    }
  ];
  
  // Play tabla sound (follows piano pattern)
  const playPad = useCallback((padId) => {
    // Don't restart if already playing (same as piano)
    if (activePads.has(padId)) return;
    
    if (audioEnabled && audioEngine) {
      // Create new AudioBufferSourceNode (oscillator) per note - same as piano
      const noteId = audioEngine.playNote('tabla', padId, 0.7);
      if (noteId) {
        // Track active note - same pattern as piano
        activeNotesRef.current.set(padId, noteId);
        console.log(`🪘 NOTE ON: ${padId} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(padId, 'simulated');
    }
    
    setActivePads(prev => new Set([...prev, padId]));
    
    onNotePlay?.(padId);
    console.log(`🪘 Tabla: ${padId}`);
  }, [audioEnabled, audioEngine, activePads, onNotePlay]);
  
  // Cleanup - stop all notes on unmount (same as piano)
  useEffect(() => {
    return () => {
      console.log('🧹 Tabla unmounting - stopping all notes');
      activeNotesRef.current.forEach((noteId, padId) => {
        if (audioEnabled && audioEngine && noteId !== 'simulated') {
          audioEngine.stopNote(noteId);
        }
      });
      activeNotesRef.current.clear();
    };
  }, [audioEnabled, audioEngine]);
  
  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      if (e.target.tagName === 'INPUT') return;
      
      const padId = TABLA_MAP[e.code];
      if (padId) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playPad(padId);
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
  }, [playPad]);
  
  return (
    <div className="bg-gradient-to-b from-amber-900 to-amber-950 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🪘 Tabla</h2>
        <p className="text-amber-300 text-sm mt-1">Traditional Indian percussion pair</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-amber-300 text-xs uppercase tracking-wider">Strokes:</span>
          {pads.map(pad => (
            <span 
              key={pad.key}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all ${
                pressedKeys.has(pad.key) 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-amber-900/50 text-amber-200 border border-amber-700'
              }`}
            >
              {pad.key.replace('Key', '')}: {pad.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Tabla setup */}
      <div className="relative mx-auto">
        {/* Bayan (left drum - bass) */}
        <div className="absolute left-0 top-0">
          <div className="text-amber-200 text-sm font-semibold mb-2 text-center">Bayan (Left)</div>
          <div className="w-32 h-40 bg-gradient-to-br from-red-800 to-red-950 rounded-3xl shadow-2xl border-4 border-red-700 flex items-center justify-center">
            {/* Drum head */}
            <div className="w-24 h-32 bg-gradient-to-br from-amber-100 to-amber-300 rounded-2xl shadow-inner flex items-center justify-center">
              {/* Syahi (black spot) */}
              <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-lg" />
            </div>
          </div>
        </div>
        
        {/* Dayan (right drum - treble) */}
        <div className="absolute left-40 top-10">
          <div className="text-amber-200 text-sm font-semibold mb-2 text-center">Dayan (Right)</div>
          <div className="w-20 h-48 bg-gradient-to-br from-amber-700 to-amber-950 rounded-full shadow-2xl border-4 border-amber-600 flex items-center justify-center">
            {/* Drum head */}
            <div className="w-14 h-40 bg-gradient-to-br from-amber-100 to-amber-300 rounded-full shadow-inner flex flex-col items-center justify-center">
              {/* Syahi */}
              <div className="w-8 h-8 bg-gradient-to-br from-gray-800 to-black rounded-full mb-1" />
              {/* Kinar (rim) */}
              <div className="w-12 h-1 bg-gradient-to-r from-amber-600 to-amber-800 rounded" />
            </div>
          </div>
        </div>
        
        {/* Pairs (striking zones) */}
        <div className="absolute left-0 top-40">
          {/* Bayan striking zones */}
          <div className="w-32 h-32 flex flex-wrap gap-2 p-2">
            {pads.filter(p => p.bayan).map(pad => (
              <motion.button
                key={pad.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => playPad(pad.id)}
                className={`relative ${pad.shape === 'circle' ? 'rounded-full' : 'rounded-lg'} ${
                  pad.color
                } ${
                  activePads.has(pad.id) || pressedKeys.has(pad.key)
                    ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                    : 'border-2 border-white/20 shadow-lg'
                } transition-all duration-75`}
                style={{
                  width: pad.width / 2,
                  height: pad.height / 2,
                }}
              >
                <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white">
                  {pad.key.replace('Key', '')}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
        
        {/* Dayan striking zones */}
        <div className="absolute left-44 top-48">
          <div className="w-20 h-32 flex flex-col gap-1 p-1">
            {pads.filter(p => p.dayan).map(pad => (
              <motion.button
                key={pad.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => playPad(pad.id)}
                className={`relative rounded-lg ${
                  pad.color
                } ${
                  activePads.has(pad.id) || pressedKeys.has(pad.key)
                    ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                    : 'border-2 border-white/20 shadow-lg'
                } transition-all duration-75`}
                style={{
                  width: '100%',
                  height: pad.height / 3,
                }}
              >
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                  {pad.name}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Sound legend */}
      <div className="mt-48 bg-amber-950/50 rounded-lg p-4">
        <h4 className="text-amber-200 text-sm font-semibold mb-2">Stroke Types</h4>
        <div className="grid grid-cols-2 gap-2 text-xs text-amber-300/70">
          {pads.map(pad => (
            <div key={pad.id} className="flex justify-between">
              <span>{pad.key.replace('Key', '')} - {pad.name}:</span>
              <span className="text-amber-400">{pad.sound}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-amber-300 text-sm">
          🪘 Press F D S A G H keys • Practice bol patterns: Dha Dhin Ta Tin
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticTabla;
