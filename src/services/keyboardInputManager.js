class KeyboardInputManager {
  constructor() {
    this.activeKeys = new Set();
    this.keyMappings = new Map();
    this.callbacks = new Map();
    this.isEnabled = true;
    
    // Initialize keyboard mappings for all instruments
    this.initializeKeyMappings();
    
    // Bind event listeners
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    
    this.attachEventListeners();
  }

  initializeKeyMappings() {
    // Piano keyboard mapping (chromatic layout)
    this.keyMappings.set('piano', {
      // White keys (A-L row)
      'KeyA': 'C3', 'KeyS': 'D3', 'KeyD': 'E3', 'KeyF': 'F3', 
      'KeyG': 'G3', 'KeyH': 'A3', 'KeyJ': 'B3', 'KeyK': 'C4',
      'KeyL': 'D4', 'Semicolon': 'E4', 'Quote': 'F4',
      // Black keys (W-O row)
      'KeyW': 'C#3', 'KeyE': 'D#3', 'KeyT': 'F#3', 'KeyY': 'G#3', 
      'KeyU': 'A#3', 'KeyO': 'C#4', 'KeyP': 'D#4'
    });

    // Drums mapping (QWERTY row)
    this.keyMappings.set('drums', {
      'KeyQ': 'kick', 'KeyW': 'snare', 'KeyE': 'hihat', 
      'KeyR': 'tom1', 'KeyT': 'tom2', 'KeyY': 'crash', 'KeyU': 'ride'
    });

    // Guitar mapping (numbers for strings, letters for frets)
    this.keyMappings.set('guitar', {
      'Digit1': 'E2', 'Digit2': 'A2', 'Digit3': 'D3', 
      'Digit4': 'G3', 'Digit5': 'B3', 'Digit6': 'E4'
    });

    // Violin mapping (string keys)
    this.keyMappings.set('violin', {
      'KeyZ': 'G3', 'KeyX': 'D4', 'KeyC': 'A4', 'KeyV': 'E5'
    });

    // Flute mapping (note keys)
    this.keyMappings.set('flute', {
      'KeyQ': 'C4', 'KeyW': 'D4', 'KeyE': 'E4', 'KeyR': 'F4',
      'KeyT': 'G4', 'KeyY': 'A4', 'KeyU': 'B4', 'KeyI': 'C5',
      'KeyO': 'D5', 'KeyP': 'E5'
    });

    // Synth mapping (bass keys)
    this.keyMappings.set('synth', {
      'KeyZ': 'C2', 'KeyX': 'D2', 'KeyC': 'E2', 'KeyV': 'F2',
      'KeyB': 'G2', 'KeyN': 'A2', 'KeyM': 'B2', 'Comma': 'C3'
    });

    // Tabla mapping (left and right hand)
    this.keyMappings.set('tabla', {
      'KeyF': 'dha', 'KeyD': 'dhin', 'KeyS': 'ta', 
      'KeyA': 'tin', 'KeyG': 'na', 'KeyH': 'tun'
    });

    // Sitar mapping (main strings)
    this.keyMappings.set('sitar', {
      'KeyQ': 'C4', 'KeyW': 'G3', 'KeyE': 'C3', 
      'KeyR': 'C5', 'KeyT': 'G4', 'KeyY': 'E4'
    });

    // Ukulele mapping (G-C-E-A tuning)
    this.keyMappings.set('ukulele', {
      'Digit4': 'G4', 'Digit3': 'C4', 
      'Digit2': 'E4', 'Digit1': 'A4'
    });

    // Harmonium mapping (piano-style)
    this.keyMappings.set('harmonium', {
      'KeyA': 'C3', 'KeyS': 'D3', 'KeyD': 'E3', 'KeyF': 'F3',
      'KeyG': 'G3', 'KeyH': 'A3', 'KeyJ': 'B3', 'KeyK': 'C4',
      'KeyL': 'D4', 'Semicolon': 'E4',
      'KeyW': 'C#3', 'KeyE': 'D#3', 'KeyT': 'F#3', 
      'KeyY': 'G#3', 'KeyU': 'A#3', 'KeyO': 'C#4', 'KeyP': 'D#4'
    });

    // Dholak mapping (strokes)
    this.keyMappings.set('dholak', {
      'KeyQ': 'ta', 'KeyW': 'tu', 'KeyE': 'na',
      'KeyA': 'dhin', 'KeyS': 'dhigh', 'KeyD': 'ge'
    });

    // Cajon mapping (zones)
    this.keyMappings.set('cajon', {
      'KeyQ': 'kick', 'KeyW': 'snare', 'KeyE': 'hiHat',
      'KeyA': 'bass', 'KeyS': 'tip', 'KeyD': 'heel'
    });
  }

  attachEventListeners() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('keyup', this.handleKeyUp);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    
    // Prevent default behavior for mapped keys
    document.addEventListener('keydown', (e) => {
      if (this.isKeyMapped(e.code)) {
        e.preventDefault();
      }
    });
  }

  detachEventListeners() {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('keyup', this.handleKeyUp);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  handleKeyDown(event) {
    if (!this.isEnabled || event.repeat) return;
    
    const keyCode = event.code;
    
    // Prevent stuck keys
    if (this.activeKeys.has(keyCode)) return;
    
    this.activeKeys.add(keyCode);
    
    // Find which instruments this key maps to
    for (const [instrument, mapping] of this.keyMappings) {
      if (mapping[keyCode]) {
        const note = mapping[keyCode];
        this.triggerCallback(instrument, 'keydown', note, keyCode);
      }
    }
  }

  handleKeyUp(event) {
    if (!this.isEnabled) return;
    
    const keyCode = event.code;
    this.activeKeys.delete(keyCode);
    
    // Find which instruments this key maps to
    for (const [instrument, mapping] of this.keyMappings) {
      if (mapping[keyCode]) {
        const note = mapping[keyCode];
        this.triggerCallback(instrument, 'keyup', note, keyCode);
      }
    }
  }

  handleVisibilityChange() {
    // Clear all active keys when tab loses focus to prevent stuck notes
    if (document.hidden) {
      this.clearAllActiveKeys();
    }
  }

  clearAllActiveKeys() {
    for (const keyCode of this.activeKeys) {
      for (const [instrument, mapping] of this.keyMappings) {
        if (mapping[keyCode]) {
          const note = mapping[keyCode];
          this.triggerCallback(instrument, 'keyup', note, keyCode);
        }
      }
    }
    this.activeKeys.clear();
  }

  triggerCallback(instrument, eventType, note, keyCode) {
    const instrumentCallbacks = this.callbacks.get(instrument);
    if (instrumentCallbacks && instrumentCallbacks[eventType]) {
      instrumentCallbacks[eventType](note, keyCode);
    }
  }

  registerInstrument(instrument, callbacks) {
    if (!this.keyMappings.has(instrument)) {
      console.warn(`⚠️ No keyboard mapping defined for instrument: ${instrument}`);
      return;
    }
    
    this.callbacks.set(instrument, callbacks);
    console.log(`⌨️ Registered keyboard input for ${instrument}`);
  }

  unregisterInstrument(instrument) {
    this.callbacks.delete(instrument);
    console.log(`⌨️ Unregistered keyboard input for ${instrument}`);
  }

  isKeyMapped(keyCode) {
    for (const mapping of this.keyMappings.values()) {
      if (mapping[keyCode]) return true;
    }
    return false;
  }

  getKeyMapping(instrument) {
    return this.keyMappings.get(instrument) || {};
  }

  getAllKeyMappings() {
    const mappings = {};
    for (const [instrument, mapping] of this.keyMappings) {
      mappings[instrument] = { ...mapping };
    }
    return mappings;
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    if (!enabled) {
      this.clearAllActiveKeys();
    }
  }

  isKeyActive(keyCode) {
    return this.activeKeys.has(keyCode);
  }

  getActiveKeys() {
    return Array.from(this.activeKeys);
  }

  // Get human-readable key names for UI display
  getKeyDisplayName(keyCode) {
    const keyNames = {
      'KeyA': 'A', 'KeyB': 'B', 'KeyC': 'C', 'KeyD': 'D', 'KeyE': 'E',
      'KeyF': 'F', 'KeyG': 'G', 'KeyH': 'H', 'KeyI': 'I', 'KeyJ': 'J',
      'KeyK': 'K', 'KeyL': 'L', 'KeyM': 'M', 'KeyN': 'N', 'KeyO': 'O',
      'KeyP': 'P', 'KeyQ': 'Q', 'KeyR': 'R', 'KeyS': 'S', 'KeyT': 'T',
      'KeyU': 'U', 'KeyV': 'V', 'KeyW': 'W', 'KeyX': 'X', 'KeyY': 'Y',
      'KeyZ': 'Z', 'Digit1': '1', 'Digit2': '2', 'Digit3': '3', 'Digit4': '4',
      'Digit5': '5', 'Digit6': '6', 'Semicolon': ';', 'Quote': "'", 'Comma': ','
    };
    
    return keyNames[keyCode] || keyCode;
  }

  cleanup() {
    this.clearAllActiveKeys();
    this.detachEventListeners();
    this.callbacks.clear();
    console.log('🧹 Keyboard input manager cleaned up');
  }
}

// Create singleton instance
const keyboardManager = new KeyboardInputManager();

export default keyboardManager;