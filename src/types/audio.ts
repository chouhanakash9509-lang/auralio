/**
 * Auralio Audio Engine Type Definitions
 * Production-ready type safety for Web Audio API
 */

// ============================================================================
// Core Audio Types
// ============================================================================

export interface AudioContextManager {
  audioContext: AudioContext | null;
  isUnlocked: boolean;
  isInitializing: boolean;
  unlock(): Promise<AudioContext | null>;
  getContext(): AudioContext | null;
  isContextUnlocked(): boolean;
  onUnlock(callback: (context: AudioContext) => void): void;
  onError(callback: (error: Error) => void): void;
  cleanup(): void;
}

export interface NoteData {
  /** Unique identifier for this note instance */
  noteId: string;
  
  /** The note name (e.g., 'C4', 'F#3') */
  note: string;
  
  /** The instrument this note belongs to */
  instrument: InstrumentType;
  
  /** Audio source node */
  source: AudioBufferSourceNode | OscillatorNode | null;
  
  /** Gain node for envelope control */
  gainNode: GainNode | null;
  
  /** Sub-gain nodes for harmonics (if applicable) */
  subGainNodes?: GainNode[];
  
  /** Oscillator nodes (for synthesis) */
  oscillators?: OscillatorNode[];
  
  /** Start time of the note */
  startTime: number;
  
  /** Whether this is a sample-based note */
  isSample: boolean;
  
  /** Configuration used for this note */
  config: InstrumentConfig;
}

export interface ActiveNotesMap {
  notes: Map<string, NoteData>;
  get(id: string): NoteData | undefined;
  set(id: string, note: NoteData): void;
  delete(id: string): void;
  clear(): void;
  size: number;
  forEach(callback: (note: NoteData, id: string) => void): void;
}

// ============================================================================
// Instrument Types
// ============================================================================

export type InstrumentType = 
  | 'piano'
  | 'guitar'
  | 'ukulele'
  | 'sitar'
  | 'harmonium'
  | 'violin'
  | 'flute'
  | 'synth'
  | 'drums'
  | 'tabla'
  | 'dholak'
  | 'cajon';

export interface InstrumentConfig {
  /** Oscillator type for synthesis */
  oscillatorType?: OscillatorType;
  
  /** Base gain value (0.0 - 1.0) */
  baseGain: number;
  
  /** Attack time in seconds */
  attackTime: number;
  
  /** Decay time in seconds */
  decayTime?: number;
  
  /** Sustain level (0.0 - 1.0) */
  sustainLevel?: number;
  
  /** Release time in seconds */
  releaseTime: number;
  
  /** Harmonic ratios for rich tones */
  harmonicRatios?: number[];
  
  /** Amplitudes for harmonics */
  amplitudes?: number[];
  
  /** Filter frequency (for synth) */
  filterFrequency?: number;
  
  /** Filter Q value (for synth) */
  filterQ?: number;
}

export interface DrumConfig {
  /** Frequency for tonal drums */
  frequency?: number;
  
  /** Whether to use noise generator */
  noise?: boolean;
  
  /** High-pass filter frequency for cymbals */
  highPass?: number;
  
  /** Envelope configuration */
  envelope: {
    attack: number;
    decay: number;
    sustain: number;
    release: number;
  };
  
  /** Gain value */
  gain: number;
}

export interface InstrumentConfigs {
  piano: InstrumentConfig;
  guitar: InstrumentConfig;
  ukulele: InstrumentConfig;
  sitar: InstrumentConfig;
  harmonium: InstrumentConfig;
  violin: InstrumentConfig;
  flute: InstrumentConfig;
  synth: InstrumentConfig;
  drums: {
    kick: DrumConfig;
    snare: DrumConfig;
    hihat: DrumConfig;
    tom: DrumConfig;
    crash: DrumConfig;
    ride: DrumConfig;
  };
  tabla: {
    dayan: DrumConfig;
    bayan: DrumConfig;
  };
  dholak: {
    dayan: DrumConfig;
    bayan: DrumConfig;
  };
  cajon: {
    kick: DrumConfig;
    snare: DrumConfig;
    hiHat: DrumConfig;
  };
}

