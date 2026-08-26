import logging

from app.core.config import settings
from app.engine.risk_engine import RiskPredictionEngine
from app.engine.burnout_engine import BurnoutPredictionEngine
from app.engine.recommendation_engine import RecommendationEngine
from app.engine.base import BasePredictionEngine
from app.ml.engines import MLBurnoutEngine, MLRiskPredictionEngine, MLTaskDelayEngine
from app.ml.registry import get_registry

logger = logging.getLogger(__name__)


def _ml_bundle(kind: str) -> dict | None:
    """Fetch the active bundle for a domain from the loaded registry.

    The registry is populated at startup (app.main.lifespan) in ML mode.
    In rule mode, or when the model is missing / failed to load, this
    returns None and callers degrade to the rule engine (plan §11).
    """
    registry = get_registry()
    if registry is None:
        return None
    return registry.get(kind)


def get_risk_engine() -> BasePredictionEngine:
    if settings.model_class == "rule":
        return RiskPredictionEngine()
    bundle = _ml_bundle("sprint_risk")
    if bundle is not None:
        return MLRiskPredictionEngine(
            bundle,
            model_dir=settings.model_dir,
            fallback_enabled=settings.fallback_to_rule,
        )
    logger.warning("ML sprint-risk engine unavailable; falling back to rule engine")
    return RiskPredictionEngine()


def get_burnout_engine() -> BasePredictionEngine:
    if settings.model_class == "rule":
        return BurnoutPredictionEngine()
    bundle = _ml_bundle("burnout")
    if bundle is not None:
        return MLBurnoutEngine(
            bundle,
            model_dir=settings.model_dir,
            fallback_enabled=settings.fallback_to_rule,
        )
    logger.warning("ML burnout engine unavailable; falling back to rule engine")
    return BurnoutPredictionEngine()


def get_task_delay_engine() -> BasePredictionEngine | None:
    """Dedicated task-delay engine.

    Rule mode keeps the historical behaviour (task-delay requests are
    mapped onto the risk engine by PredictionService), so this returns
    None then. ML mode returns the dedicated ML task-delay model.
    """
    if settings.model_class == "rule":
        return None
    bundle = _ml_bundle("task_delay")
    if bundle is not None:
        return MLTaskDelayEngine(
            bundle,
            model_dir=settings.model_dir,
            fallback_enabled=settings.fallback_to_rule,
        )
    logger.warning("ML task-delay engine unavailable; falling back to rule engine")
    return None


def get_recommendation_engine() -> RecommendationEngine:
    return RecommendationEngine()