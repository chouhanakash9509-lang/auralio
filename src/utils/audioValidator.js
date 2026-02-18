class AudioValidator {
  static validateAudioBuffer(audioBuffer) {
    if (!audioBuffer) {
      throw new Error('Audio buffer is null or undefined');
    }

    const validation = {
      isValid: true,
      warnings: [],
      errors: [],
      stats: {
        duration: audioBuffer.duration,
        sampleRate: audioBuffer.sampleRate,
        channels: audioBuffer.numberOfChannels,
        length: audioBuffer.length
      }
    };

    // Check basic properties
    if (audioBuffer.duration <= 0) {
      validation.errors.push('Invalid duration: must be > 0');
      validation.isValid = false;
    }

    if (audioBuffer.sampleRate < 8000 || audioBuffer.sampleRate > 192000) {
      validation.warnings.push(`Unusual sample rate: ${audioBuffer.sampleRate}Hz`);
    }

    if (audioBuffer.numberOfChannels < 1 || audioBuffer.numberOfChannels > 8) {
      validation.errors.push(`Invalid channel count: ${audioBuffer.numberOfChannels}`);
      validation.isValid = false;
    }

    // Analyze audio content for distortion
    const analysis = this.analyzeAudioContent(audioBuffer);
    validation.stats.analysis = analysis;

    if (analysis.clipping > 0.01) { // More than 1% clipping
      validation.warnings.push(`High clipping detected: ${(analysis.clipping * 100).toFixed(1)}%`);
    }

    if (analysis.dcOffset > 0.1) {
      validation.warnings.push(`DC offset detected: ${analysis.dcOffset.toFixed(3)}`);
    }

    if (analysis.peakLevel > 0.95) {
      validation.warnings.push(`Very high peak level: ${analysis.peakLevel.toFixed(3)}`);
    }

    return validation;
  }

  static analyzeAudioContent(audioBuffer) {
    const analysis = {
      peakLevel: 0,
      rmsLevel: 0,
      clipping: 0,
      dcOffset: 0,
      dynamicRange: 0
    };

    let totalSamples = 0;
    let clippedSamples = 0;
    let sumSquares = 0;
    let sumValues = 0;
    let minValue = 1;
    let maxValue = -1;

    // Analyze all channels
    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const channelData = audioBuffer.getChannelData(channel);
      
      for (let i = 0; i < channelData.length; i++) {
        const sample = channelData[i];
        
        // Track peak
        const absValue = Math.abs(sample);
        if (absValue > analysis.peakLevel) {
          analysis.peakLevel = absValue;
        }

        // Track min/max for dynamic range
        if (sample > maxValue) maxValue = sample;
        if (sample < minValue) minValue = sample;

        // Count clipping (samples at or near maximum)
        if (absValue >= 0.99) {
          clippedSamples++;
        }

        // Accumulate for RMS and DC offset
        sumSquares += sample * sample;
        sumValues += sample;
        totalSamples++;
      }
    }

    // Calculate metrics
    analysis.rmsLevel = Math.sqrt(sumSquares / totalSamples);
    analysis.clipping = clippedSamples / totalSamples;
    analysis.dcOffset = Math.abs(sumValues / totalSamples);
    analysis.dynamicRange = maxValue - minValue;

    return analysis;
  }

  static validatePlaybackSettings(volume, sampleRate, contextSampleRate) {
    const validation = {
      isValid: true,
      warnings: [],
      errors: []
    };

    // Check volume level
    if (volume < 0 || volume > 1) {
      validation.errors.push(`Invalid volume: ${volume} (must be 0-1)`);
      validation.isValid = false;
    }

    if (volume > 0.9) {
      validation.warnings.push(`High volume level: ${volume} (risk of clipping)`);
    }

    // Check sample rate compatibility
    if (sampleRate !== contextSampleRate) {
      validation.warnings.push(
        `Sample rate mismatch: buffer=${sampleRate}Hz, context=${contextSampleRate}Hz`
      );
    }

    return validation;
  }

  static createSafeGainValue(requestedGain) {
    // Ensure gain is within safe limits
    const safeGain = Math.max(0, Math.min(requestedGain, 0.8));
    
    if (safeGain !== requestedGain) {
      console.warn(`Gain clamped from ${requestedGain} to ${safeGain} for safety`);
    }
    
    return safeGain;
  }

  static detectAudioArtifacts(audioBuffer, sampleSize = 1024) {
    const artifacts = {
      hasDistortion: false,
      hasClipping: false,
      hasNoise: false,
      hasSilence: false,
      confidence: 0
    };

    // Sample analysis from multiple points
    const channelData = audioBuffer.getChannelData(0);
    const totalSamples = channelData.length;
    const numSamples = Math.min(5, Math.floor(totalSamples / sampleSize));

    let distortionCount = 0;
    let clippingCount = 0;
    let noiseCount = 0;
    let silenceCount = 0;

    for (let i = 0; i < numSamples; i++) {
      const startIndex = Math.floor((i * totalSamples) / numSamples);
      const endIndex = Math.min(startIndex + sampleSize, totalSamples);
      
      const sampleAnalysis = this.analyzeSampleWindow(
        channelData.slice(startIndex, endIndex)
      );

      if (sampleAnalysis.distortion > 0.1) distortionCount++;
      if (sampleAnalysis.clipping > 0.05) clippingCount++;
      if (sampleAnalysis.noise > 0.3) noiseCount++;
      if (sampleAnalysis.silence > 0.9) silenceCount++;
    }

    // Determine artifacts based on sample analysis
    artifacts.hasDistortion = distortionCount > numSamples * 0.3;
    artifacts.hasClipping = clippingCount > numSamples * 0.2;
    artifacts.hasNoise = noiseCount > numSamples * 0.4;
    artifacts.hasSilence = silenceCount > numSamples * 0.8;

    // Calculate confidence
    artifacts.confidence = Math.max(0, 1 - (distortionCount + clippingCount + noiseCount) / (numSamples * 3));

    return artifacts;
  }

  static analyzeSampleWindow(samples) {
    let distortion = 0;
    let clipping = 0;
    let noise = 0;
    let silence = 0;

    const length = samples.length;
    let clippedCount = 0;
    let silentCount = 0;
    let highFreqEnergy = 0;
    let totalEnergy = 0;

    for (let i = 0; i < length; i++) {
      const sample = samples[i];
      const absValue = Math.abs(sample);

      // Check for clipping
      if (absValue >= 0.98) {
        clippedCount++;
      }

      // Check for silence
      if (absValue < 0.001) {
        silentCount++;
      }

      // Estimate high frequency content (simple difference)
      if (i > 0) {
        const diff = Math.abs(sample - samples[i - 1]);
        highFreqEnergy += diff;
      }

      totalEnergy += absValue;
    }

    clipping = clippedCount / length;
    silence = silentCount / length;
    noise = totalEnergy > 0 ? highFreqEnergy / totalEnergy : 0;
    
    // Simple distortion estimate based on harmonic content
    distortion = clipping * 0.5 + Math.max(0, noise - 0.2) * 0.3;

    return { distortion, clipping, noise, silence };
  }

  static logValidationResults(validation, context = '') {
    const prefix = context ? `[${context}] ` : '';
    
    if (validation.isValid) {
      console.log(`✅ ${prefix}Audio validation passed`);
    } else {
      console.error(`❌ ${prefix}Audio validation failed`);
    }

    if (validation.errors && validation.errors.length > 0) {
      validation.errors.forEach(error => {
        console.error(`  Error: ${error}`);
      });
    }

    if (validation.warnings && validation.warnings.length > 0) {
      validation.warnings.forEach(warning => {
        console.warn(`  Warning: ${warning}`);
      });
    }

    if (validation.stats) {
      console.log(`  Stats:`, validation.stats);
    }
  }
}

export default AudioValidator;