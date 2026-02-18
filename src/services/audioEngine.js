class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.micStream = null;
    this.micSource = null;
    this.micGain = null;
    this.masterGain = null;
    this.analyser = null;
    this.recorder = null;
    this.isRecording = false;
    this.instruments = new Map();
    this.isInitialized = false;
    this.audioBuffers = new Map();
    
    // Audio file URLs (using placeholder URLs - replace with real audio files)
    this.instrumentUrls = {
      piano: '/audio/instruments/piano-loop.mp3',
      guitar: '/audio/instruments/guitar-loop.mp3', 
      drums: '/audio/instruments/drums-loop.mp3',
      violin: '/audio/instruments/violin-loop.mp3',
      flute: '/audio/instruments/flute-loop.mp3',
      edm: '/audio/instruments/edm-loop.mp3',
      tabla: '/audio/instruments/tabla-loop.mp3'
    };
  }

  async initialize() {
    try {
      console.log('Initializing Audio Engine...');
      
      // Create audio context
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create master gain
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      
      // Create analyser for visualization
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.connect(this.masterGain);
      
      // Load all instrument audio files
      await this.loadInstruments();
      
      this.isInitialized = true;
      console.log('Audio Engine initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize audio engine:', error);
      return false;
    }
  }

  async loadInstruments() {
    console.log('Loading instrument audio files...');
    const loadPromises = Object.entries(this.instrumentUrls).map(async ([name, url]) => {
      try {
        // For demo purposes, create synthetic audio buffers
        // In production, replace with: const response = await fetch(url);
        const buffer = this.createSyntheticInstrument(name);
        this.audioBuffers.set(name, buffer);
        console.log(`Loaded ${name} instrument`);
      } catch (error) {
        console.warn(`Failed to load ${name}:`, error);
        // Create fallback synthetic audio
        const fallbackBuffer = this.createSyntheticInstrument(name);
        this.audioBuffers.set(name, fallbackBuffer);
      }
    });
    
    await Promise.all(loadPromises);
    console.log('All instruments loaded');
  }

  createSyntheticInstrument(instrumentName) {
    // Create realistic-sounding synthetic instruments for demo
    const sampleRate = this.audioContext.sampleRate;
    const duration = 4; // 4 second loop
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = buffer.getChannelData(channel);
      
      for (let i = 0; i < channelData.length; i++) {
        const time = i / sampleRate;
        let sample = 0;
        
        switch (instrumentName) {
          case 'piano':
            sample = this.generatePiano(time);
            break;
          case 'guitar':
            sample = this.generateGuitar(time);
            break;
          case 'drums':
            sample = this.generateDrums(time);
            break;
          case 'violin':
            sample = this.generateViolin(time);
            break;
          case 'flute':
            sample = this.generateFlute(time);
            break;
          case 'edm':
            sample = this.generateEDM(time);
            break;
          case 'tabla':
            sample = this.generateTabla(time);
            break;
          default:
            sample = 0;
        }
        
        channelData[i] = sample * 0.3; // Reduce volume
      }
    }
    
    return buffer;
  }

  generatePiano(time) {
    const freq = 261.63; // C4
    return Math.sin(2 * Math.PI * freq * time) * Math.exp(-time * 2) * 
           (1 + 0.5 * Math.sin(2 * Math.PI * freq * 2 * time));
  }

  generateGuitar(time) {
    const freq = 196; // G3
    const pluck = Math.exp(-time * 3);
    return (Math.sin(2 * Math.PI * freq * time) + 
            0.3 * Math.sin(2 * Math.PI * freq * 2 * time)) * pluck;
  }

  generateDrums(time) {
    const beat = Math.floor(time * 2) % 4;
    if (beat === 0 || beat === 2) {
      return Math.random() * 2 - 1; // Kick/snare
    }
    return 0;
  }

  generateViolin(time) {
    const freq = 440; // A4
    return Math.sin(2 * Math.PI * freq * time) * 
           (1 + 0.1 * Math.sin(2 * Math.PI * 6 * time)); // Vibrato
  }

  generateFlute(time) {
    const freq = 523.25; // C5
    return Math.sin(2 * Math.PI * freq * time) * 0.8 +
           0.2 * Math.sin(2 * Math.PI * freq * 2 * time);
  }

  generateEDM(time) {
    const freq = 130.81; // C3
    const saw = 2 * (time * freq - Math.floor(time * freq)) - 1;
    return saw * (1 + Math.sin(2 * Math.PI * 0.5 * time)) * 0.5;
  }

  generateTabla(time) {
    const beat = time % 1;
    if (beat < 0.1) {
      return Math.sin(2 * Math.PI * 80 * time) * Math.exp(-beat * 20);
    }
    return 0;
  }

  async requestMicrophoneAccess() {
    try {
      console.log('Requesting microphone access...');
      
      // Resume audio context if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          latency: 0.01
        }
      });
      
      this.micSource = this.audioContext.createMediaStreamSource(this.micStream);
      this.micGain = this.audioContext.createGain();
      this.micGain.gain.value = 1.0;
      
      // Connect microphone to analyser and master output
      this.micSource.connect(this.micGain);
      this.micGain.connect(this.analyser);
      
      console.log('Microphone access granted');
      return true;
    } catch (error) {
      console.error('Microphone access denied:', error);
      return false;
    }
  }

  toggleInstrument(instrumentName) {
    if (!this.isInitialized) return false;
    
    const existing = this.instruments.get(instrumentName);
    
    if (existing) {
      // Stop existing
      existing.source.stop();
      this.instruments.delete(instrumentName);
      console.log(`Stopped ${instrumentName}`);
      return false;
    } else {
      // Start new
      const buffer = this.audioBuffers.get(instrumentName);
      if (!buffer) return false;
      
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = buffer;
      source.loop = true;
      gainNode.gain.value = 0.7;
      
      source.connect(gainNode);
      gainNode.connect(this.analyser);
      
      source.start();
      
      this.instruments.set(instrumentName, { source, gainNode });
      console.log(`Started ${instrumentName}`);
      return true;
    }
  }

  setInstrumentVolume(instrumentName, volume) {
    const instrument = this.instruments.get(instrumentName);
    if (instrument) {
      instrument.gainNode.gain.value = volume;
    }
  }

  setMicrophoneGain(gain) {
    if (this.micGain) {
      this.micGain.gain.value = gain;
    }
  }

  getAnalyserData() {
    if (!this.analyser) return null;
    
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    
    return dataArray;
  }

  startRecording() {
    if (!this.micStream) return false;
    
    try {
      this.recorder = new MediaRecorder(this.micStream);
      this.recordedChunks = [];
      
      this.recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };
      
      this.recorder.start();
      this.isRecording = true;
      console.log('Recording started');
      return true;
    } catch (error) {
      console.error('Failed to start recording:', error);
      return false;
    }
  }

  stopRecording() {
    if (!this.recorder || !this.isRecording) return null;
    
    return new Promise((resolve) => {
      this.recorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        this.isRecording = false;
        console.log('Recording stopped');
        resolve(blob);
      };
      
      this.recorder.stop();
    });
  }

  cleanup() {
    console.log('Cleaning up audio engine...');
    
    // Stop all instruments
    this.instruments.forEach(({ source }) => {
      try {
        source.stop();
      } catch (e) {
        // Ignore if already stopped
      }
    });
    this.instruments.clear();
    
    // Stop microphone
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
    }
    
    // Close audio context
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

export default AudioEngine;