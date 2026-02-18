import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Violin Component
 * Violin with bow interaction and pitch control
 * Follows strict audio rules:
 * - New AudioBufferSourceNode per note
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 * - Stop All Sounds on unmount
 */
const RealisticViolin = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay,
  onNoteStop
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [pitch, setPitch] = useState(440);
  const [bowPosition, setBowPosition] = useState(0);
  const [activeNote, setActiveNote] = useState(null);
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Track active notes: noteId -> noteId (critical for stopNote)
  const activeNotesRef = useRef(new Map());
  
  // Violin strings
  const strings = [
    { name: 'E', baseFreq: 659.25, key: 'KeyZ' },  // E5
    { name: 'A', baseFreq: 440.00, key: 'KeyX' },  // A4
    { name: 'D', baseFreq: 293.66, key: 'KeyC' },  // D4
    { name: 'G', baseFreq: 196.00, key: 'KeyV' }   // G3
  ];
  
  // Note positions on fingerboard
  const notePositions = {
    'G3': 0, 'G#3': 0.5, 'A3': 1, 'A#3': 1.5, 'B3': 2,
    'C4': 2.5, 'C#4': 3, 'D4': 3.5, 'D#4': 4, 'E4': 4.5,
    'F4': 5, 'F#4': 5.5, 'G4': 6, 'G#4': 6.5, 'A4': 7,
    'A#4': 7.5, 'B4': 8, 'C5': 8.5, 'C#5': 9, 'D5': 9.5, 'E5': 10
  };
  
  // Keyboard to string + fret mapping
  const KEY_MAP = {
    'KeyZ': { string: 0, fret: 0 },
    'KeyX': { string: 1, fret: 0 },
    'KeyC': { string: 2, fret: 0 },
    'KeyV': { string: 3, fret: 0 },
    'KeyA': { string: 0, fret: 2 },    // B3 on E string
    'KeyS': { string: 1, fret: 2 },    // B4 on A string
    'KeyD': { string: 2, fret: 2 },    // E4 on D string
    'KeyF': { string: 3, fret: 3 },    // B3 on G string
    'KeyG': { string: 0, fret: 4 },    // C4 on E string
    'KeyH': { string: 1, fret: 4 },    // C#5 on A string
    'KeyJ': { string: 2, fret: 5 },    // G4 on D string
    'KeyK': { string: 3, fret: 6 },    // D5 on G string
  };
  
  // Calculate frequency from string + fret
  const getFrequency = (stringIndex, fret) => {
    const baseFreq = strings[stringIndex].baseFreq;
    const semitones = fret;
    return baseFreq * Math.pow(2, semitones / 12);
  };
  
  // Get note name from frequency
  const getNoteFromFreq = (freq) => {
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const octave = Math.floor(Math.log2(freq / 440) + 4);
    const semitone = Math.round(12 * Math.log2(freq / 440)) + 9;
    const noteIndex = ((temperedNote) => {
      const adjusted = (semitone % 12 + 12) % 12;
      return adjusted;
    })(semitone);
    return `${noteNames[noteIndex]}${octave}`;
  };
  
  /**
   * STOP current note - clean release
   */
  const stopCurrentNote = useCallback(() => {
    if (activeNote) {
      const currentNoteId = activeNotesRef.current.get(activeNote);
      if (currentNoteId) {
        if (audioEnabled && audioEngine && currentNoteId !== 'simulated') {
          audioEngine.stopNote(currentNoteId);
          console.log(`🔇 Violin NOTE OFF: ${activeNote}`);
        }
        activeNotesRef.current.delete(activeNote);
      }
      onNoteStop?.(activeNote);
      setActiveNote(null);
      setIsPlaying(false);
    }
  }, [activeNote, audioEnabled, audioEngine, onNoteStop]);
  
  /**
   * Play note with violin technique - creates new source per note
   */
  const playNote = useCallback((stringIndex, fret) => {
    const freq = getFrequency(stringIndex, fret);
    const note = getNoteFromFreq(freq);
    const noteId = `${stringIndex}-${fret}`;
    
    if (activeNote === noteId && isPlaying) return;
    
    // Stop previous note first
    stopCurrentNote();
    
    if (audioEnabled && audioEngine) {
      const newNoteId = audioEngine.playNote('violin', note, 0.6);
      if (newNoteId) {
        activeNotesRef.current.set(note, newNoteId);
        console.log(`🎻 Violin NOTE ON: ${note} (${newNoteId})`);
      }
    } else {
      activeNotesRef.current.set(note, 'simulated');
    }
    
    setActiveNote(noteId);
    setPitch(freq);
    setIsPlaying(true);
    
    onNotePlay?.(note);
    console.log(`🎻 Violin: ${note} (${freq.toFixed(1)}Hz)`);
  }, [audioEnabled, audioEngine, activeNote, isPlaying, onNotePlay, stopCurrentNote]);
  
  /**
   * Cleanup - stop all notes on unmount
   */
  useEffect(() => {
    return () => {
      console.log('🧹 Violin unmounting - stopping all notes');
      activeNotesRef.current.forEach((noteId, note) => {
        if (audioEnabled && audioEngine && noteId !== 'simulated') {
          audioEngine.stopNote(noteId);
        }
      });
      activeNotesRef.current.clear();
    };
  }, [audioEnabled, audioEngine]);
  
  // Bow animation
  useEffect(() => {
    if (isPlaying && activeNote) {
      const interval = setInterval(() => {
        setBowPosition(prev => (prev + 2) % 100);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isPlaying, activeNote]);
  
  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      if (e.target.tagName === 'INPUT') return;
      
      const mapping = KEY_MAP[e.code];
      if (mapping) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playNote(mapping.string, mapping.fret);
      }
    };
    
    const handleKeyUp = (e) => {
      const mapping = KEY_MAP[e.code];
      if (mapping) {
        setPressedKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(e.code);
          return newSet;
        });
        // Stop note on keyup
        stopCurrentNote();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [playNote, stopCurrentNote]);
  
  return (
    <div className="bg-gradient-to-b from-amber-800 to-amber-900 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🎻 Concert Violin</h2>
        <p className="text-amber-300 text-sm mt-1">4 strings • Bow interaction</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-amber-300 text-xs uppercase tracking-wider">Strings:</span>
          {strings.map((s, i) => (
            <span 
              key={s.key}
              className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                pressedKeys.has(s.key) 
                  ? 'bg-amber-500 text-white' 
                  : 'bg-amber-900/50 text-amber-200'
              }`}
            >
              {s.key.replace('Key', '')}: {s.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Pitch indicator */}
      <div className="mb-4 text-center">
        <div className="inline-block bg-gray-800 rounded-lg px-4 py-2">
          <span className="text-gray-400 text-xs">Current Note:</span>
          <span className="text-amber-400 text-lg font-mono ml-2">
            {activeNote ? getNoteFromFreq(pitch) : '--'}
          </span>
          <span className="text-gray-500 text-xs ml-2">{pitch.toFixed(1)}Hz</span>
        </div>
      </div>
      
      {/* Violin Body */}
      <div className="relative mx-auto w-64">
        {/* Scroll */}
        <div className="absolute -top-8 left-4 w-8 h-12 bg-gradient-to-b from-amber-600 to-amber-800 rounded-t-lg" />
        
        {/* Neck and fingerboard */}
        <div className="absolute top-4 left-8 w-6 h-100 bg-gradient-to-r from-gray-800 to-gray-900 rounded">
          {/* Fingerboard dots */}
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full bg-amber-900/50" />
          <div className="absolute top-40 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full bg-amber-900/50" />
          <div className="absolute top-60 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full bg-amber-900/50" />
        </div>
        
        {/* Tuning pegs */}
        {strings.map((s, i) => (
          <div 
            key={i}
            className="absolute top-8 bg-gradient-to-b from-gray-400 to-gray-600 rounded w-8 h-3"
            style={{ left: i < 2 ? '2px' : 'auto', right: i >= 2 ? '2px' : 'auto' }}
          />
        ))}
        
        {/* Body */}
        <div className="absolute top-20 left-12 w-52 h-80 bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 rounded-3xl border-4 border-amber-950 shadow-2xl">
          {/* f-holes */}
          <div className="absolute top-30 left-8 w-4 h-24 border-2 border-amber-950/50 rounded-full transform rotate-10" />
          <div className="absolute top-30 right-8 w-4 h-24 border-2 border-amber-950/50 rounded-full transform -rotate-10" />
          
          {/* Bridge */}
          <div className="absolute top-45 left-1/2 transform -translate-x-1/2 w-16 h-2 bg-amber-950/80 rounded" />
          
          {/* Bow area indicator */}
          {isPlaying && (
            <motion.div
              className="absolute top-40 left-0 right-0 h-8 bg-gradient-to-r from-transparent via-amber-500/20 to-transparent"
              animate={{ left: [`0%`, `${bowPosition}%`, '0%'] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}
          
          {/* Chin rest */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-8 h-6 bg-gray-900/80 rounded-full" />
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-8 text-center">
        <p className="text-amber-200 text-sm">
          🎻 Press Z X C V for open strings • A S D F G H J K for frets
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticViolin;
