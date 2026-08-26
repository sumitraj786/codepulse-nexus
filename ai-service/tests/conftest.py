import pytest

from app.engine.risk_engine import RiskPredictionEngine
from app.engine.burnout_engine import BurnoutPredictionEngine
from app.engine.recommendation_engine import RecommendationEngine


@pytest.fixture
def risk_engine() -> RiskPredictionEngine:
    return RiskPredictionEngine()


@pytest.fixture
def burnout_engine() -> BurnoutPredictionEngine:
    return BurnoutPredictionEngine()


@pytest.fixture
def recommendation_engine() -> RecommendationEngine:
    return RecommendationEngine()
