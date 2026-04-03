import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mic, FileText, Fingerprint, Eye, PenTool, ArrowRight, Zap, Lock, BarChart2 } from 'lucide-react';
import styles from './Home.module.css';

const modules = [
  { path: '/deepfake-voice', icon: Mic, label: 'Deepfake Voice', desc: 'Detect AI-cloned or synthesized audio', color: '#6366f1' },
  { path: '/document-auth', icon: FileText, label: 'Document Auth', desc: 'Spot tampered or forged documents', color: '#06b6d4' },
  { path: '/finger-auth', icon: Fingerprint, label: 'Fingerprint Auth', desc: 'Liveness & pattern classification', color: '#10b981' },
  { path: '/face-identity', icon: Eye, label: 'Face & Identity', desc: 'Anti-spoofing & liveness checks', color: '#8b5cf6' },
  { path: '/signature-forgery', icon: PenTool, label: 'Signature Forgery', desc: 'Detect traced or forged signatures', color: '#f59e0b' },
];

const features = [
  { icon: Zap, title: 'Real-Time Analysis', desc: 'Sub-second ML inference for all five modalities.' },
  { icon: Lock, title: 'Privacy-First', desc: 'All processing happens locally — no data leaves your server.' },
  { icon: BarChart2, title: 'Detailed Reports', desc: 'Full breakdown of each decision with confidence scores.' },
];

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <motion.div
          className={styles.heroContent}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className={styles.badge}>
            <Shield size={14} />
            <span>AI-Powered Identity Platform</span>
          </div>
          <h1 className={styles.heroTitle}>
            Multi-Modal<br />
            <span className={styles.heroAccent}>AI Authentication</span>
          </h1>
          <p className={styles.heroDesc}>
            Five powerful ML models — voice, document, fingerprint, face, and signature —
            unified in one platform for comprehensive fraud detection and identity verification.
          </p>
          <div className={styles.heroCtas}>
            <Link to="/dashboard" className={styles.ctaPrimary}>
              Open Dashboard <ArrowRight size={16} />
            </Link>
            <Link to="/deepfake-voice" className={styles.ctaSecondary}>
              Try Now
            </Link>
          </div>
        </motion.div>

        <motion.div
          className={styles.heroVisual}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <div className={styles.orbGrid}>
            {modules.map(({ icon: Icon, color }, i) => (
              <motion.div
                key={i}
                className={styles.orb}
                style={{ '--orb-color': color }}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
              >
                <Icon size={22} style={{ color }} />
              </motion.div>
            ))}
            <div className={styles.orbCenter}>
              <Shield size={30} className={styles.centerIcon} />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Modules grid */}
      <section className={styles.section}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Detection Modules</h2>
          <div className={styles.modulesGrid}>
            {modules.map(({ path, icon: Icon, label, desc, color }, i) => (
              <motion.div
                key={path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Link to={path} className={styles.moduleCard} style={{ '--card-color': color }}>
                  <div className={styles.moduleIcon} style={{ background: `${color}15`, borderColor: `${color}25` }}>
                    <Icon size={22} style={{ color }} />
                  </div>
                  <div className={styles.moduleInfo}>
                    <h3 className={styles.moduleName}>{label}</h3>
                    <p className={styles.moduleDesc}>{desc}</p>
                  </div>
                  <ArrowRight size={16} className={styles.moduleArrow} style={{ color }} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.featuresGrid}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className={styles.featureCard}>
                <div className={styles.featureIcon}><Icon size={20} /></div>
                <h3 className={styles.featureTitle}>{title}</h3>
                <p className={styles.featureDesc}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <Shield size={16} className={styles.footerIcon} />
        <span>SecureID — AI Authentication Platform</span>
      </footer>
    </div>
  );
}
