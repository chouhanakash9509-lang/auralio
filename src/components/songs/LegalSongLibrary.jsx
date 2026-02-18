import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Heart, Play, Clock, Music, Shield, CheckCircle, Upload, Info } from 'lucide-react';
import { legalSongLibrary, songCategories, getLegalSongs, searchLegalSongs, validateSongLicense } from '../../data/legalSongLibrary';

const LegalSongLibrary = ({ onSongSelect, onClose, userUploadedSongs = [] }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('hindi');
  const [selectedMood, setSelectedMood] = useState('all');
  const [selectedSource, setSelectedSource] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [showLicenseInfo, setShowLicenseInfo] = useState(false);

  useEffect(() => {
    updateFilteredSongs();
  }, [selectedLanguage, selectedMood, selectedSource, searchQuery, userUploadedSongs]);

  const updateFilteredSongs = () => {
    let songs = [];

    if (searchQuery.trim()) {
      songs = searchLegalSongs(searchQuery, selectedLanguage);
      // Add matching user uploads
      const userMatches = userUploadedSongs.filter(song => 
        (!selectedLanguage || song.language === selectedLanguage) &&
        (song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
         song.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
         song.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))
      );
      songs = [...songs, ...userMatches];
    } else {
      const sourceFilter = selectedSource === 'all' ? null : selectedSource;
      const moodFilter = selectedMood === 'all' ? null : selectedMood;
      songs = getLegalSongs(selectedLanguage, moodFilter, sourceFilter);
      
      // Add user uploads that match filters
      const filteredUserUploads = userUploadedSongs.filter(song => 
        (!selectedLanguage || song.language === selectedLanguage) &&
        (!moodFilter || song.mood === moodFilter) &&
        (!sourceFilter || song.licenseType === sourceFilter)
      );
      songs = [...songs, ...filteredUserUploads];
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

  const getLicenseIcon = (licenseType) => {
    switch (licenseType) {
      case 'karaoke': return '🎤';
      case 'public_domain': return '🌍';
      case 'royalty_free': return '✅';
      case 'user_upload': return '📤';
      default: return '🎵';
    }
  };

  const getLicenseColor = (licenseType) => {
    switch (licenseType) {
      case 'karaoke': return 'bg-purple-600';
      case 'public_domain': return 'bg-green-600';
      case 'royalty_free': return 'bg-blue-600';
      case 'user_upload': return 'bg-orange-600';
      default: return 'bg-gray-600';
    }
  };

  const handleSongSelect = (song) => {
    const licenseValidation = validateSongLicense(song);
    if (licenseValidation.canPlay) {
      onSongSelect(song);
    } else {
      alert(`Cannot play this song: ${licenseValidation.restrictions}`);
    }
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
        <div className="bg-gradient-to-r from-green-800 to-blue-800 p-6 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-green-400" />
              <div>
                <h2 className="text-3xl font-bold text-white font-serif">Legal Song Library</h2>
                <p className="text-green-200 text-sm">Licensed karaoke tracks • Public domain • User uploads</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowLicenseInfo(!showLicenseInfo)}
                className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Info className="w-5 h-5 text-white" />
              </motion.button>
              <button
                onClick={onClose}
                className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* License Information */}
          <AnimatePresence>
            {showLicenseInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-4 bg-blue-900/30 rounded-lg border border-blue-700"
              >
                <h3 className="text-white font-semibold mb-2">Legal Audio Sources</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-purple-400">🎤</span>
                    <span className="text-blue-200">Licensed Karaoke - Professional karaoke versions</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-400">🌍</span>
                    <span className="text-blue-200">Public Domain - Traditional & classical songs</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-blue-400">✅</span>
                    <span className="text-blue-200">Royalty Free - Licensed for commercial use</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-400">📤</span>
                    <span className="text-blue-200">User Uploads - Community instrumental tracks</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search licensed songs, artists, or genres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <div className="space-y-3">
            {/* Language Tabs */}
            <div className="flex space-x-2">
              {Object.entries(songCategories.byLanguage).map(([key, language]) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedLanguage(key)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedLanguage === key
                      ? 'bg-green-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <span className="mr-2">{language.flag}</span>
                  {language.name}
                </motion.button>
              ))}
            </div>

            {/* Mood and Source Filters */}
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
              {Object.entries(songCategories.byMood).map(([key, mood]) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedMood(key)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    selectedMood === key
                      ? `${mood.color} text-white shadow-lg`
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <span className="mr-1">{mood.icon}</span>
                  {mood.name}
                </motion.button>
              ))}
            </div>

            {/* Source Filter */}
            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedSource('all')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                  selectedSource === 'all'
                    ? 'bg-white text-gray-900'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                All Sources
              </motion.button>
              {Object.entries(songCategories.bySource).map(([key, source]) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedSource(key === 'licensed' ? 'karaoke' : key)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    selectedSource === (key === 'licensed' ? 'karaoke' : key)
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <span className="mr-1">{source.icon}</span>
                  {source.name}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Song List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredSongs.length === 0 ? (
            <div className="text-center py-12">
              <Music className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">No licensed songs found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSongs.map((song) => {
                const licenseValidation = validateSongLicense(song);
                
                return (
                  <motion.div
                    key={song.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-4 border border-gray-700 shadow-lg hover:shadow-xl transition-all cursor-pointer"
                    onClick={() => handleSongSelect(song)}
                  >
                    {/* Album Art Placeholder */}
                    <div className="relative mb-4">
                      <div className="w-full h-40 bg-gradient-to-br from-green-600 to-blue-600 rounded-lg flex items-center justify-center text-4xl">
                        {getLicenseIcon(song.licenseType)}
                      </div>
                      
                      {/* License Badge */}
                      <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-bold text-white ${getLicenseColor(song.licenseType)}`}>
                        <CheckCircle className="w-3 h-3 inline mr-1" />
                        {song.licenseType.toUpperCase()}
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
                        <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                          <Play className="w-6 h-6 text-white ml-1" />
                        </div>
                      </div>
                    </div>

                    {/* Song Info */}
                    <div className="space-y-2">
                      <h3 className="font-bold text-white text-lg truncate">{song.title}</h3>
                      <p className="text-gray-400 text-sm truncate">{song.artist}</p>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {song.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full">
                            {tag}
                          </span>
                        ))}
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

                      {/* License Info */}
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-700">
                        <span className="text-gray-400">
                          {songCategories.byLanguage[song.language]?.flag} {song.language.toUpperCase()}
                        </span>
                        <div className="flex items-center space-x-1">
                          <Shield className="w-3 h-3 text-green-400" />
                          <span className="text-green-400 font-medium">Licensed</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-800 p-4 border-t border-gray-700">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div className="flex items-center space-x-4">
              <span>{filteredSongs.length} licensed song{filteredSongs.length !== 1 ? 's' : ''}</span>
              <span>•</span>
              <span>{selectedLanguage.toUpperCase()}</span>
              {userUploadedSongs.length > 0 && (
                <>
                  <span>•</span>
                  <span>{userUploadedSongs.length} user upload{userUploadedSongs.length !== 1 ? 's' : ''}</span>
                </>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-green-400">100% Legal Content</span>
              </div>
              <span>•</span>
              <span>🎤 Professional Karaoke Quality</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default LegalSongLibrary;