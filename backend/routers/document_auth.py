from fastapi import APIRouter, UploadFile, File, HTTPException
from models.document_auth_model import authenticator

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/tiff", "image/bmp", "image/webp"}
MAX_SIZE = 20 * 1024 * 1024  # 20MB


@router.post("/analyze")
async def analyze_document(file: UploadFile = File(...)):
    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(413, "File too large (max 20MB)")
    if len(contents) < 500:
        raise HTTPException(400, "File too small to analyze")

    result = authenticator.analyze(contents, file.filename)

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
        "model": "Document Authenticator",
        "description": "Detects document tampering using ELA, noise analysis, and edge detection",
        "features": ["Error Level Analysis", "Noise inconsistency", "Edge analysis", "Color consistency", "Text region analysis"],
        "supported_formats": ["JPEG", "PNG", "TIFF", "BMP", "WebP"],
        "max_file_size_mb": 20
    }
