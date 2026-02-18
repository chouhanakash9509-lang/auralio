import { useState, useEffect, useRef, useCallback } from 'react';
import AudioEngine from '../services/audioEngine';

export const useAudio = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMicAccess, setHasMicAccess] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState(null);
  const [micGain, setMicGain] = useState(1.0);
  const [activeInstruments, setActiveInstruments] = useState(new Set());
  const [instrumentVolumes, setInstrumentVolumes] = useState({
    piano: 0.7,
    guitar: 0.7,
    drums: 0.7,
    violin: 0.7,
    flute: 0.7,
    edm: 0.7,
    tabla: 0.7
  });
  const [visualizerData, setVisualizerData] = useState(null);
  
  const audioEngineRef = useRef(null);
  const animationFrameRef = useRef(null);

  const initializeAudio = useCallback(async () => {
    if (audioEngineRef.current?.isInitialized) return true;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Initializing audio system...');
      
      if (!audioEngineRef.current) {
        audioEngineRef.current = new AudioEngine();
      }
      
      const success = await audioEngineRef.current.initialize();
      
      if (success) {
        setIsInitialized(true);
        startVisualization();
        console.log('Audio system ready');
      } else {
        throw new Error('Failed to initialize audio engine');
      }
      
      return success;
    } catch (err) {
      console.error('Audio initialization error:', err);
      setError('Failed to initialize audio system. Please refresh and try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestMicAccess = useCallback(async () => {
    if (!audioEngineRef.current?.isInitialized) {
      setError('Audio system not initialized');
      return false;
    }
    
    setError(null);
    
    try {
      const success = await audioEngineRef.current.requestMicrophoneAccess();
      setHasMicAccess(success);
      
      if (!success) {
        setError('Microphone access denied. Please allow microphone permissions.');
      }
      
      return success;
    } catch (err) {
      console.error('Microphone access error:', err);
      setError('Failed to access microphone. Please check your permissions.');
      return false;
    }
  }, []);

  const startVisualization = useCallback(() => {
    const updateVisualizer = () => {
      if (audioEngineRef.current) {
        const data = audioEngineRef.current.getAnalyserData();
        setVisualizerData(data);
      }
      animationFrameRef.current = requestAnimationFrame(updateVisualizer);
    };
    updateVisualizer();
  }, []);

  const updateMicGain = useCallback((value) => {
    setMicGain(value);
    if (audioEngineRef.current) {
      audioEngineRef.current.setMicrophoneGain(value);
    }
  }, []);

  const toggleInstrument = useCallback((instrumentName) => {
    if (!audioEngineRef.current?.isInitialized) return;
    
    const isActive = audioEngineRef.current.toggleInstrument(instrumentName);
    
    setActiveInstruments(prev => {
      const newSet = new Set(prev);
      if (isActive) {
        newSet.add(instrumentName);
      } else {
        newSet.delete(instrumentName);
      }
      return newSet;
    });
  }, []);

  const updateInstrumentVolume = useCallback((instrumentName, volume) => {
    setInstrumentVolumes(prev => ({
      ...prev,
      [instrumentName]: volume
    }));
    
    if (audioEngineRef.current) {
      audioEngineRef.current.setInstrumentVolume(instrumentName, volume);
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (!audioEngineRef.current || !hasMicAccess) {
      setError('Microphone access required for recording');
      return false;
    }
    
    const success = audioEngineRef.current.startRecording();
    setIsRecording(success);
    
    if (!success) {
      setError('Failed to start recording');
    }
    
    return success;
  }, [hasMicAccess]);

  const stopRecording = useCallback(async () => {
    if (!audioEngineRef.current) return null;
    
    const recordingBlob = await audioEngineRef.current.stopRecording();
    setIsRecording(false);
    return recordingBlob;
  }, []);

  // Initialize on mount
  useEffect(() => {
    initializeAudio();
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioEngineRef.current) {
        audioEngineRef.current.cleanup();
      }
    };
  }, [initializeAudio]);

  return {
    isInitialized,
    isLoading,
    hasMicAccess,
    isRecording,
    error,
    micGain,
    activeInstruments,
    instrumentVolumes,
    visualizerData,
    initializeAudio,
    requestMicAccess,
    updateMicGain,
    toggleInstrument,
    updateInstrumentVolume,
    startRecording,
    stopRecording,
    clearError: () => setError(null)
  };
};