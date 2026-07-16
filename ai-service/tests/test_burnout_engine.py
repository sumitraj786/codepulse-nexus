
from app.engine.burnout_engine import BurnoutPredictionEngine


class TestBurnoutPredictionEngine:
    def test_low_burnout(self, burnout_engine: BurnoutPredictionEngine) -> None:
        result = burnout_engine.predict(
            workload_percentage=30.0,
            active_tasks=2,
            overdue_tasks=0,
            consecutive_sprints=1,
        )
        assert result["burnout_level"] == "low"
        assert result["burnout_score"] < 40.0

    def test_medium_burnout(self, burnout_engine: BurnoutPredictionEngine) -> None:
        result = burnout_engine.predict(
            workload_percentage=75.0,
            active_tasks=6,
            overdue_tasks=2,
            consecutive_sprints=4,
        )
        assert result["burnout_level"] == "medium"
        assert 40.0 <= result["burnout_score"] < 70.0

    def test_high_burnout(self, burnout_engine: BurnoutPredictionEngine) -> None:
        result = burnout_engine.predict(
            workload_percentage=90.0,
            active_tasks=8,
            overdue_tasks=4,
            consecutive_sprints=5,
        )
        assert result["burnout_level"] == "high"
        assert result["burnout_score"] >= 70.0

    def test_boundary_zero(self, burnout_engine: BurnoutPredictionEngine) -> None:
        result = burnout_engine.predict(
            workload_percentage=0.0,
            active_tasks=0,
            overdue_tasks=0,
            consecutive_sprints=1,
        )
        assert result["burnout_score"] == 0.0
        assert result["burnout_level"] == "low"

    def test_version(self, burnout_engine: BurnoutPredictionEngine) -> None:
        assert burnout_engine.version == "rule-v1"

    def test_train_no_op(self, burnout_engine: BurnoutPredictionEngine) -> None:
        result = burnout_engine.train()
        assert result["status"] == "no_op"
