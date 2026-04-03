import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Mic, FileText, Fingerprint, Eye, PenTool, Activity, CheckCircle, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import styles from './Dashboard.module.css';

const COLORS = { AUTHENTIC: '#10b981', GENUINE: '#10b981', VERIFIED: '#10b981', 'HIGH QUALITY': '#10b981', DEEPFAKE: '#ef4444', TAMPERED: '#ef4444', FORGED: '#ef4444', SPOOFED: '#ef4444', SUSPICIOUS: '#f59e0b', UNCERTAIN: '#f59e0b' };

const MODULES = [
  { key: 'voice', path: '/deepfake-voice', icon: Mic, label: 'Voice', color: '#6366f1' },
  { key: 'document', path: '/document-auth', icon: FileText, label: 'Document', color: '#06b6d4' },
  { key: 'finger', path: '/finger-auth', icon: Fingerprint, label: 'Fingerprint', color: '#10b981' },
  { key: 'face', path: '/face-identity', icon: Eye, label: 'Face', color: '#8b5cf6' },
  { key: 'signature', path: '/signature-forgery', icon: PenTool, label: 'Signature', color: '#f59e0b' },
];

// Session-local result store
const HISTORY_KEY = 'secureid_session_results';

function getHistory() {
  try { return JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]'); }
  catch { return []; }
}

export function saveResult(module, result) {
  const history = getHistory();
  history.unshift({ module, result, time: new Date().toISOString() });
  sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
}

export default function Dashboard() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
    const interval = setInterval(() => setHistory(getHistory()), 2000);
    return () => clearInterval(interval);
  }, []);

  const stats = MODULES.map(m => {
    const items = history.filter(h => h.module === m.key);
    const authentic = items.filter(h => ['AUTHENTIC', 'GENUINE', 'VERIFIED', 'HIGH QUALITY'].includes(h.result?.verdict)).length;
    const suspicious = items.filter(h => ['SUSPICIOUS', 'UNCERTAIN', 'ACCEPTABLE'].includes(h.result?.verdict)).length;
    const fake = items.filter(h => ['DEEPFAKE', 'TAMPERED', 'FORGED', 'SPOOFED'].includes(h.result?.verdict)).length;
    return { ...m, total: items.length, authentic, suspicious, fake };
  });

  const totalScans = history.length;
  const authCount = history.filter(h => ['AUTHENTIC', 'GENUINE', 'VERIFIED', 'HIGH QUALITY'].includes(h.result?.verdict)).length;
  const fakeCount = history.filter(h => ['DEEPFAKE', 'TAMPERED', 'FORGED', 'SPOOFED'].includes(h.result?.verdict)).length;

  const barData = stats.map(s => ({ name: s.label, Authentic: s.authentic, Suspicious: s.suspicious, Fake: s.fake }));

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <motion.div className={styles.header} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <h1 className={styles.title}>Dashboard</h1>
            <p className={styles.subtitle}>Session-level analytics across all five detection modules</p>
          </div>
          <div className={styles.liveDot}>
            <span className={styles.dot} />
            LIVE
          </div>
        </motion.div>

        {/* Summary cards */}
        <div className={styles.summaryGrid}>
          {[
            { label: 'Total Scans', value: totalScans, icon: Activity, color: '#6366f1' },
            { label: 'Authentic / Genuine', value: authCount, icon: CheckCircle, color: '#10b981' },
            { label: 'Suspicious', value: totalScans - authCount - fakeCount, icon: AlertTriangle, color: '#f59e0b' },
            { label: 'Fake / Forged', value: fakeCount, icon: XCircle, color: '#ef4444' },
          ].map(({ label, value, icon: Icon, color }) => (
            <motion.div key={label} className={styles.summaryCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className={styles.summaryIcon} style={{ background: `${color}15`, color }}>
                <Icon size={18} />
              </div>
              <div>
                <div className={styles.summaryValue} style={{ color }}>{value}</div>
                <div className={styles.summaryLabel}>{label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bar chart */}
        {totalScans > 0 && (
          <div className={styles.chartCard}>
            <h3 className={styles.cardTitle}>Results by Module</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#10101e', border: '1px solid #1e1e3a', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Bar dataKey="Authentic" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Suspicious" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Fake" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Module cards */}
        <div className={styles.modulesGrid}>
          {stats.map(({ path, icon: Icon, label, color, total, authentic, suspicious, fake }) => (
            <Link to={path} key={label} className={styles.moduleCard} style={{ '--c': color }}>
              <div className={styles.moduleHeader}>
                <div className={styles.moduleIcon} style={{ background: `${color}15`, color }}>
                  <Icon size={20} />
                </div>
                <div>
                  <div className={styles.moduleName}>{label}</div>
                  <div className={styles.moduleTotal}>{total} scans</div>
                </div>
                <ArrowRight size={14} className={styles.arrow} />
              </div>
              <div className={styles.moduleStats}>
                <span style={{ color: '#10b981' }}>{authentic} ok</span>
                <span style={{ color: '#f59e0b' }}>{suspicious} suspicious</span>
                <span style={{ color: '#ef4444' }}>{fake} fake</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent history */}
        {history.length > 0 && (
          <div className={styles.historyCard}>
            <h3 className={styles.cardTitle}>Recent Scans</h3>
            <div className={styles.historyList}>
              {history.slice(0, 10).map((item, i) => {
                const color = COLORS[item.result?.verdict] || '#94a3b8';
                const mod = MODULES.find(m => m.key === item.module);
                const Icon = mod?.icon || Activity;
                return (
                  <div key={i} className={styles.historyItem}>
                    <Icon size={14} style={{ color: mod?.color || '#94a3b8' }} />
                    <span className={styles.historyModule}>{mod?.label || item.module}</span>
                    <span className={styles.historyVerdict} style={{ color }}>{item.result?.verdict}</span>
                    <span className={styles.historyScore}>{(item.result?.authenticity_score ?? item.result?.quality_score ?? '—').toString().slice(0, 5)}%</span>
                    <span className={styles.historyTime}>{new Date(item.time).toLocaleTimeString()}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {totalScans === 0 && (
          <div className={styles.empty}>
            <Activity size={32} className={styles.emptyIcon} />
            <p>No scans yet in this session. Run an analysis to see results here.</p>
            <Link to="/deepfake-voice" className={styles.emptyLink}>Start with Voice Detection →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
