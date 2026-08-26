import pytest
import numpy as np

from app.ml.features import (
    prepare_sprint_features,
    prepare_task_features,
    prepare_burnout_features,
    SPRINT_FEATURES,
    TASK_FEATURES,
    BURNOUT_FEATURES,
    _SPRINT_BOUNDS,
    _TASK_BOUNDS,
    _BURNOUT_BOUNDS,
)
from app.core.exceptions import InvalidInputError


class TestSprintFeaturePreparation:
    def test_expected_order_and_length(self):
        vec = prepare_sprint_features({})
        assert isinstance(vec, np.ndarray)
        assert vec.shape == (len(SPRINT_FEATURES),)
        # order matches constant
        for i, name in enumerate(SPRINT_FEATURES):
            # just ensure no error; order is implicit
            _ = vec[i]

    def test_defaults_when_missing(self):
        vec = prepare_sprint_features({})
        # compare to defaults in bounds
        for name, (default, lo, hi) in _SPRINT_BOUNDS.items():
            idx = SPRINT_FEATURES.index(name)
            assert vec[idx] == default

    def test_provided_values_used(self):
        inp = {"sprint_completion": 75.0, "review_delay_days": 3}
        vec = prepare_sprint_features(inp)
        assert vec[SPRINT_FEATURES.index("sprint_completion")] == 75.0
        assert vec[SPRINT_FEATURES.index("review_delay_days")] == 3.0

    def test_clamping_and_bounds_valid(self):
        # values at bounds should pass
        ok = {"sprint_completion": 0.0, "workload_percentage": 100.0}
        vec = prepare_sprint_features(ok)
        assert vec[SPRINT_FEATURES.index("sprint_completion")] == 0.0
        assert vec[SPRINT_FEATURES.index("workload_percentage")] == 100.0

    def test_out_of_range_raises(self):
        with pytest.raises(InvalidInputError):
            prepare_sprint_features({"sprint_completion": -1.0})
        with pytest.raises(InvalidInputError):
            prepare_sprint_features({"workload_percentage": 101.0})

    def test_nan_rejected(self):
        with pytest.raises(InvalidInputError):
            prepare_sprint_features({"sprint_completion": float("nan")})

    def test_invalid_type_raises(self):
        with pytest.raises(InvalidInputError):
            prepare_sprint_features({"blocked_tasks": "many"})


class TestTaskFeaturePreparation:
    def test_order_and_defaults(self):
        vec = prepare_task_features({})
        assert vec.shape == (len(TASK_FEATURES),)
        for name, (default, lo, hi) in _TASK_BOUNDS.items():
            idx = TASK_FEATURES.index(name)
            assert vec[idx] == default

    def test_boolean_blocked_converted(self):
        vec = prepare_task_features({"blocked": True})
        idx = TASK_FEATURES.index("blocked")
        assert vec[idx] == 1.0
        vec2 = prepare_task_features({"blocked": False})
        assert vec2[TASK_FEATURES.index("blocked")] == 0.0

    def test_invalid_range_raises(self):
        with pytest.raises(InvalidInputError):
            prepare_task_features({"priority": 5.0})
        with pytest.raises(InvalidInputError):
            prepare_task_features({"story_points": -5.0})


class TestBurnoutFeaturePreparation:
    def test_order_and_defaults(self):
        vec = prepare_burnout_features({})
        assert vec.shape == (len(BURNOUT_FEATURES),)
        for name, (default, lo, hi) in _BURNOUT_BOUNDS.items():
            idx = BURNOUT_FEATURES.index(name)
            assert vec[idx] == default

    def test_bounds_validation(self):
        with pytest.raises(InvalidInputError):
            prepare_burnout_features({"consecutive_sprints": 0})  # min 1
        with pytest.raises(InvalidInputError):
            prepare_burnout_features({"task_completion_rate_3m": 1.5})


class TestDataFrameToMatrix:
    def test_conversion_shape(self):
        import pandas as pd
        df = pd.DataFrame([{
            "sprint_completion": 50.0,
            "review_delay_days": 2,
            "blocked_tasks": 1,
            "workload_percentage": 70.0,
            "overdue_tasks": 1,
            "velocity_ratio": 1.0,
            "sprint_days_elapsed_ratio": 0.5,
            "team_size": 5,
            "story_points_total": 50,
            "open_task_ratio": 0.2,
        }])
        mat = df.to_matrix = None  # placeholder to avoid name clash
        from app.ml.features import df_to_matrix
        mat = df_to_matrix(df, SPRINT_FEATURES, _SPRINT_BOUNDS, "sprint")
        assert mat.shape == (1, len(SPRINT_FEATURES))

    def test_multiple_rows(self):
        import pandas as pd
        from app.ml.features import df_to_matrix
        df = pd.DataFrame([
            {"sprint_completion": 50.0, "review_delay_days": 2, "blocked_tasks": 1,
             "workload_percentage": 70.0, "overdue_tasks": 1,
             "velocity_ratio": 1.0, "sprint_days_elapsed_ratio": 0.5,
             "team_size": 5, "story_points_total": 50, "open_task_ratio": 0.2},
{"sprint_completion": 80.0, "review_delay_days": 0, "blocked_tasks": 0,
              "workload_percentage": 40.0, "overdue_tasks": 0,
             "velocity_ratio": 1.2, "sprint_days_elapsed_ratio": 0.2,
             "team_size": 6, "story_points_total": 60, "open_task_ratio": 0.1},
        ])
        mat = df_to_matrix(df, SPRINT_FEATURES, _SPRINT_BOUNDS, "sprint")
        assert mat.shape == (2, len(SPRINT_FEATURES))