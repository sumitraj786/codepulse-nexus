"""Training pipeline (plan §6-§7).

    Data (PostgreSQL extract / synthetic CSVs)
        ↓
    Feature Preparation (app/ml/features.py)
        ↓
    Train / Test Split (stratified 80/20, fixed seed)
        ↓
    Model Training (scikit-learn)
        ↓
    Evaluation (metrics report saved under <model_dir>/reports/)
        ↓
    Model Saving (joblib bundle + atomic manifest update)

The pipeline runs OFFLINE via scripts/train.py or on demand through the
existing POST /api/v1/train endpoint (which calls engine.train()).
"""
from __future__ import annotations

import json
import logging
import os
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import (
    HistGradientBoostingClassifier,
    RandomForestClassifier,
)
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    precision_recall_fscore_support,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split

from app.ml import dataset as dataset_mod
from app.ml import features as features_mod
from app.ml import registry as registry_mod

logger = logging.getLogger(__name__)

SEED = 42
TEST_SIZE = 0.20
DATASET_SIZES: dict[str, int] = {
    "sprint_risk": 1500,
    "task_delay": 2500,
    "burnout": 1200,
}
# Class anchors used to map class probabilities into the 0-100 score
# contract (low/medium/high representative scores, aligned with Phase 1
# classification thresholds of 40/70).
CLASS_ANCHORS: dict[str, dict[str, float]] = {
    "sprint_risk": {"low": 15.0, "medium": 55.0, "high": 90.0},
    "burnout": {"low": 15.0, "medium": 55.0, "high": 90.0},
}


def _load_dataset(kind: str, dsn: str | None, n_synthetic: int | None) -> tuple[pd.DataFrame, str]:
    """Dataset strategy (plan §4): real extract first, synthetic fallback."""
    extractors = {
        "sprint_risk": dataset_mod.extract_sprint_dataset,
        "task_delay": dataset_mod.extract_task_dataset,
        "burnout": dataset_mod.extract_burnout_dataset,
    }
    extract = extractors[kind](dsn)
    if extract is not None and len(extract) >= 100:
        return extract, "postgres"
    logger.info(
        "No sufficient live data for %s; generating synthetic history", kind
    )
    generator = dataset_mod.SyntheticDataGenerator(seed=SEED)
    size = n_synthetic or DATASET_SIZES[kind]
    builders = {
        "sprint_risk": generator.generate_sprint_dataset,
        "task_delay": generator.generate_task_dataset,
        "burnout": generator.generate_burnout_dataset,
    }
    return builders[kind](size), "synthetic"


def _feature_matrix(frame: pd.DataFrame, kind: str) -> np.ndarray:
    if kind == "sprint_risk":
        return features_mod.df_to_matrix(
            frame, features_mod.SPRINT_FEATURES,
            features_mod._SPRINT_BOUNDS, "sprint",
        )
    if kind == "task_delay":
        return features_mod.df_to_matrix(
            frame, features_mod.TASK_FEATURES,
            features_mod._TASK_BOUNDS, "task",
        )
    return features_mod.df_to_matrix(
        frame, features_mod.BURNOUT_FEATURES,
        features_mod._BURNOUT_BOUNDS, "team member",
    )


def _encode_labels(series: pd.Series, ordered: list[str]) -> np.ndarray:
    mapping = {label: i for i, label in enumerate(ordered)}
    # Cast to str so int (0/1) and string (low/medium/high) targets both map
    # cleanly without NaN propagation.
    encoded = series.astype(str).map(mapping).to_numpy(dtype=np.int64)
    if encoded.size == 0:
        raise ValueError("Empty label vector")
    if np.isnan(encoded).any():
        raise ValueError("Unmappable label values found in target column")
    return encoded


