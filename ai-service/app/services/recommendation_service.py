import uuid

from app.core.dependencies import get_recommendation_engine
from app.core.exceptions import InvalidInputError
from app.models.request import RecommendationRequest
from app.models.response import RecommendationListResponse


class RecommendationService:
    def __init__(self) -> None:
        self._engine = get_recommendation_engine()

    def generate(self, req: RecommendationRequest) -> RecommendationListResponse:
        self._validate(req)
        recommendations = self._engine.generate(req)
        return RecommendationListResponse(
            entity_type=req.entity_type,
            entity_id=str(uuid.uuid4()),
            recommendations=recommendations,
        )

    def _validate(self, req: RecommendationRequest) -> None:
        valid_entities = {"sprint", "task", "team"}
        if req.entity_type not in valid_entities:
            raise InvalidInputError(
                f"entity_type must be one of {', '.join(sorted(valid_entities))}"
            )
