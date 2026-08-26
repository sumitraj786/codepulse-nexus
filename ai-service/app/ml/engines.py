"""ML engines (plan §8, §11).

Three classes implementing the EXISTING ``BasePredictionEngine`` contract
(``predict`` / ``train`` / ``version``) so the Phase 1 ``PredictionService``
and API routes need no behavioral change.

Each engine returns the same dict keys as its rule-based counterpart:

- sprint  -> risk_score, delay_probability, risk_level, factors
- task    -> risk_score, delay_probability, risk_level, factors
- burnout -> burnout_score, burnout_level, factors

Fallback (plan §11): a per-call exception (model error, missing bundle,
NaN output) degrades to the Phase 1 rule engine for that single call.
Invalid *input* is NOT swallowed — it propagates as the existing
``InvalidInputError`` (HTTP 400) exactly like Phase 1 validation.
"""
from __future__ import annotations

import logging
from typing import Any

import numpy as np

from app.core.config import settings
from app.core.exceptions import (
    InvalidInputError,
    ModelNotReadyError,
    PredictionError,
)
from app.engine.base import BasePredictionEngine
from app.engine.risk_engine import RiskPredictionEngine
from app.engine.burnout_engine import BurnoutPredictionEngine
from app.ml import explain as explain_mod
from app.ml import features as features_mod
from app.ml import training as training_mod

logger = logging.getLogger(__name__)

LOW_THRESHOLD = 40.0
HIGH_THRESHOLD = 70.0

ANCHORS: dict[str, float] = {"low": 15.0, "medium": 55.0, "high": 90.0}


class _MLMixin:
    """Shared fallback / output-sanitising helpers for ML engines."""

    _kind: str
    _rule: BasePredictionEngine
    _bundle: dict[str, Any] | None
    _model_dir: str
    _fallback_enabled: bool

    @property
    def version(self) -> str:
        if self._bundle is None:
            return "unavailable"
        return str(self._bundle.get("version", "unavailable"))

    def train(self, training_data: Any = None) -> dict[str, Any]:
        bundle, _metrics, _report = training_mod.train_domain(
            kind=self._kind,
            dsn=settings.ml_db_dsn,
            model_dir=self._model_dir,
            save=True,
        )
        self._bundle = bundle
        if self._bundle is not None:
            self._refresh_registry(bundle)
        return {
            "status": "trained",
            "message": f"{self._kind} model retrained ({self.version})",
            "model_version": self.version,
        }

    def _refresh_registry(self, bundle: dict[str, Any]) -> None:
        from app.ml.registry import get_registry

        registry = get_registry()
        if registry is not None and registry.model_dir == self._model_dir:
            registry.refresh(
                self._kind, bundle, str(bundle.get("version", "ml-v1"))
            )

    def _guard_exception(self, exc: Exception, inputs: dict[str, Any]) -> dict[str, Any]:
        # Validation errors are contract errors: propagate them (HTTP 400)
        # exactly as Phase 1 validation does. Model-not-ready errors and
        # any per-call model failure degrade to the rule engine instead.
        if isinstance(exc, InvalidInputError):
            raise exc from exc
        if isinstance(exc, ModelNotReadyError):
            if self._fallback_enabled:
                logger.warning(
                    "ML engine '%s' not ready (%s); falling back to rule engine",
                    self._kind, exc,
                )
                return self._rule.predict(**inputs)
            raise exc from exc
        if self._fallback_enabled:
            logger.warning(
                "ML engine '%s' failed (%s); falling back to rule engine",
                self._kind, exc,
            )
            return self._rule.predict(**inputs)
        raise ModelNotReadyError(
            f"ML model '{self._kind}' is unavailable and fallback is disabled"
        ) from exc

    def _sanitize(self, value: float) -> float:
        if not np.isfinite(value):
            raise PredictionError(f"ML engine '{self._kind}' produced a non-finite value")
        return round(min(100.0, max(0.0, float(value))), 2)

    def _class_name(self, index: int) -> str:
        classes = self._bundle.get("class_order", []) if self._bundle else []
        classes_ = self._bundle["models"]["risk_clf"].classes_ if self._bundle and "risk_clf" in self._bundle["models"] else None
        if classes_ is not None:
            try:
                return classes[int(classes_[index])]
            except (IndexError, TypeError, ValueError):
                pass
        return classes[index] if index < len(classes) else "unknown"

    def _score_from_probs(self, probs: np.ndarray) -> tuple[str, float]:
        """Map class probabilities into the 0-100 contract score + level."""
        if probs.ndim == 1:
            probs = probs[None, :]
        p = probs[0]
        argmax = int(np.argmax(p))
        name = self._class_name(argmax)
        score = 0.0
        for i, prob in enumerate(p):
            score += float(prob) * ANCHORS.get(self._class_name(i), 50.0)
        return name, min(100.0, max(0.0, score))

    @staticmethod
    def _level_from_score(score: float) -> str:
        if score >= HIGH_THRESHOLD:
            return "high"
        if score >= LOW_THRESHOLD:
            return "medium"
        return "low"


