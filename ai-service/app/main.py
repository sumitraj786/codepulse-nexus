import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.routes import router, router_rec, router_train
from app.core.config import settings
from app.core.exceptions import PredictionError, ModelNotReadyError, InvalidInputError, TrainingError
from app.models.response import ErrorResponse

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Phase 2: load ML models once at startup when ML mode is enabled.
    # Missing/corrupt models do NOT crash the service: the dependency
    # factory degrades to the Phase 1 rule engine (plan §11).
    if settings.model_class == "ml":
        from app.ml.registry import load_registry, set_registry

        registry = load_registry(settings.model_dir)
        set_registry(registry)
        if registry.available:
            logger.info(
                "ML mode: loaded models %s (unavailable: %s)",
                sorted(registry.available), sorted(registry.unavailable) or "none",
            )
        else:
            logger.warning(
                "ML mode requested but NO models loaded from '%s'; "
                "falling back to rule engines", settings.model_dir,
            )
    else:
        logger.info("Rule mode: Phase 1 engines active")
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-driven prediction engine for software delivery risk intelligence.",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


@app.exception_handler(PredictionError)
async def prediction_error_handler(_request: Request, exc: PredictionError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(detail=exc.detail, error_code="PREDICTION_ERROR").model_dump(),
    )


@app.exception_handler(ModelNotReadyError)
async def model_not_ready_handler(_request: Request, exc: ModelNotReadyError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(detail=exc.detail, error_code="MODEL_NOT_READY").model_dump(),
    )


@app.exception_handler(InvalidInputError)
async def invalid_input_handler(_request: Request, exc: InvalidInputError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(detail=exc.detail, error_code="INVALID_INPUT").model_dump(),
    )


@app.exception_handler(TrainingError)
async def training_error_handler(_request: Request, exc: TrainingError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(detail=exc.detail, error_code="TRAINING_ERROR").model_dump(),
    )


app.include_router(router)
app.include_router(router_rec)
app.include_router(router_train)


@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "version": settings.app_version}
