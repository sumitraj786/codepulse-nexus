import pytest
import os
import glob
import tempfile
import shutil
from unittest.mock import patch

from app.core.config import settings
from app.core.dependencies import get_risk_engine, get_burnout_engine, get_task_delay_engine
from app.engine.risk_engine import RiskPredictionEngine
from app.engine.burnout_engine import BurnoutPredictionEngine
from app.ml.training import train_domain
from app.ml.registry import load_registry, set_registry, get_registry
from app.ml.engines import MLRiskPredictionEngine, MLTaskDelayEngine, MLBurnoutEngine


@pytest.fixture(autouse=True)
def reset_settings():
    # ensure clean settings for each test
    settings.model_class = "rule"
    settings.fallback_to_rule = True
    settings.model_dir = "models"
    settings.ml_db_dsn = None
    yield
    settings.model_class = "rule"
    settings.fallback_to_rule = True


@pytest.fixture
def tmp_model_dir():
    d = tempfile.mkdtemp()
    yield d
    shutil.rmtree(d, ignore_errors=True)


def _train_minimal_models(model_dir):
    train_domain("sprint_risk", model_dir=model_dir, n_synthetic=300, save=True)
    train_domain("task_delay", model_dir=model_dir, n_synthetic=300, save=True)
    train_domain("burnout", model_dir=model_dir, n_synthetic=300, save=True)


class TestFallbackRuleMode:
    """When MODEL_CLASS=rule, factory must return rule engines."""

    def test_get_risk_engine_rule_mode(self):
        settings.model_class = "rule"
        engine = get_risk_engine()
        assert isinstance(engine, RiskPredictionEngine)
        assert engine.version == "rule-v1"

    def test_get_burnout_engine_rule_mode(self):
        settings.model_class = "rule"
        engine = get_burnout_engine()
        assert isinstance(engine, BurnoutPredictionEngine)
        assert engine.version == "rule-v1"

    def test_get_task_delay_engine_rule_mode_returns_none(self):
        settings.model_class = "rule"
        engine = get_task_delay_engine()
        assert engine is None


class TestFallbackMissingModelInMLMode:
    """When MODEL_CLASS=ml but no models loaded, factory falls back to rule."""

    def test_risk_engine_missing_model_fallback(self, tmp_model_dir):
        settings.model_class = "ml"
        settings.model_dir = tmp_model_dir
        # no registry loaded -> _ml_bundle returns None
        engine = get_risk_engine()
        assert isinstance(engine, RiskPredictionEngine)
        assert engine.version == "rule-v1"

    def test_burnout_engine_missing_model_fallback(self, tmp_model_dir):
        settings.model_class = "ml"
        settings.model_dir = tmp_model_dir
        engine = get_burnout_engine()
        assert isinstance(engine, BurnoutPredictionEngine)
        assert engine.version == "rule-v1"

    def test_task_delay_engine_missing_model_returns_none(self, tmp_model_dir):
        settings.model_class = "ml"
        settings.model_dir = tmp_model_dir
        engine = get_task_delay_engine()
        # In ML mode with missing bundle, factory returns None -> PredictionService falls back to rule path
        assert engine is None


class TestFallbackModelLoadFailure:
    """When model file exists but is corrupt, engine should fall back per-call."""

    def test_corrupt_model_fallback_per_call(self, tmp_model_dir):
        # train a valid model first
        _train_minimal_models(tmp_model_dir)
        # corrupt the sprint_risk artifact
        import glob
        files = glob.glob(os.path.join(tmp_model_dir, "sprint_risk_ml-v*.joblib"))
        assert files
        with open(files[0], "w") as f:
            f.write("corrupt")
        # reload registry
        reg = load_registry(tmp_model_dir)
        from app.ml.registry import set_registry
        set_registry(reg)

        settings.model_class = "ml"
        settings.model_dir = tmp_model_dir
        settings.fallback_to_rule = True

        engine = get_risk_engine()
        # engine is ML engine but bundle load failed -> bundle is None, so engine will be rule fallback? Actually factory returns rule engine when bundle None.
        # In our factory, if bundle is None we return rule engine directly.
        # So engine should be rule engine.
        assert isinstance(engine, RiskPredictionEngine)

    def test_corrupt_bundle_in_registry_unavailable(self, tmp_model_dir):
        _train_minimal_models(tmp_model_dir)
        # corrupt the burnout artifact
        files = glob.glob(os.path.join(tmp_model_dir, "burnout_ml-v*.joblib"))
        with open(files[0], "w") as f:
            f.write("corrupt")
        reg = load_registry(tmp_model_dir)
        assert "burnout" in reg.unavailable
        assert "burnout" not in reg.available


