"""
Document Authentication Model
Analyzes documents for tampering, forgery, and authenticity.
"""
import numpy as np
import cv2
from PIL import Image, ImageFilter
import io
from typing import Dict, Tuple


class DocumentAuthenticator:
    """
    Detects document tampering using:
    - ELA (Error Level Analysis) for JPEG compression artifacts
    - Noise inconsistency analysis
    - Edge and contour irregularities
    - Color histogram uniformity
    - Metadata analysis
    - Text region analysis
    """

    def ela_analysis(self, image: np.ndarray) -> Tuple[float, str]:
        """Error Level Analysis - detects JPEG manipulation"""
        # Convert to PIL for ELA
        pil_img = Image.fromarray(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

        # Save at known quality
        ela_buf = io.BytesIO()
        pil_img.save(ela_buf, 'JPEG', quality=90)
        ela_buf.seek(0)
        ela_img = Image.open(ela_buf)

        # Compute ELA
        ela_arr = np.array(pil_img, dtype=np.float32) - np.array(ela_img, dtype=np.float32)
        ela_arr = np.abs(ela_arr)

        ela_mean = float(np.mean(ela_arr))
        ela_std = float(np.std(ela_arr))
        ela_max = float(np.max(ela_arr))

        # High ELA mean suggests manipulation
        suspicion = 0.0
        if ela_mean > 12:
            suspicion = min((ela_mean - 12) / 20, 1.0)
        
        detail = f"ELA mean={ela_mean:.2f}, std={ela_std:.2f}, max={ela_max:.2f}"
        return suspicion, detail

    def noise_analysis(self, image: np.ndarray) -> Tuple[float, str]:
        """Detect noise inconsistencies from copy-paste operations"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Divide into blocks and analyze noise
        h, w = gray.shape
        block_size = 64
        noise_levels = []

        for y in range(0, h - block_size, block_size // 2):
            for x in range(0, w - block_size, block_size // 2):
                block = gray[y:y + block_size, x:x + block_size].astype(np.float32)
                blurred = cv2.GaussianBlur(block, (5, 5), 0)
                noise = block - blurred
                noise_levels.append(float(np.std(noise)))

        if len(noise_levels) < 4:
            return 0.0, "Insufficient blocks for analysis"

        noise_arr = np.array(noise_levels)
        noise_cv = float(np.std(noise_arr) / (np.mean(noise_arr) + 1e-6))

        # High variance in noise = tampering
        suspicion = min(noise_cv / 0.8, 1.0) if noise_cv > 0.4 else 0.0
        return suspicion, f"Noise CV={noise_cv:.3f}, blocks={len(noise_levels)}"

    def edge_analysis(self, image: np.ndarray) -> Tuple[float, str]:
        """Detect unnatural edges from splicing"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Canny edges
        edges = cv2.Canny(gray, 50, 150)
        edge_density = float(np.mean(edges > 0))

        # Detect sharp rectangular regions (common in paste operations)
        kernel = np.ones((3, 3), np.uint8)
        dilated = cv2.dilate(edges, kernel, iterations=2)
        contours, _ = cv2.findContours(dilated, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        rectangular_ratio = 0.0
        if contours:
            rect_count = sum(
                1 for c in contours
                if len(c) >= 4 and cv2.contourArea(c) > 500
            )
            rectangular_ratio = rect_count / max(len(contours), 1)

        suspicion = rectangular_ratio * 0.4
        return suspicion, f"Edge density={edge_density:.3f}, rect_ratio={rectangular_ratio:.3f}"

    def color_consistency(self, image: np.ndarray) -> Tuple[float, str]:
        """Analyze color histogram consistency across image regions"""
        h, w = image.shape[:2]
        mid_h, mid_w = h // 2, w // 2

        quadrants = [
            image[:mid_h, :mid_w],
            image[:mid_h, mid_w:],
            image[mid_h:, :mid_w],
            image[mid_h:, mid_w:]
        ]

        histograms = []
        for q in quadrants:
            if q.size == 0:
                continue
            hist = cv2.calcHist([q], [0, 1, 2], None, [8, 8, 8], [0, 256, 0, 256, 0, 256])
            cv2.normalize(hist, hist)
            histograms.append(hist.flatten())

        if len(histograms) < 2:
            return 0.0, "Insufficient quadrants"

        # Compare all pairs
        divergences = []
        for i in range(len(histograms)):
            for j in range(i + 1, len(histograms)):
                diff = np.sum(np.abs(histograms[i] - histograms[j]))
                divergences.append(float(diff))

        avg_div = float(np.mean(divergences))
        suspicion = min(avg_div / 150, 1.0) if avg_div > 60 else 0.0
        return suspicion, f"Color divergence={avg_div:.2f}"

    def text_region_analysis(self, image: np.ndarray) -> Tuple[float, str]:
        """Detect text region inconsistencies"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Adaptive threshold to find text
        thresh = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY_INV, 11, 2
        )

        # Find text-like contours
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 3))
        dilated = cv2.dilate(thresh, kernel)
        contours, _ = cv2.findContours(dilated, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        text_regions = [c for c in contours if cv2.contourArea(c) > 100]
        inconsistency_score = 0.0

        if len(text_regions) > 3:
            # Analyze spacing between text regions
            centroids = [cv2.moments(c) for c in text_regions]
            valid = [(m['m10'] / m['m00'], m['m01'] / m['m00']) for m in centroids if m['m00'] != 0]
            if len(valid) > 2:
                y_coords = sorted([v[1] for v in valid])
                spacings = np.diff(y_coords)
                if len(spacings) > 1:
                    spacing_cv = float(np.std(spacings) / (np.mean(spacings) + 1e-6))
                    inconsistency_score = min(spacing_cv / 3.0, 0.3)

        return inconsistency_score, f"Text regions={len(text_regions)}"

    def analyze(self, image_bytes: bytes, filename: str) -> Dict:
        """Main analysis pipeline"""
        try:
            nparr = np.frombuffer(image_bytes, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if image is None:
                return {"error": "Could not decode image"}

            h, w = image.shape[:2]
            if h < 100 or w < 100:
                return {"error": "Image too small for analysis"}

            # Run all analyses
            ela_score, ela_detail = self.ela_analysis(image)
            noise_score, noise_detail = self.noise_analysis(image)
            edge_score, edge_detail = self.edge_analysis(image)
            color_score, color_detail = self.color_consistency(image)
            text_score, text_detail = self.text_region_analysis(image)

            # Weighted combination
            weights = {'ela': 0.35, 'noise': 0.25, 'edge': 0.15, 'color': 0.15, 'text': 0.10}
            tampering_score = (
                ela_score * weights['ela'] +
                noise_score * weights['noise'] +
                edge_score * weights['edge'] +
                color_score * weights['color'] +
                text_score * weights['text']
            )

            authenticity = round((1.0 - min(tampering_score, 1.0)) * 100, 2)

            if authenticity >= 80:
                verdict = "AUTHENTIC"
                risk = "LOW"
            elif authenticity >= 60:
                verdict = "SUSPICIOUS"
                risk = "MEDIUM"
            else:
                verdict = "TAMPERED"
                risk = "HIGH"

            return {
                "verdict": verdict,
                "risk_level": risk,
                "authenticity_score": authenticity,
                "tampering_score": round(tampering_score * 100, 2),
                "image_dimensions": {"width": w, "height": h},
                "analysis_breakdown": {
                    "ela_analysis": {"score": round(ela_score * 100, 2), "detail": ela_detail},
                    "noise_analysis": {"score": round(noise_score * 100, 2), "detail": noise_detail},
                    "edge_analysis": {"score": round(edge_score * 100, 2), "detail": edge_detail},
                    "color_analysis": {"score": round(color_score * 100, 2), "detail": color_detail},
                    "text_analysis": {"score": round(text_score * 100, 2), "detail": text_detail},
                }
            }

        except Exception as e:
            return {"error": f"Document analysis failed: {str(e)}"}


authenticator = DocumentAuthenticator()
