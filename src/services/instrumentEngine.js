class InstrumentEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.analyser = null;
    this.micSource = null;
    this.micGain = null;
    this.isInitialized = false;
    this.samples = new Map();
    this.activeNotes = new Map();
    
    // Sample mappings for each instrument
    this.instrumentSamples = {
      piano: this.generatePianoSamples(),
      guitar: this.generateGuitarSamples(),
      drums: this.generateDrumSamples(),
      violin: this.generateViolinSamples(),
      flute: this.generateFluteSamples(),
      synth: this.generateSynthSamples(),
      tabla: this.generateTablaSamples()
    };
  }

  async initialize() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create master gain
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      
      // Create reverb
      this.reverbNode = this.audioContext.createConvolver();
      this.createReverbImpulse();
      this.reverbNode.connect(this.masterGain);
      
      // Create analyser
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.connect(this.masterGain);
      
      // Load all samples
      await this.loadAllSamples();
      
      this.isInitialized = true;
      console.log('Instrument Engine initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize:', error);
      return false;
    }
  }

  async loadAllSamples() {
    for (const [instrument, sampleData] of Object.entries(this.instrumentSamples)) {
      const instrumentSamples = new Map();
      
      for (const [note, frequency] of Object.entries(sampleData)) {
        const buffer = this.createSampleBuffer(frequency, instrument);
        instrumentSamples.set(note, buffer);
      }
      
      this.samples.set(instrument, instrumentSamples);
    }
  }

  createSampleBuffer(frequency, instrument) {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      data[i] = this.generateInstrumentSample(frequency, time, instrument);
    }
    
    return buffer;
  }

  generateInstrumentSample(frequency, time, instrument) {
    switch (instrument) {
      case 'piano':
        return this.generatePianoSample(frequency, time);
      case 'guitar':
        return this.generateGuitarSample(frequency, time);
      case 'drums':
        return this.generateDrumSample(frequency, time);
      case 'violin':
        return this.generateViolinSample(frequency, time);
      case 'flute':
        return this.generateFluteSample(frequency, time);
      case 'synth':
        return this.generateSynthSample(frequency, time);
      case 'tabla':
        return this.generateTablaSample(frequency, time);
      default:
        return 0;
    }
  }

  generatePianoSample(freq, time) {
    const decay = Math.exp(-time * 2);
    const fundamental = Math.sin(2 * Math.PI * freq * time);
    const harmonic2 = 0.5 * Math.sin(2 * Math.PI * freq * 2 * time);
    const harmonic3 = 0.25 * Math.sin(2 * Math.PI * freq * 3 * time);
    return (fundamental + harmonic2 + harmonic3) * decay * 0.3;
  }

  generateGuitarSample(freq, time) {
    const pluck = Math.exp(-time * 3);
    const fundamental = Math.sin(2 * Math.PI * freq * time);
    const harmonic = 0.3 * Math.sin(2 * Math.PI * freq * 2 * time);
    return (fundamental + harmonic) * pluck * 0.4;
  }

  generateDrumSample(freq, time) {
    const envelope = Math.exp(-time * 8);
    const noise = (Math.random() * 2 - 1) * 0.5;
    const tone = Math.sin(2 * Math.PI * freq * time);
    return (noise + tone * 0.3) * envelope * 0.6;
  }

  generateViolinSample(freq, time) {
    const vibrato = 1 + 0.05 * Math.sin(2 * Math.PI * 6 * time);
    const bow = Math.sin(2 * Math.PI * freq * time * vibrato);
    const harmonic = 0.3 * Math.sin(2 * Math.PI * freq * 2 * time);
    return (bow + harmonic) * 0.4;
  }

  generateFluteSample(freq, time) {
    const breath = 1 + 0.02 * (Math.random() * 2 - 1);
    const fundamental = Math.sin(2 * Math.PI * freq * time * breath);
    const overtone = 0.2 * Math.sin(2 * Math.PI * freq * 2 * time);
    return (fundamental + overtone) * 0.3;
  }

  generateSynthSample(freq, time) {
    const saw = 2 * (time * freq - Math.floor(time * freq)) - 1;
    const filter = Math.exp(-time * 0.5);
    return saw * filter * 0.3;
  }

  generateTablaSample(freq, time) {
    const envelope = Math.exp(-time * 5);
    const fundamental = Math.sin(2 * Math.PI * freq * time);
    const overtone = 0.4 * Math.sin(2 * Math.PI * freq * 1.5 * time);
    return (fundamental + overtone) * envelope * 0.5;
  }

  generatePianoSamples() {
    return {
      'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
      'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
      'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77
    };
  }

  generateGuitarSamples() {
    return {
      'E2': 82.41, 'A2': 110.00, 'D3': 146.83, 'G3': 196.00, 'B3': 246.94, 'E4': 329.63,
      'Em': 82.41, 'Am': 110.00, 'Dm': 146.83, 'G': 196.00, 'C': 261.63, 'F': 349.23
    };
  }

  generateDrumSamples() {
    return {
      'kick': 60, 'snare': 200, 'hihat': 8000, 'tom1': 100, 'tom2': 80, 'crash': 5000, 'ride': 3000
    };
  }

  generateViolinSamples() {
    return {
      'G3': 196.00, 'D4': 293.66, 'A4': 440.00, 'E5': 659.25,
      'G4': 392.00, 'D5': 587.33, 'A5': 880.00, 'E6': 1318.51
    };
  }

  generateFluteSamples() {
    return {
      'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
      'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77
    };
  }

  generateSynthSamples() {
    return {
      'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'B2': 123.47,
      'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94
    };
  }

  generateTablaSamples() {
    return {
      'dha': 80, 'dhin': 100, 'ta': 150, 'tin': 200, 'na': 120, 'tun': 90
    };
  }

  playNote(instrument, note, velocity = 1) {
    if (!this.isInitialized) return null;
    
    const instrumentSamples = this.samples.get(instrument);
    if (!instrumentSamples) return null;
    
    const buffer = instrumentSamples.get(note);
    if (!buffer) return null;
    
    // Resume context if suspended
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    
    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    source.buffer = buffer;
    gainNode.gain.value = velocity * 0.7;
    
    source.connect(gainNode);
    gainNode.connect(this.reverbNode);
    gainNode.connect(this.analyser);
    
    source.start();
    
    const noteId = `${instrument}-${note}-${Date.now()}`;
    this.activeNotes.set(noteId, { source, gainNode });
    
    // Auto cleanup after buffer duration
    setTimeout(() => {
      this.activeNotes.delete(noteId);
    }, 3000);
    
    return noteId;
  }

  stopNote(noteId) {
    const note = this.activeNotes.get(noteId);
    if (note) {
      try {
        note.source.stop();
      } catch (e) {
        // Already stopped
      }
      this.activeNotes.delete(noteId);
    }
  }

  async enableMicrophone() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.micSource = this.audioContext.createMediaStreamSource(stream);
      this.micGain = this.audioContext.createGain();
      this.micGain.gain.value = 1.0;
      
      this.micSource.connect(this.micGain);
      this.micGain.connect(this.reverbNode);
      this.micGain.connect(this.analyser);
      
      return true;
    } catch (error) {
      console.error('Microphone access denied:', error);
      return false;
    }
  }

  setMicGain(gain) {
    if (this.micGain) {
      this.micGain.gain.value = gain;
    }
  }

  createReverbImpulse() {
    const length = this.audioContext.sampleRate * 2;
    const impulse = this.audioContext.createBuffer(2, length, this.audioContext.sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
      }
    }
    
    this.reverbNode.buffer = impulse;
  }

  getAnalyserData() {
    if (!this.analyser) return null;
    
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    
    return dataArray;
  }

  cleanup() {
    this.activeNotes.forEach(({ source }) => {
      try {
        source.stop();
      } catch (e) {
        // Ignore
      }
    });
    this.activeNotes.clear();
    
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

export default InstrumentEngine;