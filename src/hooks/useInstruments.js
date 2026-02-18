import { useState, useEffect, useRef, useCallback } from 'react';
import ProfessionalAudioEngine from '../services/professionalAudioEngine';
import keyboardManager from '../services/keyboardInputManager';

export const useInstruments = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedInstrument, setSelectedInstrument] = useState(null);
  const [hasMicAccess, setHasMicAccess] = useState(false);
  const [micGain, setMicGain] = useState(1.0);
  const [visualizerData, setVisualizerData] = useState(null);
  const [error, setError] = useState(null);
  const [activeNotes, setActiveNotes] = useState(new Set());
  
  const engineRef = useRef(null);
  const animationRef = useRef(null);
  const currentInstrumentRef = useRef(null);

  const initializeEngine = useCallback(async () => {
    if (engineRef.current?.isInitialized) return true;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('🎵 Initializing professional audio system...');
      
      if (!engineRef.current) {
        engineRef.current = new ProfessionalAudioEngine();
      }
      
      const success = await engineRef.current.initialize();
      
      if (success) {
        setIsInitialized(true);
        startVisualization();
        console.log('✅ Professional audio system ready');
      } else {
        throw new Error('Failed to initialize professional audio engine');
      }
      
      return success;
    } catch (err) {
      console.error('❌ Audio initialization error:', err);
      setError('Failed to initialize professional audio system. Please refresh and try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startVisualization = useCallback(() => {
    const updateVisualizer = () => {
      if (engineRef.current) {
        const data = engineRef.current.getAnalyserData();
        setVisualizerData(data);
      }
      animationRef.current = requestAnimationFrame(updateVisualizer);
    };
    updateVisualizer();
  }, []);

  const playNote = useCallback(async (instrument, note, velocity = 1) => {
    if (!engineRef.current?.isInitialized) {
      console.warn('⚠️ Audio engine not ready');
      return null;
    }

    try {
      const noteId = await engineRef.current.playNote(instrument, note, velocity);
      if (noteId) {
        setActiveNotes(prev => new Set([...prev, noteId]));
        
        // Auto-remove from active notes after a delay
        setTimeout(() => {
          setActiveNotes(prev => {
            const newSet = new Set(prev);
            newSet.delete(noteId);
            return newSet;
          });
        }, 100);
      }
      return noteId;
    } catch (error) {
      console.error('❌ Failed to play note:', error);
      return null;
    }
  }, []);

  const stopNote = useCallback((noteId) => {
    if (engineRef.current && noteId) {
      engineRef.current.stopNote(noteId);
      setActiveNotes(prev => {
        const newSet = new Set(prev);
        newSet.delete(noteId);
        return newSet;
      });
    }
  }, []);

  const enableMicrophone = useCallback(async () => {
    if (!engineRef.current?.isInitialized) {
      setError('Audio system not initialized');
      return false;
    }
    
    setError(null);
    
    try {
      const success = await engineRef.current.enableMicrophone();
      setHasMicAccess(success);
      
      if (!success) {
        setError('Microphone access denied. Please allow microphone permissions.');
      }
      
      return success;
    } catch (err) {
      console.error('❌ Microphone access error:', err);
      setError('Failed to access microphone. Please check your permissions.');
      return false;
    }
  }, []);

  const updateMicGain = useCallback((gain) => {
    setMicGain(gain);
    if (engineRef.current) {
      engineRef.current.setMicGain(gain);
    }
  }, []);

  const selectInstrument = useCallback((instrument) => {
    // Unregister previous instrument
    if (currentInstrumentRef.current) {
      keyboardManager.unregisterInstrument(currentInstrumentRef.current);
    }
    
    setSelectedInstrument(instrument);
    currentInstrumentRef.current = instrument;
    
    // Register keyboard input for new instrument
    if (instrument) {
      keyboardManager.registerInstrument(instrument, {
        keydown: (note, keyCode) => {
          console.log(`⌨️ Key down: ${keyCode} -> ${note} (${instrument})`);
          playNote(instrument, note, 0.8);
        },
        keyup: (note, keyCode) => {
          console.log(`⌨️ Key up: ${keyCode} -> ${note} (${instrument})`);
          // For sustained instruments, we could implement note-off here
        }
      });
      
      console.log(`🎹 Selected instrument: ${instrument}`);
    }
  }, [playNote]);

  const getKeyMapping = useCallback((instrument) => {
    return keyboardManager.getKeyMapping(instrument);
  }, []);

  const getAllKeyMappings = useCallback(() => {
    return keyboardManager.getAllKeyMappings();
  }, []);

  // Initialize on mount
  useEffect(() => {
    initializeEngine();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (currentInstrumentRef.current) {
        keyboardManager.unregisterInstrument(currentInstrumentRef.current);
      }
      if (engineRef.current) {
        engineRef.current.cleanup();
      }
    };
  }, [initializeEngine]);

  // Handle window focus/blur to prevent stuck notes
  useEffect(() => {
    const handleFocus = () => keyboardManager.setEnabled(true);
    const handleBlur = () => keyboardManager.setEnabled(false);
    
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  return {
    // State
    isInitialized,
    isLoading,
    selectedInstrument,
    hasMicAccess,
    micGain,
    visualizerData,
    error,
    activeNotes,
    
    // Actions
    initializeEngine,
    playNote,
    stopNote,
    enableMicrophone,
    updateMicGain,
    selectInstrument,
    clearError: () => setError(null),
    
    // Keyboard input
    getKeyMapping,
    getAllKeyMappings,
    
    // Utilities
    isKeyActive: (keyCode) => keyboardManager.isKeyActive(keyCode),
    getKeyDisplayName: (keyCode) => keyboardManager.getKeyDisplayName(keyCode)
  };
};