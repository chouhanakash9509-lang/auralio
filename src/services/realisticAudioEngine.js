/**
 * Production-Grade Realistic Audio Engine
 * Fixes: Hanging notes, clicking, ghost sounds
 * Follows Web Audio API best practices
 */

class RealisticAudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.convolver = null;
    this.initialized = false;
    
    // ACTIVE NOTES TRACKING - CRITICAL for note-off
    this.activeNotes = new Map(); // noteId → { oscillator, gainNode, startTime }
    
    // Note-to-frequency mapping
    this.noteFrequencies = this.generateNoteFrequencies();
    
    // Instrument configurations
    this.instrumentConfigs = {
      piano: {
        oscillatorType: 'triangle',
        baseGain: 0.5,
        attackTime: 0.005,
        decayTime: 0.3,
        sustainLevel: 0.4,
        releaseTime: 0.2, // Short release for piano
        harmonicRatios: [1, 2, 3, 4, 5],
        amplitudes: [1, 0.5, 0.25, 0.125, 0.0625]
      },
      guitar: {
        oscillatorType: 'triangle',
        baseGain: 0.4,
        attackTime: 0.01,
        decayTime: 0.2,
        sustainLevel: 0.3,
        releaseTime: 0.3,
        harmonicRatios: [1, 2, 3, 4, 5],
        amplitudes: [1, 0.6, 0.4, 0.2, 0.1]
      },
      violin: {
        oscillatorType: 'sawtooth',
        baseGain: 0.35,
        attackTime: 0.05,
        decayTime: 0.1,
        sustainLevel: 0.5,
        releaseTime: 0.15,
        harmonicRatios: [1, 2, 3, 4, 5, 6],
        amplitudes: [1, 0.6, 0.4, 0.3, 0.2, 0.15]
      },
      flute: {
        oscillatorType: 'sine',
        baseGain: 0.4,
        attackTime: 0.02,
        decayTime: 0.1,
        sustainLevel: 0.6,
        releaseTime: 0.15,
        harmonicRatios: [1, 2, 3, 4, 5],
        amplitudes: [1, 0.3, 0.15, 0.08, 0.04]
      },
      synth: {
        oscillatorType: 'sawtooth',
        baseGain: 0.3,
        attackTime: 0.02,
        decayTime: 0.2,
        sustainLevel: 0.5,
        releaseTime: 0.2,
        harmonicRatios: [1, 2, 3, 4, 5],
        amplitudes: [1, 0.5, 0.3, 0.2, 0.1],
        filterFrequency: 2000,
        filterQ: 5
      },
      drums: {
        kick: {
          frequency: 60,
          envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 },
          gain: 0.8
        },
        snare: {
          noise: true,
          envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.02 },
          gain: 0.5
        },
        hihat: {
          noise: true,
          highPass: 7000,
          envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.01 },
          gain: 0.3
        },
        tom: {
          frequency: 120,
          envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.05 },
          gain: 0.6
        },
        crash: {
          noise: true,
          highPass: 3000,
          envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.1 },
          gain: 0.4
        },
        ride: {
          noise: true,
          highPass: 4000,
          envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.08 },
          gain: 0.35
        }
      },
      tabla: {
        dayan: {
          baseFreq: 200,
          envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.08 },
          gain: 0.5
        },
        bayan: {
          baseFreq: 80,
          envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 },
          gain: 0.6
        }
      },
      sitar: {
        oscillatorType: 'triangle',
        baseGain: 0.4,
        attackTime: 0.02,
        decayTime: 0.3,
        sustainLevel: 0.5,
        releaseTime: 0.5, // Longer release for sitar sustain
        harmonicRatios: [1, 2, 3, 4, 5, 6, 7],
        amplitudes: [1, 0.7, 0.5, 0.3, 0.2, 0.15, 0.1],
        // Sympathetic string resonance simulation
        resonanceDelay: 0.02,
        resonanceGain: 0.15
      },
      ukulele: {
        oscillatorType: 'triangle',
        baseGain: 0.35,
        attackTime: 0.005,
        decayTime: 0.15,
        sustainLevel: 0.4,
        releaseTime: 0.25,
        harmonicRatios: [1, 2, 3, 4, 5],
        amplitudes: [1, 0.6, 0.3, 0.15, 0.08]
      },
      harmonium: {
        oscillatorType: 'sawtooth',
        baseGain: 0.4,
        attackTime: 0.02,
        decayTime: 0.2,
        sustainLevel: 0.6,
        releaseTime: 0.3,
        harmonicRatios: [1, 2, 3, 4, 5, 6],
        amplitudes: [1, 0.5, 0.35, 0.25, 0.15, 0.1],
        // Bellows effect - slight vibrato
        vibratoRate: 6,
        vibratoDepth: 0.02
      },
      dholak: {
        dayan: {
          baseFreq: 180,
          envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.05 },
          gain: 0.6
        },
        bayan: {
          baseFreq: 70,
          envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.08 },
          gain: 0.7
        }
      },
      cajon: {
        kick: {
          baseFreq: 100,
          envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.05 },
          gain: 0.7
        },
        snare: {
          noise: true,
          envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.03 },
          gain: 0.5
        },
        hiHat: {
          noise: true,
          highPass: 6000,
          envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.01 },
          gain: 0.25
        }
      }
    };
  }
  
  generateNoteFrequencies() {
    const frequencies = {};
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    
    for (let octave = 2; octave <= 6; octave++) {
      notes.forEach((note, index) => {
        const noteName = `${note}${octave}`;
        const aFreq = 440 * Math.pow(2, octave - 4);
        const semitonesFromA = index - 9;
        frequencies[noteName] = aFreq * Math.pow(2, semitonesFromA / 12);
      });
    }
    return frequencies;
  }
  
  async initialize() {
    try {
      // Create audio context ONCE
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Master gain with limiter
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.audioContext.destination);
      
      // Create reverb
      await this.createReverb();
      
      // Resume if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      this.initialized = true;
      console.log('✅ RealisticAudioEngine initialized');
      return true;
    } catch (error) {
      console.error('❌ Audio initialization failed:', error);
      return false;
    }
  }
  
  async createReverb() {
    const sampleRate = this.audioContext.sampleRate;
    const length = sampleRate * 1.0; // 1 second reverb
    const impulse = this.audioContext.createBuffer(2, length, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
      }
    }
    
    this.convolver = this.audioContext.createConvolver();
    this.convolver.buffer = impulse;
    this.convolver.connect(this.masterGain);
  }
  
  /**
   * PLAY NOTE - Creates NEW source for every note
   * @param {string} instrument - Instrument name
   * @param {string} note - Note name
   * @param {number} velocity - 0.0 to 1.0
   * @returns {string|null} - Note ID for stopping
   */
  async playNote(instrument, note, velocity = 0.8) {
    if (!this.initialized || !this.audioContext) {
      console.warn('⚠️ Audio engine not ready');
      return null;
    }
    
    // Resume context if suspended
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    
    const noteId = `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const frequency = this.noteFrequencies[note];
    
    if (!frequency) {
      console.warn(`⚠️ Unknown note: ${note}`);
      return null;
    }
    
    const now = this.audioContext.currentTime;
    const config = this.instrumentConfigs[instrument];
    
    // Handle drums and tabla differently
    if (instrument === 'drums') {
      return this.playDrum(note, velocity, now, noteId);
    } else if (instrument === 'tabla') {
      return this.playTabla(note, velocity, now, noteId);
    } else if (instrument === 'dholak') {
      return this.playDholak(note, velocity, now, noteId);
    } else if (instrument === 'cajon') {
      return this.playCajon(note, velocity, now, noteId);
    }
    
    // Tonal instruments (piano, guitar, violin, flute, synth)
    return this.playTonalNote(instrument, note, frequency, velocity, now, noteId, config);
  }
  
  /**
   * Play tonal note with proper envelope
   */
  playTonalNote(instrument, note, frequency, velocity, now, noteId, config) {
    const baseGain = velocity * config.baseGain;
    
    // Create main gain node
    const mainGain = this.audioContext.createGain();
    mainGain.gain.value = 0;
    mainGain.connect(this.masterGain);
    mainGain.connect(this.convolver);
    
    // Create oscillators for rich tone
    const oscillators = [];
    const gains = [];
    
    config.harmonicRatios.forEach((ratio, index) => {
      // NEVER REUSE - Create NEW oscillator
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.type = config.oscillatorType;
      osc.frequency.value = frequency * ratio;
      
      // Individual harmonic gain
      const harmonicGain = baseGain * (config.amplitudes[index] || 0.5);
      gain.gain.value = 0;
      gain.connect(mainGain);
      
      // Attack envelope
      gain.gain.linearRampToValueAtTime(harmonicGain, now + config.attackTime);
      // Decay to sustain
      gain.gain.linearRampToValueAtTime(harmonicGain * config.sustainLevel, now + config.attackTime + config.decayTime);
      
      osc.connect(gain);
      osc.start(now);
      oscillators.push(osc);
      gains.push(gain);
    });
    
    // Main envelope
    mainGain.gain.setValueAtTime(0, now);
    mainGain.gain.linearRampToValueAtTime(velocity, now + config.attackTime);
    mainGain.gain.linearRampToValueAtTime(velocity * config.sustainLevel, now + config.attackTime + config.decayTime);
    
    // Track active note
    const noteData = {
      oscillators,
      gains,
      mainGain,
      startTime: now,
      instrument,
      note,
      config,
      isDrum: false
    };
    
    this.activeNotes.set(noteId, noteData);
    console.log(`🎵 ON: ${instrument} ${note} (${noteId})`);
    
    return noteId;
  }
  
  /**
   * Play drum sound
   */
  playDrum(drumType, velocity, now, noteId) {
    const config = this.instrumentConfigs.drums[drumType];
    if (!config) {
      console.warn(`⚠️ Unknown drum: ${drumType}`);
      return null;
    }
    
    const gainValue = velocity * config.gain;
    const mainGain = this.audioContext.createGain();
    mainGain.gain.value = gainValue;
    mainGain.connect(this.masterGain);
    mainGain.connect(this.convolver);
    
    let source;
    
    if (config.noise) {
      // Noise-based drums (snare, hihat, crash, ride)
      const bufferSize = this.audioContext.sampleRate * 0.5;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      source = this.audioContext.createBufferSource();
      source.buffer = buffer;
      
      // High pass filter for cymbals
      if (config.highPass) {
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = config.highPass;
        source.connect(filter);
        filter.connect(mainGain);
      } else {
        source.connect(mainGain);
      }
    } else if (config.frequency) {
      // Tonal drums (kick, tom)
      source = this.audioContext.createOscillator();
      source.type = 'sine';
      source.frequency.setValueAtTime(config.frequency, now);
      source.frequency.exponentialRampToValueAtTime(config.frequency * 0.5, now + 0.1);
      source.connect(mainGain);
    }
    
    // Envelope
    mainGain.gain.setValueAtTime(gainValue, now);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + config.envelope.decay);
    
    // Auto-stop after decay
    source.start(now);
    source.stop(now + config.envelope.decay + 0.01);
    
    // Cleanup after playing
    setTimeout(() => {
      try {
        source.disconnect();
        mainGain.disconnect();
      } catch (e) {
        // Already disconnected
      }
    }, (config.envelope.decay + 0.05) * 1000);
    
    console.log(`🥁 ON: ${drumType} (${noteId})`);
    return noteId;
  }
  
  /**
   * Play tabla sound
   */
  playTabla(soundType, velocity, now, noteId) {
    const isBayan = ['dha', 'dhin', 'tin', 'tun'].includes(soundType);
    const config = isBayan ? this.instrumentConfigs.tabla.bayan : this.instrumentConfigs.tabla.dayan;
    
    const gainValue = velocity * config.gain;
    const mainGain = this.audioContext.createGain();
    mainGain.gain.value = gainValue;
    mainGain.connect(this.masterGain);
    mainGain.connect(this.convolver);
    
    // Main tone
    const osc = this.audioContext.createOscillator();
    osc.type = isBayan ? 'sine' : 'triangle';
    osc.frequency.value = config.baseFreq + (Math.random() * 5 - 2.5);
    
    // Partial for tabla timbre
    const osc2 = this.audioContext.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = config.baseFreq * 1.5;
    
    const gain2 = this.audioContext.createGain();
    gain2.gain.value = gainValue * 0.4;
    
    // Envelope
    mainGain.gain.setValueAtTime(gainValue, now);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + config.envelope.decay);
    
    gain2.gain.setValueAtTime(gainValue * 0.4, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + config.envelope.decay * 0.6);
    
    osc.connect(mainGain);
    osc2.connect(gain2);
    gain2.connect(mainGain);
    
    osc.start(now);
    osc.stop(now + config.envelope.decay + 0.01);
    osc2.start(now);
    osc2.stop(now + config.envelope.decay + 0.01);
    
    // Cleanup
    setTimeout(() => {
      try {
        osc.disconnect();
        osc2.disconnect();
        mainGain.disconnect();
        gain2.disconnect();
      } catch (e) {}
    }, (config.envelope.decay + 0.05) * 1000);
    
    console.log(`🪘 ON: ${soundType} (${noteId})`);
    return noteId;
  }
  
  /**
   * Play Dholak sound
   */
  playDholak(soundType, velocity, now, noteId) {
    const isRightHand = ['ta', 'tin', 'ke'].includes(soundType);
    const config = isRightHand ? this.instrumentConfigs.dholak.dayan : this.instrumentConfigs.dholak.bayan;
    
    const gainValue = velocity * config.gain;
    const mainGain = this.audioContext.createGain();
    mainGain.gain.value = gainValue;
    mainGain.connect(this.masterGain);
    mainGain.connect(this.convolver);
    
    // Main tone with slight variation
    const osc = this.audioContext.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = config.baseFreq + (Math.random() * 8 - 4);
    
    // Higher partial for dholak characteristic
    const osc2 = this.audioContext.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = config.baseFreq * 2;
    
    const gain2 = this.audioContext.createGain();
    gain2.gain.value = gainValue * 0.3;
    
    // Quick attack, fast decay for dholak
    mainGain.gain.setValueAtTime(gainValue, now);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + config.envelope.decay);
    
    gain2.gain.setValueAtTime(gainValue * 0.3, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + config.envelope.decay * 0.5);
    
    osc.connect(mainGain);
    osc2.connect(gain2);
    gain2.connect(mainGain);
    
    osc.start(now);
    osc.stop(now + config.envelope.decay + 0.01);
    osc2.start(now);
    osc2.stop(now + config.envelope.decay + 0.01);
    
    // Cleanup
    setTimeout(() => {
      try {
        osc.disconnect();
        osc2.disconnect();
        mainGain.disconnect();
        gain2.disconnect();
      } catch (e) {}
    }, (config.envelope.decay + 0.05) * 1000);
    
    console.log(`🥁 ON: dholak ${soundType} (${noteId})`);
    return noteId;
  }
  
  /**
   * Play Cajon sound
   */
  playCajon(soundType, velocity, now, noteId) {
    const config = this.instrumentConfigs.cajon[soundType];
    if (!config) {
      console.warn(`⚠️ Unknown cajon sound: ${soundType}`);
      return null;
    }
    
    const gainValue = velocity * config.gain;
    const mainGain = this.audioContext.createGain();
    mainGain.gain.value = gainValue;
    mainGain.connect(this.masterGain);
    mainGain.connect(this.convolver);
    
    let source;
    
    if (config.noise) {
      // Snare/hi-hat like sound from tapping
      const bufferSize = this.audioContext.sampleRate * 0.3;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      source = this.audioContext.createBufferSource();
      source.buffer = buffer;
      
      if (config.highPass) {
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = config.highPass;
        source.connect(filter);
        filter.connect(mainGain);
      } else {
        source.connect(mainGain);
      }
    } else {
      // Kick - low thump
      source = this.audioContext.createOscillator();
      source.type = 'sine';
      source.frequency.setValueAtTime(config.baseFreq, now);
      source.frequency.exponentialRampToValueAtTime(config.baseFreq * 0.4, now + 0.08);
      source.connect(mainGain);
    }
    
    // Quick envelope for percussive cajon sounds
    mainGain.gain.setValueAtTime(gainValue, now);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + config.envelope.decay);
    
    source.start(now);
    source.stop(now + config.envelope.decay + 0.01);
    
    // Cleanup
    setTimeout(() => {
      try {
        source.disconnect();
        mainGain.disconnect();
      } catch (e) {}
    }, (config.envelope.decay + 0.05) * 1000);
    
    console.log(`🪵 ON: cajon ${soundType} (${noteId})`);
    return noteId;
  }
  
  /**
   * STOP NOTE - Clean, fast release with no clicking
   * @param {string} noteId - The ID returned from playNote
   */
  stopNote(noteId) {
    const noteData = this.activeNotes.get(noteId);
    if (!noteData) {
      console.warn(`⚠️ Note not found: ${noteId}`);
      return;
    }
    
    console.log(`🔇 OFF: ${noteId}`);
    
    if (noteData.isDrum) {
      // Drums have fixed envelopes
      this.activeNotes.delete(noteId);
      return;
    }
    
    const { oscillators, gains, mainGain, config } = noteData;
    const now = this.audioContext.currentTime;
    const releaseTime = config.releaseTime || 0.2;
    
    // Smooth exponential release - NO CLICKING
    try {
      mainGain.gain.cancelScheduledValues(now);
      mainGain.gain.setValueAtTime(mainGain.gain.value, now);
      mainGain.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);
      
      gains.forEach(gain => {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + releaseTime);
      });
      
      // Stop oscillators after release
      oscillators.forEach(osc => {
        osc.stop(now + releaseTime + 0.01);
      });
      
      // Cleanup after release
      setTimeout(() => {
        this.disconnectNote(noteId);
      }, (releaseTime + 0.05) * 1000);
      
    } catch (error) {
      console.error(`❌ Error stopping note: ${error.message}`);
      this.disconnectNote(noteId);
    }
    
    this.activeNotes.delete(noteId);
  }
  
  /**
   * Disconnect and cleanup a note's nodes
   */
  disconnectNote(noteId) {
    const noteData = this.activeNotes.get(noteId);
    if (!noteData) return;
    
    try {
      if (noteData.oscillators) {
        noteData.oscillators.forEach(osc => {
          try { osc.disconnect(); } catch (e) {}
        });
      }
      if (noteData.gains) {
        noteData.gains.forEach(gain => {
          try { gain.disconnect(); } catch (e) {}
        });
      }
      if (noteData.mainGain) {
        try { noteData.mainGain.disconnect(); } catch (e) {}
      }
    } catch (error) {
      // Already disconnected
    }
    
    this.activeNotes.delete(noteId);
  }
  
  /**
   * STOP ALL SOUNDS - Emergency silence
   * Critical for instrument switching and cleanup
   */
  stopAllSounds() {
    const count = this.activeNotes.size;
    
    if (count === 0) return;
    
    console.log(`🛑 STOPPING ALL SOUNDS (${count} notes)`);
    
    this.activeNotes.forEach((noteData, noteId) => {
      try {
        // Immediately silence
        if (noteData.mainGain) {
          noteData.mainGain.gain.value = 0;
        }
        
        // Stop all oscillators immediately
        if (noteData.oscillators) {
          noteData.oscillators.forEach(osc => {
            try {
              osc.stop();
              osc.disconnect();
            } catch (e) {}
          });
        }
        
        // Disconnect all gains
        if (noteData.gains) {
          noteData.gains.forEach(gain => {
            try { gain.disconnect(); } catch (e) {}
          });
        }
        if (noteData.mainGain) {
          try { noteData.mainGain.disconnect(); } catch (e) {}
        }
        
      } catch (error) {
        console.error(`❌ Error stopping ${noteId}: ${error.message}`);
      }
    });
    
    // Clear all
    this.activeNotes.clear();
    
    console.log(`✅ All sounds stopped`);
  }
  
  /**
   * Cleanup on unmount
   */
  cleanup() {
    this.stopAllSounds();
    
    if (this.convolver) {
      try {
        this.convolver.disconnect();
        this.convolver = null;
      } catch (e) {}
    }
    
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
        this.masterGain = null;
      } catch (e) {}
    }
    
    if (this.audioContext) {
      try {
        this.audioContext.close();
        this.audioContext = null;
      } catch (e) {}
    }
    
    this.initialized = false;
    console.log('🧹 Audio engine cleaned up');
  }
  
  /**
   * Set master volume
   */
  setMasterVolume(volume) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }
}

export default RealisticAudioEngine;
