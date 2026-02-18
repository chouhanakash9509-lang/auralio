class ReliableSongPlayer {
  constructor(audioContext) {
    this.audioContext = audioContext;
    this.currentSource = null;
    this.gainNode = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.startTime = 0;
    this.pauseTime = 0;
    this.currentTime = 0;
    this.duration = 0;
    this.currentBuffer = null;
    this.onTimeUpdate = null;
    this.onEnded = null;
    this.animationFrame = null;
    
    this.setupAudioNodes();
  }

  setupAudioNodes() {
    // Create gain node for volume control
    this.gainNode = this.audioContext.createGain();
    this.gainNode.gain.value = 0.7;
    this.gainNode.connect(this.audioContext.destination);
    
    console.log('🎛️ Song player audio nodes created');
  }

  async loadSong(audioBuffer) {
    try {
      // Stop current playback
      this.stop();
      
      this.currentBuffer = audioBuffer;
      this.duration = audioBuffer.duration;
      this.currentTime = 0;
      this.pauseTime = 0;
      
      console.log('✅ Song loaded into player:', {
        duration: this.duration,
        sampleRate: audioBuffer.sampleRate,
        channels: audioBuffer.numberOfChannels
      });
      
      return true;
    } catch (error) {
      console.error('❌ Failed to load song into player:', error);
      return false;
    }
  }

  async play() {
    if (!this.currentBuffer) {
      console.error('❌ No song loaded');
      return false;
    }

    if (this.isPlaying) {
      console.warn('⚠️ Song already playing');
      return true;
    }

    try {
      // Ensure AudioContext is running
      if (this.audioContext.state === 'suspended') {
        console.log('▶️ Resuming AudioContext for playback...');
        await this.audioContext.resume();
      }

      if (this.audioContext.state !== 'running') {
        throw new Error(`AudioContext state is ${this.audioContext.state}, cannot play`);
      }

      // Create new source (required for each play)
      this.currentSource = this.audioContext.createBufferSource();
      this.currentSource.buffer = this.currentBuffer;
      this.currentSource.connect(this.gainNode);
      
      // Set up ended callback
      this.currentSource.onended = () => {
        console.log('🏁 Song playback ended');
        this.handlePlaybackEnded();
      };

      // Calculate start offset for resume
      const offset = this.isPaused ? this.pauseTime : 0;
      
      // Start playback
      this.currentSource.start(0, offset);
      this.startTime = this.audioContext.currentTime - offset;
      this.isPlaying = true;
      this.isPaused = false;
      
      // Start time tracking
      this.startTimeTracking();
      
      console.log('▶️ Song playback started', {
        offset: offset,
        startTime: this.startTime
      });
      
      return true;

    } catch (error) {
      console.error('❌ Failed to start playback:', error);
      this.handlePlaybackEnded();
      return false;
    }
  }

  pause() {
    if (!this.isPlaying) {
      console.warn('⚠️ Song not playing, cannot pause');
      return;
    }

    try {
      // Stop current source
      this.currentSource.stop();
      
      // Calculate pause time
      this.pauseTime = this.audioContext.currentTime - this.startTime;
      this.isPlaying = false;
      this.isPaused = true;
      
      this.stopTimeTracking();
      
      console.log('⏸️ Song paused at:', this.pauseTime);
      
    } catch (error) {
      console.error('❌ Failed to pause:', error);
      this.handlePlaybackEnded();
    }
  }

  stop() {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (error) {
        // Source might already be stopped
        console.log('ℹ️ Source already stopped');
      }
    }
    
    this.handlePlaybackEnded();
    console.log('⏹️ Song stopped');
  }

  seek(time) {
    const wasPlaying = this.isPlaying;
    
    // Stop current playback
    this.stop();
    
    // Set new position
    this.pauseTime = Math.max(0, Math.min(time, this.duration));
    this.isPaused = true;
    
    // Resume if was playing
    if (wasPlaying) {
      this.play();
    }
    
    console.log('⏭️ Seeked to:', this.pauseTime);
  }

  setVolume(volume) {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    if (this.gainNode) {
      this.gainNode.gain.value = clampedVolume;
      console.log('🔊 Volume set to:', clampedVolume);
    }
  }

  getVolume() {
    return this.gainNode ? this.gainNode.gain.value : 0;
  }

  getCurrentTime() {
    if (this.isPlaying) {
      return this.audioContext.currentTime - this.startTime;
    } else if (this.isPaused) {
      return this.pauseTime;
    }
    return 0;
  }

  getDuration() {
    return this.duration;
  }

  getPlaybackState() {
    return {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      currentTime: this.getCurrentTime(),
      duration: this.duration,
      volume: this.getVolume()
    };
  }

  handlePlaybackEnded() {
    this.isPlaying = false;
    this.isPaused = false;
    this.currentTime = 0;
    this.pauseTime = 0;
    this.currentSource = null;
    
    this.stopTimeTracking();
    
    if (this.onEnded) {
      this.onEnded();
    }
  }

  startTimeTracking() {
    const updateTime = () => {
      if (this.isPlaying) {
        this.currentTime = this.audioContext.currentTime - this.startTime;
        
        // Check if we've reached the end
        if (this.currentTime >= this.duration) {
          this.handlePlaybackEnded();
          return;
        }
        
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

  setTimeUpdateCallback(callback) {
    this.onTimeUpdate = callback;
  }

  setEndedCallback(callback) {
    this.onEnded = callback;
  }

  cleanup() {
    this.stop();
    this.stopTimeTracking();
    
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    
    this.currentBuffer = null;
    this.onTimeUpdate = null;
    this.onEnded = null;
    
    console.log('🧹 Song player cleaned up');
  }
}

export default ReliableSongPlayer;