// ============================================================================
// Audio Engine Interface
// ============================================================================

export interface AudioEngine {
  /** Audio context instance */
  audioContext: AudioContext | null;
  
  /** Master gain node */
  masterGain: GainNode | null;
  
  /** Convolver for reverb */
  convolver: ConvolverNode | null;
  
  /** Whether engine is initialized */
  initialized: boolean;
  
  /** Sample buffers for sample-based playback */
  sampleBuffers: Map<string, AudioBuffer>;
  
  /** Active notes tracking */
  activeNotes: Map<string, NoteData>;
  
  /** Note frequency mapping */
  noteFrequencies: Map<string, number>;
  
  /** Instrument configurations */
  instrumentConfigs: InstrumentConfigs;
  
  // -------------------------------------------------------------------------
  // Core Methods
  // -------------------------------------------------------------------------
  
  initialize(): Promise<boolean>;
  
  /** Play a note */
  playNote(
    instrument: InstrumentType,
    note: string,
    velocity?: number
  ): string | null;
  
  /** Stop a specific note */
  stopNote(noteId: string): void;
  
  /** Stop all active notes immediately */
  stopAllSounds(): void;
  
  /** Cleanup resources */
  cleanup(): void;
  
  /** Set master volume */
  setMasterVolume(volume: number): void;
  
  /** Get engine state for debugging */
  getState(): EngineState;
}

export interface EngineState {
  initialized: boolean;
  samplesLoaded: boolean;
  activeNotes: number;
  contextState: AudioContextState | 'not created';
  masterVolume: number;
}

// ============================================================================
// UI State Types
// ============================================================================

export interface InstrumentSelection {
  id: InstrumentType;
  name: string;
  icon: string;
  gradient: string;
  keys: string;
}

export interface KeyMapping {
  label: string;
  description: string;
}

export const INSTRUMENTS: InstrumentSelection[] = [
  { id: 'piano', name: 'Grand Piano', icon: '🎹', gradient: 'from-amber-800 to-amber-950', keys: 'A S D F G H J K L ; \'' },
  { id: 'drums', name: 'Drum Kit', icon: '🥁', gradient: 'from-gray-700 to-gray-900', keys: 'Q W E R T Y U' },
  { id: 'guitar', name: 'Acoustic Guitar', icon: '🎸', gradient: 'from-orange-700 to-amber-950', keys: '1 2 3 4 5 6' },
  { id: 'ukulele', name: 'Ukulele', icon: '🎸', gradient: 'from-orange-600 to-amber-800', keys: '1 2 3 4 (strings)' },
  { id: 'harmonium', name: 'Harmonium', icon: '🎹', gradient: 'from-amber-700 to-amber-950', keys: 'A S D F G H J K L ;' },
  { id: 'violin', name: 'Concert Violin', icon: '🎻', gradient: 'from-amber-700 to-amber-900', keys: 'Z X C V (strings) A S D F G H J K (frets)' },
  { id: 'flute', name: 'Concert Flute', icon: '🪈', gradient: 'from-silver-400 to-gray-600', keys: 'Q W E R T Y U I O (finger holes)' },
  { id: 'synth', name: 'Analog Synth', icon: '🎛️', gradient: 'from-gray-700 to-gray-950', keys: 'Z X C V B N M , (white) S D G H J (black)' },
  { id: 'tabla', name: 'Tabla', icon: '🪘', gradient: 'from-amber-800 to-amber-950', keys: 'F D S A G H (strokes)' },
  { id: 'dholak', name: 'Dholak', icon: '🥁', gradient: 'from-amber-700 to-amber-950', keys: 'Q W E A S D (strokes)' },
  { id: 'cajon', name: 'Cajon', icon: '🪵', gradient: 'from-amber-600 to-amber-900', keys: 'Q W E A S D (zones)' },
  { id: 'sitar', name: 'Sitar', icon: '🎵', gradient: 'from-purple-800 to-indigo-950', keys: 'Q W E R T Y (strings) Shift (meend)' },
];

