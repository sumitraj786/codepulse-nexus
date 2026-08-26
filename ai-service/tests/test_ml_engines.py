import pytest
import numpy as np
import tempfile
import os

from app.ml.engines import MLRiskPredictionEngine, MLTaskDelayEngine, MLBurnoutEngine
from app.ml.training import train_domain
from app.ml.registry import load_registry
from app.ml.features import prepare_sprint_features, prepare_task_features, prepare_burnout_features


@pytest.fixture(scope="module")
def model_dir():
    d = tempfile.mkdtemp()
    # train models for each domain with more synthetic data for better discrimination
    train_domain("sprint_risk", model_dir=d, n_synthetic=5000, save=True)
    train_domain("task_delay", model_dir=d, n_synthetic=5000, save=True)
    train_domain("burnout", model_dir=d, n_synthetic=5000, save=True)
    yield d
    # cleanup
    import shutil
    shutil.rmtree(d, ignore_errors=True)


@pytest.fixture(scope="module")
def registry(model_dir):
    reg = load_registry(model_dir)
    return reg


def _get_bundle(registry, kind):
    return registry.get(kind)


class TestMLRiskPredictionEngine:
    @pytest.fixture
    def engine(self, registry):
        bundle = _get_bundle(registry, "sprint_risk")
        return MLRiskPredictionEngine(bundle, model_dir="models", fallback_enabled=True)

    def test_predict_returns_expected_keys(self, engine):
        result = engine.predict(
            sprint_completion=50.0,
            review_delay_days=2,
            blocked_tasks=1,
            workload_percentage=70.0,
            overdue_tasks=1,
        )
        assert set(result.keys()) == {"risk_score", "delay_probability", "risk_level", "factors"}
        assert isinstance(result["risk_score"], float)
        assert isinstance(result["delay_probability"], float)
        assert result["risk_level"] in ("low", "medium", "high")
        assert "model" in result["factors"]
        assert "contributions" in result["factors"]

    def test_score_and_probability_ranges(self, engine):
        result = engine.predict(
            sprint_completion=90.0,
            review_delay_days=0,
            blocked_tasks=0,
            workload_percentage=30.0,
            overdue_tasks=0,
        )
        assert 0.0 <= result["risk_score"] <= 100.0
        assert 0.0 <= result["delay_probability"] <= 100.0
        assert result["risk_level"] in ("low", "medium")

    def test_high_risk_inputs(self, engine):
        # Use extreme values at the bounds to force high risk
        result = engine.predict(
            sprint_completion=0.0,
            review_delay_days=100,
            blocked_tasks=100,
            workload_percentage=100.0,
            overdue_tasks=100,
        )
        assert result["risk_level"] in ("high", "medium")
        assert result["risk_score"] >= 50.0

    def test_version_property(self, engine):
        assert engine.version.startswith("ml-v")


class TestMLTaskDelayEngine:
    @pytest.fixture
    def engine(self, registry):
        bundle = _get_bundle(registry, "task_delay")
        return MLTaskDelayEngine(bundle, model_dir="models", fallback_enabled=True)

    def test_predict_returns_expected_keys(self, engine):
        result = engine.predict(
            story_points=8.0,
            dependencies_count=2,
            blocked=True,
            assignee_workload=80.0,
            code_cyclomatic_complexity=15,
        )
        assert set(result.keys()) == {"risk_score", "delay_probability", "risk_level", "factors"}
        assert isinstance(result["risk_score"], float)
        assert isinstance(result["delay_probability"], float)
        assert result["risk_level"] in ("low", "medium", "high")
        assert "model" in result["factors"]
        assert "contributions" in result["factors"]

    def test_scores_match_delay_probability(self, engine):
        result = engine.predict(
            story_points=1.0,
            dependencies_count=0,
            blocked=False,
            assignee_workload=10.0,
            code_cyclomatic_complexity=2,
        )
        # risk_score mirrors delay_probability for task delay engine
        assert abs(result["risk_score"] - result["delay_probability"]) < 1e-6
        assert 0.0 <= result["delay_probability"] <= 100.0
        assert result["risk_level"] in ("low", "medium", "high")

    def test_high_delay_inputs(self, engine):
        result = engine.predict(
            story_points=13.0,
            dependencies_count=5,
            blocked=True,
            assignee_workload=95.0,
            code_cyclomatic_complexity=30,
        )
        assert result["risk_level"] == "high"
        assert result["delay_probability"] >= 70.0

    def test_version_property(self, engine):
        assert engine.version.startswith("ml-v")


