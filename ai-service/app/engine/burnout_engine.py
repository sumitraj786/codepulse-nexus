from typing import Any

from app.engine.base import BasePredictionEngine


class BurnoutPredictionEngine(BasePredictionEngine):
    """Rule-based burnout predictor.

    Flags individuals at risk based on workload imbalance and
    task accumulation.  Designed to be swapped for an ML model
    that consumes historical workload + git activity.
    """

    WEIGHTS = {
        "workload_percentage": 0.40,
        "active_tasks": 0.30,
        "overdue_tasks": 0.20,
        "consecutive_sprints": 0.10,
    }

    @property
    def version(self) -> str:
        return "rule-v1"

    def predict(self, **inputs: Any) -> dict[str, Any]:
        workload = self._clamp(inputs.get("workload_percentage", 0.0), 0.0, 100.0)
        active = self._clamp(inputs.get("active_tasks", 0), 0.0, 50.0)
        overdue = self._clamp(inputs.get("overdue_tasks", 0), 0.0, 20.0)
        sprints = self._clamp(inputs.get("consecutive_sprints", 1), 1.0, 20.0)

        scores = {
            "workload_score": self._workload_score(workload),
            "active_tasks_score": self._active_tasks_score(active),
            "overdue_score": self._overdue_score(overdue),
            "consecutive_sprints_score": self._sprint_score(sprints),
        }

        raw = (
            scores["workload_score"] * self.WEIGHTS["workload_percentage"]
            + scores["active_tasks_score"] * self.WEIGHTS["active_tasks"]
            + scores["overdue_score"] * self.WEIGHTS["overdue_tasks"]
            + scores["consecutive_sprints_score"] * self.WEIGHTS["consecutive_sprints"]
        )

        burnout_score = min(100.0, max(0.0, raw))

        return {
            "burnout_score": round(burnout_score, 2),
            "burnout_level": self._classify(burnout_score),
            "factors": scores,
        }

    def train(self, training_data: Any = None) -> dict[str, Any]:
        return {"status": "no_op", "message": "Rule engine does not require training"}

    def _workload_score(self, val: float) -> float:
        if val <= 40.0:
            return 0.0
        if val <= 60.0:
            return 15.0 + (val - 40.0) * 1.0
        if val <= 80.0:
            return 35.0 + (val - 60.0) * 2.0
        return 75.0 + (val - 80.0) * 2.5

    def _active_tasks_score(self, val: float) -> float:
        if val <= 3:
            return 0.0
        if val <= 6:
            return 20.0 + (val - 3) * 10.0
        return 50.0 + (val - 6) * 15.0

    def _overdue_score(self, val: float) -> float:
        return min(100.0, val * 20.0)

    def _sprint_score(self, val: float) -> float:
        if val <= 2:
            return 0.0
        if val <= 4:
            return 10.0 + (val - 2) * 10.0
        return 30.0 + (val - 4) * 20.0

    def _classify(self, score: float) -> str:
        if score >= 70.0:
            return "high"
        if score >= 40.0:
            return "medium"
        return "low"

    @staticmethod
    def _clamp(val: float, lo: float, hi: float) -> float:
        return max(lo, min(hi, float(val)))
