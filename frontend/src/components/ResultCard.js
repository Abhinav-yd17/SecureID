import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, Cell } from 'recharts';
import styles from './ResultCard.module.css';

const verdictConfig = {
  AUTHENTIC: { color: '#10b981', icon: CheckCircle, label: 'Authentic' },
  GENUINE: { color: '#10b981', icon: CheckCircle, label: 'Genuine' },
  VERIFIED: { color: '#10b981', icon: CheckCircle, label: 'Verified' },
  'HIGH QUALITY': { color: '#10b981', icon: CheckCircle, label: 'High Quality' },
  ACCEPTABLE: { color: '#f59e0b', icon: AlertTriangle, label: 'Acceptable' },
  SUSPICIOUS: { color: '#f59e0b', icon: AlertTriangle, label: 'Suspicious' },
  UNCERTAIN: { color: '#f59e0b', icon: AlertTriangle, label: 'Uncertain' },
  'LOW QUALITY': { color: '#f59e0b', icon: AlertTriangle, label: 'Low Quality' },
  DEEPFAKE: { color: '#ef4444', icon: XCircle, label: 'Deepfake' },
  TAMPERED: { color: '#ef4444', icon: XCircle, label: 'Tampered' },
  FORGED: { color: '#ef4444', icon: XCircle, label: 'Forged' },
  SPOOFED: { color: '#ef4444', icon: XCircle, label: 'Spoofed' },
  'NO FACE': { color: '#ef4444', icon: XCircle, label: 'No Face' },
  'MULTIPLE FACES': { color: '#f59e0b', icon: AlertTriangle, label: 'Multiple Faces' },
};

function ScoreGauge({ score, color }) {
  const data = [{ value: score }, { value: 100 - score }];
  return (
    <div className={styles.gaugeWrap}>
      <ResponsiveContainer width={120} height={120}>
        <RadialBarChart cx="50%" cy="50%" innerRadius={36} outerRadius={52} startAngle={180} endAngle={-180} data={data}>
          <RadialBar dataKey="value" cornerRadius={6} background={{ fill: 'rgba(255,255,255,0.04)' }}>
            <Cell fill={color} />
            <Cell fill="transparent" />
          </RadialBar>
        </RadialBarChart>
      </ResponsiveContainer>
      <div className={styles.gaugeCenter}>
        <span className={styles.gaugeScore} style={{ color }}>{score.toFixed(0)}</span>
        <span className={styles.gaugeLabel}>%</span>
      </div>
    </div>
  );
}

export default function ResultCard({ result, title }) {
  const [expanded, setExpanded] = React.useState(false);

  const verdict = result.verdict || 'UNCERTAIN';
  const config = verdictConfig[verdict] || { color: '#94a3b8', icon: AlertTriangle, label: verdict };
  const VerdictIcon = config.icon;
  const score = result.authenticity_score ?? result.quality_score ?? 50;

  const breakdown = result.analysis_breakdown || result.analysis_details || null;
  const hasBreakdown = breakdown && typeof breakdown === 'object';

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ '--verdict-color': config.color }}
    >
      {/* Top banner */}
      <div className={styles.banner} style={{ background: `${config.color}14`, borderColor: `${config.color}30` }}>
        <VerdictIcon size={18} style={{ color: config.color }} />
        <span className={styles.verdictText} style={{ color: config.color }}>{config.label}</span>
        {result.risk_level && (
          <span className={styles.riskBadge} style={{ background: `${config.color}20`, color: config.color }}>
            {result.risk_level} RISK
          </span>
        )}
      </div>

      <div className={styles.body}>
        <ScoreGauge score={score} color={config.color} />

        <div className={styles.metrics}>
          {Object.entries(result)
            .filter(([k]) => !['verdict', 'risk_level', 'status', 'filename', 'file_size_bytes',
              'analysis_breakdown', 'analysis_details', 'face_location', 'spectral_features',
              'voice_features', 'match_result'].includes(k))
            .slice(0, 8)
            .map(([key, val]) => {
              if (typeof val === 'object' || typeof val === 'undefined') return null;
              const displayKey = key.replace(/_/g, ' ');
              const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') :
                typeof val === 'number' ? val.toFixed(2) : String(val);
              return (
                <div key={key} className={styles.metric}>
                  <span className={styles.metricKey}>{displayKey}</span>
                  <span className={styles.metricVal}>{displayVal}</span>
                </div>
              );
            })}
        </div>
      </div>

      {/* Nested objects */}
      {result.spectral_features && (
        <div className={styles.subSection}>
          <p className={styles.subTitle}>Spectral Features</p>
          <div className={styles.subGrid}>
            {Object.entries(result.spectral_features).map(([k, v]) => (
              <div key={k} className={styles.subItem}>
                <span className={styles.subKey}>{k.replace(/_/g, ' ')}</span>
                <span className={styles.subVal}>{typeof v === 'number' ? v.toFixed(1) : v} Hz</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.voice_features && (
        <div className={styles.subSection}>
          <p className={styles.subTitle}>Voice Features</p>
          <div className={styles.subGrid}>
            {Object.entries(result.voice_features).map(([k, v]) => (
              <div key={k} className={styles.subItem}>
                <span className={styles.subKey}>{k.replace(/_/g, ' ')}</span>
                <span className={styles.subVal}>{typeof v === 'number' ? v.toFixed(3) : v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.match_result && (
        <div className={styles.subSection}>
          <p className={styles.subTitle}>Template Match</p>
          <div className={styles.subGrid}>
            <div className={styles.subItem}>
              <span className={styles.subKey}>matched</span>
              <span className={styles.subVal} style={{ color: result.match_result.matched ? '#10b981' : '#ef4444' }}>
                {result.match_result.matched ? 'YES' : 'NO'}
              </span>
            </div>
            <div className={styles.subItem}>
              <span className={styles.subKey}>similarity</span>
              <span className={styles.subVal}>{result.match_result.similarity?.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Expandable breakdown */}
      {hasBreakdown && (
        <>
          <button className={styles.expandBtn} onClick={() => setExpanded(!expanded)}>
            Analysis Breakdown
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {expanded && (
            <motion.div
              className={styles.breakdown}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {Object.entries(breakdown).map(([key, val]) => (
                <div key={key} className={styles.breakdownItem}>
                  <div className={styles.breakdownHeader}>
                    <span className={styles.breakdownKey}>{key.replace(/_/g, ' ')}</span>
                    {val?.score !== undefined && (
                      <div className={styles.breakdownBar}>
                        <div
                          className={styles.breakdownFill}
                          style={{
                            width: `${val.score}%`,
                            background: val.score > 50 ? '#ef4444' : '#10b981',
                          }}
                        />
                        <span className={styles.breakdownScore}>{val.score?.toFixed(1)}%</span>
                      </div>
                    )}
                  </div>
                  {val?.detail && <p className={styles.breakdownDetail}>{val.detail}</p>}
                  {typeof val === 'string' && <p className={styles.breakdownDetail}>{val}</p>}
                </div>
              ))}
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}
