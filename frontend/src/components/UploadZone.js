import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, File, X } from 'lucide-react';
import styles from './UploadZone.module.css';

export default function UploadZone({ onFile, file, accept, label, hint }) {
  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) onFile(accepted[0]);
  }, [onFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1,
    multiple: false,
  });

  return (
    <div className={styles.wrapper}>
      {!file ? (
        <div
          {...getRootProps()}
          className={`${styles.zone} ${isDragActive ? styles.dragging : ''}`}
        >
          <input {...getInputProps()} />
          <motion.div
            className={styles.iconWrap}
            animate={{ y: isDragActive ? -4 : 0 }}
          >
            <Upload size={28} />
          </motion.div>
          <p className={styles.label}>{isDragActive ? 'Drop to analyze' : label}</p>
          <p className={styles.hint}>{hint}</p>
        </div>
      ) : (
        <motion.div
          className={styles.fileCard}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <File size={20} className={styles.fileIcon} />
          <div className={styles.fileInfo}>
            <span className={styles.fileName}>{file.name}</span>
            <span className={styles.fileSize}>{(file.size / 1024).toFixed(1)} KB</span>
          </div>
          <button className={styles.removeBtn} onClick={() => onFile(null)}>
            <X size={16} />
          </button>
        </motion.div>
      )}
    </div>
  );
}
