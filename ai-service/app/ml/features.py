"""Feature preparation for Phase 2 ML models.

Every ML engine converts its raw request dict (the same keys the Phase 1
rule engines receive) into a fixed, ordered numeric vector using the
preparation functions below.

Rules (mirrors Phase 1 behaviour):
- Missing fields fall back to safe defaults (identical to the Phase 1
  `predict()` defaults) so partial requests remain valid.
- Out-of-range values raise the existing `app.core.exceptions.InvalidInputError`
  (HTTP 400), matching the Phase 1 validation philosophy.
- NaN / infinite values are rejected before they reach a model.
"""
from __future__ import annotations

from typing import Any, Mapping

import numpy as np

from app.core.exceptions import InvalidInputError

# ---------------------------------------------------------------------------
# Canonical feature definitions (single source of truth for training + inference)
# ---------------------------------------------------------------------------

SPRINT_FEATURES: list[str] = [
    "sprint_completion",
    "review_delay_days",
    "blocked_tasks",
    "workload_percentage",
    "overdue_tasks",
    "velocity_ratio",
    "sprint_days_elapsed_ratio",
    "team_size",
    "story_points_total",
    "open_task_ratio",
]

TASK_FEATURES: list[str] = [
    "story_points",
    "dependencies_count",
    "blocked",
    "assignee_workload",
    "code_cyclomatic_complexity",
    "task_age_days",
    "priority",
    "review_comment_count",
    "pr_cycle_time_hours",
    "sprint_day_of_cycle",
]

BURNOUT_FEATURES: list[str] = [
    "workload_percentage",
    "active_tasks",
    "overdue_tasks",
    "consecutive_sprints",
    "avg_review_comments",
    "avg_pr_cycle_time",
    "task_completion_rate_3m",
]

# Feature -> (default, min, max). Values outside [min, max] are rejected.
_SPRINT_BOUNDS: dict[str, tuple[float, float, float]] = {
    "sprint_completion": (0.0, 0.0, 100.0),
    "review_delay_days": (0.0, 0.0, 100.0),
    "blocked_tasks": (0.0, 0.0, 100.0),
    "workload_percentage": (0.0, 0.0, 100.0),
    "overdue_tasks": (0.0, 0.0, 100.0),
    "velocity_ratio": (1.0, 0.0, 10.0),
    "sprint_days_elapsed_ratio": (0.5, 0.0, 1.5),
    "team_size": (5.0, 1.0, 100.0),
    "story_points_total": (50.0, 0.0, 10000.0),
    "open_task_ratio": (0.3, 0.0, 1.0),
}

_TASK_BOUNDS: dict[str, tuple[float, float, float]] = {
    "story_points": (0.0, 0.0, 1000.0),
    "dependencies_count": (0.0, 0.0, 100.0),
    "blocked": (0.0, 0.0, 1.0),
    "assignee_workload": (0.0, 0.0, 100.0),
    "code_cyclomatic_complexity": (0.0, 0.0, 10000.0),
    "task_age_days": (0.0, 0.0, 3650.0),
    "priority": (2.0, 0.0, 3.0),
    "review_comment_count": (0.0, 0.0, 1000.0),
    "pr_cycle_time_hours": (0.0, 0.0, 100000.0),
    "sprint_day_of_cycle": (5.0, 0.0, 60.0),
}

_BURNOUT_BOUNDS: dict[str, tuple[float, float, float]] = {
    "workload_percentage": (0.0, 0.0, 100.0),
    "active_tasks": (0.0, 0.0, 50.0),
    "overdue_tasks": (0.0, 0.0, 20.0),
    "consecutive_sprints": (1.0, 1.0, 20.0),
    "avg_review_comments": (0.0, 0.0, 1000.0),
    "avg_pr_cycle_time": (0.0, 0.0, 100000.0),
    "task_completion_rate_3m": (0.8, 0.0, 1.0),
}


def _prepare(
    inputs: Mapping[str, Any],
    features: list[str],
    bounds: dict[str, tuple[float, float, float]],
    domain: str,
) -> np.ndarray:
    """Build a validated float vector for the given feature set."""
    vector: list[float] = []
    for name in features:
        default, lo, hi = bounds[name]
        try:
            value = inputs.get(name, default)
            if value is None:
                value = default
            num = float(value)
        except (TypeError, ValueError) as exc:
            raise InvalidInputError(
                f"Invalid value for feature '{name}': {value!r}"
            ) from exc

        if not np.isfinite(num):
            raise InvalidInputError(
                f"Feature '{name}' must be a finite number, got {value!r}"
            )
        if num < lo or num > hi:
            raise InvalidInputError(
                f"Feature '{name}' value {num} is outside the allowed range "
                f"[{lo}, {hi}] for {domain}"
            )
        vector.append(num)
    return np.asarray(vector, dtype=np.float64)


def prepare_sprint_features(inputs: Mapping[str, Any]) -> np.ndarray:
    """Prepare the ordered sprint-risk feature vector from a request dict."""
    return _prepare(inputs, SPRINT_FEATURES, _SPRINT_BOUNDS, "sprint")


def prepare_task_features(inputs: Mapping[str, Any]) -> np.ndarray:
    """Prepare the ordered task-delay feature vector from a request dict."""
    return _prepare(inputs, TASK_FEATURES, _TASK_BOUNDS, "task")


def prepare_burnout_features(inputs: Mapping[str, Any]) -> np.ndarray:
    """Prepare the ordered burnout feature vector from a request dict."""
    return _prepare(inputs, BURNOUT_FEATURES, _BURNOUT_BOUNDS, "team member")


def df_to_matrix(
    frame: "Any", features: list[str], bounds: dict[str, tuple[float, float, float]], domain: str
) -> np.ndarray:
    """Convert a training DataFrame row-wise into the feature matrix.

    Used by the training pipeline; delegates to the same validation logic.
    """
    rows: list[np.ndarray] = []
    for _, row in frame.iterrows():
        rows.append(_prepare(row.to_dict(), features, bounds, domain))
    return np.vstack(rows)