"""
Deepfake Voice Detection Model
Uses spectral analysis and MFCC features to detect AI-generated/cloned audio.
"""
import numpy as np
import librosa
import io
from typing import Tuple, Dict


class DeepfakeVoiceDetector:
    """
    Detects deepfake/synthetic voices using:
    - MFCC (Mel-frequency cepstral coefficients)
    - Spectral features (centroid, rolloff, bandwidth)
    - Pitch consistency analysis
    - Harmonic-to-noise ratio
    - Voice activity detection patterns
    """

    def __init__(self):
        self.sample_rate = 16000
        self.n_mfcc = 40

    def extract_features(self, audio_data: np.ndarray, sr: int) -> Dict:
        # Resample if needed
        if sr != self.sample_rate:
            audio_data = librosa.resample(audio_data, orig_sr=sr, target_sr=self.sample_rate)
            sr = self.sample_rate

        features = {}

        # MFCC features
        mfccs = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=self.n_mfcc)
        features['mfcc_mean'] = np.mean(mfccs, axis=1)
        features['mfcc_std'] = np.std(mfccs, axis=1)
        features['mfcc_delta'] = np.mean(librosa.feature.delta(mfccs), axis=1)

        # Spectral features
        spectral_centroid = librosa.feature.spectral_centroid(y=audio_data, sr=sr)
        features['spectral_centroid_mean'] = float(np.mean(spectral_centroid))
        features['spectral_centroid_std'] = float(np.std(spectral_centroid))

        spectral_rolloff = librosa.feature.spectral_rolloff(y=audio_data, sr=sr)
        features['spectral_rolloff_mean'] = float(np.mean(spectral_rolloff))

        spectral_bandwidth = librosa.feature.spectral_bandwidth(y=audio_data, sr=sr)
        features['spectral_bandwidth_mean'] = float(np.mean(spectral_bandwidth))

        # Zero crossing rate - synthetic voices often differ
        zcr = librosa.feature.zero_crossing_rate(audio_data)
        features['zcr_mean'] = float(np.mean(zcr))
        features['zcr_std'] = float(np.std(zcr))

        # Chroma features
        chroma = librosa.feature.chroma_stft(y=audio_data, sr=sr)
        features['chroma_mean'] = float(np.mean(chroma))

        # RMS energy
        rms = librosa.feature.rms(y=audio_data)
        features['rms_mean'] = float(np.mean(rms))
        features['rms_std'] = float(np.std(rms))

        # Pitch analysis
        try:
            f0, voiced_flag, voiced_probs = librosa.pyin(
                audio_data, fmin=librosa.note_to_hz('C2'),
                fmax=librosa.note_to_hz('C7'), sr=sr
            )
            valid_f0 = f0[~np.isnan(f0)] if f0 is not None else np.array([])
            features['pitch_mean'] = float(np.mean(valid_f0)) if len(valid_f0) > 0 else 0
            features['pitch_std'] = float(np.std(valid_f0)) if len(valid_f0) > 0 else 0
            features['voiced_ratio'] = float(np.mean(voiced_flag)) if voiced_flag is not None else 0
        except Exception:
            features['pitch_mean'] = 0
            features['pitch_std'] = 0
            features['voiced_ratio'] = 0

        # Mel spectrogram statistics
        mel_spec = librosa.feature.melspectrogram(y=audio_data, sr=sr)
        mel_db = librosa.power_to_db(mel_spec, ref=np.max)
        features['mel_mean'] = float(np.mean(mel_db))
        features['mel_std'] = float(np.std(mel_db))

        return features

    def compute_authenticity_score(self, features: Dict) -> Tuple[float, str, Dict]:
        """
        Rule-based scoring simulating a trained classifier.
        Returns (confidence_score, verdict, analysis_details)
        """
        suspicion_score = 0.0
        analysis = {}

        # --- ZCR analysis: synthetic voices tend to have very uniform ZCR ---
        zcr_variation = features.get('zcr_std', 0) / (features.get('zcr_mean', 1e-6) + 1e-6)
        if zcr_variation < 0.15:
            suspicion_score += 0.20
            analysis['zcr'] = "Low zero-crossing variation (possible synthesis artifact)"
        else:
            analysis['zcr'] = "Natural zero-crossing variation detected"

        # --- Spectral bandwidth: TTS often has narrow bandwidth ---
        bw = features.get('spectral_bandwidth_mean', 0)
        if bw < 1500:
            suspicion_score += 0.15
            analysis['bandwidth'] = f"Narrow spectral bandwidth ({bw:.0f} Hz) — possible TTS"
        else:
            analysis['bandwidth'] = f"Normal spectral bandwidth ({bw:.0f} Hz)"

        # --- RMS consistency: deepfake often has very smooth energy ---
        rms_cv = features.get('rms_std', 0) / (features.get('rms_mean', 1e-6) + 1e-6)
        if rms_cv < 0.30:
            suspicion_score += 0.15
            analysis['energy'] = "Unusually uniform energy (synthetic smoothing pattern)"
        else:
            analysis['energy'] = "Normal energy variation"

        # --- MFCC variance: real speech has higher delta variance ---
        mfcc_delta = features.get('mfcc_delta', np.zeros(self.n_mfcc))
        delta_var = float(np.var(mfcc_delta))
        if delta_var < 2.0:
            suspicion_score += 0.20
            analysis['mfcc'] = f"Low MFCC delta variance ({delta_var:.3f}) — atypical for natural speech"
        else:
            analysis['mfcc'] = f"Normal MFCC delta variance ({delta_var:.3f})"

        # --- Pitch naturalness ---
        pitch_std = features.get('pitch_std', 0)
        voiced_ratio = features.get('voiced_ratio', 0)
        if pitch_std < 10 and voiced_ratio > 0.3:
            suspicion_score += 0.15
            analysis['pitch'] = f"Monotone pitch pattern (std={pitch_std:.1f} Hz) — deepfake indicator"
        elif pitch_std > 80:
            suspicion_score += 0.10
            analysis['pitch'] = f"Erratic pitch (std={pitch_std:.1f} Hz) — possible splicing"
        else:
            analysis['pitch'] = f"Normal pitch variation (std={pitch_std:.1f} Hz)"

        # --- Mel spectrogram distribution ---
        mel_std = features.get('mel_std', 0)
        if mel_std < 12:
            suspicion_score += 0.15
            analysis['mel'] = "Compressed mel spectrogram dynamic range"
        else:
            analysis['mel'] = "Normal mel spectrogram distribution"

        # Clamp score
        suspicion_score = min(suspicion_score, 1.0)
        authenticity = 1.0 - suspicion_score

        if authenticity >= 0.75:
            verdict = "AUTHENTIC"
        elif authenticity >= 0.50:
            verdict = "SUSPICIOUS"
        else:
            verdict = "DEEPFAKE"

        return round(authenticity * 100, 2), verdict, analysis

    def analyze(self, audio_bytes: bytes, filename: str) -> Dict:
        """Main analysis entry point"""
        try:
            audio_io = io.BytesIO(audio_bytes)
            audio_data, sr = librosa.load(audio_io, sr=None, mono=True)

            duration = len(audio_data) / sr
            if duration < 0.5:
                return {"error": "Audio too short (min 0.5 seconds required)"}

            features = self.extract_features(audio_data, sr)
            confidence, verdict, analysis = self.compute_authenticity_score(features)

            return {
                "verdict": verdict,
                "authenticity_score": confidence,
                "duration_seconds": round(duration, 2),
                "sample_rate": sr,
                "analysis_details": analysis,
                "spectral_features": {
                    "centroid": round(features.get('spectral_centroid_mean', 0), 2),
                    "bandwidth": round(features.get('spectral_bandwidth_mean', 0), 2),
                    "rolloff": round(features.get('spectral_rolloff_mean', 0), 2),
                },
                "voice_features": {
                    "pitch_mean_hz": round(features.get('pitch_mean', 0), 2),
                    "pitch_std_hz": round(features.get('pitch_std', 0), 2),
                    "voiced_ratio": round(features.get('voiced_ratio', 0), 3),
                    "zcr_mean": round(features.get('zcr_mean', 0), 5),
                },
            }
        except Exception as e:
            return {"error": f"Analysis failed: {str(e)}"}


detector = DeepfakeVoiceDetector()
