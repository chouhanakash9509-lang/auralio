import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Flute Component
 * Western concert flute with finger holes
 * Follows strict audio rules:
 * - New AudioBufferSourceNode per note
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticFlute = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay,
  onNoteStop
}) => {
  const [activeHoles, setActiveHoles] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [isBlowing, setIsBlowing] = useState(false);
  const [currentNote, setCurrentNote] = useState(null);
  
  // Track active notes: note -> noteId (critical for stopNote)
  const activeNotesRef = useRef(new Map());
  
  // Flute hole configuration
  const holes = [
    { id: 0, name: 'None', key: null, position: 0, covered: false },
    { id: 1, name: 'B', key: 'KeyQ', position: 10, covered: false },
    { id: 2, name: 'A', key: 'KeyW', position: 15, covered: false },
    { id: 3, name: 'G', key: 'KeyE', position: 22, covered: false },
    { id: 4, name: 'F#', key: 'KeyR', position: 30, covered: false },
    { id: 5, name: 'F', key: 'KeyT', position: 38, covered: false },
    { id: 6, name: 'E', key: 'KeyY', position: 48, covered: false },
    { id: 7, name: 'D', key: 'KeyU', position: 60, covered: false },
    { id: 8, name: 'C#', key: 'KeyI', position: 75, covered: false },
    { id: 9, name: 'C', key: 'KeyO', position: 90, covered: false }
  ];
  
  // Note calculation based on covered holes
  const calculateNote = (coveredHoles) => {
    const count = coveredHoles.size;
    const notes = ['C6', 'A5', 'G5', 'F#5', 'F5', 'E5', 'D5', 'C#5', 'C5'];
    return notes[Math.min(count, notes.length - 1)];
  };
  
  // Hole to key mapping
  const HOLE_KEY_MAP = {
    'KeyQ': 1,  // B
    'KeyW': 2,  // A
    'KeyE': 3,  // G
    'KeyR': 4,  // F#
    'KeyT': 5,  // F
    'KeyY': 6,  // E
    'KeyU': 7,  // D
    'KeyI': 8,  // C#
    'KeyO': 9   // C
  };
  
  /**
   * STOP current note - clean release
   */
  const stopCurrentNote = useCallback(() => {
    const currentNoteId = activeNotesRef.current.get('current');
    if (currentNoteId) {
      if (audioEnabled && audioEngine && currentNoteId !== 'simulated') {
        audioEngine.stopNote(currentNoteId);
        console.log(`🔇 Flute NOTE OFF: ${currentNote}`);
      }
      activeNotesRef.current.delete('current');
    }
    onNoteStop?.(currentNote);
    setCurrentNote(null);
  }, [audioEnabled, audioEngine, currentNote, onNoteStop]);
  
  /**
   * Play note - creates new source per note
   */
  const playNote = useCallback((note) => {
    // Stop previous note first (for smooth transition)
    stopCurrentNote();
    
    if (audioEnabled && audioEngine) {
      const noteId = audioEngine.playNote('flute', note, 0.6);
      if (noteId) {
        activeNotesRef.current.set('current', noteId);
        console.log(`🪈 Flute NOTE ON: ${note} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set('current', 'simulated');
    }
    
    setCurrentNote(note);
    onNotePlay?.(note);
  }, [audioEnabled, audioEngine, onNotePlay, stopCurrentNote]);
  
  /**
   * Cleanup - stop all notes on unmount
   */
  useEffect(() => {
    return () => {
      console.log('🧹 Flute unmounting - stopping all notes');
      activeNotesRef.current.forEach((noteId, note) => {
        if (audioEnabled && audioEngine && noteId !== 'simulated') {
          audioEngine.stopNote(noteId);
        }
      });
      activeNotesRef.current.clear();
    };
  }, [audioEnabled, audioEngine]);
  
  // Play note when holes change
  useEffect(() => {
    if (activeHoles.size > 0 && isBlowing) {
      const note = calculateNote(activeHoles);
      if (note !== currentNote) {
        playNote(note);
      }
    } else {
      stopCurrentNote();
    }
  }, [activeHoles, isBlowing, currentNote, playNote, stopCurrentNote]);
  
  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      if (e.target.tagName === 'INPUT') return;
      
      const holeId = HOLE_KEY_MAP[e.code];
      if (holeId) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        setActiveHoles(prev => new Set([...prev, holeId]));
        setIsBlowing(true);
      }
    };
    
    const handleKeyUp = (e) => {
      const holeId = HOLE_KEY_MAP[e.code];
      if (holeId) {
        setPressedKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(e.code);
          return newSet;
        });
        setActiveHoles(prev => {
          const newSet = new Set(prev);
          newSet.delete(holeId);
          return newSet;
        });
      }
      
      // Check if any holes are still covered
      setActiveHoles(prev => {
        if (prev.size === 0) {
          setIsBlowing(false);
        }
        return prev;
      });
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  return (
    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🪈 Concert Flute</h2>
        <p className="text-gray-400 text-sm mt-1">Western concert flute • 9 finger holes</p>
      </div>
      
      {/* Current note display */}
      <div className="mb-4 text-center">
        <div className="inline-block bg-gray-800 rounded-lg px-6 py-3">
          <span className="text-gray-400 text-sm">Current Note:</span>
          <span className={`text-2xl font-mono ml-3 ${currentNote ? 'text-amber-400' : 'text-gray-600'}`}>
            {currentNote || '--'}
          </span>
        </div>
      </div>
      
      {/* Key mapping */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-xs uppercase tracking-wider">Finger holes:</span>
          {holes.filter(h => h.key).map(hole => (
            <span 
              key={hole.key}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all ${
                pressedKeys.has(hole.key) 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              {hole.key.replace('Key', '')}: {hole.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Flute visualization */}
      <div className="relative mx-auto w-full max-w-3xl">
        {/* Flute body */}
        <div className="relative h-24 bg-gradient-to-b from-silver-300 via-silver-400 to-silver-500 rounded-lg shadow-2xl overflow-hidden">
          {/* Silver texture */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          {/* Head joint decoration */}
          <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-b from-amber-600 to-amber-800 rounded-l-lg">
            <div className="absolute inset-2 border-2 border-amber-500/50 rounded-l" />
          </div>
          
          {/* Body decoration rings */}
          <div className="absolute left-32 top-2 w-1 h-20 bg-amber-500/50 rounded" />
          <div className="absolute left-80 top-2 w-1 h-20 bg-amber-500/50 rounded" />
          
          {/* Finger holes */}
          {holes.filter(h => h.key).map((hole) => {
            const isCovered = activeHoles.has(hole.id);
            return (
              <motion.button
                key={hole.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onMouseDown={() => {
                  setActiveHoles(prev => new Set([...prev, hole.id]));
                  setIsBlowing(true);
                }}
                onMouseUp={() => {
                  setActiveHoles(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(hole.id);
                    if (newSet.size === 0) {
                      setIsBlowing(false);
                    }
                    return newSet;
                  });
                }}
                onMouseLeave={() => {
                  setActiveHoles(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(hole.id);
                    if (newSet.size === 0) {
                      setIsBlowing(false);
                    }
                    return newSet;
                  });
                }}
                className={`absolute top-1/2 transform -translate-y-1/2 w-10 h-10 -ml-5 rounded-full border-3 transition-all ${
                  isCovered 
                    ? 'bg-gradient-to-b from-gray-700 to-gray-900 border-gray-500 shadow-[0_0_15px_rgba(251,191,36,0.5)]'
                    : 'bg-gradient-to-b from-gray-300 to-gray-500 border-gray-400 hover:from-gray-400 hover:to-gray-600'
                }`}
                style={{ left: `${hole.position}%` }}
              >
                {/* Hole interior */}
                <div className="absolute inset-2 rounded-full bg-gradient-to-b from-gray-900 to-black" />
                
                {/* Key mechanism */}
                <div className={`absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-4 rounded-t transition-all ${
                  isCovered ? 'bg-gray-600' : 'bg-gray-400'
                }`} />
                
                {/* Key label */}
                <span className={`absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-[10px] font-mono ${
                  pressedKeys.has(hole.key) ? 'text-amber-400 font-bold' : 'text-gray-500'
                }`}>
                  {hole.key?.replace('Key', '')}
                </span>
              </motion.button>
            );
          })}
          
          {/* Mouthpiece area */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-b from-gray-900 to-black rounded-l-lg">
            {/* Embouchure hole */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gray-800 border-2 border-gray-600" />
          </div>
          
          {/* Breath indicator */}
          {isBlowing && (
            <motion.div
              className="absolute top-0 left-10 right-0 h-full bg-gradient-to-r from-amber-500/20 to-transparent rounded-lg"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}
        </div>
        
        {/* Hand position labels */}
        <div className="flex justify-between mt-4 text-xs text-gray-500">
          <span>Left hand</span>
          <span>Right hand</span>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-8 text-center">
        <p className="text-gray-400 text-sm">
          🪈 Press Q W E R T Y U I O keys to cover holes • Hold multiple for different notes
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticFlute;