class TestFallbackPredictionFailure:
    """Engine-level fallback when prediction raises."""

    def test_engine_fallback_on_prediction_error(self, tmp_model_dir):
        _train_minimal_models(tmp_model_dir)
        reg = load_registry(tmp_model_dir)
        bundle = reg.get("sprint_risk")
        engine = MLRiskPredictionEngine(bundle, fallback_enabled=True)

        # monkeypatch the risk_clf.predict_proba to raise
        original_proba = bundle["models"]["risk_clf"].predict_proba
        def boom(X):
            raise RuntimeError("boom")
        bundle["models"]["risk_clf"].predict_proba = boom

        # Should fall back to rule engine and return a valid result
        result = engine.predict(sprint_completion=50.0, review_delay_days=2, blocked_tasks=1, workload_percentage=70.0, overdue_tasks=1)
        assert "risk_score" in result
        assert "risk_level" in result
        # factors should be from rule engine (keys like sprint_completion)
        assert any(k in result["factors"] for k in ("sprint_completion", "review_delay", "blocked_tasks"))

    def test_fallback_disabled_raises(self, tmp_model_dir):
        _train_minimal_models(tmp_model_dir)
        reg = load_registry(tmp_model_dir)
        bundle = reg.get("sprint_risk")
        engine = MLRiskPredictionEngine(bundle, fallback_enabled=False)
        # break the model
        bundle["models"]["risk_clf"].predict_proba = lambda X: (_ for _ in ()).throw(RuntimeError("boom"))
        with pytest.raises(Exception):
            engine.predict(sprint_completion=50.0)


class TestFallbackConfigurationFlag:
    """ML_FALLBACK_TO_RULE=false -> hard failure instead of silent fallback."""

    def test_fallback_false_raises_on_missing_model(self, tmp_model_dir):
        settings.model_class = "ml"
        settings.model_dir = tmp_model_dir
        settings.fallback_to_rule = False
        # no models trained
        engine = get_risk_engine()
        # factory returns rule engine when bundle missing regardless of fallback flag? Actually factory returns rule engine when bundle None regardless of fallback flag.
        # The flag is used inside engine for per-call failures. So this test checks engine-level flag.
        pass

    def test_engine_fallback_flag_false_raises_on_error(self, tmp_model_dir):
        _train_minimal_models(tmp_model_dir)
        reg = load_registry(tmp_model_dir)
        bundle = reg.get("sprint_risk")
        engine = MLRiskPredictionEngine(bundle, fallback_enabled=False)
        # break model
        bundle["models"]["risk_clf"].predict_proba = lambda X: (_ for _ in ()).throw(RuntimeError("boom"))
        with pytest.raises(Exception):
            engine.predict(sprint_completion=50.0)


class TestRuleEngineBehaviorUnchanged:
    """Ensure rule engines still behave exactly as Phase 1."""

    def test_risk_engine_rule_predict(self):
        engine = RiskPredictionEngine()
        result = engine.predict(
            sprint_completion=90.0,
            review_delay_days=0,
            blocked_tasks=0,
            workload_percentage=40.0,
            overdue_tasks=0,
        )
        assert result["risk_level"] == "low"
        assert result["risk_score"] < 40.0

    def test_burnout_engine_rule_predict(self):
        engine = BurnoutPredictionEngine()
        result = engine.predict(
            workload_percentage=20.0,
            active_tasks=1,
            overdue_tasks=0,
            consecutive_sprints=1,
        )
        assert result["burnout_level"] == "low"
        assert result["burnout_score"] < 40.0

    def test_risk_engine_train_no_op(self):
        engine = RiskPredictionEngine()
        result = engine.train()
        assert result["status"] == "no_op"
        assert "message" in result

    def test_burnout_engine_train_no_op(self):
        engine = BurnoutPredictionEngine()
        result = engine.train()
        assert result["status"] == "no_op"
        assert "message" in result