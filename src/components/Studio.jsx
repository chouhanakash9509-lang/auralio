import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Play, Square, Volume2, AlertCircle, Loader } from 'lucide-react';
import { useAudio } from '../hooks/useAudio';

const instrumentConfig = {
  piano: { name: 'Piano', color: 'bg-blue-500', icon: '🎹' },
  guitar: { name: 'Guitar', color: 'bg-orange-500', icon: '🎸' },
  drums: { name: 'Drums', color: 'bg-red-500', icon: '🥁' },
  violin: { name: 'Violin', color: 'bg-purple-500', icon: '🎻' },
  flute: { name: 'Flute', color: 'bg-green-500', icon: '🪈' },
  edm: { name: 'EDM', color: 'bg-pink-500', icon: '🎛️' },
  tabla: { name: 'Tabla', color: 'bg-yellow-500', icon: '🪘' }
};

const Studio = () => {
  const {
    isInitialized,
    isLoading,
    hasMicAccess,
    isRecording,
    error,
    micGain,
    activeInstruments,
    instrumentVolumes,
    visualizerData,
    requestMicAccess,
    updateMicGain,
    toggleInstrument,
    updateInstrumentVolume,
    startRecording,
    stopRecording,
    clearError
  } = useAudio();

  const [recordings, setRecordings] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);

  // Recording timer
  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = async () => {
    if (!hasMicAccess) {
      await requestMicAccess();
      return;
    }
    await startRecording();
  };

  const handleStopRecording = async () => {
    const blob = await stopRecording();
    if (blob) {
      setRecordings(prev => [...prev, {
        id: Date.now(),
        blob,
        timestamp: new Date(),
        duration: recordingTime
      }]);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Loading screen
  if (isLoading || !isInitialized) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-white"
        >
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Loading Auralio Studio</h2>
          <p className="text-gray-400">Initializing audio engine and loading instruments...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="bg-red-600 text-white p-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
            <button onClick={clearError} className="text-white hover:text-gray-200">
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4">
            Auralio <span className="text-blue-400">Studio</span>
          </h1>
          <p className="text-gray-400 text-lg">Professional singing with live instrument mixing</p>
        </motion.div>

        {/* Main Studio Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Panel - Microphone Control */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-6">Microphone</h3>
            
            {/* Mic Button */}
            <div className="text-center mb-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={requestMicAccess}
                className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl transition-all ${
                  hasMicAccess 
                    ? 'bg-green-500 shadow-lg shadow-green-500/30' 
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
              >
                {hasMicAccess ? <Mic /> : <MicOff />}
              </motion.button>
              <p className="text-gray-400 mt-3">
                {hasMicAccess ? 'Microphone Active' : 'Click to Enable'}
              </p>
            </div>

            {/* Mic Gain */}
            <div className="mb-6">
              <label className="block text-white text-sm font-medium mb-2">
                Microphone Gain: {Math.round(micGain * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={micGain}
                onChange={(e) => updateMicGain(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>

            {/* Recording Controls */}
            <div className="border-t border-gray-700 pt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-white font-medium">Recording</span>
                <span className="text-gray-400 font-mono">{formatTime(recordingTime)}</span>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={!hasMicAccess}
                className={`w-full py-3 rounded-lg font-medium transition-all ${
                  isRecording
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-600 disabled:cursor-not-allowed'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4 h-4 inline mr-2" />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 inline mr-2" />
                    Start Recording
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Center Panel - Visualizer */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-6">Audio Visualizer</h3>
            
            <div className="h-64 bg-gray-900/50 rounded-lg p-4 flex items-end justify-center space-x-1">
              {visualizerData ? (
                Array.from(visualizerData).map((value, index) => (
                  <motion.div
                    key={index}
                    animate={{ height: `${(value / 255) * 100}%` }}
                    transition={{ duration: 0.1 }}
                    className="bg-gradient-to-t from-blue-500 to-purple-500 w-2 min-h-[4px] rounded-t"
                  />
                ))
              ) : (
                <div className="text-gray-500 text-center">
                  Enable microphone to see visualization
                </div>
              )}
            </div>

            {/* Recordings List */}
            {recordings.length > 0 && (
              <div className="mt-6">
                <h4 className="text-white font-medium mb-3">Your Recordings</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {recordings.map((recording) => (
                    <div key={recording.id} className="flex items-center justify-between bg-gray-700/50 p-3 rounded-lg">
                      <div>
                        <p className="text-white text-sm">Recording {recording.id}</p>
                        <p className="text-gray-400 text-xs">{formatTime(recording.duration)}</p>
                      </div>
                      <button
                        onClick={() => {
                          const url = URL.createObjectURL(recording.blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `auralio-${recording.id}.webm`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-blue-400 hover:text-blue-300 text-sm"
                      >
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Panel - Instrument Mixer */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800/50 backdrop-blur-lg rounded-2xl p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-6">Instrument Mixer</h3>
            
            <div className="space-y-4">
              {Object.entries(instrumentConfig).map(([key, config]) => {
                const isActive = activeInstruments.has(key);
                
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-lg border transition-all ${
                      isActive 
                        ? 'bg-gray-700/70 border-blue-500' 
                        : 'bg-gray-700/30 border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleInstrument(key)}
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-white transition-all ${
                            isActive ? config.color : 'bg-gray-600'
                          }`}
                        >
                          {config.icon}
                        </motion.button>
                        <span className="text-white font-medium">{config.name}</span>
                      </div>
                      
                      <div className={`w-3 h-3 rounded-full ${
                        isActive ? 'bg-green-400' : 'bg-gray-500'
                      }`} />
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Volume2 className="w-4 h-4 text-gray-400" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={instrumentVolumes[key]}
                        onChange={(e) => updateInstrumentVolume(key, parseFloat(e.target.value))}
                        disabled={!isActive}
                        className="flex-1 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <span className="text-gray-400 text-xs w-8">
                        {Math.round(instrumentVolumes[key] * 100)}%
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Status Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 bg-gray-800/30 backdrop-blur-lg rounded-lg p-4 border border-gray-700"
        >
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isInitialized ? 'bg-green-400' : 'bg-red-400'}`} />
                <span className="text-gray-300">Audio Engine</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${hasMicAccess ? 'bg-green-400' : 'bg-yellow-400'}`} />
                <span className="text-gray-300">Microphone</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${activeInstruments.size > 0 ? 'bg-blue-400' : 'bg-gray-400'}`} />
                <span className="text-gray-300">{activeInstruments.size} Instruments Active</span>
              </div>
            </div>
            
            <div className="text-gray-400">
              {recordings.length} Recording{recordings.length !== 1 ? 's' : ''} Saved
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Studio;