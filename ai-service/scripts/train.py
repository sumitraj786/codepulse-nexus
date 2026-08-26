"""Offline training CLI for Phase 2 ML models (plan §6).

Usage (from the ai-service directory):

    python -m venv-agnostic: use the activated venv
    python scripts/train.py --model-dir models
    python scripts/train.py --model-dir models --n-synthetic 3000
    python scripts/train.py --model-dir models --dsn "postgresql://user:pass@localhost:5432/codepulse"

Trains all three domains (sprint_risk, task_delay, burnout), writes
joblib bundles + manifests + evaluation reports, and prints a summary.
Models are only (re)trained here or via POST /api/v1/train — never per
prediction request.
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import sys

# Allow running as a plain script from anywhere in the checkout.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.ml.training import train_all  # noqa: E402

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Train CodePulse Nexus Phase 2 ML models."
    )
    parser.add_argument(
        "--model-dir", default="models",
        help="Directory for model artifacts and manifest (default: models)",
    )
    parser.add_argument(
        "--dsn", default=None,
        help="Optional PostgreSQL DSN to enrich training with live data; "
             "falls back to synthetic history when unavailable",
    )
    parser.add_argument(
        "--n-synthetic", type=int, default=None,
        help="Override the default synthetic dataset size per domain",
    )
    parser.add_argument(
        "--json", action="store_true",
        help="Print the full training report as JSON",
    )
    args = parser.parse_args()

    reports = train_all(
        model_dir=args.model_dir,
        dsn=args.dsn,
        n_synthetic=args.n_synthetic,
    )

    print("\n================ Training Summary ================")
    for report in reports:
        kind = report.get("kind", "?")
        if "error" in report:
            print(f"[FAIL] {kind}: {report['error']}")
            continue
        metrics = report.get("metrics", {})
        headline = metrics.get("weighted_f1", metrics.get("roc_auc", "n/a"))
        print(
            f"[ OK ] {kind:<14} v{report.get('version')}  "
            f"source={report.get('data_source')}  "
            f"samples={report.get('n_samples')}  "
            f"headline={headline}"
        )
    print("==================================================")

    if args.json:
        print(json.dumps(reports, indent=2))

    failed = [r for r in reports if "error" in r]
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())