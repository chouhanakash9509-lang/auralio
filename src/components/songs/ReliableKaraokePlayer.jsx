import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Square, Volume2, Mic, MicOff, SkipBack, SkipForward, X, Loader, AlertCircle } from 'lucide-react';
import ReliableSongPlayer from '../../services/reliableSongPlayer';
import SongLoader from '../../services/songLoader';

const ReliableKaraokePlayer = ({ 
  song, 
  audioContext,
  hasMicAccess, 
  onClose, 
  onInstrumentMode 
}) => {
  const [songPlayer, setSongPlayer] = useState(null);
  const [songLoader, setSongLoader] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [songVolume, setSongVolume] = useState(0.7);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  
  const lyricsContainerRef = useRef(null);

  useEffect(() => {
    if (song && audioContext) {
      initializePlayer();
    }
    
    return () => {
      cleanup();
    };
  }, [song, audioContext]);

  useEffect(() => {
    updateCurrentLyric();
  }, [currentTime, song]);

  const initializePlayer = async () => {
    setIsLoading(true);
    setLoadError(null);
    
    try {
      console.log('🎵 Initializing karaoke player for:', song.title);
      
      // Create song loader and player
      const loader = new SongLoader(audioContext);
      const player = new ReliableSongPlayer(audioContext);
      
      setSongLoader(loader);
      setSongPlayer(player);
      
      // Set up player callbacks
      player.setTimeUpdateCallback(handleTimeUpdate);
      player.setEndedCallback(handleSongEnded);
      
      // Load the song
      console.log('📥 Loading song audio...');
      const audioBuffer = await loader.loadSong(song.id, song.audioUrl);
      
      // Load into player
      const success = await player.loadSong(audioBuffer);
      
      if (success) {
        player.setVolume(songVolume);
        setIsLoading(false);
        console.log('✅ Karaoke player ready');
      } else {
        throw new Error('Failed to load song into player');
      }
      
    } catch (error) {
      console.error('❌ Failed to initialize karaoke player:', error);
      setLoadError(error.message);
      setIsLoading(false);
    }
  };

  const cleanup = () => {
    if (songPlayer) {
      songPlayer.cleanup();
    }
    if (songLoader) {
      songLoader.clearCache();
    }
  };

  const handleTimeUpdate = (time) => {
    setCurrentTime(time);
  };

  const handleSongEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentLyricIndex(-1);
  };

  const updateCurrentLyric = () => {
    if (!song.lyrics) return;
    
    let newIndex = -1;
    for (let i = 0; i < song.lyrics.length; i++) {
      if (currentTime >= song.lyrics[i].time) {
        newIndex = i;
      } else {
        break;
      }
    }
    
    if (newIndex !== currentLyricIndex) {
      setCurrentLyricIndex(newIndex);
      scrollToCurrentLyric(newIndex);
    }
  };

  const scrollToCurrentLyric = (index) => {
    if (lyricsContainerRef.current && index >= 0) {
      const lyricElement = lyricsContainerRef.current.children[index];
      if (lyricElement) {
        lyricElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }
  };

  const togglePlayPause = async () => {
    if (isLoading || loadError || !songPlayer) return;
    
    try {
      if (isPlaying) {
        songPlayer.pause();
        setIsPlaying(false);
        console.log('⏸️ Playback paused');
      } else {
        const success = await songPlayer.play();
        if (success) {
          setIsPlaying(true);
          console.log('▶️ Playback started');
        } else {
          throw new Error('Failed to start playback');
        }
      }
    } catch (error) {
      console.error('❌ Playback error:', error);
      setLoadError(error.message);
    }
  };

  const handleStop = () => {
    if (songPlayer) {
      songPlayer.stop();
      setIsPlaying(false);
      setCurrentTime(0);
      setCurrentLyricIndex(-1);
    }
  };

  const handleSeek = (e) => {
    if (!songPlayer || isLoading) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * song.duration;
    
    songPlayer.seek(newTime);
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (volume) => {
    setSongVolume(volume);
    if (songPlayer) {
      songPlayer.setVolume(volume);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getLanguageScript = () => {
    switch (song.language) {
      case 'hindi': return 'Devanagari';
      case 'punjabi': return 'Gurmukhi';
      default: return 'Latin';
    }
  };

  if (!song) return null;

  // Loading State
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white"
        >
          <Loader className="w-16 h-16 animate-spin mx-auto mb-4 text-purple-400" />
          <h2 className="text-2xl font-bold mb-2">Loading Song</h2>
          <p className="text-gray-300 mb-4">{song.title} by {song.artist}</p>
          <div className="text-sm text-gray-400">
            <p>🎵 Loading high-quality audio...</p>
            <p>🎤 Preparing karaoke player...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Error State
  if (loadError) {
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white max-w-md"
        >
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <h2 className="text-2xl font-bold mb-2 text-red-400">Playback Error</h2>
          <p className="text-gray-300 mb-4">Failed to load: {song.title}</p>
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-6">
            <p className="text-red-300 text-sm">{loadError}</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={initializePlayer}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex flex-col"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900 to-pink-900 p-6 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center text-2xl">
              🎤
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{song.title}</h1>
              <p className="text-purple-200">{song.artist} • {song.language.toUpperCase()}</p>
              <div className="flex items-center space-x-3 mt-1">
                <span className="text-sm text-purple-300">Key: {song.key}</span>
                <span className="text-sm text-purple-300">Tempo: {song.tempo} BPM</span>
                <span className="text-sm text-purple-300">{formatTime(song.duration)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onInstrumentMode}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
            >
              🎹 Instrument Mode
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        
        {/* Lyrics Panel */}
        <div className="flex-1 p-8">
          <div className="bg-gradient-to-b from-gray-900 to-gray-800 rounded-2xl p-8 h-full border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-6 text-center">
              Lyrics ({getLanguageScript()})
            </h2>
            
            <div 
              ref={lyricsContainerRef}
              className="h-96 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-gray-800"
            >
              {song.lyrics.map((lyric, index) => (
                <motion.div
                  key={index}
                  animate={{
                    scale: index === currentLyricIndex ? 1.1 : 1,
                    opacity: index === currentLyricIndex ? 1 : 0.6
                  }}
                  className={`p-4 rounded-lg transition-all duration-300 ${
                    index === currentLyricIndex
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <div className="text-lg font-medium mb-1">
                    {lyric.text}
                  </div>
                  {lyric.romanized && (
                    <div className="text-sm opacity-75 italic">
                      {lyric.romanized}
                    </div>
                  )}
                  {lyric.translation && (
                    <div className="text-sm opacity-75 mt-1">
                      "{lyric.translation}"
                    </div>
                  )}
                  <div className="text-xs opacity-50 mt-2">
                    {formatTime(lyric.time)}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="w-80 p-8">
          <div className="bg-gradient-to-b from-gray-900 to-gray-800 rounded-2xl p-6 border border-gray-700 space-y-6">
            
            {/* Playback Controls */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Playback</h3>
              
              {/* Progress Bar */}
              <div className="mb-4">
                <div 
                  className="w-full h-2 bg-gray-700 rounded-full cursor-pointer"
                  onClick={handleSeek}
                >
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                    style={{ width: `${(currentTime / song.duration) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(song.duration)}</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-center space-x-3">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => songPlayer?.seek(Math.max(0, currentTime - 10))}
                  className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <SkipBack className="w-5 h-5" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlayPause}
                  className="w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-full flex items-center justify-center text-white transition-all"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-1" />
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleStop}
                  className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <Square className="w-5 h-5" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => songPlayer?.seek(Math.min(song.duration, currentTime + 10))}
                  className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <SkipForward className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Volume Controls */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Audio Mix</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-gray-300">Song Volume</label>
                    <span className="text-xs text-gray-400">{Math.round(songVolume * 100)}%</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Volume2 className="w-4 h-4 text-gray-400" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={songVolume}
                      onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-gray-300">Microphone</label>
                    <div className={`w-3 h-3 rounded-full ${hasMicAccess ? 'bg-green-400' : 'bg-red-400'}`} />
                  </div>
                  <div className="flex items-center space-x-3">
                    {hasMicAccess ? <Mic className="w-4 h-4 text-green-400" /> : <MicOff className="w-4 h-4 text-red-400" />}
                    <span className="text-sm text-gray-400">
                      {hasMicAccess ? 'Ready to sing!' : 'Enable microphone to sing along'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Song Info */}
            <div className="bg-gray-800/50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-white mb-2">Song Information</h4>
              <div className="space-y-1 text-xs text-gray-400">
                <div>Language: {song.language.toUpperCase()}</div>
                <div>Mood: {song.mood.charAt(0).toUpperCase() + song.mood.slice(1)}</div>
                <div>Key: {song.key} • Tempo: {song.tempo} BPM</div>
                {song.isRoyaltyFree && (
                  <div className="text-green-400">✓ Royalty Free</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ReliableKaraokePlayer;