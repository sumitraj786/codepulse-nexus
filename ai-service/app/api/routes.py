from fastapi import APIRouter, status

from app.models.request import (
    SprintRiskRequest,
    TaskDelayRequest,
    BurnoutRequest,
    RecommendationRequest,
)
from app.models.response import (
    SprintRiskResponse,
    RiskPredictionResponse,
    BurnoutResponse,
    RecommendationListResponse,
    TrainResponse,
)
from app.services.prediction_service import PredictionService
from app.services.recommendation_service import RecommendationService

router = APIRouter(prefix="/api/v1/predict", tags=["Predictions"])

_prediction = PredictionService()
_recommendation = RecommendationService()


@router.post(
    "/sprint-risk",
    response_model=SprintRiskResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict sprint risk",
    description="Analyse sprint health factors and return a risk score, delay probability, and severity level.",
)
async def predict_sprint_risk(req: SprintRiskRequest) -> SprintRiskResponse:
    return _prediction.predict_sprint_risk(req)


@router.post(
    "/task-delay",
    response_model=RiskPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict task delay",
    description="Estimate likelihood of a task missing its deadline based on complexity, dependencies, and assignee load.",
)
async def predict_task_delay(req: TaskDelayRequest) -> RiskPredictionResponse:
    return _prediction.predict_task_delay(req)


@router.post(
    "/burnout-risk",
    response_model=BurnoutResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict burnout risk",
    description="Assess team member burnout risk based on workload, task count, and sprint history.",
)
async def predict_burnout(req: BurnoutRequest) -> BurnoutResponse:
    return _prediction.predict_burnout(req)


router_rec = APIRouter(prefix="/api/v1/recommendations", tags=["Recommendations"])


@router_rec.post(
    "",
    response_model=RecommendationListResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate recommendations",
    description="Generate actionable recommendations for sprint, task, or team based on risk factors.",
)
async def get_recommendations(req: RecommendationRequest) -> RecommendationListResponse:
    return _recommendation.generate(req)


router_train = APIRouter(prefix="/api/v1/train", tags=["Training"])


@router_train.post(
    "",
    response_model=TrainResponse,
    status_code=status.HTTP_200_OK,
    summary="Trigger model training",
    description="No-op in rule-based mode. Future ML implementations will use this endpoint to (re)train models.",
)
async def trigger_training() -> TrainResponse:
    return _prediction.train()
