import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const SYNTH_PADS = [
  { note: 'C2', name: 'C2', color: 'bg-red-600', position: { x: 0, y: 0 }, key: 'KeyZ' },
  { note: 'D2', name: 'D2', color: 'bg-orange-600', position: { x: 1, y: 0 }, key: 'KeyX' },
  { note: 'E2', name: 'E2', color: 'bg-yellow-600', position: { x: 2, y: 0 }, key: 'KeyC' },
  { note: 'F2', name: 'F2', color: 'bg-green-600', position: { x: 3, y: 0 }, key: 'KeyV' },
  { note: 'G2', name: 'G2', color: 'bg-blue-600', position: { x: 0, y: 1 }, key: 'KeyB' },
  { note: 'A2', name: 'A2', color: 'bg-indigo-600', position: { x: 1, y: 1 }, key: 'KeyN' },
  { note: 'B2', name: 'B2', color: 'bg-purple-600', position: { x: 2, y: 1 }, key: 'KeyM' },
  { note: 'C3', name: 'C3', color: 'bg-pink-600', position: { x: 3, y: 1 }, key: 'Comma' }
];

const Synth = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Key to pad mapping
  const keyToPad = useMemo(() => {
    const mapping = {};
    SYNTH_PADS.forEach(p => {
      mapping[p.key] = p.note;
    });
    return mapping;
  }, []);
  
  // Simulate when audio is disabled
  const simulatePress = useCallback((note) => {
    setActivePads(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 300);
  }, []);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const note = keyToPad[e.code];
      if (note) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          console.log(`🎛️ Synth: ${note}`);
        } else {
          simulatePress(note);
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
  }, [keyToPad, audioEnabled, simulatePress]);
  
  const handlePadPress = useCallback((note) => {
    setActivePads(prev => new Set([...prev, note]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(note);
        return newSet;
      });
    }, 300);
  }, []);
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🎛️ EDM Synth</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {SYNTH_PADS.map(p => (
            <span 
              key={p.key}
              className={`px-2 py-1 rounded text-xs font-mono ${
                pressedKeys.has(p.key) ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {p.key.replace('Key', '').replace('Comma', ',')}
            </span>
          ))}
        </div>
      )}
      
      <div className="relative mx-auto" style={{ width: '400px', height: '200px' }}>
        {SYNTH_PADS.map((pad) => (
          <motion.button
            key={pad.note}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePadPress(pad.note)}
            className={`absolute w-20 h-16 rounded-lg border-2 border-gray-700 transition-all duration-200 ${
              activePads.has(pad.note) || pressedKeys.has(pad.key)
                ? `${pad.color} brightness-150 shadow-lg shadow-white/20`
                : `${pad.color} hover:brightness-110`
            }`}
            style={{
              left: `${pad.position.x * 90}px`,
              top: `${pad.position.y * 80}px`
            }}
          >
            <div className="text-white font-bold text-sm text-center">
              {pad.name}
            </div>
            <div className="text-white/70 text-[10px] text-center">
              {pad.key.replace('Key', '').replace('Comma', ',')}
            </div>
          </motion.button>
        ))}
      </div>
      
      <div className="mt-6 text-center text-gray-400">
        <p>
          🎛️ Press Z X C V B N M , keys • {audioEnabled ? 'Audio enabled' : 'Simulation mode'}
        </p>
      </div>
    </div>
  );
};

export default Synth;
