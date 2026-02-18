import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const TABLA_SOUNDS = [
  { id: 'dha', name: 'Dha', color: 'bg-orange-600', position: { x: 0, y: 0 }, size: 'large', key: 'KeyF' },
  { id: 'dhin', name: 'Dhin', color: 'bg-red-600', position: { x: 2, y: 0 }, size: 'large', key: 'KeyD' },
  { id: 'ta', name: 'Ta', color: 'bg-yellow-600', position: { x: 0, y: 2 }, size: 'small', key: 'KeyS' },
  { id: 'tin', name: 'Tin', color: 'bg-green-600', position: { x: 1, y: 2 }, size: 'small', key: 'KeyA' },
  { id: 'na', name: 'Na', color: 'bg-blue-600', position: { x: 2, y: 2 }, size: 'small', key: 'KeyG' },
  { id: 'tun', name: 'Tun', color: 'bg-purple-600', position: { x: 3, y: 2 }, size: 'small', key: 'KeyH' }
];

const Tabla = ({ audioEnabled = true, showKeyMapping = true }) => {
  const [activePads, setActivePads] = useState(new Set());
  const [pressedKeys, setPressedKeys] = useState(new Set());
  
  // Key to sound mapping
  const keyToSound = useMemo(() => {
    const mapping = {};
    TABLA_SOUNDS.forEach(s => {
      mapping[s.key] = s.id;
    });
    return mapping;
  }, []);
  
  // Simulate when audio is disabled
  const simulateHit = useCallback((id) => {
    setActivePads(prev => new Set([...prev, id]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }, 200);
  }, []);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const id = keyToSound[e.code];
      if (id) {
        setPressedKeys(prev => new Set([...prev, e.code]));
        if (audioEnabled) {
          console.log(`🪘 Tabla: ${id}`);
        } else {
          simulateHit(id);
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
  }, [keyToSound, audioEnabled, simulateHit]);
  
  const handleTablaHit = useCallback((id) => {
    setActivePads(prev => new Set([...prev, id]));
    setTimeout(() => {
      setActivePads(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }, 200);
  }, []);
  
  return (
    <div className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">🪘 Traditional Tabla</h2>
      
      {/* Key mapping display */}
      {showKeyMapping && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          <span className="text-gray-400 text-sm">Keyboard:</span>
          {TABLA_SOUNDS.map(s => (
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
      
      <div className="relative mx-auto" style={{ width: '350px', height: '250px' }}>
        {TABLA_SOUNDS.map((sound) => {
          const isLarge = sound.size === 'large';
          const size = isLarge ? 80 : 60;
          
          return (
            <motion.button
              key={sound.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleTablaHit(sound.id)}
              className={`absolute rounded-full border-4 border-gray-700 transition-all duration-150 ${
                activePads.has(sound.id) || pressedKeys.has(sound.key)
                  ? `${sound.color} brightness-150 shadow-lg`
                  : `${sound.color} hover:brightness-110`
              }`}
              style={{
                left: `${sound.position.x * 70}px`,
                top: `${sound.position.y * 70}px`,
                width: `${size}px`,
                height: `${size}px`
              }}
            >
              <div className="text-white font-bold text-center">
                <div className={isLarge ? 'text-lg' : 'text-sm'}>{sound.name}</div>
                <div className="text-[10px] opacity-75">{sound.key.replace('Key', '')}</div>
              </div>
            </motion.button>
          );
        })}
      </div>
      
      <div className="mt-6 text-center text-gray-400">
        <p>
          🪘 Press F D S A G H keys • {audioEnabled ? 'Audio enabled' : 'Simulation mode'}
        </p>
      </div>
    </div>
  );
};

export default Tabla;
