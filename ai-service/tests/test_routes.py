import pytest
from pytest_asyncio import fixture as async_fixture
from httpx import AsyncClient, ASGITransport

from app.main import app


@async_fixture
async def client() -> AsyncClient:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient) -> None:
    resp = await client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert "version" in data


@pytest.mark.asyncio
async def test_predict_sprint_risk(client: AsyncClient) -> None:
    payload = {
        "sprint_completion": 50.0,
        "review_delay_days": 2,
        "blocked_tasks": 1,
        "workload_percentage": 70.0,
        "overdue_tasks": 1,
    }
    resp = await client.post("/api/v1/predict/sprint-risk", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "risk_score" in data
    assert "delay_probability" in data
    assert "risk_level" in data
    assert data["risk_level"] in ("low", "medium", "high")


@pytest.mark.asyncio
async def test_predict_task_delay(client: AsyncClient) -> None:
    payload = {
        "story_points": 8.0,
        "dependencies_count": 2,
        "blocked": True,
        "assignee_workload": 80.0,
        "code_cyclomatic_complexity": 15,
    }
    resp = await client.post("/api/v1/predict/task-delay", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["entity_type"] == "task"
    assert "risk_score" in data


@pytest.mark.asyncio
async def test_predict_burnout(client: AsyncClient) -> None:
    payload = {
        "workload_percentage": 85.0,
        "active_tasks": 6,
        "overdue_tasks": 3,
        "consecutive_sprints": 4,
    }
    resp = await client.post("/api/v1/predict/burnout-risk", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "burnout_score" in data
    assert "burnout_level" in data


@pytest.mark.asyncio
async def test_recommendations(client: AsyncClient) -> None:
    payload = {
        "entity_type": "sprint",
        "risk_score": 85.0,
        "blocked_task_count": 3,
        "overdue_task_count": 2,
        "completion_rate": 25.0,
    }
    resp = await client.post("/api/v1/recommendations", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "recommendations" in data
    assert len(data["recommendations"]) > 0


@pytest.mark.asyncio
async def test_trigger_training(client: AsyncClient) -> None:
    resp = await client.post("/api/v1/train")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "success"


@pytest.mark.asyncio
async def test_invalid_input_returns_400(client: AsyncClient) -> None:
    payload = {
        "sprint_completion": -10.0,
        "review_delay_days": -5,
        "blocked_tasks": -1,
        "workload_percentage": 999.0,
        "overdue_tasks": -3,
    }
    resp = await client.post("/api/v1/predict/sprint-risk", json=payload)
    assert resp.status_code == 422
    data = resp.json()
    assert "detail" in data


@pytest.mark.asyncio
async def test_openapi_schema(client: AsyncClient) -> None:
    resp = await client.get("/openapi.json")
    assert resp.status_code == 200
    schema = resp.json()
    assert schema["info"]["title"] == "CodePulse Nexus AI Service"
    assert "/api/v1/predict/sprint-risk" in schema["paths"]
    assert "/api/v1/predict/task-delay" in schema["paths"]
    assert "/api/v1/predict/burnout-risk" in schema["paths"]
    assert "/api/v1/recommendations" in schema["paths"]
    assert "/api/v1/train" in schema["paths"]
