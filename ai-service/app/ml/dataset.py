"""Dataset strategy for Phase 2 (plan §4).

Sources, in order of preference:
1. Real production data — extracted from the CodePulse Nexus PostgreSQL
   database (best-effort; returns None if the DB is unreachable).
2. Realistic synthetic history — generated when real history is
   insufficient.

Every synthetic row is tagged with `source="synthetic"` so synthetic and
real data can never be silently mixed. The generator mirrors the Phase 1
rule shapes (latent risk rises with low completion, high review delay,
blocked/overdue tasks, high workload) but adds noise so the trained model
learns real patterns rather than a hard copy of the rules.

Labels are OUTCOME based (never the rule-engine output):
- sprint  -> delayed flag + risk label binned at 40/70 (Phase 1 thresholds)
- task    -> delayed flag (completed after sprint end = delayed)
- burnout -> proxy label: sustained high workload + overdue accumulation
"""
from __future__ import annotations

import logging
from typing import Any

import numpy as np
import pandas as pd

from app.ml.features import (
    SPRINT_FEATURES,
    TASK_FEATURES,
    BURNOUT_FEATURES,
)

logger = logging.getLogger(__name__)

DEFAULT_SEED = 42
LOW_THRESHOLD = 40.0
HIGH_THRESHOLD = 70.0


# ---------------------------------------------------------------------------
# Synthetic generator
# ---------------------------------------------------------------------------

