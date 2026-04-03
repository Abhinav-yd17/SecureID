from fastapi import APIRouter, UploadFile, File, HTTPException
from models.face_identity_model import verifier

router = APIRouter()
MAX_SIZE = 15 * 1024 * 1024  # 15MB


@router.post("/analyze")
async def analyze_face(file: UploadFile = File(...)):
    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(413, "File too large (max 15MB)")
    if len(contents) < 500:
        raise HTTPException(400, "File too small to analyze")

    result = verifier.analyze(contents, file.filename)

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
        "model": "Face & Identity Verifier",
        "description": "Detects faces, verifies liveness, and detects spoofing attacks",
        "features": ["Face detection", "Anti-spoofing", "Liveness detection", "Quality assessment", "Symmetry analysis"],
        "supported_formats": ["JPEG", "PNG", "WebP"],
        "max_file_size_mb": 15
    }
