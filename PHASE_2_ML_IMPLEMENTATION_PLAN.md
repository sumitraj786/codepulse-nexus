# PHASE 2 — ML Implementation Plan

**Project:** CodePulse Nexus — AI Service
**Phase 1:** Completed (rule-based engines)
**Phase 2:** Real Machine Learning models plugged into the existing prediction-engine abstraction
**Status:** Planning only — no code changes made

---

## 1. Phase 2 Objective

Phase 1 delivers four working rule-based capabilities behind HTTP endpoints:

- Sprint Risk Prediction
- Task Delay Prediction
- Burnout Prediction
- Recommendation Generation

Phase 2 adds **real trained ML models** for the three prediction domains (sprint risk, task delay, burnout) while:

- preserving the existing `BasePredictionEngine` abstraction (no redesign)
- keeping every existing API endpoint, request model, and response contract intact
- keeping the rule-based engines available as a **fallback** when ML is unavailable or fails
- reusing the existing engine-factory mechanism (`app/core/dependencies.py`) to switch engines via configuration only

The recommendation engine already sits on top of prediction outputs and is intentionally **out of scope** for ML in Phase 2 (its rule logic plus ML-provided scores remain sufficient).

## 2. Existing Phase 1 Integration Point

Inspected files (source of truth):

| Layer | File | Role |
|-------|------|------|
| Engine abstraction | `ai-service/app/engine/base.py` | `BasePredictionEngine` ABC: `predict(**inputs) -> dict`, `train(training_data=None) -> dict`, `version` property |
| Rule engines | `app/engine/risk_engine.py`, `app/engine/burnout_engine.py` | Implement `BasePredictionEngine`; `recommendation_engine.py` is standalone (not an ABC implementation) |
| Factory / DI | `app/core/dependencies.py` | `get_risk_engine()`, `get_burnout_engine()` already branch on `settings.model_class`; comment: *"Future: return MLRiskPredictionEngine() when ML is implemented"* |
| Services | `app/services/prediction_service.py`, `app/services/recommendation_service.py` | Call engines, map dict results to Pydantic responses |
| API routes | `app/api/routes.py` | 3 routers: `/api/v1/predict/*`, `/api/v1/recommendations`, `/api/v1/train` (train endpoint already exists and is a no-op in rule mode) |
| Request models | `app/models/request.py` | `SprintRiskRequest`, `TaskDelayRequest`, `BurnoutRequest`, `RecommendationRequest` |
| Response models | `app/models/response.py` | `SprintRiskResponse`, `RiskPredictionResponse`, `BurnoutResponse`, `TrainResponse`, … |
| Config | `app/core/config.py` | `Settings.model_class: str = "rule"` already present; `.env.example` already reserves `MODEL_PATH` for Phase 2 |
| App startup | `app/main.py` | `lifespan` contains the comment *"Phase 2: load ML models here"* |

**Where ML plugs in — exactly one place per engine:**

```
PredictionService (unchanged)
        ↓
BasePredictionEngine.predict(**inputs)
        ↓
  ┌─────────────────────────────┐
  │ app/core/dependencies.py     │   ← existing factory, already keyed on settings.model_class
  └─────────────────────────────┘
        ↓
  ┌───────────────┐        ┌───────────────┐
  │ Rule Engines  │        │  ML Engines   │
  │ (existing)    │        │  (Phase 2)    │
  │  rule-v1      │        │  ml-<v>       │
  └───────────────┘        └───────────────┘
```

Each ML engine is a new class implementing the **same** `BasePredictionEngine` contract and returning the **same dict keys** the existing `PredictionService` expects:

- Risk engine must return: `risk_score`, `delay_probability`, `risk_level`, `factors`
- Burnout engine must return: `burnout_score`, `burnout_level`, `factors`
- `train()` is upgraded from no-op to real training; `version` returns e.g. `"ml-sprint-risk-v1"`

No changes to `engine/base.py`, the three rule engines, routes, request models, or the services' public behavior.

## 3. ML Models

All three problems are **tabular, small-to-medium data, classical ML** tasks. Deep learning is unnecessary and is explicitly rejected (no text/images, no sequential data in the request contracts, small sample sizes in the beginning).

