import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Realistic Synthesizer Component
 * Professional synth with knobs, sliders, and piano keys
 * Follows strict audio rules:
 * - New AudioBufferSourceNode per note
 * - Individual GainNode per note
 * - Proper note-off with fade + stop + disconnect
 * - Active notes tracked in a Map
 * - Stop All Sounds on unmount
 */
const RealisticSynth = ({ 
  audioEngine, 
  audioEnabled = true, 
  showKeyMapping = true,
  onNotePlay,
  onNoteStop
}) => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  const [octave, setOctave] = useState(3);
  
  // Synth parameters
  const [cutoff, setCutoff] = useState(2000);
  const [resonance, setResonance] = useState(5);
  const [volume, setVolume] = useState(70);
  const [attack, setAttack] = useState(20);
  const [release, setRelease] = useState(200);
  const [waveform, setWaveform] = useState('sawtooth');
  
  // Track active notes: note -> noteId (critical for stopNote)
  const activeNotesRef = useRef(new Map());
  
  // Note frequencies
  const noteFreqs = {
    'C': 130.81, 'C#': 138.59, 'D': 146.83, 'D#': 155.56, 'E': 164.81,
    'F': 174.61, 'F#': 185.00, 'G': 196.00, 'G#': 207.65, 'A': 220.00,
    'A#': 233.08, 'B': 246.94
  };
  
  // Keyboard mapping
  const KEY_MAP = {
    'KeyZ': 'C', 'KeyS': 'C#', 'KeyX': 'D', 'KeyD': 'D#',
    'KeyC': 'E', 'KeyV': 'F', 'KeyG': 'F#', 'KeyB': 'G',
    'KeyH': 'G#', 'KeyN': 'A', 'KeyJ': 'A#', 'KeyM': 'B',
    'Comma': 'C+1', 'Period': 'D+1'
  };
  
  // White and black keys
  const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const blackKeys = ['C#', 'D#', null, 'F#', 'G#', 'A#', null];
  
  /**
   * STOP note - clean release
   */
  const stopNote = useCallback((note) => {
    const noteId = activeNotesRef.current.get(note);
    if (noteId) {
      if (audioEnabled && audioEngine && noteId !== 'simulated') {
        audioEngine.stopNote(noteId);
        console.log(`🔇 Synth NOTE OFF: ${note}`);
      }
      activeNotesRef.current.delete(note);
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
      onNoteStop?.(note);
    }
  }, [audioEnabled, audioEngine, onNoteStop]);
  
  /**
   * Play note - creates new source per note
   */
  const playNote = useCallback((note) => {
    if (activeKeys.has(note)) return; // Don't restart if already playing
    
    if (audioEnabled && audioEngine) {
      const noteId = audioEngine.playNote('synth', note, volume / 100);
      if (noteId) {
        activeNotesRef.current.set(note, noteId);
        console.log(`🎛️ Synth NOTE ON: ${note} (${noteId})`);
      }
    } else {
      activeNotesRef.current.set(note, 'simulated');
    }
    
    setActiveKeys(prev => new Set([...prev, note]));
    onNotePlay?.(note);
    console.log(`🎛️ Synth: ${note}`);
  }, [audioEnabled, audioEngine, volume, activeKeys, onNotePlay]);
  
  /**
   * Cleanup - stop all notes on unmount
   */
  useEffect(() => {
    return () => {
      console.log('🧹 Synth unmounting - stopping all notes');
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
      
      const note = KEY_MAP[e.code];
      if (note) {
        e.preventDefault();
        setPressedKeys(prev => new Set([...prev, e.code]));
        playNote(note);
      }
    };
    
    const handleKeyUp = (e) => {
      const note = KEY_MAP[e.code];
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
  
  // Knob component
  const Knob = ({ label, value, min, max, onChange, unit = '' }) => (
    <div className="flex flex-col items-center">
      <div className="relative w-14 h-14">
        <svg className="w-full h-full transform -rotate-135" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="#374151"
            strokeWidth="8"
          />
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="8"
            strokeDasharray={`${((value - min) / (max - min)) * 251.2} 251.2`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-2 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center">
          <div className="w-2 h-4 bg-amber-500 rounded-full transform" style={{
            transform: `rotate(${((value - min) / (max - min)) * 270 - 135}deg)`,
            transformOrigin: 'center 30px'
          }} />
        </div>
      </div>
      <span className="text-xs text-gray-400 mt-1">{label}</span>
      <span className="text-xs text-amber-400 font-mono">{value}{unit}</span>
    </div>
  );
  
  return (
    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-8 shadow-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif">🎛️ Analog Synth</h2>
        <p className="text-gray-400 text-sm mt-1">Professional synthesizer with controls</p>
      </div>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-xs uppercase tracking-wider">Keys:</span>
          {whiteKeys.slice(0, 5).map((note, i) => (
            <span 
              key={note}
              className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                pressedKeys.has(['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'][i]) 
                  ? 'bg-amber-500 text-white' 
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              {['Z', 'X', 'C', 'V', 'B'][i]}
            </span>
          ))}
        </div>
      )}
      
      {/* Synth panel */}
      <div className="bg-gradient-to-b from-gray-700 to-gray-800 rounded-xl p-6 border-4 border-gray-600 shadow-inner">
        {/* Control panel */}
        <div className="flex justify-around mb-6 pb-4 border-b border-gray-600">
          <Knob label="CUTOFF" value={cutoff} min={100} max={5000} onChange={setCutoff} unit="Hz" />
          <Knob label="RES" value={resonance} min={0} max={20} onChange={setResonance} unit="" />
          <Knob label="ATTACK" value={attack} min={1} max={500} onChange={setAttack} unit="ms" />
          <Knob label="RELEASE" value={release} min={10} max={2000} onChange={setRelease} unit="ms" />
          <Knob label="VOLUME" value={volume} min={0} max={100} onChange={setVolume} unit="%" />
        </div>
        
        {/* Waveform selector */}
        <div className="flex justify-center gap-2 mb-4">
          {['sawtooth', 'triangle', 'square', 'sine'].map(w => (
            <button
              key={w}
              onClick={() => setWaveform(w)}
              className={`px-4 py-2 rounded text-sm font-semibold capitalize transition-all ${
                waveform === w 
                  ? 'bg-amber-500 text-white shadow-lg' 
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              }`}
            >
              {w.charAt(0).toUpperCase() + w.slice(1, 3)}
            </button>
          ))}
        </div>
        
        {/* Octave selector */}
        <div className="flex justify-center gap-2 mb-4">
          <button 
            onClick={() => setOctave(Math.max(1, octave - 1))}
            className="px-3 py-1 bg-gray-600 rounded text-gray-300 hover:bg-gray-500"
          >
            ▼
          </button>
          <span className="text-amber-400 font-mono px-4 py-1">OCT {octave}</span>
          <button 
            onClick={() => setOctave(Math.min(5, octave + 1))}
            className="px-3 py-1 bg-gray-600 rounded text-gray-300 hover:bg-gray-500"
          >
            ▲
          </button>
        </div>
        
        {/* Piano keyboard */}
        <div className="relative h-32 bg-gray-900 rounded-lg overflow-hidden">
          {/* White keys */}
          <div className="absolute inset-0 flex">
            {whiteKeys.map((note, i) => {
              const fullNote = `${note}${octave}`;
              const isPressed = activeKeys.has(fullNote);
              return (
                <motion.button
                  key={note}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex-1 border border-gray-700 ${
                    isPressed 
                      ? 'bg-gradient-to-b from-amber-400 to-amber-600 shadow-[0_0_20px_rgba(251,191,36,0.6)]' 
                      : 'bg-gradient-to-b from-gray-100 to-gray-300'
                  }`}
                  style={{
                    borderRadius: i === 0 ? '0 0 0 4px' : i === whiteKeys.length - 1 ? '0 0 4px 0' : '0'
                  }}
                  onMouseDown={() => playNote(fullNote)}
                  onMouseUp={() => stopNote(fullNote)}
                  onMouseLeave={() => stopNote(fullNote)}
                />
              );
            })}
          </div>
          
          {/* Black keys */}
          <div className="absolute inset-0 flex pointer-events-none">
            {whiteKeys.map((note, i) => {
              const blackNote = blackKeys[i];
              if (!blackNote) return <div key={i} className="flex-1" />;
              
              const sharpNote = `${blackNote}${octave}`;
              const isPressed = activeKeys.has(sharpNote);
              return (
                <motion.button
                  key={blackNote}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex-1 pointer-events-auto max-w-[8%] -ml-[4%] z-10 h-20 ${
                    isPressed 
                      ? 'bg-gradient-to-b from-amber-600 to-amber-800 shadow-[0_0_15px_rgba(251,191,36,0.6)]' 
                      : 'bg-gradient-to-b from-gray-800 to-gray-950'
                  } rounded-b`}
                  style={{ marginLeft: '-4%' }}
                  onMouseDown={() => playNote(sharpNote)}
                  onMouseUp={() => stopNote(sharpNote)}
                  onMouseLeave={() => stopNote(sharpNote)}
                />
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="mt-8 text-center">
        <p className="text-gray-400 text-sm">
          🎛️ Z X C V B N M keys for notes • S D G H J for sharps
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled</span>}
        </p>
      </div>
    </div>
  );
};

export default RealisticSynth;