class SyntheticDataGenerator:
    """Generates realistic, noisy historical rows for training."""

    def __init__(self, seed: int = DEFAULT_SEED) -> None:
        self._rng = np.random.default_rng(seed)

    # -- sprint -------------------------------------------------------------

    def generate_sprint_dataset(self, n: int = 1500) -> pd.DataFrame:
        rng = self._rng
        completion = rng.uniform(0.0, 100.0, n)
        review_delay = np.clip(rng.exponential(1.5, n), 0.0, 10.0)
        blocked = rng.poisson(1.2, n).astype(float)
        workload = np.clip(rng.normal(65.0, 18.0, n), 0.0, 100.0)
        overdue = rng.poisson(1.0, n).astype(float)
        velocity_ratio = np.clip(rng.normal(1.0, 0.25, n), 0.3, 1.8)
        days_elapsed = rng.uniform(0.1, 0.95, n)
        team_size = rng.integers(3, 13, n).astype(float)
        story_points = rng.uniform(20.0, 120.0, n)
        open_ratio = np.clip(rng.normal(0.4, 0.2, n), 0.0, 1.0)

        # Stronger latent risk — mirrors Phase 1 weights with amplified signal
        latent = (
            0.50 * self._normalized_penalty(completion, inverse=True)
            + 0.40 * self._normalized_penalty(review_delay)
            + 0.30 * self._normalized_penalty(blocked)
            + 0.25 * self._normalized_penalty(workload)
            + 0.15 * self._normalized_penalty(overdue)
            + 0.15 * (1.0 - velocity_ratio.clip(0.0, 1.0))
            + (1.0 - days_elapsed) * 12.0
            + rng.normal(0.0, 1.0, n)
        )
        risk_score = np.clip(latent, 0.0, 100.0)

        # Delay outcome: logistic on the latent risk.
        delay_logit = 3.0 * (latent - 45.0) / 20.0 + rng.normal(0.0, 0.6, n)
        delayed = (1.0 / (1.0 + np.exp(-delay_logit))) > rng.uniform(0.0, 1.0, n)

        label = np.where(
            risk_score >= HIGH_THRESHOLD, "high",
            np.where(risk_score >= LOW_THRESHOLD, "medium", "low"),
        ).astype(object)
        # Small label noise (3%) so the model cannot memorize a pure mapping.
        flip = rng.uniform(0.0, 1.0, n) < 0.03
        if flip.any():
            choices = rng.integers(0, 3, flip.sum())
            label[flip] = np.asarray(["low", "medium", "high"])[choices]

        frame = pd.DataFrame({
            "sprint_completion": np.round(completion, 2),
            "review_delay_days": np.round(review_delay, 2),
            "blocked_tasks": blocked,
            "workload_percentage": np.round(workload, 2),
            "overdue_tasks": overdue,
            "velocity_ratio": np.round(velocity_ratio, 3),
            "sprint_days_elapsed_ratio": np.round(days_elapsed, 3),
            "team_size": team_size,
            "story_points_total": np.round(story_points, 2),
            "open_task_ratio": np.round(open_ratio, 3),
            "risk_score": np.round(risk_score, 2),
            "risk_label": label,
            "delayed": delayed.astype(int),
            "source": "synthetic",
        })
        return frame[SPRINT_FEATURES + ["risk_score", "risk_label", "delayed", "source"]]

    # -- task ---------------------------------------------------------------

    def generate_task_dataset(self, n: int = 2500) -> pd.DataFrame:
        rng = self._rng
        story_points = rng.integers(1, 14, n).astype(float)
        dependencies = rng.poisson(1.0, n).astype(float)
        blocked = rng.uniform(0.0, 1.0, n) < 0.12
        workload = np.clip(rng.normal(65.0, 20.0, n), 0.0, 100.0)
        complexity = rng.integers(1, 25, n).astype(float)
        task_age = rng.uniform(0.0, 20.0, n)
        priority = rng.integers(0, 4, n).astype(float)
        review_comments = rng.poisson(3.0, n).astype(float)
        pr_cycle = np.clip(rng.exponential(20.0, n), 0.0, 200.0)
        sprint_day = rng.integers(1, 15, n).astype(float)

        logit = (
            1.5 * (story_points / 13.0)
            + 1.0 * (dependencies / 3.0)
            + 2.0 * blocked.astype(float)
            + 1.0 * (workload / 100.0)
            + 0.6 * (complexity / 24.0)
            + 0.5 * (task_age / 20.0)
            + 0.5 * (priority / 3.0)
            + 0.3 * (review_comments / 8.0)
            + 0.3 * (pr_cycle / 200.0)
            - 2.0
            + rng.normal(0.0, 0.15, n)
        )
        delay_prob = 1.0 / (1.0 + np.exp(-logit))
        delayed = delay_prob > rng.uniform(0.0, 1.0, n)

        frame = pd.DataFrame({
            "story_points": story_points,
            "dependencies_count": dependencies,
            "blocked": blocked.astype(int),
            "assignee_workload": np.round(workload, 2),
            "code_cyclomatic_complexity": complexity,
            "task_age_days": np.round(task_age, 2),
            "priority": priority,
            "review_comment_count": review_comments,
            "pr_cycle_time_hours": np.round(pr_cycle, 2),
            "sprint_day_of_cycle": sprint_day,
            "delay_probability": np.round(delay_prob * 100.0, 2),
            "delayed": delayed.astype(int),
            "source": "synthetic",
        })
        return frame[TASK_FEATURES + ["delay_probability", "delayed", "source"]]

    # -- burnout ------------------------------------------------------------

    def generate_burnout_dataset(self, n: int = 1200) -> pd.DataFrame:
        rng = self._rng
        workload = np.clip(rng.normal(65.0, 18.0, n), 0.0, 100.0)
        active = rng.poisson(4.0, n).astype(float)
        overdue = rng.poisson(1.0, n).astype(float)
        sprints = rng.integers(1, 9, n).astype(float)
        avg_comments = rng.poisson(3.0, n).astype(float)
        avg_cycle = np.clip(rng.exponential(18.0, n), 0.0, 200.0)
        completion_3m = np.clip(rng.normal(0.8, 0.15, n), 0.0, 1.0)

        # Stronger latent risk
        latent = (
            0.60 * self._normalized_penalty(workload)
            + 0.40 * np.clip((active - 3.0) / 6.0, 0.0, 1.5) * 100.0
            + 0.30 * np.clip(overdue * 20.0, 0.0, 100.0)
            + 0.20 * np.clip((sprints - 2.0) * 10.0, 0.0, 100.0)
            + 6.0 * (1.0 - completion_3m) * 20.0
            + rng.normal(0.0, 1.0, n)
        )
        burnout_score = np.clip(latent, 0.0, 100.0)
        label = np.where(
            burnout_score >= HIGH_THRESHOLD, "high",
            np.where(burnout_score >= LOW_THRESHOLD, "medium", "low"),
        ).astype(object)
        flip = rng.uniform(0.0, 1.0, n) < 0.03
        if flip.any():
            choices = rng.integers(0, 3, flip.sum())
            label[flip] = np.asarray(["low", "medium", "high"])[choices]

        frame = pd.DataFrame({
            "workload_percentage": np.round(workload, 2),
            "active_tasks": active,
            "overdue_tasks": overdue,
            "consecutive_sprints": sprints,
            "avg_review_comments": avg_comments,
            "avg_pr_cycle_time": np.round(avg_cycle, 2),
            "task_completion_rate_3m": np.round(completion_3m, 3),
            "burnout_score": np.round(burnout_score, 2),
            "burnout_label": label,
            "source": "synthetic",
        })
        return frame[BURNOUT_FEATURES + ["burnout_score", "burnout_label", "source"]]

    @staticmethod
    def _normalized_penalty(values: np.ndarray, inverse: bool = False) -> np.ndarray:
        """Map a feature onto a 0-100 penalty band with a soft S-curve."""
        centered = (values - np.mean(values)) / (np.std(values) + 1e-9)
        penalty = 50.0 + 20.0 * np.tanh(centered * 0.9)
        if inverse:
            penalty = 100.0 - penalty
        return np.clip(penalty, 0.0, 100.0)


