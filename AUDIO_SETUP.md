# Audio Files Setup

## Current Status
The app currently uses **synthetic audio generation** for demo purposes. All instruments are generated programmatically using Web Audio API oscillators and mathematical functions.

## Adding Real Audio Files

To use real instrument samples, follow these steps:

### 1. Prepare Audio Files
Create these files in `public/audio/instruments/`:
- `piano-loop.mp3` (4-second piano loop)
- `guitar-loop.mp3` (4-second guitar loop)  
- `drums-loop.mp3` (4-second drum loop)
- `violin-loop.mp3` (4-second violin loop)
- `flute-loop.mp3` (4-second flute loop)
- `edm-loop.mp3` (4-second EDM loop)
- `tabla-loop.mp3` (4-second tabla loop)

### 2. Audio Requirements
- **Format**: MP3 or WAV
- **Duration**: 4 seconds (seamless loops)
- **Sample Rate**: 44.1kHz recommended
- **Bit Depth**: 16-bit minimum
- **Tempo**: 120 BPM recommended for sync

### 3. Update Audio Engine
In `src/services/audioEngine.js`, replace the `loadInstruments()` method:

```javascript
async loadInstruments() {
  console.log('Loading instrument audio files...');
  const loadPromises = Object.entries(this.instrumentUrls).map(async ([name, url]) => {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      this.audioBuffers.set(name, audioBuffer);
      console.log(`Loaded ${name} instrument`);
    } catch (error) {
      console.warn(`Failed to load ${name}:`, error);
      // Fallback to synthetic
      const fallbackBuffer = this.createSyntheticInstrument(name);
      this.audioBuffers.set(name, fallbackBuffer);
    }
  });
  
  await Promise.all(loadPromises);
  console.log('All instruments loaded');
}
```

### 4. Royalty-Free Audio Sources
- **Freesound.org** - Creative Commons licensed loops
- **Zapsplat.com** - Free with registration
- **Adobe Audition** - Built-in loop library
- **GarageBand** - Apple's free loops (Mac only)

### 5. Creating Your Own Loops
Use any DAW (Digital Audio Workstation):
- **Free**: Audacity, GarageBand, Reaper (trial)
- **Paid**: Logic Pro, Ableton Live, FL Studio

### 6. Testing
1. Place audio files in `public/audio/instruments/`
2. Restart the development server
3. Check browser console for loading status
4. Test each instrument in the mixer

## Current Synthetic Instruments
The app generates realistic-sounding instruments using:
- **Piano**: Sine waves with harmonic decay
- **Guitar**: Plucked string simulation with exponential decay
- **Drums**: Noise bursts with rhythmic patterns
- **Violin**: Sine waves with vibrato modulation
- **Flute**: Pure tones with harmonic overtones
- **EDM**: Sawtooth waves with LFO modulation
- **Tabla**: Percussive sine waves with rapid decay

These provide a good foundation while you source real audio files.