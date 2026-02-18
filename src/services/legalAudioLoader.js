import ProfessionalAudioEngine from './professionalAudioEngine.js';

class LegalAudioLoader {
  constructor(audioContext) {
    this.audioContext = audioContext;
    this.audioEngine = new ProfessionalAudioEngine(audioContext);
    this.licenseValidation = new Map();
  }

  async loadLegalTrack(song) {
    // Validate license before loading
    const licenseCheck = this.validateLicense(song);
    if (!licenseCheck.canLoad) {
      throw new Error(`Cannot load track: ${licenseCheck.reason}`);
    }

    try {
      console.log(`🎵 Loading legal track: ${song.title}`);
      
      // For demo: create high-quality synthetic track
      // In production: use audioEngine.loadAudioFile(song.audioUrl, song.id)
      const audioBuffer = await this.createLegalKaraokeTrack(song);
      
      // Store license validation
      this.licenseValidation.set(song.id, licenseCheck);
      
      console.log(`✅ Legal track ready: ${song.title}`);
      return audioBuffer;
      
    } catch (error) {
      console.error(`❌ Failed to load legal track ${song.title}:`, error);
      throw new Error(`Failed to load licensed track "${song.title}": ${error.message}`);
    }
  }

  async createLegalKaraokeTrack(song) {
    const duration = song.duration;
    const sampleRate = this.audioContext.sampleRate;
    const channels = 2;
    const buffer = this.audioContext.createBuffer(channels, sampleRate * duration, sampleRate);
    
    console.log(`🎼 Generating legal karaoke: ${song.title}`);
    console.log(`Sample Rate: ${sampleRate}Hz, Duration: ${duration}s, Channels: ${channels}`);
    
    // Generate clean, professional backing track
    for (let channel = 0; channel < channels; channel++) {
      const channelData = buffer.getChannelData(channel);
      
      for (let i = 0; i < channelData.length; i++) {
        const time = i / sampleRate;
        let sample = this.generateCleanInstrumental(time, song, channel);
        
        // Professional limiting to prevent distortion
        sample = Math.max(-0.8, Math.min(0.8, sample));
        channelData[i] = sample;
      }
    }
    
    console.log(`✅ Clean karaoke track generated: ${song.title}`);
    return buffer;
  }

  generateCleanInstrumental(time, song, channel) {
    const tempo = song.tempo || 120;
    const beatTime = (time * tempo / 60) % 4;
    
    let sample = 0;
    const baseFreq = this.getBaseFrequency(song.key || 'C');
    
    // Clean chord progression
    const chordIndex = Math.floor(time / 2) % 4;
    const chordFreq = baseFreq * this.getChordRatio(chordIndex);
    
    // Generate clean harmonic content
    sample += Math.sin(2 * Math.PI * chordFreq * time) * 0.3;
    sample += Math.sin(2 * Math.PI * chordFreq * 1.25 * time) * 0.2;
    sample += Math.sin(2 * Math.PI * chordFreq * 1.5 * time) * 0.15;
    
    // Add rhythm
    if (beatTime < 0.1) {
      sample += this.generateCleanDrum(time) * 0.2;
    }
    
    // Apply clean envelope
    const envelope = this.getCleanEnvelope(time % 2, 2);
    sample *= envelope;
    
    // Stereo positioning
    if (channel === 1) {
      sample *= 0.95; // Slight stereo width
    }
    
    return sample * 0.6; // Safe output level
  }

  generateCleanDrum(time) {
    // Clean drum sound without harsh noise
    const decay = Math.exp(-time % 1 * 8);
    const tone = Math.sin(2 * Math.PI * 60 * time) * decay;
    const click = (Math.random() * 2 - 1) * 0.1 * decay;
    return tone + click;
  }

  getBaseFrequency(key) {
    const frequencies = {
      'C': 261.63, 'D': 293.66, 'E': 329.63, 'F': 349.23,
      'G': 392.00, 'A': 440.00, 'B': 493.88
    };
    return frequencies[key] || frequencies['C'];
  }

  getChordRatio(index) {
    const ratios = [1.0, 1.25, 1.5, 1.875]; // I, iii, V, vii
    return ratios[index] || 1.0;
  }

  getCleanEnvelope(time, duration) {
    const attack = 0.1;
    const decay = 0.2;
    const sustain = 0.7;
    const release = 0.3;
    
    if (time < attack) {
      return time / attack;
    } else if (time < attack + decay) {
      return 1 - (time - attack) / decay * (1 - sustain);
    } else if (time < duration - release) {
      return sustain;
    } else if (time < duration) {
      return sustain * (1 - (time - (duration - release)) / release);
    }
    return 0;
  }

  validateLicense(song) {
    console.log(`🔍 Validating license: ${song.title}`);
    
    if (!song.isLicensed) {
      return { canLoad: false, reason: 'Track not licensed' };
    }

    const validTypes = ['karaoke', 'public_domain', 'royalty_free', 'user_upload'];
    if (!validTypes.includes(song.licenseType)) {
      return { canLoad: false, reason: 'Invalid license type' };
    }

    return {
      canLoad: true,
      reason: `Licensed ${song.licenseType} content`,
      licenseType: song.licenseType,
      source: song.source
    };
  }

  getTrack(songId) {
    return this.audioEngine.loadedBuffers.get(songId);
  }

  isTrackLoaded(songId) {
    return this.audioEngine.loadedBuffers.has(songId);
  }

  getLicenseInfo(songId) {
    return this.licenseValidation.get(songId);
  }

  cleanup() {
    this.audioEngine.cleanup();
    this.licenseValidation.clear();
    console.log('🧹 Legal audio loader cleaned up');
  }
}

export default LegalAudioLoader;