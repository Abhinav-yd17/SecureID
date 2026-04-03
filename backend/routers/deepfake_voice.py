from fastapi import APIRouter, UploadFile, File, HTTPException
from models.deepfake_voice_model import detector

router = APIRouter()

ALLOWED_TYPES = {"audio/wav", "audio/wave", "audio/x-wav", "audio/mp3", "audio/mpeg",
                 "audio/ogg", "audio/flac", "audio/x-flac", "audio/webm"}
MAX_SIZE = 50 * 1024 * 1024  # 50MB


@router.post("/analyze")
async def analyze_voice(file: UploadFile = File(...)):
    if file.content_type and file.content_type not in ALLOWED_TYPES:
        # Be lenient with content type
        if not any(ext in file.filename.lower() for ext in ['.wav', '.mp3', '.ogg', '.flac', '.webm', '.m4a']):
            raise HTTPException(400, f"Unsupported audio format: {file.content_type}")

    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(413, "File too large (max 50MB)")
    if len(contents) < 1000:
        raise HTTPException(400, "File too small to analyze")

    result = detector.analyze(contents, file.filename)

    if "error" in result:
        raise HTTPException(422, result["error"])

    return {
        "status": "success",
        "filename": file.filename,
        "file_size_bytes": len(contents),
        **result
    }


@router.get("/info")
async def info():
    return {
        "model": "Deepfake Voice Detector",
        "description": "Detects AI-synthesized or voice-cloned audio using spectral analysis",
        "features": ["MFCC analysis", "Pitch consistency", "Spectral bandwidth", "ZCR variation", "Mel spectrogram"],
        "supported_formats": ["WAV", "MP3", "OGG", "FLAC"],
        "max_file_size_mb": 50
    }
