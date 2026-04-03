import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Loader, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import UploadZone from '../components/UploadZone';
import ResultCard from '../components/ResultCard';
import { analyzeDocument } from '../services/api';
import styles from './AnalyzePage.module.css';

export default function DocumentAuth() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFile = (f) => {
    setFile(f);
    setResult(null);
    if (f) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return toast.error('Please upload a document image first.');
    setLoading(true);
    try {
      const data = await analyzeDocument(file);
      setResult(data);
      toast.success('Document analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      icon={FileText}
      title="Document Authentication"
      subtitle="Detect document tampering, forgery, and manipulation using Error Level Analysis and multi-layer inspection."
      color="#06b6d4"
    >
      <div className={styles.panel}>
        <div className={styles.sectionLabel}>Upload Document Image</div>
        <UploadZone
          onFile={handleFile}
          file={file}
          accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.tiff', '.bmp', '.webp'] }}
          label="Drag & drop document image here"
          hint="JPEG · PNG · TIFF · WebP — Max 20MB"
        />

        {preview && (
          <div className={styles.previewWrap}>
            <img src={preview} alt="Document preview" className={styles.preview} />
          </div>
        )}

        <div className={styles.features}>
          {['Error Level Analysis', 'Noise Detection', 'Edge Anomalies', 'Color Consistency', 'Text Region Analysis'].map(f => (
            <span key={f} className={styles.featureTag} style={{ '--tag-color': '#06b6d4' }}>{f}</span>
          ))}
        </div>

        <button
          className={styles.analyzeBtn}
          onClick={handleAnalyze}
          disabled={!file || loading}
          style={{ '--btn-color': '#06b6d4' }}
        >
          {loading ? <><Loader size={16} className={styles.spin} /> Analyzing…</> : <><Play size={16} /> Authenticate Document</>}
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <ResultCard result={result} title="Document Analysis Result" />
        </motion.div>
      )}
    </PageLayout>
  );
}
