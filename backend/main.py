from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from routers import (
    deepfake_voice,
    document_auth,
    finger_auth,
    face_identity,
    signature_forgery
)

app = FastAPI(
    title="SecureID - AI Authentication Platform",
    description="Multi-modal AI-powered identity verification and fraud detection system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(deepfake_voice.router, prefix="/api/deepfake-voice", tags=["Deepfake Voice Detection"])
app.include_router(document_auth.router, prefix="/api/document-auth", tags=["Document Authentication"])
app.include_router(finger_auth.router, prefix="/api/finger-auth", tags=["Fingerprint Authentication"])
app.include_router(face_identity.router, prefix="/api/face-identity", tags=["Face & Identity Verification"])
app.include_router(signature_forgery.router, prefix="/api/signature", tags=["Signature Forgery Detection"])

@app.get("/")
async def root():
    return {"message": "SecureID API running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}
