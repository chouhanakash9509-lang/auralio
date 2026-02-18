import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const DRUM_PADS = [
  { id: 'kick', name: 'Kick', color: 'bg-red-600', position: { x: 2, y: 2 }, key: 'KeyQ' },
  { id: 'snare', name: 'Snare', color: 'bg-blue-600', position: { x: 0, y: 1 }, key: 'KeyW' },
  { id: 'hihat', name: 'Hi-Hat', color: 'bg-yellow-600', position: { x: 1, y: 0 }, key: 'KeyE' },
  { id: 'tom1', name: 'Tom 1', color: 'bg-green-600', position: { x: 2, y: 0 }, key: 'KeyR' },
  { id: 'tom2', name: 'Tom 2', color: 'bg-purple-600', position: { x: 3, y: 1 }, key: 'KeyT' },
  { id: 'crash', name: 'Crash', color: 'bg-orange-600', position: { x: 0, y: 0 }, key: 'KeyY' },
  { id: 'ride', name: 'Ride', color: 'bg-pink-600', position: { x: 3, y: 0 }, key: 'KeyU' }
];

const Drums = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Key to drum mapping
  const keyToDrum = useMemo(() => {
    const mapping = {};
    DRUM_PADS.forEach(pad => {
      mapping[pad.key] = pad.id;
    });
    return mapping;
  }, []);
  
  // Key to pad mapping for display
  const keyToPadName = useMemo(() => {
    const mapping = {};
    DRUM_PADS.forEach(pad => {
      mapping[pad.key] = pad.name;
    });
    return mapping;
  }, []);
  
  // Simulate drum hit when audio is disabled
  const simulateDrumHit = useCallback((padId) => {
    setActivePads(prev => new Set([...prev, padId]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(padId);
        return newSet;
      });
    }, 150);
  }, []);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const drumId = keyToDrum[e.code];
      if (drumId) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          console.log(`🥁 Drum hit: ${drumId}`);
        } else {
          simulateDrumHit(drumId);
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
  }, [keyToDrum, audioEnabled, simulateDrumHit]);
  
  // Handle pad click
  const handlePadHit = useCallback((padId) => {
    setActivePads(prev => new Set([...prev, padId]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(padId);
        return newSet;
      });
    }, 150);
  }, []);
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🥁 Drum Kit</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {DRUM_PADS.map(pad => (
            <span 
              key={pad.key}
              className={`px-2 py-1 rounded text-xs font-mono ${
                pressedKeys.has(pad.key) ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {pad.key.replace('Key', '')}: {pad.name}
            </span>
          ))}
        </div>
      )}
      
      {/* Drum pads */}
      <div className="relative mx-auto" style={{ width: '400px', height: '300px' }}>
        {DRUM_PADS.map((pad) => (
          <motion.button
            key={pad.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePadHit(pad.id)}
            className={`absolute w-20 h-20 rounded-full border-4 border-gray-700 transition-all duration-150 ${
              activePads.has(pad.id) || pressedKeys.has(pad.key)
                ? `${pad.color} brightness-150 shadow-lg shadow-${pad.color.replace('bg-', '')}/50`
                : `${pad.color} hover:brightness-110`
            }`}
            style={{
              left: `${pad.position.x * 90}px`,
              top: `${pad.position.y * 90}px`
            }}
          >
            <div className="text-white font-bold text-xs text-center">
              {pad.name}
            </div>
            <div className="text-white/70 text-[10px] text-center mt-1">
              {pad.key.replace('Key', '')}
            </div>
          </motion.button>
        ))}
      </div>
      
      {/* Instructions */}
      <div className="mt-6 text-center text-gray-400">
        <p>
          🥁 Click pads or use keyboard to play • {audioEnabled ? 'Audio enabled' : 'Simulation mode'}
        </p>
      </div>
    </div>
  );
};

export default Drums;
