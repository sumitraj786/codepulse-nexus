"""Model explainability (plan §10).

Produces per-feature contribution values for a single prediction so the
response `factors` field can describe WHY a score is high, e.g.:

    factors: {
      "model": "ml-v1",
      "contributions": {
        "workload_percentage": 28.4,
        "blocked_tasks": 19.2,
        ...
      }
    }

Primary method: SHAP TreeExplainer (installed as an optional dependency).
Fallback: local sensitivity — the change in risk-class probability when
the feature is nudged, evaluated on the model itself. The fallback
guarantees explainability works with the minimal dependency set.
"""
from __future__ import annotations

import logging
from typing import Any

import numpy as np

logger = logging.getLogger(__name__)

TOP_FACTORS = 8


def local_contributions(
    model: Any,
    X_row: np.ndarray,
    positive_class_index: int,
) -> dict[str, float]:
    """Compute per-feature contributions of one row towards the risk class."""
    features = _feature_names(model)
    try:
        import shap  # type: ignore[import-not-found]

        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(X_row)
        if isinstance(shap_values, list):
            values = np.asarray(shap_values[positive_class_index])
        else:
            # Binary / single-class output: take the risk-class slice.
            values = np.asarray(shap_values)
            if values.ndim == 2:
                values = values[:, positive_class_index]
        contributions = {name: float(v) for name, v in zip(features, np.asarray(values).ravel())}
        return _top(contributions)
    except Exception as exc:  # noqa: BLE001 - shap optional; degrade gracefully
        logger.debug("SHAP unavailable (%s); using local sensitivity fallback", exc)
        return _sensitivity_contributions(model, X_row, positive_class_index, features)


def _sensitivity_contributions(
    model: Any,
    X_row: np.ndarray,
    positive_class_index: int,
    features: list[str],
) -> dict[str, float]:
    """Fallback: probability sensitivity per feature around the input point."""
    base = _risk_probability(model, X_row, positive_class_index)
    contributions: dict[str, float] = {}
    for j in range(X_row.shape[1]):
        eps = max(1e-3, abs(float(X_row[0, j])) * 0.02)
        perturbed = X_row.copy()
        perturbed[0, j] += eps
        delta = _risk_probability(model, perturbed, positive_class_index) - base
        contributions[features[j]] = float(delta / eps * 100.0)
    return _top(contributions)


def _risk_probability(model: Any, X_row: np.ndarray, positive_class_index: int) -> float:
    probs = model.predict_proba(X_row)[0]
    if probs.ndim == 0:
        return float(probs)
    clamp = positive_class_index if positive_class_index < len(probs) else len(probs) - 1
    return float(probs[clamp])


def _feature_names(model: Any) -> list[str]:
    names = getattr(model, "feature_names_in_", None)
    if names is not None:
        return list(names)
    # Fallback: positional naming scheme when names were not recorded.
    n = getattr(model, "n_features_in_", 0)
    return [f"feature_{i}" for i in range(n)]


def _top(contributions: dict[str, float], limit: int = TOP_FACTORS) -> dict[str, float]:
    ranked = sorted(contributions.items(), key=lambda kv: abs(kv[1]), reverse=True)
    return {name: round(value, 2) for name, value in ranked[:limit]}