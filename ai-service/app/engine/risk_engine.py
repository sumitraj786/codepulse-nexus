from typing import Any

from app.engine.base import BasePredictionEngine


class RiskPredictionEngine(BasePredictionEngine):
    """Rule-based sprint risk predictor.

    Weights and thresholds are derived from heuristic project-management
    rules.  Each factor contributes a weighted penalty to a baseline
    score of 100 (no risk).

    Replace this class with an ML-backed implementation that also
    implements BasePredictionEngine.
    """

    WEIGHTS = {
        "sprint_completion": 0.30,
        "review_delay": 0.25,
        "blocked_tasks": 0.20,
        "workload": 0.15,
        "overdue_tasks": 0.10,
    }

    @property
    def version(self) -> str:
        return "rule-v1"

    def predict(self, **inputs: Any) -> dict[str, Any]:
        completion = self._clamp(inputs.get("sprint_completion", 0.0), 0.0, 100.0)
        delay = self._clamp(inputs.get("review_delay_days", 0), 0.0, 100.0)
        blocked = self._clamp(inputs.get("blocked_tasks", 0), 0.0, 100.0)
        workload = self._clamp(inputs.get("workload_percentage", 0.0), 0.0, 100.0)
        overdue = self._clamp(inputs.get("overdue_tasks", 0), 0.0, 100.0)

        scores = {
            "sprint_completion": self._completion_penalty(completion),
            "review_delay": self._delay_penalty(delay),
            "blocked_tasks": self._blocked_penalty(blocked),
            "workload": self._workload_penalty(workload),
            "overdue_tasks": self._overdue_penalty(overdue),
        }

        raw_score = (
            scores["sprint_completion"] * self.WEIGHTS["sprint_completion"]
            + scores["review_delay"] * self.WEIGHTS["review_delay"]
            + scores["blocked_tasks"] * self.WEIGHTS["blocked_tasks"]
            + scores["workload"] * self.WEIGHTS["workload"]
            + scores["overdue_tasks"] * self.WEIGHTS["overdue_tasks"]
        )

        risk_score = min(100.0, max(0.0, raw_score))

        delay_prob = self._estimate_delay_probability(
            completion, workload, overdue
        )

        return {
            "risk_score": round(risk_score, 2),
            "delay_probability": round(delay_prob, 2),
            "risk_level": self._classify(risk_score),
            "factors": scores,
        }

    def train(self, training_data: Any = None) -> dict[str, Any]:
        return {"status": "no_op", "message": "Rule engine does not require training"}

    def _completion_penalty(self, val: float) -> float:
        if val >= 80.0:
            return 0.0
        if val >= 50.0:
            return 20.0 + (80.0 - val) * 0.5
        if val >= 20.0:
            return 40.0 + (50.0 - val) * 0.8
        return 60.0 + (20.0 - val) * 1.5

    def _delay_penalty(self, val: float) -> float:
        if val <= 1:
            return 0.0
        if val <= 3:
            return 20.0 + (val - 1) * 10.0
        if val <= 7:
            return 40.0 + (val - 3) * 7.5
        return 70.0 + (val - 7) * 3.0

    def _blocked_penalty(self, val: float) -> float:
        return min(100.0, val * 12.0)

    def _workload_penalty(self, val: float) -> float:
        if val <= 50.0:
            return 0.0
        if val <= 70.0:
            return (val - 50.0) * 0.5
        if val <= 90.0:
            return 10.0 + (val - 70.0) * 2.0
        return 50.0 + (val - 90.0) * 5.0

    def _overdue_penalty(self, val: float) -> float:
        return min(100.0, val * 15.0)

    def _estimate_delay_probability(
        self, completion: float, workload: float, overdue: float
    ) -> float:
        p = 0.0
        if completion < 30.0:
            p += 40.0
        elif completion < 60.0:
            p += 20.0
        if workload > 80.0:
            p += 25.0
        if overdue > 3:
            p += 20.0
        elif overdue > 0:
            p += 10.0
        return min(100.0, p)

    def _classify(self, score: float) -> str:
        if score >= 70.0:
            return "high"
        if score >= 40.0:
            return "medium"
        return "low"

    @staticmethod
    def _clamp(val: float, lo: float, hi: float) -> float:
        return max(lo, min(hi, float(val)))
