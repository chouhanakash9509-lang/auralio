/**
 * MINIMAL GRAND PIANO - PHASE 2 & 3
 * 
 * RULES:
 * 1. Render piano UI FIRST (even if audio fails)
 * 2. Full realistic keyboard with correct white & black keys
 * 3. Keys visually press/release
 * 4. No audio loading during render
 * 5. UI never hides or disappears
 * 6. Global keyboard listeners (window)
 * 7. Keydown → note ON, Keyup → note OFF
 * 8. Support multiple keys (polyphony)
 * 9. Prevent stuck notes
 * 10. Keyboard works without mouse focus
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { getMinimalAudioEngine } from '../../services/minimalAudioEngine';

const MinimalPiano = () => {
  // State
  const [audioReady, setAudioReady] = useState(false);
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [pressedKeyboardKeys, setPressedKeyboardKeys] = useState(new Set());
  
  // Refs for tracking active notes
  const activeNotesRef = useRef(new Map()); // note -> noteId
  const audioEngineRef = useRef(null);
  
  // Keyboard mapping: keyboard key code -> piano note
  const KEYBOARD_MAP = useMemo(() => ({
    // White keys (bottom row)
    'KeyA': 'C3',
    'KeyS': 'D3',
    'KeyD': 'E3',
    'KeyF': 'F3',
    'KeyG': 'G3',
    'KeyH': 'A3',
    'KeyJ': 'B3',
    'KeyK': 'C4',
    'KeyL': 'D4',
    'Semicolon': 'E4',
    'Quote': 'F4',
    // Black keys (top row)
    'KeyW': 'C#3',
    'KeyE': 'D#3',
    'KeyT': 'F#3',
    'KeyY': 'G#3',
    'KeyU': 'A#3',
    'KeyO': 'C#4',
    'KeyP': 'D#4',
  }), []);
  
  // Generate piano keys for 2 octaves (C3 to F4)
  const pianoKeys = useMemo(() => {
    const keys = [];
    const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const blackNoteMap = {
      'C': 'C#',
      'D': 'D#',
      'F': 'F#',
      'G': 'G#',
      'A': 'A#'
    };
    
    let whiteKeyIndex = 0;
    
    for (let octave = 3; octave <= 4; octave++) {
      whiteNotes.forEach((note, noteIndex) => {
        // Skip notes beyond F4
        if (octave === 4 && noteIndex > 3) return;
        
        const noteName = `${note}${octave}`;
        const keyboardKey = Object.entries(KEYBOARD_MAP).find(([k, v]) => v === noteName)?.[0];
        
        // Add white key
        keys.push({
          note: noteName,
          type: 'white',
          position: whiteKeyIndex,
          keyboardKey: keyboardKey || null,
          displayKey: keyboardKey?.replace('Key', '').replace('Semicolon', ';').replace('Quote', "'") || ''
        });
        
        // Add black key if exists
        const blackNote = blackNoteMap[note];
        if (blackNote && !(octave === 4 && note === 'E')) {
          const blackNoteName = `${blackNote}${octave}`;
          const blackKeyboardKey = Object.entries(KEYBOARD_MAP).find(([k, v]) => v === blackNoteName)?.[0];
          
          keys.push({
            note: blackNoteName,
            type: 'black',
            position: whiteKeyIndex + 0.6, // Position relative to white key
            keyboardKey: blackKeyboardKey || null,
            displayKey: blackKeyboardKey?.replace('Key', '') || ''
          });
        }
        
        whiteKeyIndex++;
      });
    }
    
    return keys;
  }, [KEYBOARD_MAP]);
  
  const whiteKeys = pianoKeys.filter(k => k.type === 'white');
  const blackKeys = pianoKeys.filter(k => k.type === 'black');
  
  /**
   * Initialize audio engine on first user interaction
   */
  const initializeAudio = useCallback(async () => {
    if (audioReady) return;
    
    try {
      const engine = getMinimalAudioEngine();
      const success = await engine.initialize();
      
      if (success) {
        audioEngineRef.current = engine;
        setAudioReady(true);
        console.log('✅ Piano audio ready');
      }
    } catch (error) {
      console.error('❌ Failed to initialize audio:', error);
    }
  }, [audioReady]);
  
  /**
   * NOTE ON - Start playing a note
   */
  const playNote = useCallback((note) => {
    // Don't restart if already playing
    if (activeNotesRef.current.has(note)) {
      return;
    }
    
    // Initialize audio on first note (user interaction)
    if (!audioReady) {
      initializeAudio();
    }
    
    // Play sound if engine ready
    if (audioEngineRef.current) {
      const noteId = audioEngineRef.current.playNote(note, 0.8);
      if (noteId) {
        activeNotesRef.current.set(note, noteId);
      }
    }
    
    // Update visual state
    setActiveKeys(prev => new Set([...prev, note]));
  }, [audioReady, initializeAudio]);
  
  /**
   * NOTE OFF - Stop playing a note
   */
  const stopNote = useCallback((note) => {
    const noteId = activeNotesRef.current.get(note);
    
    if (noteId && audioEngineRef.current) {
      audioEngineRef.current.stopNote(noteId);
    }
    
    activeNotesRef.current.delete(note);
    
    // Update visual state
    setActiveKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(note);
      return newSet;
    });
  }, []);
  
  /**
   * STOP ALL SOUNDS - Emergency stop
   */
  const stopAllSounds = useCallback(() => {
    if (audioEngineRef.current) {
      audioEngineRef.current.stopAllSounds();
    }
    
    activeNotesRef.current.clear();
    setActiveKeys(new Set());
    setPressedKeyboardKeys(new Set());
    
    console.log('🛑 All sounds stopped');
  }, []);
  
  /**
   * GLOBAL KEYBOARD LISTENERS - Phase 3
   * Attached to window for reliability
   */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      // Ignore key repeat
      if (e.repeat) return;
      
      const note = KEYBOARD_MAP[e.code];
      if (note) {
        e.preventDefault();
        setPressedKeyboardKeys(prev => new Set([...prev, e.code]));
        playNote(note);
      }
    };
    
    const handleKeyUp = (e) => {
      const note = KEYBOARD_MAP[e.code];
      if (note) {
        e.preventDefault();
        setPressedKeyboardKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(e.code);
          return newSet;
        });
        stopNote(note);
      }
    };
    
    // Handle window blur - stop all notes to prevent stuck notes
    const handleBlur = () => {
      stopAllSounds();
    };
    
    // Handle visibility change - stop all notes when tab hidden
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAllSounds();
      }
    };
    
    // Attach listeners to window for global capture
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [KEYBOARD_MAP, playNote, stopNote, stopAllSounds]);
  
  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      // Stop all sounds when component unmounts
      if (audioEngineRef.current) {
        audioEngineRef.current.stopAllSounds();
      }
      activeNotesRef.current.clear();
    };
  }, []);
  
  /**
   * Mouse handlers for piano keys
   */
  const handleMouseDown = useCallback((note) => {
    playNote(note);
  }, [playNote]);
  
  const handleMouseUp = useCallback((note) => {
    stopNote(note);
  }, [stopNote]);
  
  const handleMouseLeave = useCallback((note) => {
    // Only stop if this note is active (prevents stopping other notes)
    if (activeKeys.has(note)) {
      stopNote(note);
    }
  }, [activeKeys, stopNote]);
  
  // Calculate keyboard width based on white keys
  const keyboardWidth = whiteKeys.length * 50;
  
  return (
    <div className="bg-gradient-to-b from-gray-900 to-black rounded-2xl p-6 shadow-2xl border border-gray-700">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-amber-100 font-serif tracking-wide">
          🎹 Grand Piano
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {audioReady ? '✅ Audio Ready' : '🔇 Click a key to enable audio'}
        </p>
      </div>
      
      {/* Keyboard mapping hint */}
      <div className="mb-4 flex flex-wrap justify-center gap-1">
        <span className="text-gray-500 text-xs uppercase tracking-wider mr-2">Keys:</span>
        {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'"].map((key, i) => (
          <span
            key={key}
            className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all duration-100 ${
              pressedKeyboardKeys.has(key === ';' ? 'Semicolon' : key === "'" ? 'Quote' : `Key${key}`)
                ? 'bg-amber-500 text-white shadow-lg scale-110'
                : 'bg-gray-700 text-gray-300'
            }`}
          >
            {key}
          </span>
        ))}
      </div>
      
      {/* Piano Keyboard Container */}
      <div className="relative mx-auto bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-4 shadow-inner border border-gray-600 overflow-hidden">
        <div 
          className="relative mx-auto"
          style={{ 
            width: `${keyboardWidth}px`,
            height: '280px'
          }}
        >
          {/* White Keys */}
          {whiteKeys.map((key, index) => {
            const isActive = activeKeys.has(key.note);
            const isPressed = pressedKeyboardKeys.has(key.keyboardKey);
            
            return (
              <button
                key={key.note}
                onMouseDown={() => handleMouseDown(key.note)}
                onMouseUp={() => handleMouseUp(key.note)}
                onMouseLeave={() => handleMouseLeave(key.note)}
                className={`absolute bottom-0 border rounded-b-lg transition-all duration-75 cursor-pointer select-none ${
                  isActive || isPressed
                    ? 'bg-gradient-to-b from-amber-200 to-amber-300 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
                    : 'bg-gradient-to-b from-white to-gray-100 border-gray-300 hover:from-gray-50 hover:to-gray-200'
                }`}
                style={{
                  left: `${index * 50}px`,
                  width: '48px',
                  height: '260px',
                  zIndex: 1,
                  transform: isActive || isPressed ? 'translateY(2px)' : 'translateY(0)',
                  boxShadow: isActive || isPressed
                    ? 'inset 0 -2px 4px rgba(0,0,0,0.1), 0 0 20px rgba(251,191,36,0.3)'
                    : 'inset 0 -4px 8px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.2)'
                }}
              >
                {/* Note label */}
                <span className="absolute bottom-3 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-600 font-mono">
                  {key.note}
                </span>
                {/* Keyboard key label */}
                {key.displayKey && (
                  <span className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-xs font-bold text-gray-400 font-mono">
                    {key.displayKey}
                  </span>
                )}
              </button>
            );
          })}
          
          {/* Black Keys */}
          {blackKeys.map((key) => {
            const isActive = activeKeys.has(key.note);
            const isPressed = pressedKeyboardKeys.has(key.keyboardKey);
            
            // Calculate position based on white key position
            const leftPosition = (key.position - 0.1) * 50 - 16;
            
            return (
              <button
                key={key.note}
                onMouseDown={() => handleMouseDown(key.note)}
                onMouseUp={() => handleMouseUp(key.note)}
                onMouseLeave={() => handleMouseLeave(key.note)}
                className={`absolute top-4 border rounded-b-lg transition-all duration-75 cursor-pointer select-none ${
                  isActive || isPressed
                    ? 'bg-gradient-to-b from-gray-700 to-gray-800 border-gray-600'
                    : 'bg-gradient-to-b from-gray-800 to-gray-900 border-gray-700 hover:from-gray-700 hover:to-gray-800'
                }`}
                style={{
                  left: `${leftPosition}px`,
                  width: '32px',
                  height: '160px',
                  zIndex: 10,
                  transform: isActive || isPressed ? 'translateY(2px)' : 'translateY(0)',
                  boxShadow: isActive || isPressed
                    ? 'inset 0 -2px 4px rgba(0,0,0,0.3)'
                    : 'inset 0 -6px 10px rgba(0,0,0,0.4), 0 3px 6px rgba(0,0,0,0.3)'
                }}
              >
                {/* Keyboard key label */}
                {key.displayKey && (
                  <span className="absolute bottom-3 left-1/2 transform -translate-x-1/2 text-[10px] font-bold text-gray-400 font-mono">
                    {key.displayKey}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Controls */}
      <div className="mt-6 flex justify-center gap-4">
        <button
          onClick={stopAllSounds}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors shadow-lg"
        >
          🛑 Stop All Sounds
        </button>
        
        {!audioReady && (
          <button
            onClick={initializeAudio}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors shadow-lg"
          >
            🔊 Enable Audio
          </button>
        )}
      </div>
      
      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-gray-400 text-sm">
          🎵 Click keys or use keyboard (A-L for white keys, W-P for black keys)
        </p>
        <p className="text-gray-500 text-xs mt-1">
          Notes stop when you release the key • Multiple keys supported
        </p>
      </div>
    </div>
  );
};

export default MinimalPiano;
