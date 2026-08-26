from fastapi import HTTPException, status


class PredictionError(HTTPException):
    def __init__(self, detail: str = "Prediction failed") -> None:
        super().__init__(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail)


class ModelNotReadyError(HTTPException):
    def __init__(self, detail: str = "Model is not trained or not available") -> None:
        super().__init__(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=detail)


class InvalidInputError(HTTPException):
    def __init__(self, detail: str = "Invalid input data") -> None:
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class TrainingError(HTTPException):
    def __init__(self, detail: str = "Model training failed") -> None:
        super().__init__(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=detail)
