class AudioContextManager {
  constructor() {
    this.audioContext = null;
    this.isUnlocked = false;
    this.isInitializing = false;
    this.onUnlockCallbacks = [];
    this.onErrorCallbacks = [];
  }

  async unlock() {
    if (this.isUnlocked || this.isInitializing) {
      return this.audioContext;
    }

    this.isInitializing = true;
    console.log('🔓 Unlocking AudioContext...');

    try {
      // Create AudioContext with optimal settings
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 44100,
        latencyHint: 'interactive'
      });

      console.log('📊 AudioContext created:', {
        state: this.audioContext.state,
        sampleRate: this.audioContext.sampleRate
      });

      // Resume if suspended
      if (this.audioContext.state === 'suspended') {
        console.log('▶️ Resuming suspended AudioContext...');
        await this.audioContext.resume();
      }

      // Verify context is running
      if (this.audioContext.state === 'running') {
        this.isUnlocked = true;
        console.log('✅ AudioContext unlocked successfully');
        
        // Notify all callbacks
        this.onUnlockCallbacks.forEach(callback => {
          try {
            callback(this.audioContext);
          } catch (error) {
            console.error('❌ Unlock callback error:', error);
          }
        });
        
        return this.audioContext;
      } else {
        throw new Error(`AudioContext state is ${this.audioContext.state}, expected 'running'`);
      }

    } catch (error) {
      console.error('❌ Failed to unlock AudioContext:', error);
      this.isInitializing = false;
      
      // Notify error callbacks
      this.onErrorCallbacks.forEach(callback => {
        try {
          callback(error);
        } catch (callbackError) {
          console.error('❌ Error callback failed:', callbackError);
        }
      });
      
      throw error;
    } finally {
      this.isInitializing = false;
    }
  }

  getContext() {
    return this.audioContext;
  }

  isContextUnlocked() {
    return this.isUnlocked && this.audioContext && this.audioContext.state === 'running';
  }

  onUnlock(callback) {
    if (this.isUnlocked && this.audioContext) {
      // Already unlocked, call immediately
      callback(this.audioContext);
    } else {
      // Add to queue
      this.onUnlockCallbacks.push(callback);
    }
  }

  onError(callback) {
    this.onErrorCallbacks.push(callback);
  }

  cleanup() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.isUnlocked = false;
    this.onUnlockCallbacks = [];
    this.onErrorCallbacks = [];
  }
}

// Create singleton instance
const audioContextManager = new AudioContextManager();

export default audioContextManager;