def _evaluate_binary(y_true: np.ndarray, y_pred: np.ndarray, proba_pos: np.ndarray) -> dict[str, Any]:
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="binary", pos_label=1, zero_division=0
    )
    auc = float(roc_auc_score(y_true, proba_pos)) if len(np.unique(y_true)) > 1 else 0.0
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1": round(float(f1), 4),
        "roc_auc": round(auc, 4),
    }


def _evaluate_multiclass(y_true: np.ndarray, y_pred: np.ndarray, proba: np.ndarray, class_order: list[str]) -> dict[str, Any]:
    # Determine which classes are actually present
    present_labels = np.unique(np.concatenate([y_true, y_pred]))
    target_names = [class_order[i] for i in present_labels]
    
    report = classification_report(
        y_true, y_pred, target_names=target_names, labels=present_labels,
        output_dict=True, zero_division=0,
    )
    macro = report.get("macro avg", {})
    weighted = report.get("weighted avg", {})
    auc = 0.0
    try:
        if proba.ndim == 2 and proba.shape[1] == len(class_order):
            auc = float(roc_auc_score(y_true, proba, multi_class="ovr", labels=present_labels))
    except ValueError:
        auc = 0.0
    return {
        "accuracy": round(report.get("accuracy", 0.0), 4),
        "macro_f1": round(float(macro.get("f1-score", 0.0)), 4),
        "weighted_f1": round(float(weighted.get("f1-score", 0.0)), 4),
        "high_precision": round(float(report.get("high", {}).get("precision", 0.0)), 4),
        "high_recall": round(float(report.get("high", {}).get("recall", 0.0)), 4),
        "high_f1": round(float(report.get("high", {}).get("f1-score", 0.0)), 4),
        "roc_auc_ovr": auc,
    }


def _build_classifiers(kind: str) -> dict[str, Any]:
    """Model selection (plan §3)."""
    if kind == "task_delay":
        # Use HistGradientBoostingClassifier for better AUC on tabular data.
        return {
            "clf": HistGradientBoostingClassifier(
                max_iter=300,
                early_stopping=True,
                validation_fraction=0.15,
                learning_rate=0.07,
                max_depth=6,
                random_state=SEED,
            )
        }
    return {
        "clf": HistGradientBoostingClassifier(
            max_iter=200,
            early_stopping=True,
            validation_fraction=0.15,
            learning_rate=0.08,
            max_depth=6,
            random_state=SEED,
        )
    }


def _fit(
    kind: str,
    X_train: np.ndarray,
    y_train: np.ndarray,
    delay_train: np.ndarray | None = None,
) -> dict[str, Any]:
    if kind == "sprint_risk":
        if delay_train is None:
            raise ValueError("sprint_risk training requires the delay target")
        base = _build_classifiers(kind)["clf"]
        return {
            "risk_clf": base.fit(X_train, y_train),
            "delay_clf": base.fit(X_train, delay_train.astype(int)),
        }
    return {"clf": _build_classifiers(kind)["clf"].fit(X_train, y_train)}