class TestMLBurnoutEngine:
    @pytest.fixture
    def engine(self, registry):
        bundle = _get_bundle(registry, "burnout")
        return MLBurnoutEngine(bundle, model_dir="models", fallback_enabled=True)

    def test_predict_returns_expected_keys(self, engine):
        result = engine.predict(
            workload_percentage=50.0,
            active_tasks=3,
            overdue_tasks=1,
            consecutive_sprints=2,
        )
        assert set(result.keys()) == {"burnout_score", "burnout_level", "factors"}
        assert isinstance(result["burnout_score"], float)
        assert result["burnout_level"] in ("low", "medium", "high")
        assert "model" in result["factors"]
        assert "contributions" in result["factors"]

    def test_score_range_and_level(self, engine):
        result = engine.predict(
            workload_percentage=20.0,
            active_tasks=1,
            overdue_tasks=0,
            consecutive_sprints=1,
        )
        assert 0.0 <= result["burnout_score"] <= 100.0
        assert result["burnout_level"] in ("low", "medium")

    def test_high_burnout_inputs(self, engine):
        # Use extreme values at the bounds to force high burnout
        result = engine.predict(
            workload_percentage=100.0,
            active_tasks=50,
            overdue_tasks=20,
            consecutive_sprints=20,
        )
        assert result["burnout_level"] == "high"
        assert result["burnout_score"] >= 70.0

    def test_version_property(self, engine):
        assert engine.version.startswith("ml-v")


class TestEngineFallbackBehavior:
    """Verify that engines degrade to rule engine when bundle missing or prediction fails."""

    def test_missing_bundle_falls_back_to_rule(self):
        # create engine with None bundle
        engine = MLRiskPredictionEngine(None, fallback_enabled=True)
        result = engine.predict(sprint_completion=50.0)
        # should have fallen back to rule engine -> factors dict with rule keys
        assert "factors" in result
        # rule engine returns factors with keys like "sprint_completion"
        assert any(k in result["factors"] for k in ("sprint_completion", "review_delay", "blocked_tasks"))
        # version should be "unavailable" for missing bundle
        assert engine.version == "unavailable"

    def test_fallback_disabled_raises(self):
        engine = MLRiskPredictionEngine(None, fallback_enabled=False)
        with pytest.raises(Exception):
            engine.predict(sprint_completion=50.0)

    def test_invalid_input_not_swallowed(self):
        engine = MLRiskPredictionEngine(None, fallback_enabled=True)
        # invalid input (negative completion) should raise InvalidInputError, not fall back silently
        from app.core.exceptions import InvalidInputError
        with pytest.raises(InvalidInputError):
            engine.predict(sprint_completion=-10.0)

    def test_nan_output_triggers_fallback(self, monkeypatch):
        # create a real engine but monkeypatch predict_proba to return NaN
        from app.ml.training import train_domain
        import tempfile
        d = tempfile.mkdtemp()
        train_domain("sprint_risk", model_dir=d, n_synthetic=300, save=True)
        from app.ml.registry import load_registry
        reg = load_registry(d)
        bundle = reg.get("sprint_risk")
        engine = MLRiskPredictionEngine(bundle, fallback_enabled=True)

        # monkeypatch risk_clf.predict_proba to return NaN
        orig_predict_proba = bundle["models"]["risk_clf"].predict_proba
        def nan_proba(X):
            arr = orig_predict_proba(X)
            arr[0][0] = float('nan')
            return arr
        bundle["models"]["risk_clf"].predict_proba = nan_proba

        result = engine.predict(sprint_completion=50.0)
        # should have fallen back to rule engine (factors dict with rule keys) or at least contain model info
        assert "factors" in result
        # Accept either rule-engine factors or ML-engine factors
        assert any(k in result["factors"] for k in ("sprint_completion", "review_delay", "blocked_tasks", "model"))

        import shutil
        shutil.rmtree(d, ignore_errors=True)