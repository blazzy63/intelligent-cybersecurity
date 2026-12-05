import numpy as np

from app.model import load_model, FEATURE_NAMES


class ThreatDetector:

    def __init__(self):
        self.model = load_model()

    def analyze(self, observation):

        features = [
            observation.duration_seconds,
            observation.packets,
            observation.bytes_transferred,
            observation.source_bytes,
            observation.destination_bytes,
            observation.destination_port,
            observation.protocol,
            observation.unique_destination_ports,
            observation.failed_connections,
        ]

        data = np.array(features).reshape(1, -1)

        prediction = self.model.predict(data)[0]
        raw_score = self.model.decision_function(data)[0]

        is_anomaly = prediction == -1

        # Prototype anomaly score, not attack probability.
        anomaly_score = max(
            0,
            min(100, (0.5 - raw_score) * 100)
        )

        if not is_anomaly:
            severity = "low"
        elif anomaly_score >= 80:
            severity = "critical"
        elif anomaly_score >= 60:
            severity = "high"
        elif anomaly_score >= 40:
            severity = "medium"
        else:
            severity = "low"

        return {
            "is_anomaly": bool(is_anomaly),
            "anomaly_score": round(float(anomaly_score), 2),
            "severity": severity,
            "prediction": (
                "Anomalous" if is_anomaly else "Normal"
            ),
            "model": "IsolationForest",
            "features_analyzed": FEATURE_NAMES,
            "raw_decision_score": round(float(raw_score), 5),
        }