from abc import ABC, abstractmethod
from typing import Any


class BasePredictionEngine(ABC):
    """Abstract interface for prediction engines.

    ML models can implement this contract and replace rule-based
    engines without changing callers or API contracts.
    """

    @abstractmethod
    def predict(self, **inputs: Any) -> dict[str, Any]:
        ...

    @abstractmethod
    def train(self, training_data: Any = None) -> dict[str, Any]:
        ...

    @property
    @abstractmethod
    def version(self) -> str:
        ...
