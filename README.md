# SecureID — AI-Powered Multi-Modal Authentication Platform

A full-stack machine learning project featuring **5 AI detection modules** for identity verification and fraud detection.

---

## 🧠 ML Modules

| Module | Technique | Input |
|---|---|---|
| **Deepfake Voice Detection** | MFCC, pitch analysis, spectral features | Audio (WAV/MP3/OGG/FLAC) |
| **Document Authentication** | ELA, noise inconsistency, edge analysis | Image (JPEG/PNG/TIFF) |
| **Fingerprint Authentication** | Minutiae extraction, ridge frequency, LBP | Image (JPEG/PNG/BMP) |
| **Face & Identity Verification** | Anti-spoofing, liveness, quality | Image (JPEG/PNG/WebP) |
| **Signature Forgery Detection** | Stroke width, tremor, retrace detection | Image (JPEG/PNG/BMP) |

---

## 🗂 Project Structure

```
secureid/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   ├── deepfake_voice_model.py
│   │   ├── document_auth_model.py
│   │   ├── finger_auth_model.py
│   │   ├── face_identity_model.py
│   │   └── signature_forgery_model.py
│   └── routers/
│       ├── deepfake_voice.py
│       ├── document_auth.py
│       ├── finger_auth.py
│       ├── face_identity.py
│       └── signature_forgery.py
│
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── services/api.js
        ├── components/
        │   ├── Navbar.js / .module.css
        │   ├── UploadZone.js / .module.css
        │   ├── ResultCard.js / .module.css
        │   └── PageLayout.js / .module.css
        └── pages/
            ├── Home.js / .module.css
            ├── Dashboard.js / .module.css
            ├── DeepfakeVoice.js
            ├── DocumentAuth.js
            ├── FingerAuth.js
            ├── FaceIdentity.js
            ├── SignatureForgery.js
            └── AnalyzePage.module.css
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.9+ 
- Node.js 18+
- pip

---

### Backend Setup

```bash
cd secureid/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env file
cp .env.example .env

# Start server
uvicorn main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**  
API docs: **http://localhost:8000/docs**

> **Note:** First run may take a few minutes to install `librosa`, `opencv-python-headless`, and `torch`. For faster installs on CPU-only machines, you can replace `torch==2.2.0` with `torch==2.2.0+cpu` using the PyTorch CPU wheel.

---

### Frontend Setup

```bash
cd secureid/frontend

# Install dependencies
npm install

# Start dev server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🔌 API Endpoints

All endpoints accept `multipart/form-data` with a `file` field.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/deepfake-voice/analyze` | Analyze audio for deepfake |
| `POST` | `/api/document-auth/analyze` | Authenticate document |
| `POST` | `/api/finger-auth/analyze` | Analyze fingerprint |
| `POST` | `/api/face-identity/analyze` | Verify face identity |
| `POST` | `/api/signature/analyze` | Detect signature forgery |
| `GET` | `/api/*/info` | Model information |
| `GET` | `/health` | API health check |
| `GET` | `/docs` | Swagger UI |

### Example API call (curl)

```bash
curl -X POST http://localhost:8000/api/deepfake-voice/analyze \
  -F "file=@sample.wav"
```

### Example Response

```json
{
  "status": "success",
  "filename": "sample.wav",
  "verdict": "AUTHENTIC",
  "authenticity_score": 84.5,
  "duration_seconds": 3.2,
  "spectral_features": {
    "centroid": 2450.3,
    "bandwidth": 2100.7,
    "rolloff": 4800.2
  },
  "voice_features": {
    "pitch_mean_hz": 180.5,
    "pitch_std_hz": 35.2,
    "voiced_ratio": 0.72,
    "zcr_mean": 0.04812
  },
  "analysis_details": { ... }
}
```

---

## 🧪 Testing the Models

### Test with sample files

You can test any module using the Swagger UI at `http://localhost:8000/docs` — each endpoint has a "Try it out" button where you can upload files directly.

### Fingerprint & Signature template matching

1. Upload a fingerprint/signature image — note the returned `template_hash`
2. Upload another image and paste the `template_hash` into the `enrolled_template` field
3. The response will include a `match_result` with similarity score

---

## 🔧 Configuration

### Environment Variables (backend/.env)

| Variable | Default | Description |
|---|---|---|
| `APP_ENV` | `development` | Environment mode |
| `SECRET_KEY` | `change-me` | JWT/security key |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | CORS allowed origins |
| `MAX_UPLOAD_SIZE_MB` | `50` | Max upload size |

### Frontend API URL

Create `frontend/.env` to override the API URL:
```
REACT_APP_API_URL=http://localhost:8000
```

---

## 🚀 Production Deployment

### Backend (Docker)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Frontend (Build)

```bash
cd frontend
npm run build
# Serve the build/ folder with nginx or any static host
```

---

## 📦 Key Dependencies

### Backend
- **FastAPI** — REST API framework
- **librosa** — Audio feature extraction
- **OpenCV** — Computer vision / image processing
- **scikit-learn** — ML utilities
- **Pillow** — Image manipulation
- **uvicorn** — ASGI server

### Frontend
- **React 18** — UI framework
- **React Router v6** — Client-side routing
- **Framer Motion** — Animations
- **Recharts** — Data visualization
- **React Dropzone** — File upload UX
- **Axios** — HTTP client
- **Lucide React** — Icons

---

## 📝 Notes

- All ML models run **inference-only** using classical signal processing + feature engineering. No GPU required.
- For production use, replace the rule-based classifiers with trained neural networks (e.g., fine-tuned Wav2Vec2 for voice, EfficientNet for image tasks).
- The fingerprint and signature modules support **enrollment + matching** via `template_hash`.
- Dashboard analytics are stored in `sessionStorage` (cleared on tab close).

---

## 📄 License

MIT License — free to use, modify, and distribute.