| Model | Task type | Recommended algorithm | Why |
|-------|-----------|----------------------|-----|
| **Sprint Risk** | Multiclass classification (low/medium/high) + probability calibration | **Gradient Boosting** — `sklearn.ensemble.HistGradientBoostingClassifier` (no extra dependency; XGBoost optional later) | Best accuracy/speed trade-off on tabular data; native feature importance for explainability; handles the small feature set (≈10 features) with strong regularization; ordinal nature of labels handled by 3 classes + calibrated probabilities |
| **Task Delay** | Binary classification (delayed vs on-time), output = probability | **Random Forest** (`RandomForestClassifier`) | Very robust with small noisy datasets; low variance; `predict_proba` gives the probability directly; acceptable when class imbalance is mild; easy to diagnose |
| **Burnout** | Multiclass classification (low/medium/high) | **Gradient Boosting** (`HistGradientBoostingClassifier`) | Same rationale as sprint risk; labels are proxy labels (see §4), so a regularized boosting model avoids overfitting them |

Rationale for GradBoosting/RF over alternatives:

- **Linear models:** features have non-linear risk curves (e.g., workload under 50% is harmless, over 90% is critical — exactly the piece-wise shape the Phase 1 rules encode). Trees capture this for free.
- **Deep learning:** needs far more data than a single org produces; no inference latency or representation benefit here.
- **3-class ordinal:** we deliberately do not train a regressor for the 0–100 score; matching the existing `low/medium/high` labels keeps API semantics identical and lets Phase 1 thresholds (70/40) inform label creation (see §4).

## 4. Dataset Strategy

Two sources, clearly separated:

### 4.1 Real production data (primary source)

All features are derived from the **existing PostgreSQL schema** (`backend/core-service/src/main/resources/db/migration/V1__initial_schema.sql`):

| Table | Used for |
|-------|----------|
| `sprints` | sprint-level features (dates, `velocity_planned`, `velocity_actual`, status) |
| `tasks` | completion rates, blocked/overdue counts, story points, assignee, `completed_at` |
| `task_dependencies` | `dependencies_count` per task |
| `code_metrics` | `pr_cycle_time_hours`, `review_comments`, commits/lines (task level) |
| `team_members` + `users` | team size, member roles |
| `risk_predictions` | historical feature snapshots + model versions (also enables outcome replay: when a sprint finishes, its historical prediction row can be joined to the actual outcome to form **labeled, versioned training data**) |

**Ground-truth labels are derived from outcomes, not from the rule engine:**

- Sprint Risk label: after a sprint closes, compute delay = `(velocity_actual < velocity_planned)` and completion anomalies; bin into `low/medium/high` using delays and unplanned-work proxies. (Deterministic SQL/view, documented in the dataset module.)
- Task Delay label: `tasks.completed_at > sprints.end_date` → delayed (1), else on-time (0).
- Burnout label: no direct outcome column exists; use a **proxy label** — a member is "at risk" if they sustained `workload > 80%` and `overdue ratio > 0.5` across ≥ 2 consecutive sprints. Proxy-label derivation is explicit and versioned; it is the only genuinely synthetic part of the label design.

### 4.2 Synthetic training data (only where history is insufficient)

If the current DB has fewer than ~300 labeled sprint rows / ~1,500 task rows, a generator module (`app/ml/dataset.py`) creates **realistic synthetic history**:

- Parameterized simulator that mirrors the Phase 1 rule shapes (e.g., low completion + high blocked count → delayed sprint) but **adds noise**, so the model learns real patterns and not a copy of the rules
- Produces CSV/Parquet files marked `source=synthetic` in every row and stored under `ai-service/data/synthetic/`
- Synthetic data is **never mixed undetected** into serving-time logs; `risk_predictions` keeps storing real `features_snapshot` so future retraining can use real data

Synthetic vs real is distinguished by a `source` column in datasets, by directory (`data/synthetic/` vs DB extract), and by the training manifest (see §9).

## 5. Features

Only features already available in the project (no invented data sources). Default values mirror the Phase 1 `predict()` defaults so requests with missing fields remain valid.

### Sprint Risk model (input contract keys, as used by `SprintRiskRequest`)
| Feature | Source |
|---------|--------|
| `sprint_completion` (%) | tasks completed / total story points vs sprint end date |
| `review_delay_days` | avg `code_metrics.pr_cycle_time_hours / 24` |
| `blocked_tasks` | count `tasks.blocked = TRUE` |
| `workload_percentage` | ∑ assigned story points / team capacity |
| `overdue_tasks` | count tasks past `end_date` |
| `velocity_ratio` | `velocity_actual / velocity_planned` (when available) |
| `sprint_days_elapsed_ratio` | days elapsed / total sprint length |
| `team_size` | members active in sprint |
| `story_points_total` | sprint scope |
| `open_task_ratio` | open tasks / total tasks |

