"""
Face & Identity Verification Model
Detects faces, verifies liveness, and checks for spoofing.
"""
import numpy as np
import cv2
from typing import Dict, List, Tuple
import hashlib


class FaceIdentityVerifier:
    """
    Face analysis using:
    - Haar cascade / DNN face detection
    - Anti-spoofing (print/replay attack detection)
    - Facial landmark analysis
    - Liveness detection (texture analysis)
    - Face quality assessment
    - Embedding-based identity matching
    """

    def __init__(self):
        # Load OpenCV DNN face detector
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )

    def detect_faces(self, image: np.ndarray) -> List[Tuple[int, int, int, int]]:
        """Detect face bounding boxes"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60)
        )
        return faces.tolist() if len(faces) > 0 else []

    def detect_eyes(self, face_roi: np.ndarray) -> int:
        """Count detected eyes in face region"""
        gray = cv2.cvtColor(face_roi, cv2.COLOR_BGR2GRAY)
        eyes = self.eye_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5)
        return len(eyes)

    def lbp_texture(self, gray: np.ndarray) -> np.ndarray:
        """Local Binary Pattern for texture analysis"""
        lbp = np.zeros_like(gray)
        for i in range(1, gray.shape[0] - 1):
            for j in range(1, gray.shape[1] - 1):
                center = gray[i, j]
                binary = ''
                for di, dj in [(-1, -1), (-1, 0), (-1, 1), (0, 1),
                               (1, 1), (1, 0), (1, -1), (0, -1)]:
                    binary += '1' if gray[i + di, j + dj] >= center else '0'
                lbp[i, j] = int(binary, 2)
        return lbp

    def anti_spoofing_score(self, face_roi: np.ndarray) -> Tuple[float, str]:
        """
        Detect print/replay attacks using:
        - High-frequency texture (paper lacks micro-textures)
        - Gradient magnitude distribution
        - Color saturation analysis
        """
        if face_roi.size == 0:
            return 0.5, "No face region"

        # Resize for consistency
        roi = cv2.resize(face_roi, (128, 128))
        gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)

        # LBP variance - real faces have more texture variation
        lbp = self.lbp_texture(gray[::4, ::4])  # Downsample for speed
        lbp_var = float(np.var(lbp))
        lbp_score = min(lbp_var / 2000, 1.0)

        # Gradient magnitude - printed images have flatter gradients
        grad_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        grad_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        grad_mag = np.sqrt(grad_x ** 2 + grad_y ** 2)
        grad_std = float(np.std(grad_mag))
        grad_score = min(grad_std / 40, 1.0)

        # Color analysis - printed faces often have shifted colors
        hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
        saturation = hsv[:, :, 1]
        sat_mean = float(np.mean(saturation))
        sat_score = min(sat_mean / 80, 1.0)

        # High-freq noise analysis
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        noise = gray.astype(np.float32) - blurred.astype(np.float32)
        noise_score = min(float(np.std(noise)) / 8, 1.0)

        # Combined liveness
        liveness = (lbp_score * 0.35 + grad_score * 0.25 + sat_score * 0.20 + noise_score * 0.20)
        detail = f"LBP={lbp_score:.2f}, grad={grad_score:.2f}, sat={sat_score:.2f}, noise={noise_score:.2f}"
        return float(liveness), detail

    def face_quality_score(self, face_roi: np.ndarray) -> float:
        """Assess face image quality"""
        if face_roi.size == 0:
            return 0.0

        gray = cv2.cvtColor(face_roi, cv2.COLOR_BGR2GRAY)

        # Sharpness (Laplacian variance)
        lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        sharpness = min(lap_var / 500, 1.0)

        # Brightness
        brightness = float(np.mean(gray)) / 255
        brightness_score = 1.0 - abs(brightness - 0.5) * 2

        # Contrast
        contrast = float(np.std(gray)) / 128
        contrast_score = min(contrast, 1.0)

        return (sharpness * 0.5 + brightness_score * 0.25 + contrast_score * 0.25)

    def symmetry_score(self, face_roi: np.ndarray) -> float:
        """Measure facial symmetry"""
        h, w = face_roi.shape[:2]
        gray = cv2.cvtColor(face_roi, cv2.COLOR_BGR2GRAY)

        left_half = gray[:, :w // 2]
        right_half = gray[:, w // 2:]
        right_flipped = cv2.flip(right_half, 1)

        min_w = min(left_half.shape[1], right_flipped.shape[1])
        diff = np.abs(left_half[:, :min_w].astype(np.float32) - right_flipped[:, :min_w].astype(np.float32))
        symmetry = 1.0 - min(float(np.mean(diff)) / 60, 1.0)
        return float(symmetry)

    def generate_face_embedding(self, face_roi: np.ndarray, face_loc: tuple) -> str:
        """Generate a pseudo-embedding hash for identity matching"""
        resized = cv2.resize(face_roi, (64, 64))
        gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
        flattened = gray.flatten()
        # Use quantized values for stability
        quantized = (flattened // 32) * 32
        template = hashlib.sha256(quantized.tobytes()).hexdigest()[:20]
        return template

    def analyze(self, image_bytes: bytes, filename: str) -> Dict:
        """Main face analysis"""
        try:
            nparr = np.frombuffer(image_bytes, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if image is None:
                return {"error": "Could not decode image"}

            h, w = image.shape[:2]
            faces = self.detect_faces(image)

            if not faces:
                return {
                    "verdict": "NO FACE",
                    "face_count": 0,
                    "message": "No face detected in image",
                    "authenticity_score": 0.0
                }

            if len(faces) > 1:
                return {
                    "verdict": "MULTIPLE FACES",
                    "face_count": len(faces),
                    "message": f"{len(faces)} faces detected — only single-face images accepted",
                    "authenticity_score": 0.0
                }

            x, y, fw, fh = faces[0]
            face_roi = image[y:y + fh, x:x + fw]

            # Run analyses
            liveness, liveness_detail = self.anti_spoofing_score(face_roi)
            quality = self.face_quality_score(face_roi)
            symmetry = self.symmetry_score(face_roi)
            eye_count = self.detect_eyes(face_roi)
            embedding = self.generate_face_embedding(face_roi, faces[0])

            # Face size relative to image
            face_coverage = (fw * fh) / (w * h)

            # Aggregate authenticity
            authenticity = (liveness * 0.45 + quality * 0.30 + symmetry * 0.25)
            authenticity_pct = round(authenticity * 100, 2)

            if authenticity_pct >= 75:
                verdict = "VERIFIED"
                risk = "LOW"
            elif authenticity_pct >= 50:
                verdict = "UNCERTAIN"
                risk = "MEDIUM"
            else:
                verdict = "SPOOFED"
                risk = "HIGH"

            return {
                "verdict": verdict,
                "risk_level": risk,
                "authenticity_score": authenticity_pct,
                "face_count": 1,
                "face_location": {"x": x, "y": y, "width": fw, "height": fh},
                "face_coverage_ratio": round(face_coverage, 3),
                "eyes_detected": eye_count,
                "liveness_score": round(liveness * 100, 2),
                "is_live": liveness > 0.45,
                "quality_score": round(quality * 100, 2),
                "symmetry_score": round(symmetry * 100, 2),
                "face_embedding": embedding,
                "analysis_details": {
                    "liveness_breakdown": liveness_detail,
                    "image_dimensions": {"width": w, "height": h},
                }
            }

        except Exception as e:
            return {"error": f"Face analysis failed: {str(e)}"}


verifier = FaceIdentityVerifier()
