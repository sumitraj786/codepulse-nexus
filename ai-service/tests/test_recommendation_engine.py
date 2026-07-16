
from app.models.request import RecommendationRequest
from app.engine.recommendation_engine import RecommendationEngine


class TestRecommendationEngine:
    def test_high_risk_sprint(self, recommendation_engine: RecommendationEngine) -> None:
        req = RecommendationRequest(
            entity_type="sprint",
            risk_score=85.0,
            blocked_task_count=5,
            overdue_task_count=4,
            completion_rate=20.0,
        )
        recs = recommendation_engine.generate(req)
        assert len(recs) >= 3
        priorities = [r.priority for r in recs]
        assert "critical" in priorities
        messages = " ".join(r.message for r in recs)
        assert "high risk" in messages.lower()

    def test_low_risk_sprint(self, recommendation_engine: RecommendationEngine) -> None:
        req = RecommendationRequest(
            entity_type="sprint",
            risk_score=15.0,
            blocked_task_count=0,
            overdue_task_count=0,
            completion_rate=95.0,
        )
        recs = recommendation_engine.generate(req)
        assert len(recs) == 0

    def test_medium_risk_sprint(self, recommendation_engine: RecommendationEngine) -> None:
        req = RecommendationRequest(
            entity_type="sprint",
            risk_score=50.0,
            delay_probability=55.0,
            blocked_task_count=0,
            overdue_task_count=0,
            completion_rate=60.0,
        )
        recs = recommendation_engine.generate(req)
        assert len(recs) >= 2

    def test_team_burnout_critical(self, recommendation_engine: RecommendationEngine) -> None:
        req = RecommendationRequest(
            entity_type="team",
            burnout_score=85.0,
            blocked_task_count=0,
            overdue_task_count=0,
            completion_rate=50.0,
        )
        recs = recommendation_engine.generate(req)
        priorities = [r.priority for r in recs]
        assert "critical" in priorities

    def test_team_excessive_workload(self, recommendation_engine: RecommendationEngine) -> None:
        req = RecommendationRequest(
            entity_type="team",
            risk_score=90.0,
            burnout_score=30.0,
            blocked_task_count=0,
            overdue_task_count=0,
            completion_rate=50.0,
        )
        recs = recommendation_engine.generate(req)
        messages = " ".join(r.message for r in recs)
        assert "workload" in messages.lower()

    def test_blocked_task(self, recommendation_engine: RecommendationEngine) -> None:
        req = RecommendationRequest(
            entity_type="task",
            delay_probability=80.0,
            blocked_task_count=1,
            overdue_task_count=0,
            completion_rate=0.0,
        )
        recs = recommendation_engine.generate(req)
        assert len(recs) >= 2