export const KEY_MAPPINGS: Record<InstrumentType, KeyMapping> = {
  piano: {
    label: 'Keyboard Keys',
    description: 'White keys: A S D F G H J K L ; \'  |  Black keys: W E T Y U O P'
  },
  drums: {
    label: 'Drum Pads',
    description: 'Q: Kick | W: Snare | E: Hi-Hat | R: Tom1 | T: Tom2 | Y: Crash | U: Ride'
  },
  guitar: {
    label: 'String Keys',
    description: '1: Low E | 2: A | 3: D | 4: G | 5: B | 6: High E | Click frets to change notes'
  },
  ukulele: {
    label: 'String Keys',
    description: '1: G | 2: C | 3: E | 4: A | Click frets to change notes'
  },
  harmonium: {
    label: 'Keyboard Keys',
    description: 'White keys: A S D F G H J K L ; | Black keys: W E T Y U O'
  },
  violin: {
    label: 'String & Frets',
    description: 'Z X C V: Open strings | A S D F G H J K: Fingered notes'
  },
  flute: {
    label: 'Finger Holes',
    description: 'Q: B | W: A | E: G | R: F# | T: F | Y: E | U: D | I: C# | O: C'
  },
  synth: {
    label: 'Piano Keys',
    description: 'Z X C V B N M , : C D E F G A B | S D G H J : C# D# F# G# A#'
  },
  tabla: {
    label: 'Stroke Keys',
    description: 'F: Dha | D: Dhin | S: Ta | A: Tin | G: Na | H: Tun'
  },
  dholak: {
    label: 'Stroke Keys',
    description: 'Q: Ta | W: Tu | E: Na | A: Dhin | S: Dhigh | D: Ge'
  },
  cajon: {
    label: 'Playing Zones',
    description: 'Q: Kick | W: Slap | E: Hi-Hat | A: Bass | S: Tip | D: Heel'
  },
  sitar: {
    label: 'String Keys',
    description: 'Q W E R T Y: Main strings | Click frets for notes | Shift: Meend (bending)'
  }
};

// ============================================================================
// API Response Types (Backend)
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  masterVolume: number;
  defaultInstrument: InstrumentType;
  keyboardLayout: string;
  theme: 'light' | 'dark';
}

export interface InstrumentConfigSave {
  instrumentId: InstrumentType;
  mapping: Record<string, string>;
  volume: number;
  sensitivity: number;
}

export interface SampleMetadata {
  id: string;
  instrument: InstrumentType;
  note: string;
  path: string;
  duration: number;
  format: 'wav' | 'mp3';
  size: number;
}

// ============================================================================
// Utility Types
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

export type Nullable<T> = T | null;

// ============================================================================
// Event Types
// ============================================================================

export interface NoteEvent {
  noteId: string;
  note: string;
  instrument: InstrumentType;
  velocity: number;
  timestamp: number;
}

export interface AudioErrorEvent {
  error: Error;
  context: 'initialization' | 'playback' | 'stop' | 'cleanup';
  note?: string;
  instrument?: InstrumentType;
}

// ============================================================================
// Synthesizer Parameter Types
// ============================================================================

export interface SynthParameters {
  cutoff: number;
  resonance: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  volume: number;
  waveform: OscillatorType;
}

export const DEFAULT_SYNTH_PARAMS: SynthParameters = {
  cutoff: 2000,
  resonance: 5,
  attack: 20,
  decay: 200,
  sustain: 0.5,
  release: 200,
  volume: 70,
  waveform: 'sawtooth'
};
