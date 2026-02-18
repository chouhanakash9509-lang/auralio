import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const VIOLIN_STRINGS = [
  { note: 'G3', name: 'G String', color: 'bg-amber-600', key: 'KeyZ' },
  { note: 'D4', name: 'D String', color: 'bg-orange-600', key: 'KeyX' },
  { note: 'A4', name: 'A String', color: 'bg-red-600', key: 'KeyC' },
  { note: 'E5', name: 'E String', color: 'bg-purple-600', key: 'KeyV' }
];

const VIOLIN_POSITIONS = [
  { note: 'G4', name: '1st Pos', string: 'G3' },
  { note: 'D5', name: '1st Pos', string: 'D4' },
  { note: 'A5', name: '1st Pos', string: 'A4' },
  { note: 'E6', name: '1st Pos', string: 'E5' }
];

const Violin = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activeStrings, setActiveStrings] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Key to string mapping
  const keyToString = useMemo(() => {
    const mapping = {};
    VIOLIN_STRINGS.forEach(s => {
      mapping[s.key] = s.note;
    });
    return mapping;
  }, []);
  
  // Simulate bow when audio is disabled
  const simulateBow = useCallback((note) => {
    setActiveStrings(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveStrings(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 500);
  }, []);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const note = keyToString[e.code];
      if (note) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          console.log(`🎻 Violin: ${note}`);
        } else {
          simulateBow(note);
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
  }, [keyToString, audioEnabled, simulateBow]);
  
  const handleStringBow = useCallback((note) => {
    setActiveStrings(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActiveStrings(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 500);
  }, []);
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🎻 Concert Violin</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {VIOLIN_STRINGS.map(s => (
            <span 
              key={s.key}
              className={`px-2 py-1 rounded text-xs font-mono ${
                pressedKeys.has(s.key) ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {s.key.replace('Key', '')}: {s.name}
            </span>
          ))}
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Open Strings */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Open Strings</h3>
          <div className="space-y-3">
            {VIOLIN_STRINGS.map((string) => (
              <motion.button
                key={string.note}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleStringBow(string.note)}
                className={`w-full h-14 rounded-lg border-2 transition-all duration-300 ${
                  activeStrings.has(string.note) || pressedKeys.has(string.key)
                    ? `${string.color} brightness-150 border-white shadow-lg`
                    : `${string.color} border-gray-600 hover:brightness-110`
                }`}
              >
                <div className="flex items-center justify-between px-4">
                  <span className="text-white font-medium">{string.name}</span>
                  <span className="text-white text-sm">{string.note}</span>
                  <span className="text-white/70 text-xs">{string.key.replace('Key', '')}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Fingered Positions */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">First Position</h3>
          <div className="space-y-3">
            {VIOLIN_POSITIONS.map((pos, index) => (
              <motion.button
                key={pos.note}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleStringBow(pos.note)}
                className={`w-full h-14 rounded-lg border-2 transition-all duration-300 ${
                  activeStrings.has(pos.note)
                    ? 'bg-blue-600 brightness-150 border-white shadow-lg'
                    : 'bg-blue-600 border-gray-600 hover:brightness-110'
                }`}
              >
                <div className="flex items-center justify-between px-4">
                  <span className="text-white font-medium">{pos.note}</span>
                  <span className="text-white text-sm">{pos.name}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-6 text-center text-gray-400">
        <p>
          🎻 Bow strings or press Z X C V keys • {audioEnabled ? 'Audio enabled' : 'Simulation mode'}
        </p>
      </div>
    </div>
  );
};

export default Violin;