def train_domain(
    kind: str,
    dsn: str | None = None,
    n_synthetic: int | None = None,
    model_dir: str = "models",
    save: bool = True,
) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    """Train one domain. Returns (bundle, metrics, report)."""
    if kind not in DATASET_SIZES:
        raise ValueError(f"Unknown domain '{kind}' (expected one of {sorted(DATASET_SIZES)})")

    frame, data_source = _load_dataset(kind, dsn, n_synthetic)
    if kind == "sprint_risk":
        targets = frame["risk_label"]
        class_order = ["low", "medium", "high"]
        feat_cols = features_mod.SPRINT_FEATURES
        bounds = features_mod._SPRINT_BOUNDS
        domain = "sprint"
    elif kind == "task_delay":
        targets = frame["delayed"]
        class_order = ["0", "1"]
        feat_cols = features_mod.TASK_FEATURES
        bounds = features_mod._TASK_BOUNDS
        domain = "task"
    else:
        targets = frame["burnout_label"]
        class_order = ["low", "medium", "high"]
        feat_cols = features_mod.BURNOUT_FEATURES
        bounds = features_mod._BURNOUT_BOUNDS
        domain = "team member"

    X = features_mod.df_to_matrix(frame, feat_cols, bounds, domain)
    y = _encode_labels(targets, class_order)

    split_indices = np.arange(len(y))
    X_train, X_test, y_train, y_test, idx_train, idx_test = train_test_split(
        X, y, split_indices, test_size=TEST_SIZE, random_state=SEED, stratify=y
    )

    delay_train = None
    if kind == "sprint_risk":
        delay_train = frame["delayed"].to_numpy(dtype=np.int64)[idx_train]

    models = _fit(kind, X_train, y_train, delay_train=delay_train)

    clf = models["risk_clf"] if kind == "sprint_risk" else models["clf"]

    proba_test = clf.predict_proba(X_test)
    y_pred = clf.predict(X_test)
    metrics = (
        _evaluate_multiclass(y_test, y_pred, proba_test, class_order)
        if kind != "task_delay"
        else _evaluate_binary(y_test, y_pred, proba_test[:, 1])
    )

    if kind == "sprint_risk":
        delay_metrics = _evaluate_binary(
            frame["delayed"].to_numpy(dtype=np.int64)[idx_test],
            models["delay_clf"].predict(X_test),
            models["delay_clf"].predict_proba(X_test)[:, 1],
        )
        metrics["delay"] = delay_metrics

    version = registry_mod.next_version(model_dir, kind)
    bundle: dict[str, Any] = {
        "bundle_version": 1,
        "kind": kind,
        "version": version,
        "features": feat_cols,
        "class_order": class_order,
        "models": models,
        "trained_at": registry_mod.utc_now_iso(),
        "data_source": data_source,
        "metrics": metrics,
        "label_rules": "v1",
        "seed": SEED,
        "n_samples": int(len(frame)),
    }

    report: dict[str, Any] = {
        "kind": kind,
        "version": version,
        "trained_at": bundle["trained_at"],
        "data_source": data_source,
        "n_samples": int(len(frame)),
        "n_features": len(feat_cols),
        "metrics": metrics,
        "classes": class_order,
    }

    if save:
        registry_mod.save_bundle(model_dir, kind, version, bundle)
        manifest = registry_mod.load_manifest(model_dir)
        manifest[kind] = {
            "file": f"{kind}_{version}.joblib",
            "version": version,
            "features": feat_cols,
            "class_order": class_order,
            "trained_at": bundle["trained_at"],
            "metrics": metrics,
            "data_source": data_source,
            "label_rules": "v1",
        }
        registry_mod.write_manifest(model_dir, manifest)
        save_report(model_dir, kind, report)
        logger.info("Trained %s %s (source=%s, metrics=%s)",
                    kind, version, data_source, metrics.get("weighted_f1", metrics.get("roc_auc")))

    return bundle, metrics, report


def save_report(model_dir: str, kind: str, report: dict[str, Any]) -> None:
    report_dir = os.path.join(model_dir, "reports")
    os.makedirs(report_dir, exist_ok=True)
    with open(os.path.join(report_dir, f"{kind}.json"), "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=2, sort_keys=True)


def train_all(
    model_dir: str = "models",
    dsn: str | None = None,
    n_synthetic: int | None = None,
) -> list[dict[str, Any]]:
    """Train every domain; returns the list of reports (one per domain)."""
    reports: list[dict[str, Any]] = []
    for kind in ("sprint_risk", "task_delay", "burnout"):
        try:
            _, _, report = train_domain(kind, dsn=dsn, n_synthetic=n_synthetic,
                                        model_dir=model_dir, save=True)
            reports.append(report)
        except Exception as exc:  # noqa: BLE001 - aggregate failures per domain
            logger.error("Training failed for %s: %s", kind, exc)
            reports.append({"kind": kind, "error": str(exc)})
    return reports