### Task Delay model (input contract keys, as used by `TaskDelayRequest`)
| Feature | Source |
|---------|--------|
| `story_points` | request + `tasks` |
| `dependencies_count` | `task_dependencies` count |
| `blocked` (bool) | `tasks.blocked` / request |
| `assignee_workload` (%) | derived from member's open story points |
| `code_cyclomatic_complexity` | request (`TaskDelayRequest` already carries it) |
| `task_age_days` | `NOW() - created_at` |
| `priority` (ordinal) | `tasks.priority` |
| `review_comment_count` | `code_metrics.review_comments` |
| `pr_cycle_time_hours` | `code_metrics` |
| `sprint_day_of_cycle` | day of sprint at prediction time |

### Burnout model (input contract keys, as used by `BurnoutRequest`)
| Feature | Source |
|---------|--------|
| `workload_percentage` (%) | assigned points / capacity |
| `active_tasks` | open task count |
| `overdue_tasks` | overdue task count |
| `consecutive_sprints` | sprints in a row without a break |
| `avg_review_comments` | `code_metrics` mean per task |
| `avg_pr_cycle_time` | `code_metrics` mean |
| `task_completion_rate_3m` | 3-month personal completion trend (DB-derived) |

All three models use exactly the feature list used at training time, serialized in the model manifest; feature prep failures raise the existing `PredictionError` / `InvalidInputError` paths.

## 6. Training Pipeline

```
Data (PostgreSQL extract / synthetic CSVs)
↓
Feature Preparation (app/ml/features.py — shared transformers)
↓
Train / Test Split (stratified 80/20, seed fixed, split per entity to avoid leakage)
↓
Model Training (scikit-learn; hyper-parameters tuned per model)
↓
Evaluation (metrics + saved report JSON)
↓
Model Saving (joblib + manifest — see §9)
```

**Tooling:**