class MLRiskPredictionEngine(_MLMixin, BasePredictionEngine):
    """ML sprint-risk predictor (plan §8).

    Uses the sprint bundle: 3-class risk classifier for risk_score /
    risk_level, plus the bundled binary delay classifier for
    delay_probability. Falls back to ``RiskPredictionEngine`` per call.
    """

    _kind = "sprint_risk"

    def __init__(
        self,
        bundle: dict[str, Any],
        model_dir: str = "models",
        fallback_enabled: bool = True,
    ) -> None:
        self._bundle = bundle
        self._model_dir = model_dir
        self._fallback_enabled = fallback_enabled
        self._rule = RiskPredictionEngine()

    @property
    def version(self) -> str:
        return super().version

    def predict(self, **inputs: Any) -> dict[str, Any]:
        try:
            x = features_mod.prepare_sprint_features(inputs)
            X = x.reshape(1, -1)
        except Exception as exc:
            return self._guard_exception(exc, inputs)

        try:
            if self._bundle is None or "models" not in self._bundle:
                raise ModelNotReadyError(f"ML model '{self._kind}' is not loaded")
            risk_clf = self._bundle["models"]["risk_clf"]
            delay_clf = self._bundle["models"]["delay_clf"]
            probs = np.asarray(risk_clf.predict_proba(X))
            level, score = self._score_from_probs(probs)
            delay_prob = float(delay_clf.predict_proba(X)[0][1]) * 100.0
            factors = explain_mod.local_contributions(risk_clf, X, self._high_index())
            return {
                "risk_score": self._sanitize(score),
                "delay_probability": self._sanitize(delay_prob),
                "risk_level": level,
                "factors": {
                    "model": self.version,
                    "contributions": factors,
                },
            }
        except Exception as exc:
            return self._guard_exception(exc, inputs)

    def _high_index(self) -> int:
        classes = self._bundle.get("class_order", ["low", "medium", "high"])
        try:
            return classes.index("high")
        except ValueError:
            return len(classes) - 1


class MLTaskDelayEngine(_MLMixin, BasePredictionEngine):
    """ML task-delay predictor.

    Consumes the RAW ``TaskDelayRequest`` fields (story_points,
    dependencies_count, blocked, assignee_workload,
    code_cyclomatic_complexity, ...) via the task feature preparer.
    delay_probability = model P(delayed) * 100; risk_score mirrors it.
    """

    _kind = "task_delay"

    def __init__(
        self,
        bundle: dict[str, Any],
        model_dir: str = "models",
        fallback_enabled: bool = True,
    ) -> None:
        self._bundle = bundle
        self._model_dir = model_dir
        self._fallback_enabled = fallback_enabled
        self._rule = RiskPredictionEngine()

    @property
    def version(self) -> str:
        return super().version

    def predict(self, **inputs: Any) -> dict[str, Any]:
        try:
            x = features_mod.prepare_task_features(inputs)
            X = x.reshape(1, -1)
        except Exception as exc:
            return self._guard_exception(exc, inputs)

        try:
            if self._bundle is None or "models" not in self._bundle:
                raise ModelNotReadyError(f"ML model '{self._kind}' is not loaded")
            clf = self._bundle["models"]["clf"]
            proba = np.asarray(clf.predict_proba(X))
            delay_prob = float(proba[0][1]) * 100.0
            level = self._level_from_score(delay_prob)
            factors = explain_mod.local_contributions(clf, X, 1)
            return {
                "risk_score": self._sanitize(delay_prob),
                "delay_probability": self._sanitize(delay_prob),
                "risk_level": level,
                "factors": {
                    "model": self.version,
                    "contributions": factors,
                },
            }
        except Exception as exc:
            return self._guard_exception(exc, inputs)


class MLBurnoutEngine(_MLMixin, BasePredictionEngine):
    """ML burnout predictor (proxy-label model, plan §4.1)."""

    _kind = "burnout"

    def __init__(
        self,
        bundle: dict[str, Any],
        model_dir: str = "models",
        fallback_enabled: bool = True,
    ) -> None:
        self._bundle = bundle
        self._model_dir = model_dir
        self._fallback_enabled = fallback_enabled
        self._rule = BurnoutPredictionEngine()

    @property
    def version(self) -> str:
        return super().version

    def predict(self, **inputs: Any) -> dict[str, Any]:
        try:
            x = features_mod.prepare_burnout_features(inputs)
            X = x.reshape(1, -1)
        except Exception as exc:
            return self._guard_exception(exc, inputs)

        try:
            if self._bundle is None or "models" not in self._bundle:
                raise ModelNotReadyError(f"ML model '{self._kind}' is not loaded")
            clf = self._bundle["models"]["clf"]
            probs = np.asarray(clf.predict_proba(X))
            level, score = self._score_from_probs(probs)
            factors = explain_mod.local_contributions(clf, X, self._high_index())
            return {
                "burnout_score": self._sanitize(score),
                "burnout_level": level,
                "factors": {
                    "model": self.version,
                    "contributions": factors,
                },
            }
        except Exception as exc:
            return self._guard_exception(exc, inputs)

    def _high_index(self) -> int:
        classes = self._bundle.get("class_order", ["low", "medium", "high"])
        try:
            return classes.index("high")
        except ValueError:
            return len(classes) - 1