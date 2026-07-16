from app.core.config import settings
from app.engine.risk_engine import RiskPredictionEngine
from app.engine.burnout_engine import BurnoutPredictionEngine
from app.engine.recommendation_engine import RecommendationEngine
from app.engine.base import BasePredictionEngine


def get_risk_engine() -> BasePredictionEngine:
    if settings.model_class == "rule":
        return RiskPredictionEngine()
    # Future: return MLRiskPredictionEngine() when ML is implemented
    return RiskPredictionEngine()


def get_burnout_engine() -> BasePredictionEngine:
    if settings.model_class == "rule":
        return BurnoutPredictionEngine()
    return BurnoutPredictionEngine()


def get_recommendation_engine() -> RecommendationEngine:
    return RecommendationEngine()
