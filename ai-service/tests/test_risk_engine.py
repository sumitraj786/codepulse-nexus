import pytest

from app.engine.risk_engine import RiskPredictionEngine


class TestRiskPredictionEngine:
    def test_low_risk(self, risk_engine: RiskPredictionEngine) -> None:
        result = risk_engine.predict(
            sprint_completion=90.0,
            review_delay_days=0,
            blocked_tasks=0,
            workload_percentage=40.0,
            overdue_tasks=0,
        )
        assert result["risk_level"] == "low"
        assert result["risk_score"] < 40.0
        assert result["delay_probability"] < 50.0
        assert "factors" in result

    def test_medium_risk(self, risk_engine: RiskPredictionEngine) -> None:
        result = risk_engine.predict(
            sprint_completion=30.0,
            review_delay_days=5,
            blocked_tasks=3,
            workload_percentage=75.0,
            overdue_tasks=2,
        )
        assert result["risk_level"] == "medium"
        assert 40.0 <= result["risk_score"] < 70.0

    def test_high_risk(self, risk_engine: RiskPredictionEngine) -> None:
        result = risk_engine.predict(
            sprint_completion=10.0,
            review_delay_days=14,
            blocked_tasks=8,
            workload_percentage=95.0,
            overdue_tasks=6,
        )
        assert result["risk_level"] == "high"
        assert result["risk_score"] >= 70.0

    def test_clamping_upper(self, risk_engine: RiskPredictionEngine) -> None:
        result = risk_engine.predict(
            sprint_completion=999.0,
            review_delay_days=999,
            blocked_tasks=999,
            workload_percentage=999.0,
            overdue_tasks=999,
        )
        assert result["risk_score"] == 100.0
        assert result["risk_level"] == "high"

    def test_version(self, risk_engine: RiskPredictionEngine) -> None:
        assert risk_engine.version == "rule-v1"

    def test_train_no_op(self, risk_engine: RiskPredictionEngine) -> None:
        result = risk_engine.train()
        assert result["status"] == "no_op"

    @pytest.mark.parametrize(
        ("completion", "workload", "overdue", "expected_min"),
        [
            (20.0, 50.0, 0, 20.0),
            (10.0, 90.0, 5, 40.0),
        ],
    )
    def test_delay_probability_heuristics(
        self,
        risk_engine: RiskPredictionEngine,
        completion: float,
        workload: float,
        overdue: float,
        expected_min: float,
    ) -> None:
        result = risk_engine.predict(
            sprint_completion=completion,
            review_delay_days=0,
            blocked_tasks=0,
            workload_percentage=workload,
            overdue_tasks=overdue,
        )
        assert result["delay_probability"] >= expected_min
