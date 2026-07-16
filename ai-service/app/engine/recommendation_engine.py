
from app.models.request import RecommendationRequest
from app.models.response import RecommendationOut


class RecommendationEngine:
    """Generates actionable recommendations from risk factor analysis.

    Phase 1 uses deterministic business rules.  Future ML models can
    generate contextual recommendations without changing this API.
    """

    def generate(
        self, req: RecommendationRequest
    ) -> list[RecommendationOut]:
        recommendations: list[RecommendationOut] = []

        risk = req.risk_score
        delay = req.delay_probability
        burnout = req.burnout_score
        blocked = req.blocked_task_count
        overdue = req.overdue_task_count
        completion = req.completion_rate

        if req.entity_type == "sprint":
            recommendations.extend(self._sprint_recommendations(
                risk, delay, completion, blocked, overdue
            ))
        elif req.entity_type == "task":
            recommendations.extend(self._task_recommendations(
                delay, blocked
            ))
        elif req.entity_type == "team":
            recommendations.extend(self._team_recommendations(
                burnout, workload=risk
            ))

        return recommendations

    def _sprint_recommendations(
        self,
        risk: float | None,
        delay: float | None,
        completion: float,
        blocked: int,
        overdue: int,
    ) -> list[RecommendationOut]:
        recs: list[RecommendationOut] = []

        if risk is not None and risk >= 70.0:
            recs.append(RecommendationOut(
                priority="critical",
                category="sprint_health",
                message="Sprint is at high risk of failure. Consider descoping low-priority stories."
            ))
        elif risk is not None and risk >= 40.0:
            recs.append(RecommendationOut(
                priority="high",
                category="sprint_health",
                message="Sprint shows moderate risk. Increase daily standup frequency to identify blockers early."
            ))

        if blocked > 2:
            recs.append(RecommendationOut(
                priority="high",
                category="blocker_resolution",
                message=f"{blocked} tasks are blocked. Schedule a triage session to unblock."
            ))

        if overdue > 3:
            recs.append(RecommendationOut(
                priority="high",
                category="overdue_tasks",
                message=f"{overdue} tasks are overdue. Reassign or reprioritize."
            ))

        if completion < 30.0:
            recs.append(RecommendationOut(
                priority="critical",
                category="completion",
                message="Very low completion rate. Consider splitting remaining work into a follow-up sprint."
            ))

        if delay is not None and delay > 50.0:
            recs.append(RecommendationOut(
                priority="medium",
                category="review_process",
                message="High delay probability. Streamline code review pipeline (shorter PRs, dedicated reviewers)."
            ))

        return recs

    def _task_recommendations(
        self, delay: float | None, blocked: bool | int
    ) -> list[RecommendationOut]:
        recs: list[RecommendationOut] = []
        if blocked:
            recs.append(RecommendationOut(
                priority="high",
                category="blocked_task",
                message="Task is blocked. Identify and resolve the dependency."
            ))
        if delay is not None and delay > 60.0:
            recs.append(RecommendationOut(
                priority="medium",
                category="delay_risk",
                message="Task has high delay risk. Consider pair programming or scope reduction."
            ))
        return recs

    def _team_recommendations(
        self, burnout: float | None, workload: float | None
    ) -> list[RecommendationOut]:
        recs: list[RecommendationOut] = []
        if burnout is not None and burnout >= 70.0:
            recs.append(RecommendationOut(
                priority="critical",
                category="burnout",
                message="Team member shows high burnout risk. Reduce workload and consider time off."
            ))
        elif burnout is not None and burnout >= 40.0:
            recs.append(RecommendationOut(
                priority="high",
                category="burnout",
                message="Moderate burnout risk. Monitor workload redistribution."
            ))

        if workload is not None and workload > 80.0:
            recs.append(RecommendationOut(
                priority="high",
                category="workload",
                message="Excessive workload detected. Redistribute tasks across the team."
            ))

        return recs
