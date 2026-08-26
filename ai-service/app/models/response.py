from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime, timezone


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class RiskPredictionResponse(BaseModel):
    prediction_id: str
    entity_type: str
    risk_score: Optional[float] = None
    delay_probability: Optional[float] = None
    burnout_risk: Optional[float] = None
    risk_level: str = "unknown"
    recommended_action: Optional[str] = None
    model_version: str = "rule-v1"
    predicted_at: datetime = Field(default_factory=_utc_now)


class SprintRiskResponse(BaseModel):
    sprint_id: str
    risk_score: float
    delay_probability: float
    risk_level: str
    factors: dict[str, Any] = Field(default_factory=dict)
    recommended_action: Optional[str] = None
    model_version: str = "rule-v1"
    predicted_at: datetime = Field(default_factory=_utc_now)


class BurnoutResponse(BaseModel):
    team_id: str
    burnout_score: float
    burnout_level: str
    factors: dict[str, Any] = Field(default_factory=dict)
    recommended_action: Optional[str] = None
    model_version: str = "rule-v1"
    predicted_at: datetime = Field(default_factory=_utc_now)


class RecommendationOut(BaseModel):
    priority: str
    category: str
    message: str
    action_url: Optional[str] = None


class RecommendationListResponse(BaseModel):
    entity_type: str
    entity_id: str
    recommendations: list[RecommendationOut] = Field(default_factory=list)
    generated_at: datetime = Field(default_factory=_utc_now)


class TrainResponse(BaseModel):
    status: str
    message: str
    model_version: str
    trained_at: datetime = Field(default_factory=_utc_now)


class ErrorResponse(BaseModel):
    detail: str
    error_code: Optional[str] = None
