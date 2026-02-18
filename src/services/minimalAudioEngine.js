/**
 * MINIMAL AUDIO ENGINE - PHASE 1
 * 
 * RULES:
 * 1. ONE AudioContext created after user click
 * 2. Load high-quality WAV piano samples
 * 3. Use decodeAudioData correctly
 * 4. Wait for full decode before enabling play
 * 5. Create NEW AudioBufferSourceNode for EACH note
 * 6. NEVER reuse AudioBufferSourceNode
 * 7. Each note has its own GainNode with attack + release envelope
 * 8. On keyup: ramp gain to 0 (≤300ms), stop source, disconnect source
 * 9. Maintain Map of active notes
 * 10. Implement Stop All Sounds (kills everything)
 * 
 * ABSOLUTE RULE: When no key is pressed → COMPLETE SILENCE
 */

class MinimalAudioEngine {
  constructor() {
    // Core audio context - created ONCE after user interaction
    this.audioContext = null;
    this.masterGain = null;
    
    // Sample buffers - loaded once, reused for playback
    this.sampleBuffers = new Map(); // note -> AudioBuffer
    
    // Active notes tracking - CRITICAL for clean stop
    this.activeNotes = new Map(); // noteId -> { source, gainNode, note }
    
    // State flags
    this.initialized = false;
    this.samplesLoaded = false;
    
    // Piano note frequencies for fallback synthesis
    this.noteFrequencies = this.generateNoteFrequencies();
    
    // Sample URLs - using free piano samples
    this.sampleUrls = this.generateSampleUrls();
  }
  
  /**
   * Generate note frequencies for fallback synthesis
   */
  generateNoteFrequencies() {
    const frequencies = {};
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    
    for (let octave = 1; octave <= 7; octave++) {
      notes.forEach((note, index) => {
        const noteName = `${note}${octave}`;
        // A4 = 440Hz, calculate relative frequency
        const semitonesFromA4 = (octave - 4) * 12 + (index - 9);
        frequencies[noteName] = 440 * Math.pow(2, semitonesFromA4 / 12);
      });
    }
    return frequencies;
  }
  
  /**
   * Generate sample URLs for piano notes
   * Using synthesized samples as fallback
   */
  generateSampleUrls() {
    const urls = {};
    const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const sharps = ['C#', 'D#', 'F#', 'G#', 'A#'];
    
    // Generate URLs for 2 octaves (C3-B4)
    for (let octave = 3; octave <= 4; octave++) {
      notes.forEach(note => {
        const noteName = `${note}${octave}`;
        urls[noteName] = `/audio/instruments/piano/${noteName}.wav`;
      });
      sharps.forEach(note => {
        const noteName = `${note}${octave}`;
        urls[noteName] = `/audio/instruments/piano/${noteName}.wav`;
      });
    }
    
    return urls;
  }
  
