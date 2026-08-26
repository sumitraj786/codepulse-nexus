# CodePulse Nexus — AI Service
#
# Phase 1: Rule-based prediction engine.
# Phase 2: ML (scikit-learn) engines behind the same API, same contracts,
#          same `BasePredictionEngine` abstraction.
# Design allows ML models to replace rules later without API contract changes.

## Quick start

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload          # rule mode (Phase 1, default)
```

## ML mode (Phase 2)

```bash
# 1. Train the three models (sprint risk, task delay, burnout)
python scripts/train.py --model-dir models

# 2. Start the service in ML mode
MODEL_CLASS=ml ML_MODEL_DIR=models uvicorn app.main:app

# 3. Fallback behaviour
#    - Missing/corrupt models  -> rule engines take over automatically
#    - ML_FALLBACK_TO_RULE=false -> HTTP 503 instead of silent fallback
#    - POST /api/v1/train      -> re-trains and hot-swaps models
```

Training data: live PostgreSQL extract first (`ML_DB_DSN`), realistic
synthetic history (tagged `source=synthetic`) when live history is
insufficient. Re-run the training CLI to refresh.

## Configuration

See `.env.example` for every setting (`MODEL_CLASS`, `ML_MODEL_DIR`,
`ML_FALLBACK_TO_RULE`, `ML_DB_DSN`).