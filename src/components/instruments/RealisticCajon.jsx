import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Cajon Component
 * Peruvian box percussion instrument
 * Follows the same audio pattern as piano:
 * - New AudioBufferSourceNode per note (oscillator in this case)
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticCajon = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay 
}) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Track active notes: padId -> noteId (same pattern as piano)
  const activeNotesRef = useRef(new Map());
  
  // Cajon key mapping
  const CAJON_MAP = {
    'KeyQ': 'kick',      // Low thump - center
    'KeyW': 'snare',     // Tapa - slap sound
    'KeyE': 'hiHat',     // High tap - high frequency
    'KeyA': 'bass',      // Bass - left side
    'KeyS': 'tip',       // Tip - finger tip
    'KeyD': 'heel'       // Heel - heel of hand
  };
  
  // Cajon pads configuration
  const pads = [
    {
      id: 'kick',
      name: 'Kick',
      sound: 'Deep bass - center',
      key: 'KeyQ',
      position: { x: 150, y: 20 },
      width: 80,
      height: 60,
      color: 'bg-gradient-to-br from-gray-800 to-gray-950',
      borderColor: 'border-gray-600',
      zone: 'center'
    },
    {
      id: 'bass',
      name: 'Bass',
      sound: 'Left side bass',
      key: 'KeyA',
      position: { x: 60, y: 20 },
      width: 70,
      height: 50,
      color: 'bg-gradient-to-br from-amber-700 to-amber-900',
      borderColor: 'border-amber-500',
      zone: 'left'
    },
    {
      id: 'snare',
      name: 'Slap',
      sound: 'Tapa - finger slap',
      key: 'KeyW',
      position: { x: 150, y: 90 },
      width: 80,
      height: 50,
      color: 'bg-gradient-to-br from-orange-600 to-orange-800',
      borderColor: 'border-orange-400',
      zone: 'center'
    },
    {
      id: 'tip',
      name: 'Tip',
      sound: 'Finger tip tap',
      key: 'KeyS',
      position: { x: 240, y: 20 },
      width: 70,
      height: 50,
      color: 'bg-gradient-to-br from-yellow-600 to-yellow-800',
      borderColor: 'border-yellow-400',
      zone: 'right'
    },
    {
      id: 'heel',
      name: 'Heel',
      sound: 'Heel of hand',
      key: 'KeyD',
      position: { x: 240, y: 80 },
      width: 70,
      height: 50,
      color: 'bg-gradient-to-br from-red-600 to-red-800',
      borderColor: 'border-red-400',
      zone: 'right'
    },
    {
      id: 'hiHat',
      name: 'Hi-Hat',
      sound: 'High tap',
      key: 'KeyE',
      position: { x: 150, y: 150 },
      width: 80,
      height: 40,
      color: 'bg-gradient-to-br from-yellow-500 to-yellow-700',
      borderColor: 'border-yellow-300',
      zone: 'top'
    }
  ];
  
  // Play cajon sound (follows piano pattern)
  const playPad = useCallback((padId) => {
    // Don't restart if already playing (same as piano)
    if (activePads.has(padId)) return;
    
    if (audioEnabled && audioEngine) {
      // Create new AudioBufferSourceNode (oscillator) per note - same as piano
      const noteId = audioEngine.playNote('cajon', padId, 0.7);
      if (noteId) {
        // Track active note - same pattern as piano
        activeNotesRef.current.set(padId, noteId);
        console.log(`🪵 NOTE ON: ${padId} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(padId, 'simulated');
    }
    
    setActivePads(prev => new Set([...prev, padId]));
    
    onNotePlay?.(padId);
    console.log(`🪵 Cajon: ${padId}`);
  }, [audioEnabled, audioEngine, activePads, onNotePlay]);
  
  // Cleanup - stop all notes on unmount (same as piano)
  useEffect(() => {
    return () => {
      console.log('🧹 Cajon unmounting - stopping all notes');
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
      
      const padId = CAJON_MAP[e.code];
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
    <div className="bg-gradient-to-b from-gray-800 to-gray-950 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-100 font-serif">🪵 Cajon</h2>
        <p className="text-gray-400 text-sm mt-1">Peruvian box percussion</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-xs uppercase tracking-wider">Zones:</span>
          {pads.map(pad => (
            <span 
              key={pad.key}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all ${
                pressedKeys.has(pad.key) 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-gray-700 text-gray-300 border border-gray-600'
              }`}
            >
              {pad.key.replace('Key', '')}: {pad.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Cajon box */}
      <div className="relative mx-auto" style={{ width: '380px', height: '240px' }}>
        {/* Cajon body */}
        <div className="absolute inset-0 bg-gradient-to-b from-amber-600 to-amber-800 rounded-lg shadow-2xl border-4 border-amber-950 overflow-hidden">
          {/* Wood grain effect */}
          <div className="absolute inset-0 opacity-20">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i}
                className="absolute h-full w-2 bg-amber-950"
                style={{ left: `${i * 8.5}%` }}
              />
            ))}
          </div>
          
          {/* Front panel (playing surface) */}
          <div className="absolute inset-4 bg-gradient-to-br from-amber-200 to-amber-400 rounded shadow-inner">
            {/* Tapa (front plate) texture */}
            <div className="absolute inset-0 opacity-30">
              {[...Array(20)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute w-full h-px bg-amber-900"
                  style={{ top: `${i * 5}%` }}
                />
              ))}
            </div>
            
            {/* Strike zones visualization */}
            <div className="absolute inset-0 p-4">
              {/* Bass zone - left */}
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 w-16 h-24 border-2 border-amber-900/40 rounded-lg flex items-center justify-center">
                <span className="text-amber-900/50 text-xs font-bold">BASS</span>
              </div>
              
              {/* Kick zone - center */}
              <div className="absolute left-1/2 transform -translate-x-1/2 top-2 w-24 h-16 border-2 border-amber-900/40 rounded-lg flex items-center justify-center">
                <span className="text-amber-900/50 text-xs font-bold">KICK</span>
              </div>
              
              {/* Snare zone - center bottom */}
              <div className="absolute left-1/2 transform -translate-x-1/2 bottom-2 w-28 h-16 border-2 border-amber-900/40 rounded-lg flex items-center justify-center">
                <span className="text-amber-900/50 text-xs font-bold">SLAP</span>
              </div>
              
              {/* Tip/Heel zones - right */}
              <div className="absolute right-2 top-8 w-14 h-20 border-2 border-amber-900/40 rounded-lg flex items-center justify-center">
                <span className="text-amber-900/50 text-[10px] font-bold">TIP</span>
              </div>
            </div>
          </div>
          
          {/* Side panels */}
          <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-amber-950 to-amber-800" />
          <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-l from-amber-950 to-amber-800" />
          
          {/* Back hole */}
          <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-6 h-20 bg-gradient-to-l from-black to-gray-900 rounded-l-lg" />
        </div>
        
        {/* Strike pads */}
        <div className="absolute inset-4 p-4">
          {/* Kick */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playPad('kick')}
            className={`absolute rounded-lg ${
              pads.find(p => p.id === 'kick').color
            } ${
              activePads.has('kick') || pressedKeys.has('KeyQ')
                ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'border-2 border-gray-500 shadow-lg'
            } transition-all duration-75`}
            style={{
              left: `${pads.find(p => p.id === 'kick').position.x}px`,
              top: `${pads.find(p => p.id === 'kick').position.y}px`,
              width: `${pads.find(p => p.id === 'kick').width}px`,
              height: `${pads.find(p => p.id === 'kick').height}px`,
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {pads.find(p => p.id === 'kick').key.replace('Key', '')}
            </span>
          </motion.button>
          
          {/* Bass */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playPad('bass')}
            className={`absolute rounded-lg ${
              pads.find(p => p.id === 'bass').color
            } ${
              activePads.has('bass') || pressedKeys.has('KeyA')
                ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'border-2 border-amber-500 shadow-lg'
            } transition-all duration-75`}
            style={{
              left: `${pads.find(p => p.id === 'bass').position.x}px`,
              top: `${pads.find(p => p.id === 'bass').position.y}px`,
              width: `${pads.find(p => p.id === 'bass').width}px`,
              height: `${pads.find(p => p.id === 'bass').height}px`,
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {pads.find(p => p.id === 'bass').key.replace('Key', '')}
            </span>
          </motion.button>
          
          {/* Snare */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playPad('snare')}
            className={`absolute rounded-lg ${
              pads.find(p => p.id === 'snare').color
            } ${
              activePads.has('snare') || pressedKeys.has('KeyW')
                ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'border-2 border-orange-400 shadow-lg'
            } transition-all duration-75`}
            style={{
              left: `${pads.find(p => p.id === 'snare').position.x}px`,
              top: `${pads.find(p => p.id === 'snare').position.y}px`,
              width: `${pads.find(p => p.id === 'snare').width}px`,
              height: `${pads.find(p => p.id === 'snare').height}px`,
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {pads.find(p => p.id === 'snare').key.replace('Key', '')}
            </span>
          </motion.button>
          
          {/* Tip */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playPad('tip')}
            className={`absolute rounded-lg ${
              pads.find(p => p.id === 'tip').color
            } ${
              activePads.has('tip') || pressedKeys.has('KeyS')
                ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'border-2 border-yellow-400 shadow-lg'
            } transition-all duration-75`}
            style={{
              left: `${pads.find(p => p.id === 'tip').position.x}px`,
              top: `${pads.find(p => p.id === 'tip').position.y}px`,
              width: `${pads.find(p => p.id === 'tip').width}px`,
              height: `${pads.find(p => p.id === 'tip').height}px`,
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {pads.find(p => p.id === 'tip').key.replace('Key', '')}
            </span>
          </motion.button>
          
          {/* Heel */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playPad('heel')}
            className={`absolute rounded-lg ${
              pads.find(p => p.id === 'heel').color
            } ${
              activePads.has('heel') || pressedKeys.has('KeyD')
                ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'border-2 border-red-400 shadow-lg'
            } transition-all duration-75`}
            style={{
              left: `${pads.find(p => p.id === 'heel').position.x}px`,
              top: `${pads.find(p => p.id === 'heel').position.y}px`,
              width: `${pads.find(p => p.id === 'heel').width}px`,
              height: `${pads.find(p => p.id === 'heel').height}px`,
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {pads.find(p => p.id === 'heel').key.replace('Key', '')}
            </span>
          </motion.button>
          
          {/* Hi-Hat */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => playPad('hiHat')}
            className={`absolute rounded-lg ${
              pads.find(p => p.id === 'hiHat').color
            } ${
              activePads.has('hiHat') || pressedKeys.has('KeyE')
                ? 'brightness-125 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'border-2 border-yellow-300 shadow-lg'
            } transition-all duration-75`}
            style={{
              left: `${pads.find(p => p.id === 'hiHat').position.x}px`,
              top: `${pads.find(p => p.id === 'hiHat').position.y}px`,
              width: `${pads.find(p => p.id === 'hiHat').width}px`,
              height: `${pads.find(p => p.id === 'hiHat').height}px`,
            }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {pads.find(p => p.id === 'hiHat').key.replace('Key', '')}
            </span>
          </motion.button>
        </div>
      </div>
      
      {/* Sound legend */}
      <div className="mt-4 bg-gray-900/50 rounded-lg p-4">
        <h4 className="text-gray-300 text-sm font-semibold mb-2">Playing Zones</h4>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
          {pads.map(pad => (
            <div key={pad.id} className="flex justify-between">
              <span>{pad.key.replace('Key', '')} - {pad.name}:</span>
              <span className="text-gray-500">{pad.sound}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-gray-400 text-sm">
          🪵 Press Q W E A S D keys • Slap right side for snare, tap left for bass
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticCajon;