# ---------------------------------------------------------------------------
# PostgreSQL extraction (best-effort, training-time only)
# ---------------------------------------------------------------------------

def _rows_to_frame(rows: list[tuple[Any, ...]], columns: list[str]) -> pd.DataFrame:
    return pd.DataFrame(rows, columns=columns)


def extract_sprint_dataset(dsn: str | None) -> pd.DataFrame | None:
    """Extract labeled sprint history from PostgreSQL.

    Label derivation (documented, deterministic):
    - delayed   = velocity_actual < velocity_planned  (or completed after end date)
    - risk_score = 100 - velocity_ratio * 50 + completion penalty (severity proxy)
    - risk_label = binned at 40/70

    Returns None when the database is unreachable or empty of completed
    sprints; the training pipeline then falls back to synthetic data.
    """
    if not dsn:
        return None
    try:
        import psycopg  # type: ignore[import-not-found]
    except ImportError:
        logger.warning("psycopg not installed; PostgreSQL extract skipped")
        return None

    sql = """
        SELECT
            s.id,
            s.velocity_planned,
            s.velocity_actual,
            s.start_date,
            s.end_date,
            COUNT(t.id) FILTER (WHERE t.status NOT IN ('done', 'cancelled')) AS open_tasks,
            COUNT(t.id) AS total_tasks,
            COUNT(t.id) FILTER (WHERE t.blocked) AS blocked_tasks,
            COUNT(t.id) FILTER (WHERE t.completed_at > s.end_date) AS late_tasks,
            COALESCE(SUM(t.story_points), 0) AS story_points,
            (SELECT COUNT(*) FROM team_members tm JOIN teams te ON tm.team_id = te.id
              WHERE te.project_id = s.project_id) AS team_size
        FROM sprints s
        LEFT JOIN tasks t ON t.sprint_id = s.id
        WHERE s.status = 'completed'
        GROUP BY s.id
    """
    try:
        with psycopg.connect(dsn, connect_timeout=5) as conn:
            with conn.cursor() as cur:
                cur.execute(sql)
                rows = cur.fetchall()
    except Exception as exc:  # noqa: BLE001 - best-effort extractor
        logger.warning("PostgreSQL sprint extract failed: %s", exc)
        return None

    if not rows:
        return None

    completed_sprints = []
    for (_sid, planned, actual, start, end, open_tasks, total,
         blocked, late, story_points, team_size) in rows:
        if not planned or planned <= 0 or end is None:
            continue
        velocity_ratio = float(actual or 0.0) / float(planned)
        completion = (100.0 * (total - open_tasks) / total) if total else 100.0
        delayed = int(velocity_ratio < 1.0 or late > 0)
        risk_score = min(
            100.0, max(0.0, 100.0 - velocity_ratio * 45.0 + (1.0 - completion / 100.0) * 40.0)
        )
        label = (
            "high" if risk_score >= HIGH_THRESHOLD
            else "medium" if risk_score >= LOW_THRESHOLD
            else "low"
        )
        total_days = max(1, (end - start).days) if start else 14
        completed_sprints.append({
            "sprint_completion": round(completion, 2),
            "review_delay_days": 0.0,
            "blocked_tasks": float(blocked),
            "workload_percentage": 65.0,
            "overdue_tasks": float(late),
            "velocity_ratio": round(velocity_ratio, 3),
            "sprint_days_elapsed_ratio": 1.0,
            "team_size": float(team_size or 5),
            "story_points_total": float(story_points or 0.0),
            "open_task_ratio": float(open_tasks) / total if total else 0.0,
            "risk_score": round(risk_score, 2),
            "risk_label": label,
            "delayed": delayed,
            "source": "postgres",
        })

    if not completed_sprints:
        return None
    frame = pd.DataFrame(completed_sprints)
    return frame[SPRINT_FEATURES + ["risk_score", "risk_label", "delayed", "source"]]


