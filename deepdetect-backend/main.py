"""
DeepDetect - FastAPI Backend
Model: EfficientNet-B0 (weights-only saved)
Endpoints: POST /api/predict, GET /api/health
Port: 8080
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import torch
import torch.nn as nn
import torchvision.transforms as transforms
import torchvision.models as models
from PIL import Image
import cv2
import numpy as np
import io
import tempfile
import os
import logging

# ── Logging ────────────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(title="DeepDetect API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (React Native + web)
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Config ─────────────────────────────────────────────────────────────────────
MODEL_PATH = "best_model.pth"   # 👈 Place best_model.pth in the same folder as this file
NUM_CLASSES = 2                  # real, fake
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
VIDEO_SAMPLE_FRAMES = 15         # number of frames to sample from video

logger.info(f"Using device: {DEVICE}")

# ── Load Model ─────────────────────────────────────────────────────────────────
def load_model():
    """Load EfficientNet-B0 with trained weights."""
    # Build EfficientNet-B0 architecture
    model = models.efficientnet_b0(weights=None)

    # Replace classifier head to match your training (2 output classes)
    in_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(in_features, NUM_CLASSES)

    # Load your trained weights
    state_dict = torch.load(MODEL_PATH, map_location=DEVICE)
    model.load_state_dict(state_dict)

    model.to(DEVICE)
    model.eval()
    logger.info("✅ Model loaded successfully!")
    return model

try:
    model = load_model()
except Exception as e:
    logger.error(f"❌ Failed to load model: {e}")
    model = None

# ── Preprocessing ──────────────────────────────────────────────────────────────
# Standard ImageNet normalization (used during EfficientNet training)
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])

# ── Inference Helpers ──────────────────────────────────────────────────────────
def predict_single_image(pil_image: Image.Image) -> dict:
    """Run inference on a single PIL image. Returns probabilities for real and fake."""
    tensor = transform(pil_image).unsqueeze(0).to(DEVICE)
    with torch.no_grad():
        output = model(tensor)
        probs = torch.softmax(output, dim=1)[0]
        real_prob = probs[0].item()   # index 0 = real
        fake_prob = probs[1].item()   # index 1 = fake
    return {"real": real_prob, "fake": fake_prob}


def predict_image_file(image_bytes: bytes) -> dict:
    """Predict from raw image bytes."""
    pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    probs = predict_single_image(pil_image)

    # Determine final label
    if probs["fake"] >= 0.5:
        prediction = "fake"
        confidence = probs["fake"]
    else:
        prediction = "real"
        confidence = probs["real"]

    return {
        "success": True,
        "data": {
            "prediction": prediction,
            "confidence": round(confidence, 4),
            "class_probabilities": {
                "real": round(probs["real"], 4),
                "fake": round(probs["fake"], 4),
            }
        }
    }


def predict_video_file(video_path: str) -> dict:
    """Sample frames from video and average predictions."""
    cap = cv2.VideoCapture(video_path)

    if not cap.isOpened():
        raise ValueError("Could not open video file")

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if total_frames == 0:
        raise ValueError("Video has no frames")

    # Sample evenly spaced frames
    frame_indices = np.linspace(0, total_frames - 1, min(VIDEO_SAMPLE_FRAMES, total_frames), dtype=int)

    real_scores = []
    fake_scores = []

    for idx in frame_indices:
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        ret, frame = cap.read()
        if not ret:
            continue
        pil = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        probs = predict_single_image(pil)
        real_scores.append(probs["real"])
        fake_scores.append(probs["fake"])

    cap.release()

    if not fake_scores:
        raise ValueError("Could not extract any frames from video")

    avg_real = float(np.mean(real_scores))
    avg_fake = float(np.mean(fake_scores))

    if avg_fake >= 0.5:
        prediction = "fake"
        confidence = avg_fake
    else:
        prediction = "real"
        confidence = avg_real

    return {
        "success": True,
        "data": {
            "prediction": prediction,
            "confidence": round(confidence, 4),
            "class_probabilities": {
                "real": round(avg_real, 4),
                "fake": round(avg_fake, 4),
            }
        }
    }

# ── Routes ─────────────────────────────────────────────────────────────────────
@app.get("/api/health")
def health_check():
    """Health check endpoint — your app calls this to verify backend is running."""
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "device": str(DEVICE),
    }


@app.post("/api/predict")
async def predict(file: UploadFile = File(...)):
    """
    Main prediction endpoint.
    Accepts both image (JPEG/PNG) and video (MP4/MOV) files.
    Returns: prediction (real/fake), confidence, class_probabilities
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Check server logs.")

    content_type = file.content_type or ""
    filename = file.filename or ""

    logger.info(f"Received file: {filename} | type: {content_type}")

    # ── Image ──
    if content_type.startswith("image/") or filename.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
        try:
            image_bytes = await file.read()
            result = predict_image_file(image_bytes)
            logger.info(f"Image result: {result['data']['prediction']} ({result['data']['confidence']:.2%})")
            return result
        except Exception as e:
            logger.error(f"Image prediction error: {e}")
            raise HTTPException(status_code=400, detail=f"Image processing failed: {str(e)}")

    # ── Video ──
    elif content_type.startswith("video/") or filename.lower().endswith((".mp4", ".mov", ".avi", ".mkv")):
        suffix = os.path.splitext(filename)[-1] or ".mp4"
        tmp_path = None
        try:
            # Save to temp file (OpenCV needs a file path, not bytes)
            with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
                tmp.write(await file.read())
                tmp_path = tmp.name

            result = predict_video_file(tmp_path)
            logger.info(f"Video result: {result['data']['prediction']} ({result['data']['confidence']:.2%})")
            return result
        except Exception as e:
            logger.error(f"Video prediction error: {e}")
            raise HTTPException(status_code=400, detail=f"Video processing failed: {str(e)}")
        finally:
            if tmp_path and os.path.exists(tmp_path):
                os.remove(tmp_path)

    else:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type: {content_type}. Please upload an image or video."
        )