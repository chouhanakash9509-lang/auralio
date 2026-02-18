import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Music, AlertCircle, CheckCircle, Info, Shield } from 'lucide-react';
import { validateUserUpload } from '../../data/legalSongLibrary';

const UserUploadModal = ({ onClose, onUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [showLegalInfo, setShowLegalInfo] = useState(false);
  
  const [metadata, setMetadata] = useState({
    title: '',
    artist: '',
    language: 'english',
    mood: 'party',
    key: 'C',
    tempo: 120,
    tags: '',
    description: ''
  });

  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file) => {
    console.log('📁 File selected:', file.name, file.size, file.type);
    
    const validation = validateUserUpload(file, metadata);
    setValidationResult(validation);
    
    if (validation.isValid) {
      setSelectedFile(file);
      // Auto-fill title from filename
      if (!metadata.title) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
        setMetadata(prev => ({ ...prev, title: nameWithoutExt }));
      }
    } else {
      setSelectedFile(null);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleMetadataChange = (field, value) => {
    setMetadata(prev => ({ ...prev, [field]: value }));
  };

  const handleUpload = async () => {
    if (!selectedFile || !validationResult?.isValid) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Create song object for user upload
      const userSong = {
        id: `user-upload-${Date.now()}`,
        title: metadata.title,
        artist: metadata.artist || 'User Upload',
        originalArtist: metadata.artist || 'Unknown',
        language: metadata.language,
        mood: metadata.mood,
        duration: 0, // Will be determined after loading
        tempo: parseInt(metadata.tempo),
        key: metadata.key,
        audioUrl: URL.createObjectURL(selectedFile), // Blob URL for local playback
        audioFile: selectedFile, // Store the actual file
        previewUrl: null,
        coverImage: null,
        isLicensed: true,
        licenseType: 'user_upload',
        source: 'UserUpload',
        lyrics: [], // User can add lyrics later
        tags: metadata.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        description: metadata.description,
        uploadDate: new Date().toISOString(),
        fileSize: selectedFile.size,
        fileFormat: selectedFile.name.split('.').pop().toLowerCase()
      };

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUploadProgress(100);
      
      // Call the upload callback
      onUpload(userSong);
      
      console.log('✅ User song uploaded successfully:', userSong.title);
      
      // Close modal after success
      setTimeout(() => {
        onClose();
      }, 1000);

    } catch (error) {
      console.error('❌ Upload failed:', error);
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
        className="bg-gradient-to-b from-gray-900 to-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-gray-700"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-800 to-purple-800 p-6 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Upload className="w-8 h-8 text-blue-400" />
              <div>
                <h2 className="text-3xl font-bold text-white font-serif">Upload Instrumental Track</h2>
                <p className="text-blue-200 text-sm">Add your own legal instrumental music for karaoke</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowLegalInfo(!showLegalInfo)}
                className="p-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg transition-colors"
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

          {/* Legal Information */}
          <AnimatePresence>
            {showLegalInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-yellow-900/30 rounded-lg border border-yellow-700"
              >
                <h3 className="text-white font-semibold mb-2 flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-yellow-400" />
                  Legal Requirements
                </h3>
                <div className="text-sm text-yellow-200 space-y-2">
                  <p>• You must own the rights to the instrumental track you're uploading</p>
                  <p>• Only upload instrumental versions (no vocals)</p>
                  <p>• Ensure the track is legal for public karaoke use</p>
                  <p>• You are responsible for any copyright issues</p>
                  <p>• Uploaded tracks are for personal karaoke use only</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* File Upload Section */}
            <div>
              <h3 className="text-xl font-semibold text-white mb-4">Select Audio File</h3>
              
              {/* Drag & Drop Area */}
              <div
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  dragActive 
                    ? 'border-blue-400 bg-blue-900/20' 
                    : selectedFile 
                      ? 'border-green-400 bg-green-900/20' 
                      : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.wav,.ogg"
                  onChange={handleFileInputChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                {selectedFile ? (
                  <div className="space-y-4">
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto" />
                    <div>
                      <h4 className="text-lg font-semibold text-white">{selectedFile.name}</h4>
                      <p className="text-green-300">{formatFileSize(selectedFile.size)}</p>
                      <p className="text-green-400 text-sm mt-2">✅ Valid audio file</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Upload className="w-16 h-16 text-gray-400 mx-auto" />
                    <div>
                      <h4 className="text-lg font-semibold text-white">Drop your audio file here</h4>
                      <p className="text-gray-400">or click to browse</p>
                      <p className="text-sm text-gray-500 mt-2">Supports MP3, WAV, OGG (max 50MB)</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Validation Results */}
              {validationResult && !validationResult.isValid && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-red-900/30 rounded-lg border border-red-700"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span className="text-red-300 font-semibold">Invalid File</span>
                  </div>
                  <div className="text-sm text-red-200 space-y-1">
                    <p>• Format: {validationResult.format} (must be mp3, wav, or ogg)</p>
                    <p>• Size: {formatFileSize(validationResult.size)} (max 50MB)</p>
                    <p>• Requirements: {validationResult.requirements.qualityGuidelines}</p>
                  </div>
                </motion.div>
              )}

              {/* Requirements */}
              <div className="mt-6 p-4 bg-blue-900/20 rounded-lg border border-blue-700">
                <h4 className="text-blue-300 font-semibold mb-2">File Requirements</h4>
                <div className="text-sm text-blue-200 space-y-1">
                  <p>✅ Must be instrumental (no vocals)</p>
                  <p>✅ High quality audio (minimum 128kbps)</p>
                  <p>✅ Legal ownership or rights to use</p>
                  <p>✅ Supported formats: MP3, WAV, OGG</p>
                  <p>✅ Maximum file size: 50MB</p>
                </div>
              </div>
            </div>

            {/* Metadata Section */}
            <div>
              <h3 className="text-xl font-semibold text-white mb-4">Song Information</h3>
              
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Song Title *
                  </label>
                  <input
                    type="text"
                    value={metadata.title}
                    onChange={(e) => handleMetadataChange('title', e.target.value)}
                    placeholder="Enter song title"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Artist */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Artist/Composer
                  </label>
                  <input
                    type="text"
                    value={metadata.artist}
                    onChange={(e) => handleMetadataChange('artist', e.target.value)}
                    placeholder="Enter artist name"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Language & Mood */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Language
                    </label>
                    <select
                      value={metadata.language}
                      onChange={(e) => handleMetadataChange('language', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="english">English</option>
                      <option value="hindi">Hindi</option>
                      <option value="punjabi">Punjabi</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Mood
                    </label>
                    <select
                      value={metadata.mood}
                      onChange={(e) => handleMetadataChange('mood', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="party">Party</option>
                      <option value="romantic">Romantic</option>
                      <option value="sad">Sad</option>
                      <option value="lofi">Lo-fi</option>
                      <option value="devotional">Devotional</option>
                    </select>
                  </div>
                </div>

                {/* Key & Tempo */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Key
                    </label>
                    <select
                      value={metadata.key}
                      onChange={(e) => handleMetadataChange('key', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map(key => (
                        <option key={key} value={key}>{key}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Tempo (BPM)
                    </label>
                    <input
                      type="number"
                      min="60"
                      max="200"
                      value={metadata.tempo}
                      onChange={(e) => handleMetadataChange('tempo', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={metadata.tags}
                    onChange={(e) => handleMetadataChange('tags', e.target.value)}
                    placeholder="e.g. pop, dance, upbeat"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    value={metadata.description}
                    onChange={(e) => handleMetadataChange('description', e.target.value)}
                    placeholder="Brief description of the song"
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 p-6 bg-blue-900/20 rounded-lg border border-blue-700"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-blue-300 font-semibold">Uploading...</span>
                <span className="text-blue-300">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-blue-900 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                  className="bg-gradient-to-r from-blue-400 to-purple-400 h-2 rounded-full"
                />
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex items-center justify-end space-x-4">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleUpload}
              disabled={!selectedFile || !validationResult?.isValid || !metadata.title || isUploading}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all shadow-lg"
            >
              {isUploading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Uploading...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Upload className="w-5 h-5" />
                  <span>Upload Track</span>
                </div>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default UserUploadModal;