import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PenTool, Loader, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import PageLayout from '../components/PageLayout';
import UploadZone from '../components/UploadZone';
import ResultCard from '../components/ResultCard';
import { analyzeSignature } from '../services/api';
import styles from './AnalyzePage.module.css';

export default function SignatureForgery() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [enrolledTemplate, setEnrolledTemplate] = useState('');
  const [preview, setPreview] = useState(null);

  const handleFile = (f) => {
    setFile(f);
    setResult(null);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const handleAnalyze = async () => {
    if (!file) return toast.error('Please upload a signature image first.');
    setLoading(true);
    try {
      const data = await analyzeSignature(file, enrolledTemplate || null);
      setResult(data);
      toast.success('Signature analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      icon={PenTool}
      title="Signature Forgery Detection"
      subtitle="Detect forged or traced signatures by analyzing stroke dynamics, tremor patterns, and retrace behavior."
      color="#f59e0b"
    >
      <div className={styles.panel}>
        <div className={styles.sectionLabel}>Upload Signature Image</div>
        <UploadZone
          onFile={handleFile}
          file={file}
          accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.bmp'] }}
          label="Drag & drop signature image here"
          hint="JPEG · PNG · BMP — Max 10MB"
        />

        {preview && (
          <div className={styles.previewWrap}>
            <img src={preview} alt="Signature preview" className={styles.previewSig} />
          </div>
        )}

        <div className={styles.optionalField}>
          <label className={styles.optLabel}>Enrolled Template Hash <span>(optional — for matching)</span></label>
          <input
            type="text"
            className={styles.textInput}
            placeholder="Paste previously returned template_hash here…"
            value={enrolledTemplate}
            onChange={e => setEnrolledTemplate(e.target.value)}
          />
        </div>

        <div className={styles.features}>
          {['Stroke Width Analysis', 'Tremor Detection', 'Retrace Detection', 'Spatial Distribution', 'Template Match'].map(f => (
            <span key={f} className={styles.featureTag} style={{ '--tag-color': '#f59e0b' }}>{f}</span>
          ))}
        </div>

        <button
          className={styles.analyzeBtn}
          onClick={handleAnalyze}
          disabled={!file || loading}
          style={{ '--btn-color': '#f59e0b' }}
        >
          {loading ? <><Loader size={16} className={styles.spin} /> Analyzing…</> : <><Play size={16} /> Detect Forgery</>}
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
