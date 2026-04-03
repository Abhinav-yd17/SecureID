import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Loader, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import UploadZone from '../components/UploadZone';
import ResultCard from '../components/ResultCard';
import { analyzeFace } from '../services/api';
import styles from './AnalyzePage.module.css';

export default function FaceIdentity() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFile = (f) => {
    setFile(f);
    setResult(null);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const handleAnalyze = async () => {
    if (!file) return toast.error('Please upload a face image first.');
    setLoading(true);
    try {
      const data = await analyzeFace(file);
      setResult(data);
      toast.success('Face analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      icon={Eye}
      title="Face & Identity Verification"
      subtitle="Detect spoofing attacks, verify liveness, and assess face quality for identity verification systems."
      color="#8b5cf6"
    >
      <div className={styles.panel}>
        <div className={styles.sectionLabel}>Upload Face Image</div>
        <UploadZone
          onFile={handleFile}
          file={file}
          accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }}
          label="Drag & drop face image here"
          hint="JPEG · PNG · WebP — Max 15MB"
        />

        {preview && (
          <div className={styles.previewWrap}>
            <img src={preview} alt="Face preview" className={styles.preview} />
          </div>
        )}

        <div className={styles.features}>
          {['Face Detection', 'Anti-Spoofing', 'Liveness Detection', 'Quality Assessment', 'Symmetry Analysis'].map(f => (
            <span key={f} className={styles.featureTag} style={{ '--tag-color': '#8b5cf6' }}>{f}</span>
          ))}
        </div>

        <button
          className={styles.analyzeBtn}
          onClick={handleAnalyze}
          disabled={!file || loading}
          style={{ '--btn-color': '#8b5cf6' }}
        >
          {loading ? <><Loader size={16} className={styles.spin} /> Analyzing…</> : <><Play size={16} /> Verify Identity</>}
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <ResultCard result={result} />
        </motion.div>
      )}
    </PageLayout>
  );
}