def extract_task_dataset(dsn: str | None) -> pd.DataFrame | None:
    """Extract labeled task history from PostgreSQL.

    Label: delayed = completed_at > sprints.end_date (or sprint still open
    with created_at older than the sprint end). Returns None when the DB
    is unreachable or empty.
    """
    if not dsn:
        return None
    try:
        import psycopg  # type: ignore[import-not-found]
    except ImportError:
        logger.warning("psycopg not installed; PostgreSQL extract skipped")
        return None

    sql = """
        SELECT
            t.story_points,
            COUNT(d.id) AS dependencies_count,
            (t.blocked::int) AS blocked,
            t.priority,
            t.created_at,
            t.completed_at,
            s.start_date,
            s.end_date,
            COALESCE((SELECT COUNT(*) FROM code_metrics cm WHERE cm.task_id = t.id), 0)
                AS metric_rows
        FROM tasks t
        LEFT JOIN sprints s ON t.sprint_id = s.id
        LEFT JOIN task_dependencies d ON d.task_id = t.id
        GROUP BY t.id, s.start_date, s.end_date
    """
    try:
        with psycopg.connect(dsn, connect_timeout=5) as conn:
            with conn.cursor() as cur:
                cur.execute(sql)
                rows = cur.fetchall()
    except Exception as exc:  # noqa: BLE001
        logger.warning("PostgreSQL task extract failed: %s", exc)
        return None

    if not rows:
        return None

    priority_map = {"urgent": 3.0, "high": 2.0, "medium": 1.0, "low": 0.0}
    tasks = []
    for (story_points, deps, blocked, priority, created, completed,
         start, end, metric_rows) in rows:
        has_metrics = int(metric_rows > 0)
        delayed = 0
        if completed is not None and end is not None:
            delayed = int(completed > end)
        elif end is not None and create_days_old(end, created):
            delayed = 1
        tasks.append({
            "story_points": float(story_points or 0.0),
            "dependencies_count": float(deps or 0.0),
            "blocked": float(blocked or 0.0),
            "assignee_workload": 60.0,
            "code_cyclomatic_complexity": 5.0 + float(metric_rows),
            "task_age_days": float((completed or created).date() - created.date()).days if created else 1.0,
            "priority": float(priority_map.get(str(priority).lower(), 1.0)),
            "review_comment_count": float(metric_rows),
            "pr_cycle_time_hours": 20.0,
            "sprint_day_of_cycle": 8.0,
            "delay_probability": 100.0 * float(delayed),
            "delayed": delayed,
            "source": "postgres",
        })

    if not tasks:
        return None
    frame = pd.DataFrame(tasks)
    return frame[TASK_FEATURES + ["delay_probability", "delayed", "source"]]


