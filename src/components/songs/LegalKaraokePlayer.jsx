import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Square, Volume2, Mic, MicOff, SkipBack, SkipForward, Shield, Info, Music } from 'lucide-react';
import ProfessionalAudioEngine from '../../services/professionalAudioEngine';
import LegalAudioLoader from '../../services/legalAudioLoader';

const LegalKaraokePlayer = ({ song, audioContext, onClose, onInstrumentMode }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [songVolume, setSongVolume] = useState(0.7);
  const [micVolume, setMicVolume] = useState(0.8);
  const [hasMicAccess, setHasMicAccess] = useState(false);
  const [showLicenseInfo, setShowLicenseInfo] = useState(false);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);

  const audioEngineRef = useRef(null);
  const audioLoaderRef = useRef(null);
  const micSourceRef = useRef(null);
  const micGainRef = useRef(null);
  const animationFrameRef = useRef(null);
  const trackId = `song-${song.id}`;

  useEffect(() => {
    if (!audioContext || !song) return;
    initializeAudio();
    return cleanup;
  }, [audioContext, song]);

  useEffect(() => {
    if (isPlaying) {
      startTimeTracking();
    } else {
      stopTimeTracking();
    }
    return () => stopTimeTracking();
  }, [isPlaying]);

  useEffect(() => {
    updateCurrentLyric();
  }, [currentTime, song.lyrics]);

  const initializeAudio = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log(`🎵 Initializing karaoke player: ${song.title}`);
      
      // Create professional audio engine
      audioEngineRef.current = new ProfessionalAudioEngine(audioContext);
      audioLoaderRef.current = new LegalAudioLoader(audioContext);

      // Load the legal track
      const audioBuffer = await audioLoaderRef.current.loadLegalTrack(song);
      
      // Store in audio engine for playback
      audioEngineRef.current.loadedBuffers.set(trackId, audioBuffer);

      // Setup microphone
      await setupMicrophone();

      setIsLoading(false);
      console.log(`✅ Karaoke player ready: ${song.title}`);

    } catch (err) {
      console.error('❌ Karaoke player initialization failed:', err);
      setError(`Failed to load song: ${err.message}`);
      setIsLoading(false);
    }
  };

  const setupMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      micSourceRef.current = audioContext.createMediaStreamSource(stream);
      micGainRef.current = audioContext.createGain();
      micGainRef.current.gain.value = micVolume;
      
      // Connect mic through master gain for proper mixing
      micSourceRef.current.connect(micGainRef.current);
      micGainRef.current.connect(audioEngineRef.current.masterGain);
      
      setHasMicAccess(true);
      console.log('🎤 Microphone connected for karaoke');
    } catch (err) {
      console.warn('⚠️ Microphone access denied:', err);
      setHasMicAccess(false);
    }
  };

  const handlePlay = async () => {
    if (!audioEngineRef.current) return;

    try {
      await audioEngineRef.current.playTrack(trackId, {
        startTime: currentTime,
        volume: songVolume
      });
      
      setIsPlaying(true);
      console.log(`▶️ Playing: ${song.title}`);

    } catch (err) {
      console.error('❌ Playback error:', err);
      setError(`Playback failed: ${err.message}`);
    }
  };

  const handlePause = () => {
    if (!audioEngineRef.current) return;
    
    const pausedAt = audioEngineRef.current.pauseTrack(trackId);
    setCurrentTime(pausedAt);
    setIsPlaying(false);
  };

  const handleStop = () => {
    if (!audioEngineRef.current) return;
    
    audioEngineRef.current.stopTrack(trackId);
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentLyricIndex(-1);
  };

  const handleSeek = async (newTime) => {
    const wasPlaying = isPlaying;
    
    if (wasPlaying) {
      handlePause();
    }
    
    setCurrentTime(Math.max(0, Math.min(newTime, song.duration)));
    
    if (wasPlaying) {
      setTimeout(() => handlePlay(), 100);
    }
  };

  const startTimeTracking = () => {
    const updateTime = () => {
      if (isPlaying && audioEngineRef.current) {
        const time = audioEngineRef.current.getCurrentTime(trackId);
        setCurrentTime(time);
        
        if (time >= song.duration) {
          handleStop();
          return;
        }
      }
      animationFrameRef.current = requestAnimationFrame(updateTime);
    };
    updateTime();
  };

  const stopTimeTracking = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  };

  const updateCurrentLyric = () => {
    if (!song.lyrics || song.lyrics.length === 0) return;
    
    let newIndex = -1;
    for (let i = 0; i < song.lyrics.length; i++) {
      if (currentTime >= song.lyrics[i].time) {
        newIndex = i;
      } else {
        break;
      }
    }
    setCurrentLyricIndex(newIndex);
  };

  const updateSongVolume = (volume) => {
    setSongVolume(volume);
    if (audioEngineRef.current) {
      audioEngineRef.current.setTrackVolume(trackId, volume);
    }
  };

  const updateMicVolume = (volume) => {
    setMicVolume(volume);
    if (micGainRef.current) {
      micGainRef.current.gain.value = volume;
    }
  };

  const toggleMicrophone = async () => {
    if (hasMicAccess) {
      if (micGainRef.current) {
        micGainRef.current.disconnect();
        micGainRef.current = null;
      }
      if (micSourceRef.current) {
        micSourceRef.current.disconnect();
        micSourceRef.current = null;
      }
      setHasMicAccess(false);
    } else {
      await setupMicrophone();
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const cleanup = () => {
    stopTimeTracking();
    
    if (audioEngineRef.current) {
      audioEngineRef.current.stopTrack(trackId);
      audioEngineRef.current.cleanup();
    }
    
    if (micGainRef.current) {
      micGainRef.current.disconnect();
    }
    
    if (micSourceRef.current) {
      micSourceRef.current.disconnect();
    }
    
    if (audioLoaderRef.current) {
      audioLoaderRef.current.cleanup();
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-4 text-4xl"
          >
            🎵
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">Loading Legal Song</h2>
          <p className="text-gray-300 mb-2">{song.title}</p>
          <p className="text-sm text-green-400">✅ Licensed • ✅ Legal • ✅ High Quality</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-900/80 rounded-2xl p-8 text-center text-white max-w-md"
        >
          <div className="text-4xl mb-4">❌</div>
          <h2 className="text-xl font-bold mb-2">Playback Error</h2>
          <p className="text-red-200 mb-4">{error}</p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Close
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 z-50">
      {/* Header */}
      <div className="bg-black/30 backdrop-blur-sm p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center text-2xl">
              🎤
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{song.title}</h1>
              <p className="text-purple-200">{song.artist}</p>
              <div className="flex items-center space-x-2 mt-1">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-green-400 text-sm font-medium">Licensed Content</span>
                <span className="text-purple-300 text-sm">• {song.language.toUpperCase()}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowLicenseInfo(!showLicenseInfo)}
              className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Info className="w-5 h-5 text-white" />
            </motion.button>
            
            {onInstrumentMode && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onInstrumentMode}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 rounded-lg text-white font-medium transition-colors"
              >
                <Music className="w-4 h-4 inline mr-2" />
                Instruments
              </motion.button>
            )}
            
            <button
              onClick={onClose}
              className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* License Info */}
        <AnimatePresence>
          {showLicenseInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 bg-blue-900/30 rounded-lg border border-blue-700"
            >
              <h3 className="text-white font-semibold mb-2">License Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-blue-300">License Type:</span>
                  <span className="text-white ml-2">{song.licenseType.toUpperCase()}</span>
                </div>
                <div>
                  <span className="text-blue-300">Source:</span>
                  <span className="text-white ml-2">{song.source}</span>
                </div>
                <div>
                  <span className="text-blue-300">Usage:</span>
                  <span className="text-green-400 ml-2">✅ Legal for Karaoke</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Controls */}
        <div className="w-80 bg-black/20 backdrop-blur-sm p-6 border-r border-white/10">
          {/* Playback Controls */}
          <div className="mb-8">
            <h3 className="text-white font-semibold mb-4">Playback Controls</h3>
            
            <div className="flex items-center justify-center space-x-4 mb-6">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSeek(Math.max(0, currentTime - 10))}
                className="w-12 h-12 bg-purple-600 hover:bg-purple-700 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <SkipBack className="w-5 h-5" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={isPlaying ? handlePause : handlePlay}
                className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-full flex items-center justify-center text-white transition-all shadow-lg"
              >
                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleStop}
                className="w-12 h-12 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <Square className="w-5 h-5" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSeek(Math.min(song.duration, currentTime + 10))}
                className="w-12 h-12 bg-purple-600 hover:bg-purple-700 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <SkipForward className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-purple-200 mb-2">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(song.duration)}</span>
              </div>
              <div className="relative">
                <div className="w-full h-2 bg-purple-900 rounded-full">
                  <div 
                    className="h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-300"
                    style={{ width: `${(currentTime / song.duration) * 100}%` }}
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max={song.duration}
                  value={currentTime}
                  onChange={(e) => handleSeek(parseFloat(e.target.value))}
                  className="absolute inset-0 w-full h-2 opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Volume Controls */}
          <div className="mb-8">
            <h3 className="text-white font-semibold mb-4">Audio Levels</h3>
            
            {/* Song Volume */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Volume2 className="w-4 h-4 text-purple-300" />
                  <span className="text-purple-200 text-sm">Song</span>
                </div>
                <span className="text-purple-200 text-sm">{Math.round(songVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={songVolume}
                onChange={(e) => updateSongVolume(parseFloat(e.target.value))}
                className="w-full h-2 bg-purple-900 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Microphone Volume */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {hasMicAccess ? <Mic className="w-4 h-4 text-green-400" /> : <MicOff className="w-4 h-4 text-red-400" />}
                  <span className="text-purple-200 text-sm">Microphone</span>
                </div>
                <span className="text-purple-200 text-sm">{Math.round(micVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={micVolume}
                onChange={(e) => updateMicVolume(parseFloat(e.target.value))}
                disabled={!hasMicAccess}
                className="w-full h-2 bg-purple-900 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleMicrophone}
                className={`mt-2 w-full py-2 rounded-lg font-medium transition-colors ${
                  hasMicAccess 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {hasMicAccess ? 'Microphone On' : 'Enable Microphone'}
              </motion.button>
            </div>
          </div>

          {/* Song Info */}
          <div className="bg-purple-900/30 rounded-lg p-4">
            <h3 className="text-white font-semibold mb-3">Song Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-purple-300">Duration:</span>
                <span className="text-white">{formatTime(song.duration)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-300">Key:</span>
                <span className="text-white">{song.key}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-300">Tempo:</span>
                <span className="text-white">{song.tempo} BPM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-300">Mood:</span>
                <span className="text-white capitalize">{song.mood}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Lyrics */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Lyrics</h2>
            
            {song.lyrics && song.lyrics.length > 0 ? (
              <div className="space-y-6">
                {song.lyrics.map((lyric, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0.5, scale: 0.95 }}
                    animate={{ 
                      opacity: index === currentLyricIndex ? 1 : 0.5,
                      scale: index === currentLyricIndex ? 1.05 : 0.95,
                      y: index === currentLyricIndex ? -4 : 0
                    }}
                    transition={{ duration: 0.3 }}
                    className={`text-center p-6 rounded-2xl transition-all ${
                      index === currentLyricIndex 
                        ? 'bg-gradient-to-r from-purple-600/30 to-pink-600/30 border-2 border-purple-400 shadow-lg shadow-purple-500/20' 
                        : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    <div className={`text-2xl md:text-3xl font-bold mb-2 ${
                      index === currentLyricIndex ? 'text-white' : 'text-gray-300'
                    }`}>
                      {lyric.text}
                    </div>
                    
                    {lyric.romanized && (
                      <div className={`text-lg mb-2 italic ${
                        index === currentLyricIndex ? 'text-purple-200' : 'text-gray-400'
                      }`}>
                        {lyric.romanized}
                      </div>
                    )}
                    
                    {lyric.translation && (
                      <div className={`text-base ${
                        index === currentLyricIndex ? 'text-purple-300' : 'text-gray-500'
                      }`}>
                        {lyric.translation}
                      </div>
                    )}
                    
                    <div className={`text-xs mt-2 ${
                      index === currentLyricIndex ? 'text-purple-400' : 'text-gray-600'
                    }`}>
                      {formatTime(lyric.time)}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Music className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">Instrumental Track</h3>
                <p className="text-gray-500">No lyrics available - perfect for singing your own words!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalKaraokePlayer;