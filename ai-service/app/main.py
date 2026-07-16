from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.routes import router, router_rec, router_train
from app.core.config import settings
from app.core.exceptions import PredictionError, ModelNotReadyError, InvalidInputError, TrainingError
from app.models.response import ErrorResponse


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Phase 2: load ML models here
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
