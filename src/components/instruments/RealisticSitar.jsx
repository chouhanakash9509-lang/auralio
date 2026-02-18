import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Sitar Component
 * Indian classical string instrument with sympathetic strings
 * Follows the same audio pattern as piano:
 * - New AudioBufferSourceNode per note (oscillator in this case)
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 */
const RealisticSitar = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay 
}) => {
  const [activeStrings, setActiveStrings] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [meendActive, setMeendActive] = useState(false);
  
  // Track active notes: note -> noteId (same pattern as piano)
  const activeNotesRef = useRef(new Map());
  
  // Sitar string configuration
  const strings = [
    { name: 'Main 1', note: 'C4', key: 'KeyQ', fret: 0, color: 'from-amber-400 to-amber-600' },
    { name: 'Main 2', note: 'G3', key: 'KeyW', fret: 0, color: 'from-orange-400 to-orange-600' },
    { name: 'Main 3', note: 'C3', key: 'KeyE', fret: 0, color: 'from-yellow-400 to-yellow-600' },
    { name: 'Jal', note: 'C5', key: 'KeyR', fret: 0, color: 'from-green-400 to-green-600' },
    { name: 'Jal', note: 'G4', key: 'KeyT', fret: 0, color: 'from-blue-400 to-blue-600' },
    { name: 'Jal', note: 'E4', key: 'KeyY', fret: 0, color: 'from-purple-400 to-purple-600' }
  ];
  
  // Frets configuration (20 frets for sitar)
  const frets = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20];
  
  // Raga scales for quick access
  const ragas = [
    { name: 'Raag Bhairav', notes: ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3'], positions: [[2, 0], [2, 2], [2, 4], [2, 5], [2, 7], [2, 9], [2, 11]] },
    { name: 'Raag Yaman', notes: ['C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4'], positions: [[0, 0], [0, 2], [0, 4], [0, 6], [0, 7], [0, 9], [0, 11]] },
    { name: 'Raag Bhopali', notes: ['C4', 'D4', 'E4', 'G4', 'A4'], positions: [[0, 0], [0, 2], [0, 4], [0, 7], [0, 9]] }
  ];
  
  // Get note at string + fret with meend (bending)
  const getNoteAtPosition = (stringIndex, fret, meend = 0) => {
    const baseNote = strings[stringIndex].note;
    const baseOctave = parseInt(baseNote.slice(-1));
    const baseName = baseNote.slice(0, -1);
    
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const baseIndex = noteNames.indexOf(baseName);
    const totalFret = fret + meend;
    const newIndex = (baseIndex + totalFret) % 12;
    const newOctave = baseOctave + Math.floor((baseIndex + totalFret) / 12);
    
    return `${noteNames[newIndex]}${newOctave}`;
  };
  
  // Play string (follows piano pattern)
  const playString = useCallback((stringIndex, fret = 0, meend = 0) => {
    const note = getNoteAtPosition(stringIndex, fret, meend);
    const stringKey = `${stringIndex}-${fret}-${meend}`;
    
    // Don't restart if already playing (same as piano)
    if (activeStrings.has(stringKey)) return;
    
    // Calculate velocity - meend gives more expression
    const velocity = meend > 0 ? 0.6 : 0.7;
    
    if (audioEnabled && audioEngine) {
      // Create new AudioBufferSourceNode (oscillator) per note - same as piano
      const noteId = audioEngine.playNote('sitar', note, velocity);
      if (noteId) {
        // Track active note - same pattern as piano
        activeNotesRef.current.set(stringKey, noteId);
        console.log(`🎵 NOTE ON: ${note} (${noteId})`);
      }
      
      // If meend is active, also play a slight bend effect
      if (meend > 0) {
        const bentNote = getNoteAtPosition(stringIndex, fret, meend - 1);
        const bendNoteId = audioEngine.playNote('sitar', bentNote, velocity * 0.3);
        if (bendNoteId) {
          activeNotesRef.current.set(`${stringKey}-bend`, bendNoteId);
        }
      }
      
      // Play sympathetic string if in upper register
      if (fret >= 7) {
        const symNote = getNoteAtPosition(3 + Math.floor(Math.random() * 3), 0);
        const symNoteId = audioEngine.playNote('sitar', symNote, 0.2);
        if (symNoteId) {
          activeNotesRef.current.set(`${stringKey}-sym`, symNoteId);
        }
      }
    } else {
      activeNotesRef.current.set(stringKey, 'simulated');
    }
    
    setActiveStrings(prev => new Set([...prev, stringKey]));
    
    onNotePlay?.(note);
    console.log(`🎵 Sitar: ${strings[stringIndex].name} fret ${fret} meend ${meend} = ${note}`);
  }, [audioEnabled, audioEngine, activeStrings, onNotePlay]);
  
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
  
  // Cleanup - stop all notes on unmount (same as piano)
  useEffect(() => {
    return () => {
      console.log('🧹 Sitar unmounting - stopping all notes');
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
      
      // Check for meend (Shift key)
      const meend = e.shiftKey ? 1 : 0;
      
      const stringIndex = strings.findIndex(s => s.key === e.code);
      if (stringIndex !== -1) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (meend) setMeendActive(true);
        playString(stringIndex, 0, meend);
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
        if (e.shiftKey) setMeendActive(false);
        // Stop string on keyup (same as piano)
        stopString(`${stringIndex}-0-0`);
        // Also stop any bend or sympathetic notes
        stopString(`${stringIndex}-0-0-bend`);
        stopString(`${stringIndex}-0-0-sym`);
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        setMeendActive(false);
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
    <div className="bg-gradient-to-b from-amber-800 to-amber-950 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🎵 Sitar</h2>
        <p className="text-amber-300 text-sm mt-1">Indian Classical Instrument</p>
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
              {s.key.replace('Key', '')}: {s.name}
            </span>
          ))}
          <span className="px-2 py-1 rounded text-xs font-mono font-bold bg-purple-900/50 text-purple-200 border border-purple-700">
            Shift: Meend
          </span>
        </div>
      )}
      
      {/* Sitar body */}
      <div className="relative mx-auto bg-gradient-to-b from-amber-700 to-amber-900 rounded-3xl w-64 h-48 mx-auto mb-6 shadow-2xl border-4 border-amber-950">
        {/* Decorative face */}
        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-40 h-32 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 border-4 border-amber-600">
          {/* Parsi pattern */}
          <div className="absolute inset-2 rounded-full border-2 border-amber-800/30" />
          <div className="absolute inset-4 rounded-full border border-amber-800/20" />
        </div>
        
        {/* Bridge */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-24 h-3 bg-gradient-to-b from-gray-800 to-black rounded-sm" />
      </div>
      
      {/* Neck/Fretboard */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-4 border-4 border-gray-700 shadow-inner">
        {/* Fret numbers */}
        <div className="flex justify-around mb-2 text-xs text-gray-500 font-mono">
          {frets.slice(0, 6).map(f => (
            <span key={f} className="w-8 text-center">{f === 0 ? 'OPN' : f}</span>
          ))}
        </div>
        
        {/* Strings */}
        <div className="space-y-1">
          {strings.map((string, stringIndex) => (
            <div key={stringIndex} className="relative flex items-center">
              {/* String */}
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent relative">
                {/* String highlight */}
                <div className={`absolute inset-0 bg-gradient-to-r ${string.color} opacity-80`} />
                
                {/* Frets */}
                {frets.slice(0, 6).map((fret, fretIndex) => {
                  const isActive = activeStrings.has(`${stringIndex}-${fret}-0`);
                  const isMeendActive = meendActive && pressedKeys.has(string.key);
                  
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
                      style={{ left: `${fretIndex * 16.6}%` }}
                      onClick={() => playString(stringIndex, fret, 0)}
                    >
                      {fret > 0 && (
                        <div className={`absolute top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full ${
                          isActive || isMeendActive 
                            ? 'bg-amber-400 shadow-lg shadow-amber-400/50' 
                            : fret === 12 
                              ? 'bg-amber-600' 
                              : 'bg-gray-400'
                        }`} />
                      )}
                    </div>
                  );
                })}
                
                {/* Pressed indicator with meend effect */}
                {(pressedKeys.has(string.key)) && (
                  <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse ${
                    meendActive ? 'via-purple-400/50' : ''
                  }`} />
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
      
      {/* Raga buttons */}
      <div className="mt-6">
        <h3 className="text-amber-200 text-sm font-semibold text-center mb-3">Raga Scales</h3>
        <div className="flex flex-wrap justify-center gap-2">
          {ragas.map(raga => (
            <motion.button
              key={raga.name}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                raga.positions.forEach(([stringIndex, fret], i) => {
                  setTimeout(() => {
                    playString(stringIndex, fret, 0);
                  }, i * 200);
                });
              }}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 shadow-lg`}
            >
              {raga.name}
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-6 text-center">
        <p className="text-amber-300 text-sm">
          🎵 Press Q W E R T Y keys • Hold Shift for Meend (bending)
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticSitar;
