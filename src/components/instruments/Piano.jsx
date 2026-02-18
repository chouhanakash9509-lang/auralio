import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const PIANO_KEYS = [
  { note: 'C3', type: 'white', position: 0, key: 'KeyA' },
  { note: 'C#3', type: 'black', position: 0.5, key: 'KeyW' },
  { note: 'D3', type: 'white', position: 1, key: 'KeyS' },
  { note: 'D#3', type: 'black', position: 1.5, key: 'KeyE' },
  { note: 'E3', type: 'white', position: 2, key: 'KeyD' },
  { note: 'F3', type: 'white', position: 3, key: 'KeyF' },
  { note: 'F#3', type: 'black', position: 3.5, key: 'KeyT' },
  { note: 'G3', type: 'white', position: 4, key: 'KeyG' },
  { note: 'G#3', type: 'black', position: 4.5, key: 'KeyY' },
  { note: 'A3', type: 'white', position: 5, key: 'KeyH' },
  { note: 'A#3', type: 'black', position: 5.5, key: 'KeyU' },
  { note: 'B3', type: 'white', position: 6, key: 'KeyJ' },
  { note: 'C4', type: 'white', position: 7, key: 'KeyK' },
  { note: 'C#4', type: 'black', position: 7.5, key: 'KeyO' },
  { note: 'D4', type: 'white', position: 8, key: 'KeyL' },
  { note: 'D#4', type: 'black', position: 8.5, key: 'KeyP' },
  { note: 'E4', type: 'white', position: 9, key: 'Semicolon' },
  { note: 'F4', type: 'white', position: 10, key: "Quote" }
];

const Piano = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Get key-to-note mapping
  const keyToNote = useMemo(() => {
    const mapping = {};
    PIANO_KEYS.forEach(k => {
      if (k.key) mapping[k.key] = k.note;
    });
    return mapping;
  }, []);
  
  // Get note-to-key mapping
  const noteToKey = useMemo(() => {
    const mapping = {};
    PIANO_KEYS.forEach(k => {
      if (k.key) mapping[k.note] = k.key.replace('Key', '').replace('Semicolon', ';').replace('Quote', "'");
    });
    return mapping;
  }, []);
  
  // Simulate play note when audio is disabled
  const simulatePlayNote = useCallback((note) => {
    setActiveKeys(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 200);
  }, []);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const note = keyToNote[e.code];
      if (note) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          // In a real app, this would call the audio engine
          console.log(`🎹 Piano note: ${note}`);
        } else {
          simulatePlayNote(note);
        }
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
  }, [keyToNote, audioEnabled, simulatePlayNote]);
  
  // Handle mouse click on piano key
  const handleKeyDown = useCallback((note) => {
    if (activeKeys.has(note)) return;
    setActiveKeys(prev => new Set([...prev, note]));
  }, [activeKeys]);
  
  const handleKeyUp = useCallback((note) => {
    setActiveKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(note);
      return newSet;
    });
  }, []);
  
  // Separate white and black keys for rendering
  const whiteKeys = PIANO_KEYS.filter(k => k.type === 'white');
  const blackKeys = PIANO_KEYS.filter(k => k.type === 'black');
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🎹 Grand Piano</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {whiteKeys.slice(0, 7).map(k => (
            <span 
              key={k.key}
              className={`px-2 py-1 rounded text-xs font-mono ${
                pressedKeys.has(k.key) ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {noteToKey[k.note]}
            </span>
          ))}
        </div>
      )}
      
      {/* Piano keys */}
      <div className="relative mx-auto" style={{ width: '800px', height: '220px' }}>
        {/* White keys */}
        {whiteKeys.map((key) => (
          <motion.button
            key={key.note}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onMouseDown={() => handleKeyDown(key.note)}
            onMouseUp={() => handleKeyUp(key.note)}
            onMouseLeave={() => handleKeyUp(key.note)}
            className={`absolute border-2 border-gray-600 rounded-b-lg transition-all duration-75 ${
              activeKeys.has(key.note) || pressedKeys.has(key.key)
                ? 'bg-amber-200 border-amber-400 shadow-lg shadow-amber-500/30'
                : 'bg-white hover:bg-gray-100'
            }`}
            style={{
              left: `${key.position * 48}px`,
              width: '46px',
              height: '200px',
              zIndex: 1
            }}
          >
            <span className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700">
              {key.note}
            </span>
          </motion.button>
        ))}
        
        {/* Black keys */}
        {blackKeys.map((key) => (
          <motion.button
            key={key.note}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            onMouseDown={() => handleKeyDown(key.note)}
            onMouseUp={() => handleKeyUp(key.note)}
            onMouseLeave={() => handleKeyUp(key.note)}
            className={`absolute border-2 border-gray-800 rounded-b-lg transition-all duration-75 ${
              activeKeys.has(key.note) || pressedKeys.has(key.key)
                ? 'bg-gray-800 border-gray-600 shadow-lg shadow-gray-500/30'
                : 'bg-gray-900 hover:bg-gray-800'
            }`}
            style={{
              left: `${key.position * 48 - 23}px`,
              width: '30px',
              height: '120px',
              zIndex: 2
            }}
          >
            <span className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-300">
              {key.note}
            </span>
          </motion.button>
        ))}
      </div>
      
      {/* Instructions */}
      <div className="mt-6 text-center text-gray-400">
        <p>
          🎵 Click or use keyboard keys to play • Multiple keys supported
          {!audioEnabled && <span className="text-yellow-400 ml-2">🔇 Audio disabled - simulation mode</span>}
        </p>
      </div>
    </div>
  );
};

export default Piano;
