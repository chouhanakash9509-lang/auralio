import { useState, useRef, useCallback } from 'react';
import SongAudioEngine from '../services/songAudioEngine';

export const useSongs = (audioContext, masterGain) => {
  const [currentSong, setCurrentSong] = useState(null);
  const [isKaraokeMode, setIsKaraokeMode] = useState(false);
  const [isInstrumentMode, setIsInstrumentMode] = useState(false);
  const [songAudioEngine, setSongAudioEngine] = useState(null);
  const [favorites, setFavorites] = useState(new Set());
  const [recentSongs, setRecentSongs] = useState([]);
  
  const songEngineRef = useRef(null);

  const initializeSongEngine = useCallback(() => {
    if (!audioContext || !masterGain) return null;
    
    if (!songEngineRef.current) {
      songEngineRef.current = new SongAudioEngine(audioContext, masterGain);
      setSongAudioEngine(songEngineRef.current);
      console.log('🎵 Song audio engine initialized');
    }
    
    return songEngineRef.current;
  }, [audioContext, masterGain]);

  const selectSong = useCallback((song) => {
    console.log('🎵 Selected song:', song.title);
    
    // Stop current song if playing
    if (songEngineRef.current) {
      songEngineRef.current.stop();
    }
    
    setCurrentSong(song);
    
    // Add to recent songs
    setRecentSongs(prev => {
      const filtered = prev.filter(s => s.id !== song.id);
      return [song, ...filtered].slice(0, 10); // Keep last 10
    });
    
    // Initialize song engine if needed
    initializeSongEngine();
  }, [initializeSongEngine]);

  const startKaraokeMode = useCallback((song = null) => {
    const targetSong = song || currentSong;
    if (!targetSong) return;
    
    console.log('🎤 Starting karaoke mode for:', targetSong.title);
    
    if (song) {
      selectSong(song);
    }
    
    setIsKaraokeMode(true);
    setIsInstrumentMode(false);
  }, [currentSong, selectSong]);

  const startInstrumentMode = useCallback((song = null) => {
    const targetSong = song || currentSong;
    if (!targetSong) return;
    
    console.log('🎹 Starting instrument mode for:', targetSong.title);
    
    if (song) {
      selectSong(song);
    }
    
    setIsInstrumentMode(true);
    setIsKaraokeMode(false);
  }, [currentSong, selectSong]);

  const exitSongMode = useCallback(() => {
    console.log('🚪 Exiting song mode');
    
    // Stop current song
    if (songEngineRef.current) {
      songEngineRef.current.stop();
    }
    
    setIsKaraokeMode(false);
    setIsInstrumentMode(false);
    // Keep currentSong for potential resume
  }, []);

  const toggleFavorite = useCallback((songId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(songId)) {
        newFavorites.delete(songId);
        console.log('💔 Removed from favorites:', songId);
      } else {
        newFavorites.add(songId);
        console.log('❤️ Added to favorites:', songId);
      }
      return newFavorites;
    });
  }, []);

  const isFavorite = useCallback((songId) => {
    return favorites.has(songId);
  }, [favorites]);

  const getFavorites = useCallback(() => {
    return Array.from(favorites);
  }, [favorites]);

  const getRecentSongs = useCallback(() => {
    return recentSongs;
  }, [recentSongs]);

  const clearRecentSongs = useCallback(() => {
    setRecentSongs([]);
  }, []);

  const getSongAudioEngine = useCallback(() => {
    return songEngineRef.current;
  }, []);

  const cleanup = useCallback(() => {
    console.log('🧹 Cleaning up song system');
    
    if (songEngineRef.current) {
      songEngineRef.current.cleanup();
      songEngineRef.current = null;
    }
    
    setSongAudioEngine(null);
    setCurrentSong(null);
    setIsKaraokeMode(false);
    setIsInstrumentMode(false);
  }, []);

  return {
    // State
    currentSong,
    isKaraokeMode,
    isInstrumentMode,
    songAudioEngine,
    favorites,
    recentSongs,
    
    // Actions
    selectSong,
    startKaraokeMode,
    startInstrumentMode,
    exitSongMode,
    toggleFavorite,
    initializeSongEngine,
    cleanup,
    
    // Getters
    isFavorite,
    getFavorites,
    getRecentSongs,
    clearRecentSongs,
    getSongAudioEngine
  };
};