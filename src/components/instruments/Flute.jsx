import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const FLUTE_NOTES = [
  { note: 'C4', name: 'C4', color: 'bg-blue-500', position: { x: 0, y: 0 }, key: 'KeyQ' },
  { note: 'D4', name: 'D4', color: 'bg-indigo-500', position: { x: 1, y: 0 }, key: 'KeyW' },
  { note: 'E4', name: 'E4', color: 'bg-purple-500', position: { x: 2, y: 0 }, key: 'KeyE' },
  { note: 'F4', name: 'F4', color: 'bg-pink-500', position: { x: 3, y: 0 }, key: 'KeyR' },
  { note: 'G4', name: 'G4', color: 'bg-red-500', position: { x: 4, y: 0 }, key: 'KeyT' },
  { note: 'A4', name: 'A4', color: 'bg-orange-500', position: { x: 0, y: 1 }, key: 'KeyY' },
  { note: 'B4', name: 'B4', color: 'bg-yellow-500', position: { x: 1, y: 1 }, key: 'KeyU' },
  { note: 'C5', name: 'C5', color: 'bg-green-500', position: { x: 2, y: 1 }, key: 'KeyI' },
  { note: 'D5', name: 'D5', color: 'bg-teal-500', position: { x: 3, y: 1 }, key: 'KeyO' },
  { note: 'E5', name: 'E5', color: 'bg-cyan-500', position: { x: 4, y: 1 }, key: 'KeyP' }
];

const Flute = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Key to note mapping
  const keyToNote = useMemo(() => {
    const mapping = {};
    FLUTE_NOTES.forEach(n => {
      mapping[n.key] = n.note;
    });
    return mapping;
  }, []);
  
  // Simulate when audio is disabled
  const simulatePlay = useCallback((note) => {
    setActiveKeys(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 400);
  }, []);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const note = keyToNote[e.code];
      if (note) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          console.log(`🪈 Flute: ${note}`);
        } else {
          simulatePlay(note);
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
  }, [keyToNote, audioEnabled, simulatePlay]);
  
  const handleNotePlay = useCallback((note) => {
    setActiveKeys(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 400);
  }, []);
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🪈 Concert Flute</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {FLUTE_NOTES.map(n => (
            <span 
              key={n.key}
              className={`px-2 py-1 rounded text-xs font-mono ${
                pressedKeys.has(n.key) ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {n.key.replace('Key', '')}
            </span>
          ))}
        </div>
      )}
      
      <div className="relative mx-auto" style={{ width: '450px', height: '180px' }}>
        {FLUTE_NOTES.map((note) => (
          <motion.button
            key={note.note}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleNotePlay(note.note)}
            className={`absolute w-16 h-16 rounded-full border-2 border-gray-700 transition-all duration-300 ${
              activeKeys.has(note.note) || pressedKeys.has(note.key)
                ? `${note.color} brightness-150 shadow-lg shadow-white/30`
                : `${note.color} hover:brightness-110`
            }`}
            style={{
              left: `${note.position.x * 80}px`,
              top: `${note.position.y * 70}px`
            }}
          >
            <div className="text-white font-bold text-sm text-center">
              {note.name}
            </div>
            <div className="text-white/70 text-[10px] text-center">
              {note.key.replace('Key', '')}
            </div>
          </motion.button>
        ))}
      </div>
      
      <div className="mt-6 text-center text-gray-400">
        <p>
          🪈 Press keys Q W E R T Y U I O P • {audioEnabled ? 'Audio enabled' : 'Simulation mode'}
        </p>
      </div>
    </div>
  );
};

export default Flute;
