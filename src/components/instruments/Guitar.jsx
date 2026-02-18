import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const GUITAR_STRINGS = [
  { note: 'E2', name: 'Low E', position: 0, color: 'bg-red-500', key: 'Digit1' },
  { note: 'A2', name: 'A', position: 1, color: 'bg-orange-500', key: 'Digit2' },
  { note: 'D3', name: 'D', position: 2, color: 'bg-yellow-500', key: 'Digit3' },
  { note: 'G3', name: 'G', position: 3, color: 'bg-green-500', key: 'Digit4' },
  { note: 'B3', name: 'B', position: 4, color: 'bg-blue-500', key: 'Digit5' },
  { note: 'E4', name: 'High E', position: 5, color: 'bg-purple-500', key: 'Digit6' }
];

const CHORDS = [
  { name: 'Em', notes: ['E2', 'B3', 'E4'], color: 'bg-blue-600' },
  { name: 'Am', notes: ['A2', 'E4'], color: 'bg-green-600' },
  { name: 'Dm', notes: ['D3', 'A2'], color: 'bg-red-600' },
  { name: 'G', notes: ['G3', 'B3', 'D3'], color: 'bg-yellow-600' },
  { name: 'C', notes: ['E2', 'G3', 'E4'], color: 'bg-purple-600' },
  { name: 'F', notes: ['F3', 'A2', 'F4'], color: 'bg-pink-600' }
];

const Guitar = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activeStrings, setActiveStrings] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Key to string mapping
  const keyToString = useMemo(() => {
    const mapping = {};
    GUITAR_STRINGS.forEach(s => {
      mapping[s.key] = s.note;
    });
    return mapping;
  }, []);
  
  // Simulate pluck when audio is disabled
  const simulatePluck = useCallback((note) => {
    setActiveStrings(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveStrings(prev => {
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
      const note = keyToString[e.code];
      if (note) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          console.log(`🎸 Guitar string: ${note}`);
        } else {
          simulatePluck(note);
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
  }, [keyToString, audioEnabled, simulatePluck]);
  
  // Handle string click
  const handleStringPluck = useCallback((note) => {
    setActiveStrings(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveStrings(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 200);
  }, []);
  
  // Handle chord strum
  const handleChordStrum = useCallback((chord) => {
    chord.notes.forEach((note, index) => {
      setTimeout(() => {
        setActiveStrings(prev => new Set([...prev, note]));
        setTimeout(() => {
          setActiveStrings(prev => {
            const newSet = new Set(prev);
            newSet.delete(note);
            return newSet;
          });
        }, 200);
      }, index * 50);
    });
  }, []);
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🎸 Acoustic Guitar</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {GUITAR_STRINGS.map(s => (
            <span 
              key={s.key}
              className={`px-2 py-1 rounded text-xs font-mono ${
                pressedKeys.has(s.key) ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {s.key.replace('Digit', '')}: {s.name}
            </span>
          ))}
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Strings */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Individual Strings</h3>
          <div className="space-y-3">
            {GUITAR_STRINGS.map((string) => (
              <motion.button
                key={string.note}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleStringPluck(string.note)}
                className={`w-full h-12 rounded-lg border-2 transition-all duration-200 ${
                  activeStrings.has(string.note) || pressedKeys.has(string.key)
                    ? `${string.color} brightness-150 border-white`
                    : `${string.color} border-gray-600 hover:brightness-110`
                }`}
              >
                <div className="flex items-center justify-between px-4">
                  <span className="text-white font-medium">{string.name}</span>
                  <span className="text-white text-sm">{string.note}</span>
                  <span className="text-white/70 text-xs">{string.key.replace('Digit', '')}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Chords */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Chord Pads</h3>
          <div className="grid grid-cols-2 gap-3">
            {CHORDS.map((chord) => (
              <motion.button
                key={chord.name}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleChordStrum(chord)}
                className={`h-16 rounded-lg ${chord.color} hover:brightness-110 transition-all duration-200`}
              >
                <div className="text-white font-bold text-lg">{chord.name}</div>
                <div className="text-white text-xs opacity-75">
                  {chord.notes.join(' + ')}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-6 text-center text-gray-400">
        <p>
          🎸 Click strings or press number keys 1-6 • {audioEnabled ? 'Audio enabled' : 'Simulation mode'}
        </p>
      </div>
    </div>
  );
};

export default Guitar;
