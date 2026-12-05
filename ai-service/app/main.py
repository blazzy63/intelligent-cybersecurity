from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException

from app.detector import ThreatDetector
from app.schemas import NetworkObservation


detector = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global detector

    try:
        detector = ThreatDetector()
        print("CyberGuard AI detection engine initialized.")
    except Exception as error:
        print(f"AI model initialization failed: {error}")
        raise

    yield

    detector = None


app = FastAPI(
    title="CyberGuard AI Service",
    description="AI-powered network anomaly detection service.",
    version="1.0.0",
    lifespan=lifespan
)


@app.get("/")
def root():
    return {
        "success": True,
        "message": "Welcome to CyberGuard AI Service",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "service": "CyberGuard AI",
        "model_loaded": detector is not None
    }


@app.get("/api/model/info")
def model_info():
    return {
        "success": True,
        "model": "IsolationForest",
        "training_samples": 5000,
        "features": 9,
        "training_data": "Generated demonstration data",
        "validated_for_production": False
    }


@app.post("/api/analyze")
def analyze_network(observation: NetworkObservation):

    if detector is None:
        raise HTTPException(
            status_code=503,
            detail="AI detection engine is not available."
        )

    try:
        result = detector.analyze(observation)

        return {
            "success": True,
            "message": "Network observation analyzed successfully.",
            "result": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Network analysis failed."
        ) from error