- `scikit-learn` — models, `train_test_split`, `accuracy_score/precision_recall_fscore_support/roc_auc_score`, `LabelEncoder`, `StandardScaler` (only where needed; trees generally don't need scaling)
- `pandas` / `numpy` — data munging
- `psycopg[binary]` — DB extraction for training (training is offline; inference never touches the DB)
- `joblib` — model serialization
- `shap` (optional, see §10) — explainability
- CLI entrypoint: `ai-service/scripts/train.py` (offline); the existing `POST /api/v1/train` endpoint can also trigger the same pipeline in ML mode

No feature store, no distributed training — dataset sizes here are small; a single-machine pipeline is correct.

## 7. Model Evaluation

| Model | Primary metrics | Secondary |
|-------|-----------------|-----------|
| Sprint Risk (3-class) | Macro & weighted F1, per-class Precision/Recall, confusion matrix | Calibration check (Brier score) |
| Task Delay (binary) | **ROC-AUC**, Precision/Recall on the positive (delayed) class | F1, confusion matrix |
| Burnout (3-class) | Macro & weighted F1, per-class Precision/Recall | Confusion matrix |

**Most important metric for risk prediction: Recall on the "high" risk class** (with F1 as the headline score).

Rationale: in risk prediction, a `high`-risk sprint that the system fails to flag is the worst failure mode (the project ships late with no warning). We therefore tune the decision threshold to favor catching high-risk cases — at the cost of some false alarms — while keeping precision on the high class ≥ ~0.60 to avoid alert fatigue. This trade-off is documented in the training report.

Acceptance bar (Phase 2 DoD): Task Delay ROC-AUC ≥ 0.80; Sprint Risk & Burnout weighted F1 ≥ 0.70 on the evaluation split.

## 8. ML Engine

New classes implement the existing `BasePredictionEngine` (contract `predict(**inputs)`, `train(training_data)`, `version`):

```
Existing PredictionService
        ↓
Existing BasePredictionEngine (app/engine/base.py — unchanged)
        ↓
      ┌──────────────────────┐
      │                      │
Rule Engine              ML Engine
(existing, rule-v1)      (Phase 2, ml-*)
                          │
                  ┌───────┼────────┐
                  │       │        │
          Sprint Risk  Task Delay  Burnout
          (3-class)    (binary)    (3-class)
                  │
   ModelRegistry (load/version, §9)
```

- `MLRiskPredictionEngine` — serves both sprint risk and (in rule-mode compatibility path) task delay via the existing 5-key mapping; its own dedicated task-delay model is used by the task-delay route (see §2 note on `prediction_service.py` minor change).
- `MLBurnoutEngine` — mirrors `BurnoutPredictionEngine` outputs.
- All ML engines return the **same dict structure** as their rule counterparts (`risk_score`/`delay_probability`/`risk_level`/`factors`, `burnout_score`/`burnout_level`/`factors`), so `PredictionService` needs no behavioral change.
- `factors` in ML mode contains the per-feature **contribution values** produced by the explainability layer (§10) — same key name, richer content.

## 9. Model Loading & Versioning

**Models are trained offline and loaded once — never trained per request.**

Layout (created by the training pipeline, served at runtime):

```
ai-service/models/
├── sprint_risk_ml-v1.joblib
├── task_delay_ml-v1.joblib
├── burnout_ml-v1.joblib
└── manifest.json
```

`manifest.json`:

```json
{
  "sprint_risk": {
    "file": "sprint_risk_ml-v1.joblib",
    "version": "ml-v1",
    "features": ["sprint_completion", "review_delay_days", "blocked_tasks", ...],
    "trained_at": "2026-01-15T10:00:00Z",
    "metrics": {"weighted_f1": 0.81, "high_recall": 0.88},
    "data_source": "postgres+synthetic",
    "label_rules": "v1"
  },
  "task_delay": { ... },
  "burnout": { ... }
}
```

- **Versioning:** file name embeds the version; `manifest.json` points to the active version — retraining writes a new artifact and atomically flips the manifest entry (no client change ever needed).
- **Loading:** `app/main.py` `lifespan` loads the registry when `settings.model_class == "ml"` (the comment in the lifespan already reserves this hook). On load failure → warn + fallback (see §11).
- **Reuse:** engines hold a reference to the loaded model; a single registry instance is injected through the existing dependency factory. `/api/v1/train` triggers a background re-train + re-save + manifest update; the running service continues serving the previous version until the new one is switched.
- Checkpoints/git: `models/` is excluded from git via `.gitignore` (bins are regenerable); manifests and training reports are committed for auditability.

## 10. Explainability

Goal — reproduce the shape of today's rule output but from the model:

```text
Risk Score: 82   (level: high)
Main Factors:
- workload_percentage      (+28)
- blocked_tasks            (+19)
- review_delay_days        (+15)
- sprint_completion        (-12)
Model: ml-v1
```

Approach (practical, tree-friendly):

- **Global:** built-in `feature_importances_` from the trees — logged per model version in the training report.
- **Local (per-prediction):** `shap.TreeExplainer` when `shap` is installed; otherwise a **fallback local method** derived from feature value → class-probability deltas evaluated on the model's own decision function (e.g., probability change when perturbing each feature to its median). This guarantees explainability works even with the minimal dependency set.
- The per-feature contribution values land in the existing `factors` dict of the response — no new contract needed.
- Results are logged to `risk_predictions.factors`/`features_snapshot` via the existing pattern, so the UI (already rendering the factors panel) shows them without any frontend change.

## 11. Fallback Behavior

Rules:

1. **Model unavailable at startup** (`model_class=ml` but manifest/model files missing or corrupt) → log a warning and construct the **rule engine** in the factory; service starts in rule mode (safe default).
2. **Model loading fails mid-run** → same: factory returns rule engine; no endpoint is removed.
3. **Prediction raises** (NaN input, feature mismatch, engine exception) → `PredictionService` already wraps engine exceptions into `PredictionError` (HTTP 422). Additionally, in ML mode each engine catches its own failure and delegates to the rule engine for that single call, so a flaky model degrades gracefully instead of erroring.
4. **Explicit config fallback switch** `ML_FALLBACK_TO_RULE=true` (default) forces using the rule engine for all prediction calls even when models are loaded — a kill switch for operators.

Signals that fallback is active: log warning at startup/request; the response `model_version` field reports the engine that actually served (`"rule-v1"` vs `"ml-..."`).

## 12. Existing API Compatibility

**Endpoints and their contracts remain exactly as-is:**

- `POST /api/v1/predict/sprint-risk` → `SprintRiskResponse`
- `POST /api/v1/predict/task-delay` → `RiskPredictionResponse`
- `POST /api/v1/predict/burnout-risk` → `BurnoutResponse`
- `POST /api/v1/recommendations` → `RecommendationListResponse`
- `POST /api/v1/train` → `TrainResponse`
- `GET /health` → unchanged

**No endpoint is renamed or removed. No request model changes.**

Response-field assessment (genuinely necessary only):

- `RiskPredictionResponse` already carries `model_version` (default `"rule-v1"`) — ML mode sets it to `"ml-<model>-v1"`. No change needed.
- `SprintRiskResponse` and `BurnoutResponse` do **not** carry `model_version`. Adding an **optional** `model_version: str = "rule-v1"` field to both is backwards-compatible (existing clients ignore unknown/absent fields) and materially useful for LLM/UI display ("which engine produced this?"). **This is the only response change proposed.**
- No other new fields are necessary — `factors` already conveys explainability.

## 13. Dependencies

New runtime/training dependencies for Phase 2 (nothing already in Phase 1 is repeated):

```
# Phase 2 — ML
scikit-learn>=1.5
pandas>=2.2
numpy>=1.26          # explicit pin (scikit-learn/pandas depend on it)
psycopg[binary]>=3.1 # DB extraction for training only
joblib>=1.4          # usually bundled with scikit-learn; explicit

# optional
shap>=0.46           # feature importance per prediction (fallback exists if absent)
```

No new web framework, no deep-learning framework, no cloud SDK.

## 14. Configuration

The existing `settings.model_class` switch is reused verbatim:

```bash
# rule mode (Phase 1 default — unchanged)
MODEL_CLASS=rule

# ML mode (Phase 2)
MODEL_CLASS=ml
ML_FALLBACK_TO_RULE=true      # kill switch, default true
ML_MODEL_DIR=./models         # default "models" relative to ai-service
ML_DB_DSN=postgresql://...    # used only by training/export, never by inference
```

`app/core/config.py` gains only: `model_dir: str = "models"`, `fallback_to_rule: bool = True`. `model_class` already exists. `.env.example` is updated to document the new variables (all optional, rule mode remains the default).

Switching engines is therefore a **config-only** operation — the `dependencies.py` factory branches on `settings.model_class` exactly as Phase 1 designed it.

## 15. Testing

New tests (all run with `pytest`, same as Phase 1):

| Area | Test coverage |
|------|---------------|
| Feature preparation | correct values from sample DB rows / request payloads; missing fields → defaults; out-of-range values raise `InvalidInputError` |
| Model training | `train()` produces artifacts; manifest written; reproducible with fixed seed |
| Model loading | load from manifest; missing/corrupt file → clean failure + fallback activation |
| ML prediction | each ML engine returns the same dict keys as its rule counterpart; values in [0,100]; `risk_level` ∈ {low, medium, high} |
| Fallback | `model_class=ml` with missing models → rule engine used; per-call engine exception → rule fallback; `fallback_to_rule=true` forces rule |
| API compatibility | all existing route tests still pass unchanged (they hit the full ASGI app); new tests for the same routes under `model_class=ml` with a tiny fixture-trained model |
| Invalid input | negative values, >100 workload, bad `entity_type` → existing error handlers (`InvalidInputError`, 400) |
| Output validity | responses match Pydantic schemas; `model_version` reflects serving engine |

**Constraint: all existing Phase 1 tests (`tests/test_risk_engine.py`, `test_burnout_engine.py`, `test_recommendation_engine.py`, `test_routes.py`) must continue passing — default config stays `model_class=rule`, so rule engines remain the default path under test.**

## 16. Implementation Order

Adjusted to the existing codebase (dataset prep first, wiring last):

1. **Dataset preparation** — `app/ml/dataset.py`: PostgreSQL extracts + label derivation + synthetic generator (marked `source=synthetic`)
2. **Feature preparation** — `app/ml/features.py`: shared transformers, defaults, validation
3. **Model training** — `scripts/train.py` + three model definitions (sprint risk, task delay, burnout)
4. **Model evaluation** — metrics/reports saved to `models/reports/`
5. **Model persistence** — joblib artifacts + `manifest.json` + atomic version switch
6. **ML prediction engines** — three classes implementing `BasePredictionEngine`
7. **Engine-factory integration** — `dependencies.py` ML branches + config fields + `main.py` lifespan loading
8. **Explainability** — SHAP / fallback local contributions → `factors`
9. **Fallback** — startup + per-call degradation to rule engines
10. **Tests** — §15 suite, while keeping Phase 1 tests green
11. **End-to-end verification** — start FastAPI in `model_class=ml`, hit all five endpoints, confirm parity of response shapes with rule mode, then flip back to `rule` and re-verify

## 17. Files to Create / Modify

### New files (Phase 2 only)

```
ai-service/scripts/train.py                 # offline training CLI
ai-service/app/ml/__init__.py
ai-service/app/ml/dataset.py                # DB extract + labels + synthetic generator
ai-service/app/ml/features.py               # feature preparation + validation
ai-service/app/ml/registry.py               # load/save/version models, manifest
ai-service/app/ml/explain.py                # per-prediction factor contributions
ai-service/app/ml/engines.py                # MLRiskPredictionEngine, MLTaskDelayEngine, MLBurnoutEngine
ai-service/tests/test_ml_features.py
ai-service/tests/test_ml_train.py
ai-service/tests/test_ml_registry.py
ai-service/tests/test_ml_engines.py
ai-service/tests/test_ml_fallback.py
ai-service/models/.gitkeep                # dir reserved by git; artifacts stay gitignored
ai-service/data/synthetic/.gitkeep        # synthetic datasets storage
```

### Existing files to modify (minimal, genuine)

| File | Change |
|------|--------|
| `ai-service/app/core/dependencies.py` | ML branches returning the three ML engines when `model_class == "ml"`; fallback to rule on load failure |
| `ai-service/app/core/config.py` | Add `model_dir`, `fallback_to_rule` (both optional, defaults safe) |
| `ai-service/app/models/response.py` | Add **optional** `model_version: str = "rule-v1"` to `SprintRiskResponse` and `BurnoutResponse` only |
| `ai-service/app/main.py` | `lifespan`: when `model_class == "ml"`, load registry (hook comment already reserved this) |
| `ai-service/app/services/prediction_service.py` | Minor: task-delay route uses dedicated task-delay engine when present in ML mode; rule mode path byte-identical to today |
| `ai-service/requirements.txt` | Append Phase 2 deps (§13) |
| `ai-service/.env.example` | Document new env vars (§14) |
| `ai-service/.gitignore` | Add `models/*.joblib`, `data/synthetic/*.csv` (artifacts regenerable) |

**Explicitly untouched:** `engine/base.py`, `engine/risk_engine.py`, `engine/burnout_engine.py`, `engine/recommendation_engine.py`, `api/routes.py`, request models, all Phase 1 tests, Angular frontend, Spring Boot services, database schema (no schema change required — all training features derive from existing tables).

## 18. Definition of Done

Phase 2 is complete only when **all** of the following hold:

- [ ] Three ML models (sprint risk, task delay, burnout) trained via `scripts/train.py`, with artifacts + `manifest.json` in `models/`
- [ ] Evaluation meets the acceptance bar: Task Delay ROC-AUC ≥ 0.80; Sprint Risk & Burnout weighted F1 ≥ 0.70
- [ ] Inference works: `MODEL_CLASS=ml` service answers all prediction endpoints with correct shapes and sanitized outputs (scores 0–100, valid levels)
- [ ] All existing Phase 1 API endpoints remain functional and byte-compatible (route names, request/response schemas)
- [ ] Fallback verified: missing/corrupt model files, load failure, and per-call engine failure all degrade to the rule engine; kill switch `ML_FALLBACK_TO_RULE=true` works
- [ ] Existing Phase 1 tests pass: `tests/test_risk_engine.py`, `test_burnout_engine.py`, `test_recommendation_engine.py`, `test_routes.py` — 28/28 green
- [ ] New Phase 2 tests pass: feature preparation, training, registry/loading, ML prediction, fallback, API compatibility, invalid input
- [ ] `uvicorn app.main:app` starts successfully in both `rule` and `ml` configuration, `/health` returns 200
- [ ] Explainability fields present in `factors` for ML predictions
- [ ] Docs updated: `.env.example`, configuration section of `ai-service/README.md`

> **Scope guard:** this document plans ML integration only. No Phase 1 files were modified, no Phase 3 work is included, and no Angular or Spring Boot changes are required for Phase 2.