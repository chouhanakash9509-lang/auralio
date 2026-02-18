/**
 * MINIMAL STUDIO - PHASE 4 VALIDATION
 * 
 * This is a stripped-down studio that ONLY shows the Grand Piano.
 * Purpose: Validate that the core audio system works perfectly.
 * 
 * VALIDATION CHECKLIST:
 * ✓ Press key → sound plays
 * ✓ Release key → sound fades & stops
 * ✓ Switch focus → sound stops
 * ✓ Stop button → silence
 * ✓ No clicks, no noise, no hanging sound
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MinimalPiano from './instruments/MinimalPiano';
import { getMinimalAudioEngine, destroyMinimalAudioEngine } from '../services/minimalAudioEngine';

const MinimalStudio = () => {
  // State
  const [audioReady, setAudioReady] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [showPiano, setShowPiano] = useState(false);
  
  // Audio engine ref
  const audioEngineRef = useRef(null);
  
  /**
   * Initialize audio on user click
   */
  const initializeAudio = useCallback(async () => {
    try {
      setAudioError(null);
      
      const engine = getMinimalAudioEngine();
      const success = await engine.initialize();
      
      if (success) {
        audioEngineRef.current = engine;
        setAudioReady(true);
        setShowPiano(true);
        console.log('✅ Audio initialized successfully');
      } else {
        throw new Error('Failed to initialize audio engine');
      }
    } catch (error) {
      console.error('❌ Audio initialization failed:', error);
      setAudioError(error.message);
    }
  }, []);
  
  /**
   * Stop all sounds
   */
  const stopAllSounds = useCallback(() => {
    if (audioEngineRef.current) {
      audioEngineRef.current.stopAllSounds();
    }
    console.log('🛑 All sounds stopped');
  }, []);
  
  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      destroyMinimalAudioEngine();
    };
  }, []);
  
  /**
   * Handle window blur - stop all sounds
   */
  useEffect(() => {
    const handleBlur = () => {
      stopAllSounds();
    };
    
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [stopAllSounds]);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-amber-900/20 to-gray-900 p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold text-white mb-4 font-serif">
          Auralio <span className="text-amber-400">Studio</span>
        </h1>
        <p className="text-amber-200 text-lg">Minimal Grand Piano - Phase 4 Validation</p>
        
        {/* Status */}
        <div className="mt-4 flex items-center justify-center gap-4">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
            audioReady 
              ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
              : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
          }`}>
            <div className={`w-2 h-2 rounded-full ${audioReady ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'}`} />
            {audioReady ? 'Audio Ready' : 'Audio Not Initialized'}
          </div>
        </div>
      </div>
      
      {/* Error Display */}
      <AnimatePresence>
        {audioError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-center"
          >
            ❌ {audioError}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Main Content */}
      <div className="max-w-4xl mx-auto">
        {!showPiano ? (
          /* Audio Unlock Screen */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-12 shadow-2xl border border-gray-700">
              <div className="text-8xl mb-6">🎹</div>
              <h2 className="text-3xl font-bold text-white mb-4">Grand Piano</h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                Click the button below to enable audio and start playing the piano.
                This is required by browsers for audio playback.
              </p>
              
              <button
                onClick={initializeAudio}
                className="px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xl font-bold rounded-xl shadow-lg transition-all transform hover:scale-105"
              >
                🔊 Enable Audio & Play Piano
              </button>
              
              <p className="text-gray-500 text-sm mt-6">
                Audio will be initialized on click (browser requirement)
              </p>
            </div>
          </motion.div>
        ) : (
          /* Piano Interface */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <MinimalPiano />
            
            {/* Global Controls */}
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={stopAllSounds}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors shadow-lg"
              >
                🛑 Emergency Stop (All Sounds)
              </button>
              
              <button
                onClick={() => setShowPiano(false)}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors shadow-lg"
              >
                ← Back to Menu
              </button>
            </div>
          </motion.div>
        )}
      </div>
      
      {/* Validation Checklist */}
      <div className="max-w-2xl mx-auto mt-12 p-6 bg-gray-800/50 rounded-xl border border-gray-700">
        <h3 className="text-xl font-bold text-amber-400 mb-4">Phase 4 Validation Checklist</h3>
        <ul className="space-y-2 text-gray-300">
          <li className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            Press key → sound plays
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            Release key → sound fades & stops
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            Switch focus → sound stops
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            Stop button → silence
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            No clicks, no noise, no hanging sound
          </li>
        </ul>
        <p className="text-gray-500 text-sm mt-4">
          Test each item above. If all pass, the core audio system is working correctly.
        </p>
      </div>
      
      {/* Footer */}
      <div className="text-center mt-8 text-gray-500 text-sm">
        Minimal Studio v1.0 - Core Audio Validation
      </div>
    </div>
  );
};

export default MinimalStudio;
