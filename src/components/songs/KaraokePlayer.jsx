import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Square, Volume2, Mic, MicOff, SkipBack, SkipForward, X } from 'lucide-react';

const KaraokePlayer = ({ 
  song, 
  songAudioEngine, 
  hasMicAccess, 
  onClose, 
  onInstrumentMode 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [songVolume, setSongVolume] = useState(0.7);
  const [micEnabled, setMicEnabled] = useState(hasMicAccess);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(true);
  
  const lyricsContainerRef = useRef(null);

  useEffect(() => {
    if (song && songAudioEngine) {
      loadSong();
    }
    
    return () => {
      if (songAudioEngine) {
        songAudioEngine.stop();
      }
    };
  }, [song, songAudioEngine]);

  useEffect(() => {
    if (songAudioEngine) {
      songAudioEngine.setTimeUpdateCallback(handleTimeUpdate);
      songAudioEngine.setEndedCallback(handleSongEnded);
    }
  }, [songAudioEngine]);

  useEffect(() => {
    updateCurrentLyric();
  }, [currentTime, song]);

  const loadSong = async () => {
    setIsLoading(true);
    try {
      const success = await songAudioEngine.loadSong(song.audioUrl);
      if (success) {
        songAudioEngine.setSongVolume(songVolume);
        setIsLoading(false);
      } else {
        console.error('Failed to load song');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error loading song:', error);
      setIsLoading(false);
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

  const togglePlayPause = () => {
    if (isLoading) return;
    
    if (isPlaying) {
      songAudioEngine.pause();
      setIsPlaying(false);
    } else {
      const success = songAudioEngine.play();
      if (success) {
        setIsPlaying(true);
      }
    }
  };

  const handleStop = () => {
    songAudioEngine.stop();
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentLyricIndex(-1);
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * song.duration;
    
    songAudioEngine.seek(newTime);
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (volume) => {
    setSongVolume(volume);
    songAudioEngine.setSongVolume(volume);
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
                  onClick={() => songAudioEngine.seek(Math.max(0, currentTime - 10))}
                  className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <SkipBack className="w-5 h-5" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={togglePlayPause}
                  disabled={isLoading}
                  className="w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-full flex items-center justify-center text-white transition-all disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : isPlaying ? (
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
                  onClick={() => songAudioEngine.seek(Math.min(song.duration, currentTime + 10))}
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
                    <div className={`w-3 h-3 rounded-full ${micEnabled ? 'bg-green-400' : 'bg-red-400'}`} />
                  </div>
                  <div className="flex items-center space-x-3">
                    {micEnabled ? <Mic className="w-4 h-4 text-green-400" /> : <MicOff className="w-4 h-4 text-red-400" />}
                    <span className="text-sm text-gray-400">
                      {micEnabled ? 'Ready to sing!' : 'Enable microphone to sing along'}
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

export default KaraokePlayer;