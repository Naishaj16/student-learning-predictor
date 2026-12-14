from fastapi import FastAPI
from pydantic import BaseModel, Field
import numpy as np
from sklearn.ensemble import RandomForestClassifier

app = FastAPI(title="LearnWise AI ML Service", version="1.0.0")

# Train a lightweight RandomForestClassifier on startup using representative
# academic feature vectors: [avg_score, attendance_pct, study_hours, flagged_topics]
# Labels: 0 = Low Risk, 1 = Medium Risk, 2 = High Risk
_X_train = np.array([
    [92, 95, 18, 0],
    [88, 90, 15, 0],
    [82, 88, 12, 0],
    [78, 85, 10, 1],
    [72, 80, 9, 1],
    [68, 76, 8, 1],
    [65, 72, 6, 2],
    [58, 68, 5, 2],
    [52, 60, 4, 3],
    [45, 55, 2, 3],
    [40, 50, 1, 4],
    [85, 70, 6, 1],
    [60, 88, 7, 2],
    [95, 98, 20, 0],
])
_y_train = np.array([0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 0])

_model = RandomForestClassifier(n_estimators=50, random_state=42)
_model.fit(_X_train, _y_train)

RISK_LABELS = {0: "Low", 1: "Medium", 2: "High"}


class PredictionRequest(BaseModel):
    avg_score: float = Field(ge=0, le=100)
    attendance_pct: float = Field(ge=0, le=100)
    study_hours: float = Field(ge=0, le=168)
    flagged_topics: int = Field(ge=0, le=50)


@app.get("/health")
def health():
    return {"status": "ok", "service": "learnwise-ai-ml"}


@app.post("/predict")
def predict(req: PredictionRequest):
    features = np.array([[req.avg_score, req.attendance_pct, req.study_hours, req.flagged_topics]])
    pred_class = int(_model.predict(features)[0])
    probs = _model.predict_proba(features)[0]
    confidence = round(float(np.max(probs)) * 100, 1)
    risk_level = RISK_LABELS[pred_class]

    recommendations = []
    if req.avg_score < 70:
        recommendations.append("Focus on foundational concepts and review recent assessment mistakes.")
    if req.attendance_pct < 75:
        recommendations.append("Improve class attendance to avoid missing core explanations.")
    if req.study_hours < 8:
        recommendations.append("Increase weekly structured study time to at least 8–10 hours.")
    if req.flagged_topics > 0:
        recommendations.append(f"Prioritize {req.flagged_topics} flagged topic(s) needing attention.")
    if not recommendations:
        recommendations.append("Maintain your current study pace and attendance.")

    return {
        "risk_level": risk_level,
        "confidence": confidence,
        "recommendations": recommendations,
    }
