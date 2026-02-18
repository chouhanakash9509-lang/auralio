import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Heart, Play, Clock, Music } from 'lucide-react';
import { songLibrary, languages, moods, getSongsByLanguage, getSongsByMood, searchSongs } from '../../data/songLibrary';

const SongLibrary = ({ onSongSelect, onClose }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('hindi');
  const [selectedMood, setSelectedMood] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [favorites, setFavorites] = useState(new Set());

  useEffect(() => {
    updateFilteredSongs();
  }, [selectedLanguage, selectedMood, searchQuery]);

  const updateFilteredSongs = () => {
    let songs = [];

    if (searchQuery.trim()) {
      songs = searchSongs(searchQuery, selectedLanguage);
    } else if (selectedMood === 'all') {
      songs = getSongsByLanguage(selectedLanguage);
    } else {
      songs = getSongsByMood(selectedMood, selectedLanguage);
    }

    setFilteredSongs(songs);
  };

  const toggleFavorite = (songId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(songId)) {
        newFavorites.delete(songId);
      } else {
        newFavorites.add(songId);
      }
      return newFavorites;
    });
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMoodColor = (mood) => {
    const moodObj = moods.find(m => m.id === mood);
    return moodObj ? moodObj.color : 'bg-gray-500';
  };

  const getMoodIcon = (mood) => {
    const moodObj = moods.find(m => m.id === mood);
    return moodObj ? moodObj.icon : '🎵';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-b from-gray-900 to-gray-800 rounded-2xl w-full max-w-6xl h-[90vh] overflow-hidden shadow-2xl border border-gray-700"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-800 to-amber-900 p-6 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-bold text-white font-serif">Song Library</h2>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search songs, artists, or moods..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>

          {/* Language Tabs */}
          <div className="flex space-x-2 mb-4">
            {languages.map((language) => (
              <motion.button
                key={language.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedLanguage(language.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedLanguage === language.id
                    ? 'bg-amber-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <span className="mr-2">{language.flag}</span>
                {language.name}
              </motion.button>
            ))}
          </div>

          {/* Mood Filters */}
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedMood('all')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                selectedMood === 'all'
                  ? 'bg-white text-gray-900'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              All Moods
            </motion.button>
            {moods.map((mood) => (
              <motion.button
                key={mood.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedMood(mood.id)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                  selectedMood === mood.id
                    ? `${mood.color} text-white shadow-lg`
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <span className="mr-1">{mood.icon}</span>
                {mood.name}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Song List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredSongs.length === 0 ? (
            <div className="text-center py-12">
              <Music className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">No songs found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSongs.map((song) => (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-4 border border-gray-700 shadow-lg hover:shadow-xl transition-all cursor-pointer"
                  onClick={() => onSongSelect(song)}
                >
                  {/* Album Art Placeholder */}
                  <div className="relative mb-4">
                    <div className="w-full h-40 bg-gradient-to-br from-amber-600 to-amber-800 rounded-lg flex items-center justify-center text-4xl">
                      {getMoodIcon(song.mood)}
                    </div>
                    
                    {/* Favorite Button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(song.id);
                      }}
                      className="absolute top-2 right-2 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center"
                    >
                      <Heart 
                        className={`w-4 h-4 ${
                          favorites.has(song.id) 
                            ? 'text-red-500 fill-current' 
                            : 'text-white'
                        }`} 
                      />
                    </motion.button>

                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center">
                        <Play className="w-6 h-6 text-white ml-1" />
                      </div>
                    </div>
                  </div>

                  {/* Song Info */}
                  <div className="space-y-2">
                    <h3 className="font-bold text-white text-lg truncate">{song.title}</h3>
                    <p className="text-gray-400 text-sm truncate">{song.artist}</p>
                    
                    {/* Mood Badge */}
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white ${getMoodColor(song.mood)}`}>
                      <span className="mr-1">{getMoodIcon(song.mood)}</span>
                      {song.mood.charAt(0).toUpperCase() + song.mood.slice(1)}
                    </div>

                    {/* Song Details */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mt-3">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatDuration(song.duration)}
                        </div>
                        <div>Key: {song.key}</div>
                        <div>{song.tempo} BPM</div>
                      </div>
                    </div>

                    {/* Language & Royalty Info */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">
                        {languages.find(l => l.id === song.language)?.flag} {song.language.toUpperCase()}
                      </span>
                      {song.isRoyaltyFree && (
                        <span className="bg-green-600 text-white px-2 py-1 rounded-full">
                          Royalty Free
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-800 p-4 border-t border-gray-700">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div>
              {filteredSongs.length} song{filteredSongs.length !== 1 ? 's' : ''} • {selectedLanguage.toUpperCase()}
            </div>
            <div className="flex items-center space-x-4">
              <span>🎵 Professional Karaoke Quality</span>
              <span>🎤 Sing Along Ready</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SongLibrary;