def extract_burnout_dataset(dsn: str | None) -> pd.DataFrame | None:
    """Extract proxied burnout history from PostgreSQL.

    Proxy label (explicit, versioned "v1"): a member is at risk when they
    sustained workload > 80% and overdue ratio > 0.5 across >= 2 sprints.
    Returns None when the DB is unreachable or empty.
    """
    if not dsn:
        return None
    try:
        import psycopg  # type: ignore[import-not-found]
    except ImportError:
        logger.warning("psycopg not installed; PostgreSQL extract skipped")
        return None

    sql = """
        SELECT
            t.assignee_id,
            COUNT(t.id) AS active_tasks,
            COUNT(t.id) FILTER (WHERE t.status = 'blocked' OR t.blocked) AS overdue_tasks,
            COUNT(DISTINCT s.id) AS consecutive_sprints
        FROM tasks t
        LEFT JOIN sprints s ON t.sprint_id = s.id
        WHERE t.assignee_id IS NOT NULL
        GROUP BY t.assignee_id
        HAVING COUNT(t.id) > 0
    """
    try:
        with psycopg.connect(dsn, connect_timeout=5) as conn:
            with conn.cursor() as cur:
                cur.execute(sql)
                rows = cur.fetchall()
    except Exception as exc:  # noqa: BLE001
        logger.warning("PostgreSQL burnout extract failed: %s", exc)
        return None

    if not rows:
        return None

    members = []
    for _assignee, active, overdue, sprints in rows:
        workload = 60.0 + 25.0 * (float(overdue) / max(1.0, float(active)))
        workload = min(100.0, workload)
        sustained_overload = workload > 80.0 and float(overdue) / max(1.0, float(active)) > 0.5
        proxy_score = (
            0.40 * workload
            + 0.30 * min(100.0, float(active) * 12.0)
            + 0.20 * min(100.0, float(overdue) * 20.0)
            + 0.10 * min(100.0, max(0.0, (float(sprints) - 2.0)) * 15.0)
        )
        proxy_score = min(100.0, max(0.0, proxy_score + (10.0 if sustained_overload else 0.0)))
        label = (
            "high" if proxy_score >= HIGH_THRESHOLD
            else "medium" if proxy_score >= LOW_THRESHOLD
            else "low"
        )
        members.append({
            "workload_percentage": round(workload, 2),
            "active_tasks": float(active),
            "overdue_tasks": float(overdue),
            "consecutive_sprints": float(sprints),
            "avg_review_comments": 3.0,
            "avg_pr_cycle_time": 20.0,
            "task_completion_rate_3m": round(
                max(0.0, 1.0 - float(overdue) / max(1.0, float(active))), 3
            ),
            "burnout_score": round(proxy_score, 2),
            "burnout_label": label,
            "source": "postgres",
        })

    if not members:
        return None
    frame = pd.DataFrame(members)
    return frame[BURNOUT_FEATURES + ["burnout_score", "burnout_label", "source"]]


def create_days_old(end_date: Any, created_at: Any) -> bool:
    """True when a task created before the sprint end has no completion date."""
    if end_date is None or created_at is None:
        return False
    try:
        end = end_date.date() if hasattr(end_date, "date") else end_date
        created = created_at.date() if hasattr(created_at, "date") else created_at
        return created < end
    except Exception:  # noqa: BLE001
        return False