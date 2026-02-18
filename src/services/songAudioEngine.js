class SongAudioEngine {
  constructor(audioContext, masterGain) {
    this.audioContext = audioContext;
    this.masterGain = masterGain;
    this.songBuffer = null;
    this.songSource = null;
    this.songGain = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.startTime = 0;
    this.pauseTime = 0;
    this.currentTime = 0;
    this.duration = 0;
    this.onTimeUpdate = null;
    this.onEnded = null;
    this.animationFrame = null;
    
    this.setupAudioNodes();
  }

  setupAudioNodes() {
    // Create song-specific gain node
    this.songGain = this.audioContext.createGain();
    this.songGain.gain.value = 0.7; // Default song volume
    this.songGain.connect(this.masterGain);
  }

  async loadSong(audioUrl) {
    try {
      console.log(`🎵 Loading song: ${audioUrl}`);
      
      // For demo purposes, create synthetic instrumental track
      // In production, replace with: const response = await fetch(audioUrl);
      this.songBuffer = this.createSyntheticInstrumental();
      this.duration = this.songBuffer.duration;
      
      console.log(`✅ Song loaded successfully (${this.duration}s)`);
      return true;
    } catch (error) {
      console.error('❌ Failed to load song:', error);
      return false;
    }
  }

  createSyntheticInstrumental() {
    // Create a 4-minute synthetic instrumental track for demo
    const duration = 240; // 4 minutes
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    // Generate a pleasant instrumental backing track
    for (let channel = 0; channel < 2; channel++) {
      const channelData = buffer.getChannelData(channel);
      
      for (let i = 0; i < channelData.length; i++) {
        const time = i / sampleRate;
        
        // Create a chord progression with multiple instruments
        const chord1 = this.generateChord([261.63, 329.63, 392.00], time, 0.3); // C major
        const chord2 = this.generateChord([293.66, 369.99, 440.00], time - 4, 0.3); // D minor
        const chord3 = this.generateChord([349.23, 440.00, 523.25], time - 8, 0.3); // F major
        const chord4 = this.generateChord([392.00, 493.88, 587.33], time - 12, 0.3); // G major
        
        // Add bass line
        const bass = Math.sin(2 * Math.PI * 130.81 * time) * 0.2 * this.getEnvelope(time, 16);
        
        // Add subtle percussion
        const kick = this.generateKick(time) * 0.1;
        
        // Combine all elements
        let sample = chord1 + chord2 + chord3 + chord4 + bass + kick;
        
        // Add stereo width
        if (channel === 1) {
          sample *= 0.9; // Slight difference for stereo effect
        }
        
        channelData[i] = sample * 0.4; // Master volume
      }
    }
    
    return buffer;
  }

  generateChord(frequencies, time, volume) {
    if (time < 0 || time > 4) return 0; // 4-second chord duration
    
    const envelope = this.getEnvelope(time, 4);
    let chord = 0;
    
    frequencies.forEach(freq => {
      chord += Math.sin(2 * Math.PI * freq * time) * envelope * volume / frequencies.length;
    });
    
    return chord;
  }

  generateKick(time) {
    const beatTime = time % 2; // Every 2 seconds
    if (beatTime < 0.1) {
      return Math.sin(2 * Math.PI * 60 * time) * Math.exp(-beatTime * 20);
    }
    return 0;
  }

  getEnvelope(time, duration) {
    const attack = 0.1;
    const decay = 0.3;
    const sustain = 0.7;
    const release = 0.5;
    
    if (time < attack) {
      return time / attack;
    } else if (time < attack + decay) {
      return 1 - (time - attack) / decay * (1 - sustain);
    } else if (time < duration - release) {
      return sustain;
    } else {
      return sustain * (1 - (time - (duration - release)) / release);
    }
  }

  play() {
    if (!this.songBuffer) {
      console.warn('⚠️ No song loaded');
      return false;
    }

    try {
      // Resume audio context if suspended
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      // Create new source
      this.songSource = this.audioContext.createBufferSource();
      this.songSource.buffer = this.songBuffer;
      this.songSource.connect(this.songGain);
      
      // Set up event handlers
      this.songSource.onended = () => {
        this.isPlaying = false;
        this.isPaused = false;
        this.currentTime = 0;
        if (this.onEnded) this.onEnded();
        this.stopTimeTracking();
      };

      // Start playback
      const offset = this.isPaused ? this.pauseTime : 0;
      this.songSource.start(0, offset);
      this.startTime = this.audioContext.currentTime - offset;
      this.isPlaying = true;
      this.isPaused = false;
      
      this.startTimeTracking();
      
      console.log('▶️ Song playback started');
      return true;
    } catch (error) {
      console.error('❌ Failed to play song:', error);
      return false;
    }
  }

  pause() {
    if (!this.isPlaying) return;

    try {
      this.songSource.stop();
      this.pauseTime = this.audioContext.currentTime - this.startTime;
      this.isPlaying = false;
      this.isPaused = true;
      this.stopTimeTracking();
      
      console.log('⏸️ Song paused');
    } catch (error) {
      console.error('❌ Failed to pause song:', error);
    }
  }

  stop() {
    if (this.songSource) {
      try {
        this.songSource.stop();
      } catch (e) {
        // Already stopped
      }
    }
    
    this.isPlaying = false;
    this.isPaused = false;
    this.currentTime = 0;
    this.pauseTime = 0;
    this.stopTimeTracking();
    
    console.log('⏹️ Song stopped');
  }

  seek(time) {
    const wasPlaying = this.isPlaying;
    
    this.stop();
    this.pauseTime = Math.max(0, Math.min(time, this.duration));
    
    if (wasPlaying) {
      this.play();
    }
  }

  setSongVolume(volume) {
    if (this.songGain) {
      this.songGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  getSongVolume() {
    return this.songGain ? this.songGain.gain.value : 0;
  }

  startTimeTracking() {
    const updateTime = () => {
      if (this.isPlaying) {
        this.currentTime = this.audioContext.currentTime - this.startTime;
        
        if (this.onTimeUpdate) {
          this.onTimeUpdate(this.currentTime);
        }
        
        this.animationFrame = requestAnimationFrame(updateTime);
      }
    };
    
    updateTime();
  }

  stopTimeTracking() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  getCurrentTime() {
    return this.currentTime;
  }

  getDuration() {
    return this.duration;
  }

  setTimeUpdateCallback(callback) {
    this.onTimeUpdate = callback;
  }

  setEndedCallback(callback) {
    this.onEnded = callback;
  }

  cleanup() {
    this.stop();
    this.stopTimeTracking();
    
    if (this.songGain) {
      this.songGain.disconnect();
    }
    
    console.log('🧹 Song audio engine cleaned up');
  }
}

export default SongAudioEngine;