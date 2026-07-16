from pydantic import BaseModel, Field
from typing import Optional


class SprintRiskRequest(BaseModel):
    sprint_completion: float = Field(default=0.0, ge=0.0, le=100.0, description="Sprint completion percentage")
    review_delay_days: int = Field(default=0, ge=0, description="Average review delay in days")
    blocked_tasks: int = Field(default=0, ge=0, description="Number of blocked tasks")
    workload_percentage: float = Field(default=0.0, ge=0.0, le=100.0, description="Team workload percentage")
    overdue_tasks: int = Field(default=0, ge=0, description="Number of overdue tasks")


class TaskDelayRequest(BaseModel):
    story_points: float = Field(default=0.0, ge=0.0, description="Story points estimate")
    dependencies_count: int = Field(default=0, ge=0, description="Number of dependencies")
    blocked: bool = Field(default=False, description="Whether the task is blocked")
    assignee_workload: float = Field(default=0.0, ge=0.0, le=100.0, description="Assignee workload percentage")
    code_cyclomatic_complexity: int = Field(default=0, ge=0, description="Code complexity score")


class BurnoutRequest(BaseModel):
    workload_percentage: float = Field(default=0.0, ge=0.0, le=100.0, description="Team member workload percentage")
    active_tasks: int = Field(default=0, ge=0, description="Number of active tasks assigned")
    overdue_tasks: int = Field(default=0, ge=0, description="Number of overdue tasks")
    consecutive_sprints: int = Field(default=1, ge=1, description="Number of consecutive sprints without break")


class RecommendationRequest(BaseModel):
    entity_type: str = Field(default="sprint", description="Entity type: sprint, task, or team")
    risk_score: Optional[float] = Field(default=None, ge=0.0, le=100.0, description="Current risk score")
    delay_probability: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    burnout_score: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    blocked_task_count: int = Field(default=0, ge=0)
    overdue_task_count: int = Field(default=0, ge=0)
    completion_rate: float = Field(default=0.0, ge=0.0, le=100.0)
