import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Square, Download, Trash2, Clock } from 'lucide-react';

const RecordingControls = ({ 
  isRecording, 
  onStartRecording, 
  onStopRecording,
  recordings = [],
  onDeleteRecording 
}) => {
  const [recordingTime, setRecordingTime] = useState(0);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = async () => {
    const success = await onStartRecording();
    if (success) {
      const interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      // Store interval ID for cleanup
      window.recordingInterval = interval;
    }
  };

  const handleStopRecording = async () => {
    const recordingBlob = await onStopRecording();
    if (window.recordingInterval) {
      clearInterval(window.recordingInterval);
      setRecordingTime(0);
    }
    return recordingBlob;
  };

  const downloadRecording = (recording, index) => {
    const url = URL.createObjectURL(recording.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auralio-recording-${index + 1}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-6">Recording Studio</h3>
      
      <div className="flex items-center justify-center space-x-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          className={`p-4 rounded-full text-white font-medium transition-colors ${
            isRecording 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-primary-600 hover:bg-primary-700'
          }`}
        >
          {isRecording ? <Square className="w-6 h-6" /> : <Play className="w-6 h-6" />}
        </motion.button>
        
        <div className="text-center">
          <div className="flex items-center space-x-2 mb-1">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-lg font-mono">
              {formatTime(recordingTime)}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {isRecording ? 'Recording...' : 'Ready to record'}
          </p>
        </div>
      </div>

      {isRecording && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
        >
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="w-3 h-3 bg-red-500 rounded-full"
            />
            <p className="text-sm text-red-800 dark:text-red-200">
              Recording in progress... Click stop when finished.
            </p>
          </div>
        </motion.div>
      )}

      {recordings.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Your Recordings</h4>
          <div className="space-y-2">
            {recordings.map((recording, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-800 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Recording {index + 1}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {new Date(recording.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => downloadRecording(recording, index)}
                    className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onDeleteRecording(index)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordingControls;