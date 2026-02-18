import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Guitar Component
 * Guitar fretboard with 6 strings and proper frets
 * Follows the same audio pattern as piano:
 * - New AudioBufferSourceNode per note (oscillator in this case)
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticGuitar = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onStringPlay 
}) => {
  const [activeStrings, setActiveStrings] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [isStrumming, setIsStrumming] = useState(false);
  
  // Track active notes: note -> noteId (same pattern as piano)
  const activeNotesRef = useRef(new Map());
  
  // String configuration (standard tuning)
  const strings = [
    { name: 'E', note: 'E4', key: 'Digit6', fret: 0, color: 'from-purple-400 to-purple-600' },
    { name: 'B', note: 'B3', key: 'Digit5', fret: 0, color: 'from-blue-400 to-blue-600' },
    { name: 'G', note: 'G3', key: 'Digit4', fret: 0, color: 'from-green-400 to-green-600' },
    { name: 'D', note: 'D3', key: 'Digit3', fret: 0, color: 'from-yellow-400 to-yellow-600' },
    { name: 'A', note: 'A2', key: 'Digit2', fret: 0, color: 'from-orange-400 to-orange-600' },
    { name: 'E', note: 'E2', key: 'Digit1', fret: 0, color: 'from-red-400 to-red-600' }
  ];
  
  // Frets configuration
  const frets = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
  
  // Common chords
  const chords = [
    { name: 'C', notes: ['E2', 'C3', 'E3', 'G3'], positions: [[4, 3], [5, 3], [2, 0], [3, 0]] },
    { name: 'G', notes: ['G2', 'B2', 'D3', 'G3'], positions: [[5, 3], [4, 2], [3, 0], [2, 0]] },
    { name: 'D', notes: ['D3', 'F#3', 'A3', 'D4'], positions: [[3, 3], [2, 3], [1, 2], [0, 3]] },
    { name: 'Em', notes: ['E2', 'B2', 'E3', 'G3'], positions: [[5, 0], [4, 0], [3, 0], [2, 0]] },
    { name: 'Am', notes: ['A2', 'C3', 'E3', 'A3'], positions: [[4, 0], [3, 0], [2, 0], [1, 0]] },
    { name: 'E', notes: ['E2', 'G#2', 'B2', 'E3'], positions: [[5, 0], [4, 0], [3, 0], [2, 0]] }
  ];
  
  // Get note at string + fret
  const getNoteAtPosition = (stringIndex, fret) => {
    const baseNote = strings[stringIndex].note;
    const baseOctave = parseInt(baseNote.slice(-1));
    const baseName = baseNote.slice(0, -1);
    
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const baseIndex = noteNames.indexOf(baseName);
    const newIndex = (baseIndex + fret) % 12;
    const newOctave = baseOctave + Math.floor((baseIndex + fret) / 12);
    
    return `${noteNames[newIndex]}${newOctave}`;
  };
  
  // Play string (follows piano pattern)
  const playString = useCallback((stringIndex, fret = 0) => {
    const note = getNoteAtPosition(stringIndex, fret);
    const stringKey = `${stringIndex}-${fret}`;
    
    // Don't restart if already playing (same as piano)
    if (activeStrings.has(stringKey)) return;
    
    if (audioEnabled && audioEngine) {
      // Create new AudioBufferSourceNode (oscillator) per note - same as piano
      const noteId = audioEngine.playNote('guitar', note, 0.7);
      if (noteId) {
        // Track active note - same pattern as piano
        activeNotesRef.current.set(stringKey, noteId);
        console.log(`🎸 NOTE ON: ${note} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(stringKey, 'simulated');
    }
    
    setActiveStrings(prev => new Set([...prev, stringKey]));
    
    onStringPlay?.(note);
  }, [audioEnabled, audioEngine, onStringPlay]);
  
  // Stop string (follows piano pattern)
  const stopString = useCallback((stringKey) => {
    const noteId = activeNotesRef.current.get(stringKey);
    if (!noteId) return;
    
    if (audioEnabled && audioEngine && noteId !== 'simulated') {
      // Proper note-off with fade + stop + disconnect - same as piano
      audioEngine.stopNote(noteId);
      console.log(`🔇 NOTE OFF: ${stringKey}`);
    }
    
    activeNotesRef.current.delete(stringKey);
    setActiveStrings(prev => {
      const newSet = new Set(prev);
      newSet.delete(stringKey);
      return newSet;
    });
  }, [audioEnabled, audioEngine]);
  
  // Strum chord
  const strumChord = useCallback((chord) => {
    setIsStrumming(true);
    chord.positions.forEach(([stringIndex, fret], i) => {
      setTimeout(() => {
        playString(stringIndex, fret);
      }, i * 80);
    });
    setTimeout(() => setIsStrumming(false), 500);
  }, [playString]);
  
  // Cleanup - stop all notes on unmount (same as piano)
  useEffect(() => {
    return () => {
      console.log('🧹 Guitar unmounting - stopping all notes');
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
      
      const stringIndex = strings.findIndex(s => s.key === e.code);
      if (stringIndex !== -1) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playString(stringIndex, 0);
      }
    };
    
    const handleKeyUp = (e) => {
      const stringIndex = strings.findIndex(s => s.key === e.code);
      if (stringIndex !== -1) {
        e.preventDefault();
        setPressedKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(e.code);
          return newSet;
        });
        // Stop string on keyup (same as piano)
        stopString(`${stringIndex}-0`);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [playString, strings]);
  
  return (
    <div className="bg-gradient-to-b from-amber-800 to-amber-900 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🎸 Acoustic Guitar</h2>
        <p className="text-amber-300 text-sm mt-1">Standard tuning - 6 strings</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-amber-300 text-xs uppercase tracking-wider">Strings:</span>
          {strings.map((s, i) => (
            <span 
              key={s.key}
              className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all ${
                pressedKeys.has(s.key) 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-amber-900/50 text-amber-200 border border-amber-700'
              }`}
            >
              {s.key.replace('Digit', '')}: {s.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Guitar body */}
      <div className="relative mx-auto bg-gradient-to-b from-amber-700 to-amber-900 rounded-b-full w-80 h-60 mx-auto mb-8 shadow-2xl border-4 border-amber-950">
        {/* Sound hole */}
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 w-24 h-24 rounded-full bg-gradient-to-br from-gray-900 to-black border-4 border-amber-950 shadow-inner">
          {/* Rosette pattern */}
          <div className="absolute inset-2 rounded-full border border-amber-600/30" />
        </div>
        
        {/* Bridge */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-32 h-4 bg-gradient-to-b from-gray-800 to-black rounded-sm" />
        
        {/* Tuning pegs */}
        {strings.slice(0, 3).map((s, i) => (
          <div 
            key={`peg-${i}`}
            className="absolute top-2 left-1/2 transform -translate-x-1/2 w-4 h-8 bg-gradient-to-b from-gray-400 to-gray-600 rounded"
            style={{ left: `${25 + i * 25}%` }}
          />
        ))}
        {strings.slice(3).map((s, i) => (
          <div 
            key={`peg-${i + 3}`}
            className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-8 bg-gradient-to-b from-gray-400 to-gray-600 rounded"
            style={{ left: `${25 + i * 25}%` }}
          />
        ))}
      </div>
      
      {/* Fretboard */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-4 border-4 border-gray-700 shadow-inner">
        {/* Fret numbers */}
        <div className="flex justify-around mb-2 text-xs text-gray-500 font-mono">
          {frets.slice(0, 8).map(f => (
            <span key={f} className="w-8 text-center">{f === 0 ? 'open' : f}</span>
          ))}
        </div>
        
        {/* Fretboard */}
        <div className="space-y-1">
          {strings.map((string, stringIndex) => (
            <div key={stringIndex} className="relative flex items-center">
              {/* String */}
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent relative">
                {/* String highlight */}
                <div className={`absolute inset-0 bg-gradient-to-r ${string.color} opacity-80`} />
                
                {/* Frets */}
                {frets.slice(0, 8).map((fret, fretIndex) => {
                  const isActive = activeStrings.has(`${stringIndex}-${fret}`);
                  return (
                    <div 
                      key={fretIndex}
                      className={`absolute top-1/2 transform -translate-y-1/2 w-8 h-6 -ml-4 rounded cursor-pointer transition-all ${
                        fret === 0 
                          ? 'bg-transparent' 
                          : fret === 12 
                            ? 'bg-amber-900/80 border-2 border-amber-700' 
                            : 'bg-gray-600/50'
                      }`}
                      style={{ left: `${fretIndex * 12.5}%` }}
                      onClick={() => playString(stringIndex, fret)}
                    >
                      {fret > 0 && (
                        <div className={`absolute top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full ${
                          isActive ? 'bg-amber-400 shadow-lg shadow-amber-400/50' : 'bg-gray-400'
                        }`} />
                      )}
                    </div>
                  );
                })}
                
                {/* Pressed indicator */}
                {pressedKeys.has(string.key) && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
                )}
              </div>
              
              {/* String label */}
              <div className="w-8 text-center">
                <span className={`text-xs font-bold ${
                  pressedKeys.has(string.key) ? 'text-amber-400' : 'text-gray-500'
                }`}>
                  {string.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Chord buttons */}
      <div className="mt-6">
        <h3 className="text-amber-200 text-sm font-semibold text-center mb-3">Quick Chords</h3>
        <div className="flex flex-wrap justify-center gap-2">
          {chords.map(chord => (
            <motion.button
              key={chord.name}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => strumChord(chord)}
              disabled={isStrumming}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                isStrumming 
                  ? 'bg-gray-600 text-gray-400' 
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:from-amber-500 hover:to-amber-600 shadow-lg'
              }`}
            >
              {chord.name}
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-6 text-center">
        <p className="text-amber-300 text-sm">
          🎸 Press 1-6 keys or click strings • Click frets to change notes
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticGuitar;
