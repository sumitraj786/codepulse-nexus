import uuid

from app.core.dependencies import get_burnout_engine, get_risk_engine, get_task_delay_engine
from app.core.exceptions import PredictionError, TrainingError
from app.engine.base import BasePredictionEngine
from app.models.request import SprintRiskRequest, TaskDelayRequest, BurnoutRequest
from app.models.response import (
    RiskPredictionResponse,
    SprintRiskResponse,
    BurnoutResponse,
    TrainResponse,
)


class PredictionService:
    """Orchestrates prediction engines.

    Services are the boundary between API and engine layer.
    They handle ID generation, validation, and response mapping
    so that engines stay focused on pure computation.
    """

    def __init__(self) -> None:
        self._risk_engine: BasePredictionEngine = get_risk_engine()
        self._burnout_engine: BasePredictionEngine = get_burnout_engine()
        # Dedicated task-delay engine (ML mode). None in rule mode, where
        # task-delay requests are mapped onto the risk engine (Phase 1
        # behaviour preserved byte-for-byte).
        self._task_delay_engine: BasePredictionEngine | None = get_task_delay_engine()

    def predict_sprint_risk(self, req: SprintRiskRequest) -> SprintRiskResponse:
        self._validate(req)
        try:
            result = self._risk_engine.predict(**req.model_dump())
        except Exception as exc:
            raise PredictionError(str(exc)) from exc

        return SprintRiskResponse(
            sprint_id=str(uuid.uuid4()),
            risk_score=result["risk_score"],
            delay_probability=result["delay_probability"],
            risk_level=result["risk_level"],
            factors=result.get("factors", {}),
            recommended_action=self._recommend_action(result["risk_level"]),
            model_version=self._risk_engine.version,
        )

    def predict_task_delay(self, req: TaskDelayRequest) -> RiskPredictionResponse:
        try:
            if self._task_delay_engine is not None:
                # ML mode: the dedicated task-delay model consumes the raw
                # request fields (story_points, dependencies_count, ...).
                result = self._task_delay_engine.predict(**req.model_dump())
                model_version = self._task_delay_engine.version
            else:
                # Rule mode: Phase 1 mapping preserved exactly.
                inputs = req.model_dump()
                result = self._risk_engine.predict(
                    sprint_completion=100.0,
                    review_delay_days=inputs.get("dependencies_count", 0) * 1.5,
                    blocked_tasks=1 if inputs.get("blocked", False) else 0,
                    workload_percentage=inputs.get("assignee_workload", 0.0),
                    overdue_tasks=1 if not inputs.get("blocked", False) else 0,
                )
                model_version = self._risk_engine.version
        except Exception as exc:
            raise PredictionError(str(exc)) from exc

        return RiskPredictionResponse(
            prediction_id=str(uuid.uuid4()),
            entity_type="task",
            risk_score=result["risk_score"],
            delay_probability=result["delay_probability"],
            risk_level=result["risk_level"],
            recommended_action=self._recommend_action(result["risk_level"]),
            model_version=model_version,
        )

    def predict_burnout(self, req: BurnoutRequest) -> BurnoutResponse:
        try:
            result = self._burnout_engine.predict(**req.model_dump())
        except Exception as exc:
            raise PredictionError(str(exc)) from exc

        return BurnoutResponse(
            team_id=str(uuid.uuid4()),
            burnout_score=result["burnout_score"],
            burnout_level=result["burnout_level"],
            factors=result.get("factors", {}),
            recommended_action=self._burnout_action(result["burnout_level"]),
            model_version=self._burnout_engine.version,
        )

    def train(self) -> TrainResponse:
        try:
            risk_result = self._risk_engine.train()
            self._burnout_engine.train()
            if self._task_delay_engine is not None:
                self._task_delay_engine.train()
        except Exception as exc:
            raise TrainingError(str(exc)) from exc

        return TrainResponse(
            status="success",
            message=risk_result.get("message", "Training completed"),
            model_version=self._risk_engine.version,
        )

    def _validate(self, req: SprintRiskRequest) -> None:
        pass

    @staticmethod
    def _recommend_action(level: str) -> str | None:
        actions = {
            "low": "No action needed",
            "medium": "Monitor closely and prepare mitigation plan",
            "high": "Immediate intervention required — escalate to management",
        }
        return actions.get(level)

    @staticmethod
    def _burnout_action(level: str) -> str | None:
        actions = {
            "low": "Maintain current workload balance",
            "medium": "Consider redistributing tasks",
            "high": "Immediate workload reduction recommended — consider time off",
        }
        return actions.get(level)
