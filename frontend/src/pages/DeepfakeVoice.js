import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Loader, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import UploadZone from '../components/UploadZone';
import ResultCard from '../components/ResultCard';
import { analyzeDeepfakeVoice } from '../services/api';
import styles from './AnalyzePage.module.css';

export default function DeepfakeVoice() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (f) => { setFile(f); setResult(null); };

  const handleAnalyze = async () => {
    if (!file) return toast.error('Please upload an audio file first.');
    setLoading(true);
    try {
      const data = await analyzeDeepfakeVoice(file);
      setResult(data);
      toast.success('Voice analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      icon={Mic}
      title="Deepfake Voice Detection"
      subtitle="Detect AI-synthesized, cloned, or manipulated audio using spectral and acoustic analysis."
      color="#6366f1"
    >
      <div className={styles.panel}>
        <div className={styles.sectionLabel}>Upload Audio File</div>
        <UploadZone
          onFile={handleFile}
          file={file}
          accept={{ 'audio/*': ['.wav', '.mp3', '.ogg', '.flac', '.webm', '.m4a'] }}
          label="Drag & drop audio file here"
          hint="WAV · MP3 · OGG · FLAC — Max 50MB"
        />

        <div className={styles.features}>
          {['MFCC Analysis', 'Pitch Consistency', 'Spectral Bandwidth', 'ZCR Variation', 'Mel Spectrogram'].map(f => (
            <span key={f} className={styles.featureTag}>{f}</span>
          ))}
        </div>

        <button
          className={styles.analyzeBtn}
          onClick={handleAnalyze}
          disabled={!file || loading}
        >
          {loading ? <><Loader size={16} className={styles.spin} /> Analyzing…</> : <><Play size={16} /> Analyze Voice</>}
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <ResultCard result={result} title="Voice Analysis Result" />
        </motion.div>
      )}
    </PageLayout>
  );
}
