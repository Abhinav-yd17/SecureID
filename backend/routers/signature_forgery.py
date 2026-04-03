from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from models.signature_forgery_model import detector

router = APIRouter()
MAX_SIZE = 10 * 1024 * 1024


@router.post("/analyze")
async def analyze_signature(
    file: UploadFile = File(...),
    enrolled_template: Optional[str] = Form(None)
):
    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(413, "File too large (max 10MB)")
    if len(contents) < 200:
        raise HTTPException(400, "File too small to analyze")

    result = detector.analyze(contents, file.filename, enrolled_template)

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
        "model": "Signature Forgery Detector",
        "description": "Detects forged signatures using stroke analysis, tremor, and retrace detection",
        "features": ["Stroke width analysis", "Tremor detection", "Retrace detection", "Spatial distribution", "Template matching"],
        "supported_formats": ["JPEG", "PNG", "BMP"],
        "max_file_size_mb": 10
    }