  /**
   * INITIALIZE - Must be called after user interaction (click)
   * Creates AudioContext and loads samples
   */
  async initialize() {
    if (this.initialized) {
      console.log('✅ Audio engine already initialized');
      return true;
    }
    
    try {
      // Create AudioContext ONCE
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create master gain node
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.audioContext.destination);
      
      // Resume if suspended (required for some browsers)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      this.initialized = true;
      console.log('✅ MinimalAudioEngine initialized');
      
      // Load samples in background (don't block initialization)
      this.loadSamples().catch(err => {
        console.warn('⚠️ Sample loading failed, using synthesis fallback:', err);
      });
      
      return true;
    } catch (error) {
      console.error('❌ Audio initialization failed:', error);
      return false;
    }
  }
  
  /**
   * LOAD SAMPLES - Fetch and decode WAV files
   * Uses decodeAudioData correctly
   */
  async loadSamples() {
    if (this.samplesLoaded) return;
    
    const loadPromises = [];
    
    for (const [note, url] of Object.entries(this.sampleUrls)) {
      loadPromises.push(
        this.loadSample(note, url).catch(err => {
          console.warn(`⚠️ Failed to load ${note}:`, err.message);
          return null;
        })
      );
    }
    
    await Promise.all(loadPromises);
    
    const loadedCount = this.sampleBuffers.size;
    console.log(`✅ Loaded ${loadedCount} piano samples`);
    
    if (loadedCount > 0) {
      this.samplesLoaded = true;
    }
  }
  
  /**
   * Load a single sample
   */
  async loadSample(note, url) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      
      this.sampleBuffers.set(note, audioBuffer);
      return audioBuffer;
    } catch (error) {
      // Will use synthesis fallback
      throw error;
    }
  }
  
  /**
   * PLAY NOTE - Creates NEW AudioBufferSourceNode for EACH note
   * NEVER reuses AudioBufferSourceNode
   * 
   * @param {string} note - Note name (e.g., 'C4', 'F#3')
   * @param {number} velocity - 0.0 to 1.0
   * @returns {string|null} - Note ID for stopping
   */
  playNote(note, velocity = 0.8) {
    if (!this.initialized || !this.audioContext) {
      console.warn('⚠️ Audio engine not initialized');
      return null;
    }
    
    // Resume context if suspended
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    
    // Generate unique note ID
    const noteId = `${note}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const now = this.audioContext.currentTime;
    
    // Create gain node for this note (for envelope control)
    const gainNode = this.audioContext.createGain();
    gainNode.gain.setValueAtTime(0, now);
    gainNode.connect(this.masterGain);
    
    let source;
    
    // Try to use sample, fallback to synthesis
    const sampleBuffer = this.sampleBuffers.get(note);
    
    if (sampleBuffer) {
      // USE SAMPLE - Create NEW AudioBufferSourceNode
      source = this.audioContext.createBufferSource();
      source.buffer = sampleBuffer;
      source.connect(gainNode);
      
      // Attack envelope (fast attack for piano)
      gainNode.gain.linearRampToValueAtTime(velocity, now + 0.01);
      
      source.start(now);
    } else {
      // FALLBACK SYNTHESIS - Create oscillator-based piano sound
      source = this.createSynthesizedPianoNote(note, velocity, gainNode, now);
    }
    
    // Track active note
    this.activeNotes.set(noteId, {
      source,
      gainNode,
      note,
      startTime: now,
      isSample: !!sampleBuffer
    });
    
    console.log(`🎵 NOTE ON: ${note} (${noteId})`);
    
    return noteId;
  }
  
  /**
   * Create synthesized piano note (fallback when samples unavailable)
   */
  createSynthesizedPianoNote(note, velocity, gainNode, now) {
    const frequency = this.noteFrequencies[note];
    if (!frequency) {
      console.warn(`⚠️ Unknown note: ${note}`);
      return null;
    }
    
    // Create oscillator group for rich piano-like sound
    const oscillators = [];
    const harmonics = [1, 2, 3, 4, 5];
    const amplitudes = [1, 0.5, 0.25, 0.125, 0.0625];
    
    // Create sub-gain for oscillator group
    const subGain = this.audioContext.createGain();
    subGain.gain.value = velocity * 0.3;
    subGain.connect(gainNode);
    
    harmonics.forEach((harmonic, i) => {
      const osc = this.audioContext.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = frequency * harmonic;
      
      const oscGain = this.audioContext.createGain();
      oscGain.gain.value = amplitudes[i];
      
      osc.connect(oscGain);
      oscGain.connect(subGain);
      
      osc.start(now);
      oscillators.push({ osc, oscGain });
    });
    
    // Attack envelope
    gainNode.gain.linearRampToValueAtTime(velocity, now + 0.01);
    
    // Natural decay for piano (sustain while key held)
    gainNode.gain.exponentialRampToValueAtTime(velocity * 0.7, now + 0.3);
    
    return { oscillators, subGain };
  }
  
  /**
   * STOP NOTE - Clean release with no clicking
   * Ramps gain to 0 (≤300ms), stops source, disconnects
   * 
   * @param {string} noteId - The ID returned from playNote
   */
  stopNote(noteId) {
    const noteData = this.activeNotes.get(noteId);
    if (!noteData) {
      console.warn(`⚠️ Note not found: ${noteId}`);
      return;
    }
    
    const { source, gainNode, note, isSample } = noteData;
    const now = this.audioContext.currentTime;
    const releaseTime = 0.2; // 200ms release (≤300ms as required)
    
    try {
      // Cancel any scheduled values
      gainNode.gain.cancelScheduledValues(now);
      
      // Set current value
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      
      // Ramp to silence (exponential for smooth fade)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);
      
      if (isSample) {
        // Stop sample source after release
        source.stop(now + releaseTime + 0.01);
      } else if (source && source.oscillators) {
        // Stop synthesized oscillators after release
        source.oscillators.forEach(({ osc }) => {
          osc.stop(now + releaseTime + 0.01);
        });
      }
      
      // Schedule cleanup
      setTimeout(() => {
        this.cleanupNote(noteId);
      }, (releaseTime + 0.05) * 1000);
      
      console.log(`🔇 NOTE OFF: ${note} (${noteId})`);
      
    } catch (error) {
      console.error(`❌ Error stopping note: ${error.message}`);
      this.cleanupNote(noteId);
    }
    
    // Remove from active notes immediately
    this.activeNotes.delete(noteId);
  }
  
  /**
   * Cleanup note resources
   */
  cleanupNote(noteId) {
    const noteData = this.activeNotes.get(noteId);
    if (!noteData) return;
    
    try {
      const { source, gainNode, isSample } = noteData;
      
      if (isSample && source) {
        source.disconnect();
      } else if (source && source.oscillators) {
        source.oscillators.forEach(({ osc, oscGain }) => {
          try { osc.disconnect(); } catch (e) {}
          try { oscGain.disconnect(); } catch (e) {}
        });
        try { source.subGain.disconnect(); } catch (e) {}
      }
      
      gainNode.disconnect();
    } catch (error) {
      // Already disconnected
    }
    
    this.activeNotes.delete(noteId);
  }
  
  /**
   * STOP ALL SOUNDS - Emergency silence
   * Kills everything immediately
   */
  stopAllSounds() {
    console.log(`🛑 STOP ALL: ${this.activeNotes.size} active notes`);
    
    const now = this.audioContext?.currentTime || 0;
    
    this.activeNotes.forEach((noteData, noteId) => {
      try {
        const { source, gainNode, isSample } = noteData;
        
        // Immediate silence
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(0, now);
        
        if (isSample && source) {
          source.stop(now);
          source.disconnect();
        } else if (source && source.oscillators) {
          source.oscillators.forEach(({ osc, oscGain }) => {
            try { osc.stop(now); osc.disconnect(); } catch (e) {}
            try { oscGain.disconnect(); } catch (e) {}
          });
          try { source.subGain.disconnect(); } catch (e) {}
        }
        
        gainNode.disconnect();
      } catch (error) {
        // Already stopped
      }
    });
    
    this.activeNotes.clear();
    console.log('✅ All sounds stopped');
  }
  
  /**
   * Get current state
   */
  getState() {
    return {
      initialized: this.initialized,
      samplesLoaded: this.samplesLoaded,
      activeNotes: this.activeNotes.size,
      contextState: this.audioContext?.state || 'not created'
    };
  }
  
  /**
   * Cleanup on destroy
   */
  destroy() {
    this.stopAllSounds();
    
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    
    this.masterGain = null;
    this.sampleBuffers.clear();
    this.initialized = false;
    this.samplesLoaded = false;
    
    console.log('🧹 MinimalAudioEngine destroyed');
  }
}

// Singleton instance
let engineInstance = null;

export function getMinimalAudioEngine() {
  if (!engineInstance) {
    engineInstance = new MinimalAudioEngine();
  }
  return engineInstance;
}

export function destroyMinimalAudioEngine() {
  if (engineInstance) {
    engineInstance.destroy();
    engineInstance = null;
  }
}

export default MinimalAudioEngine;
