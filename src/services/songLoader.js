class SongLoader {
  constructor(audioContext) {
    this.audioContext = audioContext;
    this.loadedSongs = new Map();
    this.loadingPromises = new Map();
    this.loadProgress = new Map();
  }

  async loadSong(songId, audioUrl) {
    // Return cached song if already loaded
    if (this.loadedSongs.has(songId)) {
      console.log(`✅ Song ${songId} already loaded from cache`);
      return this.loadedSongs.get(songId);
    }

    // Return existing promise if already loading
    if (this.loadingPromises.has(songId)) {
      console.log(`⏳ Song ${songId} already loading, waiting...`);
      return this.loadingPromises.get(songId);
    }

    // Start loading
    const loadPromise = this.loadSongInternal(songId, audioUrl);
    this.loadingPromises.set(songId, loadPromise);

    try {
      const audioBuffer = await loadPromise;
      this.loadedSongs.set(songId, audioBuffer);
      this.loadingPromises.delete(songId);
      return audioBuffer;
    } catch (error) {
      this.loadingPromises.delete(songId);
      throw error;
    }
  }

  async loadSongInternal(songId, audioUrl) {
    console.log(`🎵 Loading song: ${songId} from ${audioUrl}`);
    
    try {
      // For demo purposes, create synthetic instrumental track
      // In production, replace with actual file loading:
      // const response = await fetch(audioUrl);
      // if (!response.ok) {
      //   throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      // }
      // const arrayBuffer = await response.arrayBuffer();
      // const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      // Create synthetic instrumental for demo
      const audioBuffer = await this.createSyntheticSong(songId);
      
      console.log(`✅ Song loaded: ${songId}`, {
        duration: audioBuffer.duration,
        sampleRate: audioBuffer.sampleRate,
        channels: audioBuffer.numberOfChannels
      });

      return audioBuffer;

    } catch (error) {
      console.error(`❌ Failed to load song ${songId}:`, error);
      throw new Error(`Failed to load song "${songId}": ${error.message}`);
    }
  }

  async createSyntheticSong(songId) {
    // Create a realistic instrumental backing track for demo
    const duration = 120; // 2 minutes
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    console.log(`🎼 Generating synthetic song: ${songId}`);
    
    // Generate different styles based on song ID
    const style = this.getSongStyle(songId);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = buffer.getChannelData(channel);
      
      for (let i = 0; i < channelData.length; i++) {
        const time = i / sampleRate;
        let sample = this.generateInstrumentalSample(time, style, channel);
        
        // Apply gentle limiting
        sample = Math.max(-0.95, Math.min(0.95, sample));
        channelData[i] = sample;
      }
    }
    
    console.log(`✅ Synthetic song generated: ${songId} (${duration}s)`);
    return buffer;
  }

  getSongStyle(songId) {
    if (songId.includes('party')) return 'party';
    if (songId.includes('romantic')) return 'romantic';
    if (songId.includes('devotional')) return 'devotional';
    if (songId.includes('lofi')) return 'lofi';
    if (songId.includes('sad')) return 'sad';
    return 'general';
  }

  generateInstrumentalSample(time, style, channel) {
    const tempo = this.getTempoForStyle(style);
    const beatTime = (time * tempo / 60) % 4; // 4/4 time
    
    let sample = 0;
    
    // Bass line
    sample += this.generateBass(time, style) * 0.3;
    
    // Chord progression
    sample += this.generateChords(time, style) * 0.4;
    
    // Melody
    sample += this.generateMelody(time, style) * 0.2;
    
    // Rhythm
    sample += this.generateRhythm(beatTime, style) * 0.1;
    
    // Stereo width
    if (channel === 1) {
      sample *= 0.95; // Slight difference for stereo
    }
    
    return sample * 0.6; // Master volume
  }

  getTempoForStyle(style) {
    switch (style) {
      case 'party': return 128;
      case 'romantic': return 80;
      case 'devotional': return 70;
      case 'lofi': return 85;
      case 'sad': return 65;
      default: return 100;
    }
  }

  generateBass(time, style) {
    const freq = style === 'party' ? 65.41 : 82.41; // C2 or E2
    const envelope = this.getEnvelope(time % 2, 2);
    return Math.sin(2 * Math.PI * freq * time) * envelope;
  }

  generateChords(time, style) {
    const chordTime = Math.floor(time / 4) % 4;
    const frequencies = this.getChordFrequencies(chordTime, style);
    
    let chord = 0;
    frequencies.forEach(freq => {
      chord += Math.sin(2 * Math.PI * freq * time) * 0.3;
    });
    
    const envelope = this.getEnvelope(time % 4, 4);
    return chord * envelope;
  }

  getChordFrequencies(chordIndex, style) {
    const chords = {
      party: [
        [261.63, 329.63, 392.00], // C major
        [293.66, 369.99, 440.00], // D minor
        [349.23, 440.00, 523.25], // F major
        [392.00, 493.88, 587.33]  // G major
      ],
      romantic: [
        [261.63, 329.63, 392.00], // C major
        [220.00, 277.18, 329.63], // A minor
        [349.23, 440.00, 523.25], // F major
        [392.00, 493.88, 587.33]  // G major
      ],
      devotional: [
        [261.63, 329.63, 392.00], // C major
        [392.00, 493.88, 587.33], // G major
        [220.00, 277.18, 329.63], // A minor
        [349.23, 440.00, 523.25]  // F major
      ]
    };
    
    const chordSet = chords[style] || chords.romantic;
    return chordSet[chordIndex] || chordSet[0];
  }

  generateMelody(time, style) {
    const melodyTime = time % 8;
    const freq = 523.25 + Math.sin(melodyTime) * 100; // Varying melody
    const envelope = this.getEnvelope(melodyTime, 8) * 0.5;
    return Math.sin(2 * Math.PI * freq * time) * envelope;
  }

  generateRhythm(beatTime, style) {
    if (style === 'party' && (beatTime < 0.1 || (beatTime > 2 && beatTime < 2.1))) {
      return (Math.random() * 2 - 1) * Math.exp(-beatTime * 10);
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
    } else if (time < duration) {
      return sustain * (1 - (time - (duration - release)) / release);
    }
    return 0;
  }

  getSong(songId) {
    return this.loadedSongs.get(songId);
  }

  isSongLoaded(songId) {
    return this.loadedSongs.has(songId);
  }

  isSongLoading(songId) {
    return this.loadingPromises.has(songId);
  }

  getLoadProgress(songId) {
    return this.loadProgress.get(songId) || 0;
  }

  clearCache() {
    this.loadedSongs.clear();
    this.loadingPromises.clear();
    this.loadProgress.clear();
  }
}

export default SongLoader;