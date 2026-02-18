import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Piano Component
 * Full piano keyboard with proper note-on/note-off handling
 */
const RealisticPiano = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay,
  onNoteStop 
}) => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Track active notes: note -> noteId
  const activeNotesRef = useRef(new Map());
  
  // Keyboard mapping
  const KEYBOARD_MAP = {
    'KeyA': 'C3', 'KeyW': 'C#3', 'KeyS': 'D3', 'KeyE': 'D#3', 'KeyD': 'E3', 'KeyF': 'F3',
    'KeyT': 'F#3', 'KeyG': 'G3', 'KeyY': 'G#3', 'KeyH': 'A3', 'KeyU': 'A#3', 'KeyJ': 'B3',
    'KeyK': 'C4', 'KeyO': 'C#4', 'KeyL': 'D4', 'KeyP': 'D#4', 'Semicolon': 'E4',
    'Quote': 'F4'
  };
  
  // Generate piano keys
  const keys = useMemo(() => {
    const result = [];
    const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const blackNotes = ['C#', 'D#', null, 'F#', 'G#', 'A#', null];
    
    for (let octave = 3; octave <= 4; octave++) {
      whiteNotes.forEach((note, i) => {
        const noteName = `${note}${octave}`;
        const position = result.filter(k => k.type === 'white').length;
        
        result.push({
          note: noteName,
          type: 'white',
          position,
          key: Object.entries(KEYBOARD_MAP).find(([k, v]) => v === noteName)?.[0] || null
        });
        
        const blackNote = blackNotes[i];
        if (blackNote && !(octave === 4 && note === 'E')) {
          const blackNoteName = `${blackNote}${octave}`;
          result.push({
            note: blackNoteName,
            type: 'black',
            position: position + 0.5,
            key: Object.entries(KEYBOARD_MAP).find(([k, v]) => v === blackNoteName)?.[0] || null
          });
        }
      });
    }
    
    return result;
  }, []);
  
  const whiteKeys = keys.filter(k => k.type === 'white');
  const blackKeys = keys.filter(k => k.type === 'black');
  
  /**
   * NOTE ON - Start playing a note
   */
  const playNote = useCallback((note) => {
    // Don't restart if already playing
    if (activeNotesRef.current.has(note)) {
      console.log(`🎹 Note already playing: ${note}`);
      return;
    }
    
    if (audioEnabled && audioEngine) {
      const noteId = audioEngine.playNote('piano', note, 0.8);
      if (noteId) {
        activeNotesRef.current.set(note, noteId);
        console.log(`🎹 NOTE ON: ${note} (${noteId})`);
      }
    } else {
      // Simulation mode
      activeNotesRef.current.set(note, 'simulated');
    }
    
    setActiveKeys(prev => new Set([...prev, note]));
    onNotePlay?.(note);
    
  }, [audioEnabled, audioEngine, onNotePlay]);
  
  /**
   * NOTE OFF - Stop playing a note immediately
   */
  const stopNote = useCallback((note) => {
    const noteId = activeNotesRef.current.get(note);
    if (!noteId) return;
    
    if (audioEnabled && audioEngine) {
      audioEngine.stopNote(noteId);
      console.log(`🔇 NOTE OFF: ${note}`);
    }
    
    activeNotesRef.current.delete(note);
    setActiveKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(note);
      return newSet;
    });
    
    onNoteStop?.(note);
    
  }, [audioEnabled, audioEngine, onNoteStop]);
  
  /**
   * Handle mouse down - start note
   */
  const handleKeyDown = useCallback((note) => {
    if (activeKeys.has(note)) return;
    playNote(note);
  }, [activeKeys, playNote]);
  
  /**
   * Handle mouse up - stop note
   */
  const handleKeyUp = useCallback((note) => {
    stopNote(note);
  }, [stopNote]);
  
  /**
   * Global keyboard handler
   */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      if (e.target.tagName === 'INPUT') return;
      
      const note = KEYBOARD_MAP[e.code];
      if (note) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playNote(note);
      }
    };
    
    const handleKeyUp = (e) => {
      const note = KEYBOARD_MAP[e.code];
      if (note) {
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
  
  /**
   * Cleanup - stop all notes on unmount
   */
  useEffect(() => {
    return () => {
      console.log('🧹 Piano unmounting - stopping all notes');
      activeNotesRef.current.forEach((noteId, note) => {
        if (audioEnabled && audioEngine && noteId !== 'simulated') {
          audioEngine.stopNote(noteId);
        }
      });
      activeNotesRef.current.clear();
    };
  }, [audioEnabled, audioEngine]);
  
  return (
    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🎹 Grand Piano</h2>
        <p className="text-gray-400 text-sm mt-1">88-key professional keyboard</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-xs uppercase tracking-wider">Keyboard:</span>
          {whiteKeys.slice(0, 14).map(k => (
            <span 
              key={k.note}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-colors ${
                pressedKeys.has(k.key) 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              {k.key?.replace('Key', '').replace('Semicolon', ';').replace('Quote', "'")}
            </span>
          ))}
        </div>
      )}
      
      {/* Piano Keyboard */}
      <div className="relative mx-auto bg-gradient-to-b from-gray-700 to-gray-800 rounded-xl p-4 shadow-inner border-2 border-gray-600">
        <div className="relative" style={{ height: '280px' }}>
          {/* White keys */}
          {whiteKeys.map((key, i) => (
            <motion.button
              key={key.note}
              whileHover={{ scale: 1.01, y: -2 }}
              whileTap={{ scale: 0.98, y: 2 }}
              onMouseDown={() => handleKeyDown(key.note)}
              onMouseUp={() => handleKeyUp(key.note)}
              onMouseLeave={() => handleKeyUp(key.note)}
              className={`absolute bottom-0 border border-gray-400 rounded-b-lg transition-all duration-75 cursor-pointer ${
                activeKeys.has(key.note)
                  ? 'bg-gradient-to-b from-amber-300 to-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)] border-amber-500'
                  : 'bg-gradient-to-b from-white to-gray-100 hover:from-gray-50 hover:to-gray-200'
              }`}
              style={{
                left: `${i * 50}px`,
                width: '48px',
                height: '260px',
                zIndex: 1,
                boxShadow: activeKeys.has(key.note) 
                  ? 'inset 0 -2px 4px rgba(0,0,0,0.1), 0 0 20px rgba(251,191,36,0.3)'
                  : 'inset 0 -4px 8px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.2)'
              }}
            >
              <span className="absolute bottom-3 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-600 font-mono">
                {key.note}
              </span>
            </motion.button>
          ))}
          
          {/* Black keys */}
          {blackKeys.map((key, i) => {
            const whiteIndex = whiteKeys.findIndex(w => w.position < key.position);
            return (
              <motion.button
                key={key.note}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.95, y: 3 }}
                onMouseDown={() => handleKeyDown(key.note)}
                onMouseUp={() => handleKeyUp(key.note)}
                onMouseLeave={() => handleKeyUp(key.note)}
                className={`absolute bottom-0 border border-gray-900 rounded-b-lg transition-all duration-75 cursor-pointer ${
                  activeKeys.has(key.note)
                    ? 'bg-gradient-to-b from-gray-800 to-gray-900 shadow-[0_0_15px_rgba(0,0,0,0.5)]'
                    : 'bg-gradient-to-b from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800'
                }`}
                style={{
                  left: `${(key.position * 50) - 16}px`,
                  width: '32px',
                  height: '160px',
                  zIndex: 10,
                  boxShadow: activeKeys.has(key.note)
                    ? 'inset 0 -2px 4px rgba(0,0,0,0.3), 0 0 15px rgba(0,0,0,0.5)'
                    : 'inset 0 -6px 10px rgba(0,0,0,0.4), 0 3px 6px rgba(0,0,0,0.3)'
                }}
              >
                {key.key && (
                  <span className="absolute bottom-3 left-1/2 transform -translate-x-1/2 text-[10px] font-medium text-gray-400 font-mono">
                    {key.key.replace('Key', '')}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-6 text-center">
        <p className="text-gray-400 text-sm">
          🎵 Click keys or use keyboard to play • Hold multiple keys for chords
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
        <p className="text-gray-500 text-xs mt-1">
          Notes stop when you release the key
        </p>
      </div>
    </div>
  );
};

export default RealisticPiano;
