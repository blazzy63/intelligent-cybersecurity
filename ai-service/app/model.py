import os
import joblib
import numpy as np

from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline


MODEL_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "models",
    "cyberguard_model.joblib"
)


FEATURE_NAMES = [
    "duration_seconds",
    "packets",
    "bytes_transferred",
    "source_bytes",
    "destination_bytes",
    "destination_port",
    "protocol",
    "unique_destination_ports",
    "failed_connections",
]


def train_model():
    """
    Train a prototype anomaly detector using generated
    baseline network observations.

    This is demonstration data, not a validated
    representation of real-world network traffic.
    """

    rng = np.random.default_rng(42)

    samples = 5000

    duration = rng.exponential(8, samples)
    packets = rng.poisson(25, samples)

    total_bytes = rng.lognormal(8, 1, samples).astype(int)

    source_bytes = (
        total_bytes * rng.uniform(0.2, 0.8, samples)
    ).astype(int)

    destination_bytes = total_bytes - source_bytes

    destination_port = rng.choice(
        [53, 80, 443, 123, 22, 25, 110, 993],
        samples
    )

    protocol = rng.choice(
        [6, 17],
        samples,
        p=[0.75, 0.25]
    )

    unique_ports = rng.poisson(1.5, samples)
    failed_connections = rng.poisson(0.2, samples)

    data = np.column_stack([
        duration,
        packets,
        total_bytes,
        source_bytes,
        destination_bytes,
        destination_port,
        protocol,
        unique_ports,
        failed_connections,
    ])

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("detector", IsolationForest(
            n_estimators=200,
            contamination=0.03,
            random_state=42,
            n_jobs=-1
        ))
    ])

    pipeline.fit(data)

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

    joblib.dump(pipeline, MODEL_PATH)

    print("CyberGuard prototype model trained successfully.")
    print(f"Training samples: {samples}")
    print(f"Model saved to: {MODEL_PATH}")

    return pipeline


def load_model():

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            "AI model not found. Run the training script first."
        )

    return joblib.load(MODEL_PATH)