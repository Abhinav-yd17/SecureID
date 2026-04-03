import React from 'react';
import { motion } from 'framer-motion';
import styles from './PageLayout.module.css';

export default function PageLayout({ icon: Icon, title, subtitle, color = '#6366f1', children }) {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className={styles.iconWrap} style={{ background: `${color}15`, borderColor: `${color}30` }}>
            <Icon size={28} style={{ color }} />
          </div>
          <div>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>
        </motion.div>
        {children}
      </div>
    </div>
  );
}
