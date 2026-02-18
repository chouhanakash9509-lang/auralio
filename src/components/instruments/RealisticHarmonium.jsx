import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Harmonium Component
 * Harmonium keyboard with bellows animation
 * Follows the same audio pattern as piano:
 * - New AudioBufferSourceNode per note (oscillator in this case)
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticHarmonium = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onKeyPress 
}) => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [isBellowsMoving, setIsBellowsMoving] = useState(false);
  
  // Track active notes: note -> noteId (same pattern as piano)
  const activeNotesRef = useRef(new Map());
  
  // Harmonium keyboard configuration (2 octaves, C3-B4)
  const whiteKeys = [
    { note: 'C3', key: 'KeyA', position: 0 },
    { note: 'D3', key: 'KeyS', position: 1 },
    { note: 'E3', key: 'KeyD', position: 2 },
    { note: 'F3', key: 'KeyF', position: 3 },
    { note: 'G3', key: 'KeyG', position: 4 },
    { note: 'A3', key: 'KeyH', position: 5 },
    { note: 'B3', key: 'KeyJ', position: 6 },
    { note: 'C4', key: 'KeyK', position: 7 },
    { note: 'D4', key: 'KeyL', position: 8 },
    { note: 'E4', key: 'Semicolon', position: 9 }
  ];
  
  const blackKeys = [
    { note: 'C#3', key: 'KeyW', position: 0.5 },
    { note: 'D#3', key: 'KeyE', position: 1.5 },
    { note: 'F#3', key: 'KeyT', position: 3.5 },
    { note: 'G#3', key: 'KeyY', position: 4.5 },
    { note: 'A#3', key: 'KeyU', position: 5.5 },
    { note: 'C#4', key: 'KeyO', position: 7.5 },
    { note: 'D#4', key: 'KeyP', position: 8.5 }
  ];
  
  // Key mappings for display
  const keyToNote = {};
  whiteKeys.forEach(k => keyToNote[k.key] = k.note);
  blackKeys.forEach(k => keyToNote[k.key] = k.note);
  
  // Play note (follows piano pattern)
  const playNote = useCallback((note) => {
    if (!note) return;
    
    // Don't restart if already playing (same as piano)
    if (activeKeys.has(note)) return;
    
    if (audioEnabled && audioEngine) {
      // Create new AudioBufferSourceNode (oscillator) per note - same as piano
      const noteId = audioEngine.playNote('harmonium', note, 0.6);
      if (noteId) {
        // Track active note - same pattern as piano
        activeNotesRef.current.set(note, noteId);
        console.log(`🎹 NOTE ON: ${note} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(note, 'simulated');
    }
    
    setActiveKeys(prev => new Set([...prev, note]));
    setIsBellowsMoving(true);
    
    onKeyPress?.(note);
  }, [audioEnabled, audioEngine, activeKeys, onKeyPress]);
  
  // Stop note (follows piano pattern)
  const stopNote = useCallback((note) => {
    if (!note) return;
    
    const noteId = activeNotesRef.current.get(note);
    if (!noteId) return;
    
    if (audioEnabled && audioEngine && noteId !== 'simulated') {
      // Proper note-off with fade + stop + disconnect - same as piano
      audioEngine.stopNote(noteId);
      console.log(`🔇 NOTE OFF: ${note}`);
    }
    
    activeNotesRef.current.delete(note);
    setActiveKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(note);
      return newSet;
    });
    
    // Stop bellows if no keys pressed
    if (activeNotesRef.current.size === 0) {
      setTimeout(() => {
        if (activeNotesRef.current.size === 0) {
          setIsBellowsMoving(false);
        }
      }, 500);
    }
  }, [audioEnabled, audioEngine]);
  
  // Cleanup - stop all notes on unmount (same as piano)
  useEffect(() => {
    return () => {
      console.log('🧹 Harmonium unmounting - stopping all notes');
      activeNotesRef.current.forEach((noteId, note) => {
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
      
      const note = keyToNote[e.code];
      if (note) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playNote(note);
      }
    };
    
    const handleKeyUp = (e) => {
      const note = keyToNote[e.code];
      if (note) {
        e.preventDefault();
        setPressedKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(e.code);
          return newSet;
        });
        stopNote(note);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [playNote, stopNote]);
  
  // Mouse handlers for keys
  const handleMouseDown = (note) => {
    playNote(note);
  };
  
  const handleMouseUp = (note) => {
    stopNote(note);
  };
  
  return (
    <div className="bg-gradient-to-b from-amber-900 to-amber-950 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🎹 Harmonium</h2>
        <p className="text-amber-300 text-sm mt-1">Indian classical music keyboard</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-amber-300 text-xs uppercase tracking-wider">Keys:</span>
          {whiteKeys.slice(0, 7).map(k => (
            <span 
              key={k.key}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all ${
                pressedKeys.has(k.key) 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-amber-900/50 text-amber-200 border border-amber-700'
              }`}
            >
              {k.key.replace('Key', '').replace('Semicolon', ';')}: {k.note}
            </span>
          ))}
        </div>
      )}
      
      {/* Harmonium body */}
      <div className="bg-gradient-to-b from-amber-800 to-amber-950 rounded-xl p-6 border-4 border-amber-900 shadow-inner">
        {/* Bellows animation */}
        <div className={`flex justify-center gap-1 mb-4 ${isBellowsMoving ? 'animate-pulse' : ''}`}>
          {[...Array(8)].map((_, i) => (
            <div 
              key={i}
              className={`w-8 h-12 rounded transition-all duration-150 ${
                isBellowsMoving 
                  ? 'bg-gradient-to-b from-amber-600 to-amber-800 scale-y-110' 
                  : 'bg-gradient-to-b from-amber-700 to-amber-900'
              }`}
            />
          ))}
        </div>
        
        {/* Keyboard */}
        <div className="relative mx-auto" style={{ width: '500px', height: '140px' }}>
          {/* White keys */}
          {whiteKeys.map((key) => (
            <motion.button
              key={key.note}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onMouseDown={() => handleMouseDown(key.note)}
              onMouseUp={() => handleMouseUp(key.note)}
              onMouseLeave={() => handleMouseUp(key.note)}
              className={`absolute border-2 border-amber-950 rounded-b-lg transition-all duration-75 ${
                activeKeys.has(key.note) || pressedKeys.has(key.key)
                  ? 'bg-amber-200 border-amber-400 shadow-lg shadow-amber-500/30'
                  : 'bg-white hover:bg-gray-100'
              }`}
              style={{
                left: `${key.position * 48}px`,
                width: '46px',
                height: '120px',
                zIndex: 1
              }}
            >
              <span className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700">
                {key.key.replace('Key', '').replace('Semicolon', ';')}
              </span>
            </motion.button>
          ))}
          
          {/* Black keys */}
          {blackKeys.map((key) => (
            <motion.button
              key={key.note}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onMouseDown={() => handleMouseDown(key.note)}
              onMouseUp={() => handleMouseUp(key.note)}
              onMouseLeave={() => handleMouseUp(key.note)}
              className={`absolute border-2 border-amber-950 rounded-b-lg transition-all duration-75 ${
                activeKeys.has(key.note) || pressedKeys.has(key.key)
                  ? 'bg-gray-800 border-gray-600 shadow-lg shadow-gray-500/30'
                  : 'bg-gray-900 hover:bg-gray-800'
              }`}
              style={{
                left: `${key.position * 48 - 23}px`,
                width: '30px',
                height: '75px',
                zIndex: 2
              }}
            >
              <span className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-300">
                {key.key.replace('Key', '')}
              </span>
            </motion.button>
          ))}
        </div>
        
        {/* Register switches */}
        <div className="flex justify-center gap-2 mt-4">
          <div className="flex items-center gap-1">
            <div className="w-6 h-4 bg-gradient-to-b from-gray-700 to-gray-900 rounded" />
            <span className="text-amber-300 text-xs">4'</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-6 h-4 bg-gradient-to-b from-gray-700 to-gray-900 rounded" />
            <span className="text-amber-300 text-xs">8'</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-6 h-4 bg-gradient-to-b from-gray-700 to-gray-900 rounded" />
            <span className="text-amber-300 text-xs">16'</span>
          </div>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-6 text-center">
        <p className="text-amber-300 text-sm">
          🎹 Press A S D F G H J K L ; keys or click keys
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticHarmonium;
