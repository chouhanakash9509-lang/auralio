import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Dholak Component
 * Traditional Indian folk percussion
 * Follows the same audio pattern as piano:
 * - New AudioBufferSourceNode per note (oscillator in this case)
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticDholak = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay 
}) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Track active notes: padId -> noteId (same pattern as piano)
  const activeNotesRef = useRef(new Map());
  
  // Dholak key mapping
  const DHOLAK_MAP = {
    'KeyQ': 'ta',      // Dayan (right) - treble
    'KeyW': 'tu',      // Dayan - light
    'KeyE': 'na',      // Dayan - open
    'KeyA': 'dhin',    // Bayan (left) - bass
    'KeyS': 'dhigh',   // Bayan - heavy
    'KeyD': 'ge'       // Bayan - bass edge
  };
  
  // Dholak pads configuration
  const pads = [
    {
      id: 'ta',
      name: 'Ta',
      sound: 'Dayan treble',
      side: 'dayan',
      key: 'KeyQ',
      position: { x: 180, y: 40 },
      width: 50,
      height: 70,
      color: 'bg-gradient-to-br from-yellow-500 to-amber-700',
      borderColor: 'border-yellow-400'
    },
    {
      id: 'tu',
      name: 'Tu',
      sound: 'Dayan light',
      side: 'dayan',
      key: 'KeyW',
      position: { x: 240, y: 40 },
      width: 45,
      height: 65,
      color: 'bg-gradient-to-br from-orange-500 to-amber-700',
      borderColor: 'border-orange-400'
    },
    {
      id: 'na',
      name: 'Na',
      sound: 'Dayan open',
      side: 'dayan',
      key: 'KeyE',
      position: { x: 295, y: 40 },
      width: 55,
      height: 75,
      color: 'bg-gradient-to-br from-red-500 to-red-700',
      borderColor: 'border-red-400'
    },
    {
      id: 'dhin',
      name: 'Dhin',
      sound: 'Bayan bass',
      side: 'bayan',
      key: 'KeyA',
      position: { x: 40, y: 20 },
      width: 80,
      height: 100,
      color: 'bg-gradient-to-br from-green-600 to-green-800',
      borderColor: 'border-green-400'
    },
    {
      id: 'dhigh',
      name: 'Dhigh',
      sound: 'Bayan heavy',
      side: 'bayan',
      key: 'KeyS',
      position: { x: 130, y: 20 },
      width: 70,
      height: 90,
      color: 'bg-gradient-to-br from-blue-600 to-blue-800',
      borderColor: 'border-blue-400'
    },
    {
      id: 'ge',
      name: 'Ge',
      sound: 'Bayan edge',
      side: 'bayan',
      key: 'KeyD',
      position: { x: 70, y: 130 },
      width: 90,
      height: 60,
      color: 'bg-gradient-to-br from-purple-600 to-purple-800',
      borderColor: 'border-purple-400'
    }
  ];
  
  // Play dholak sound (follows piano pattern)
  const playPad = useCallback((padId) => {
    // Don't restart if already playing (same as piano)
    if (activePads.has(padId)) return;
    
    if (audioEnabled && audioEngine) {
      // Create new AudioBufferSourceNode (oscillator) per note - same as piano
      const noteId = audioEngine.playNote('dholak', padId, 0.7);
      if (noteId) {
        // Track active note - same pattern as piano
        activeNotesRef.current.set(padId, noteId);
        console.log(`🥁 NOTE ON: ${padId} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(padId, 'simulated');
    }
    
    setActivePads(prev => new Set([...prev, padId]));
    
    onNotePlay?.(padId);
    console.log(`🥁 Dholak: ${padId}`);
  }, [audioEnabled, audioEngine, activePads, onNotePlay]);
  
  // Cleanup - stop all notes on unmount (same as piano)
  useEffect(() => {
    return () => {
      console.log('🧹 Dholak unmounting - stopping all notes');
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
      
      const padId = DHOLAK_MAP[e.code];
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
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🥁 Dholak</h2>
        <p className="text-amber-300 text-sm mt-1">Indian folk percussion - double-headed drum</p>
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
      
      {/* Dholak drums */}
      <div className="relative mx-auto" style={{ width: '360px', height: '220px' }}>
        {/* Bayan (left drum - bass) */}
        <div className="absolute left-0 top-0">
          <div className="text-amber-200 text-xs font-semibold mb-2 text-center">Bayan (Left)</div>
          <div className="w-36 h-44 bg-gradient-to-br from-amber-700 to-amber-950 rounded-xl shadow-2xl border-4 border-amber-800 flex items-center justify-center">
            {/* Drum head */}
            <div className="w-28 h-36 bg-gradient-to-br from-amber-200 to-amber-400 rounded-lg shadow-inner flex items-center justify-center">
              {/* Syahi (black spot) */}
              <div className="w-14 h-14 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-lg" />
            </div>
          </div>
        </div>
        
        {/* Dayan (right drum - treble) */}
        <div className="absolute left-44 top-8">
          <div className="text-amber-200 text-xs font-semibold mb-2 text-center">Dayan (Right)</div>
          <div className="w-28 h-56 bg-gradient-to-br from-amber-600 to-amber-900 rounded-lg shadow-2xl border-4 border-amber-700 flex items-center justify-center">
            {/* Drum head */}
            <div className="w-22 h-48 bg-gradient-to-br from-amber-200 to-amber-400 rounded shadow-inner flex flex-col items-center justify-center">
              {/* Syahi */}
              <div className="w-10 h-10 bg-gradient-to-br from-gray-800 to-black rounded-full mb-2" />
              {/* Kinar */}
              <div className="w-16 h-2 bg-gradient-to-r from-amber-600 to-amber-800 rounded" />
            </div>
          </div>
        </div>
        
        {/* Pairs (striking zones) */}
        {/* Bayan zones */}
        <div className="absolute left-0 top-44">
          <div className="w-36 h-20 flex gap-2 p-1">
            {pads.filter(p => p.side === 'bayan').slice(0, 2).map(pad => (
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
                    : `border-2 ${pad.borderColor} shadow-lg`
                } transition-all duration-75`}
                style={{
                  width: pad.width * 0.8,
                  height: pad.height * 0.7,
                }}
              >
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                  {pad.key.replace('Key', '')}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
        
        {/* Bayan edge zone */}
        <div className="absolute left-8 top-66">
          {pads.filter(p => p.side === 'bayan').slice(2).map(pad => (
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
                  : `border-2 ${pad.borderColor} shadow-lg`
              } transition-all duration-75`}
              style={{
                width: pad.width * 0.7,
                height: pad.height * 0.6,
              }}
            >
              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                {pad.key.replace('Key', '')}
              </span>
            </motion.button>
          ))}
        </div>
        
        {/* Dayan zones */}
        <div className="absolute left-46 top-64">
          <div className="w-28 h-24 flex flex-col gap-1 p-1">
            {pads.filter(p => p.side === 'dayan').map(pad => (
              <motion.button
                key={pad.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => playPad(pad.id)}
                className={`relative rounded ${
                  pad.color
                } ${
                  activePads.has(pad.id) || pressedKeys.has(pad.key)
                    ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                    : `border-2 ${pad.borderColor} shadow-lg`
                } transition-all duration-75`}
                style={{
                  width: '100%',
                  height: pad.height * 0.35,
                }}
              >
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                  {pad.name}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Sound legend */}
      <div className="mt-6 bg-amber-950/50 rounded-lg p-4">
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
          🥁 Press Q W E A S D keys • Traditional rhythm: Dhin Dhin Ta Tu Na
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticDholak;
