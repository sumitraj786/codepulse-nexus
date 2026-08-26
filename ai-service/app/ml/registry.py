"""Model persistence, loading and versioning (plan §9).

Layout on disk:

    <model_dir>/
    ├── sprint_risk_ml-v1.joblib
    ├── task_delay_ml-v1.joblib
    ├── burnout_ml-v1.joblib
    └── manifest.json          <- points to the ACTIVE version per domain

A "bundle" is a plain dict containing the fitted estimators, the exact
feature list, class order, and training metadata. Bundles are written by
the training pipeline and only LOADED at runtime (never trained per
request). `manifest.json` is updated atomically when a new version is
activated.
"""
from __future__ import annotations

import json
import logging
import os
import re
import tempfile
from datetime import datetime, timezone
from typing import Any

from joblib import dump, load

logger = logging.getLogger(__name__)

BUNDLE_VERSION = 1


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def manifest_path(model_dir: str) -> str:
    return os.path.join(model_dir, "manifest.json")


def artifact_path(model_dir: str, kind: str, version: str) -> str:
    return os.path.join(model_dir, f"{kind}_{version}.joblib")


def next_version(model_dir: str, kind: str) -> str:
    """Compute the next version for a domain by scanning existing files."""
    pattern = re.compile(rf"^{re.escape(kind)}_ml-v(\d+)\.joblib$")
    highest = 0
    if os.path.isdir(model_dir):
        for name in os.listdir(model_dir):
            match = pattern.match(name)
            if match:
                highest = max(highest, int(match.group(1)))
    return f"ml-v{highest + 1}"


def load_manifest(model_dir: str) -> dict[str, Any]:
    path = manifest_path(model_dir)
    if not os.path.isfile(path):
        return {}
    try:
        with open(path, "r", encoding="utf-8") as fh:
            data = json.load(fh)
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError) as exc:
        logger.warning("Could not parse manifest %s: %s", path, exc)
        return {}


def write_manifest(model_dir: str, manifest: dict[str, Any]) -> None:
    os.makedirs(model_dir, exist_ok=True)
    path = manifest_path(model_dir)
    tmp_fd, tmp_path = tempfile.mkstemp(dir=model_dir, suffix=".tmp")
    try:
        with os.fdopen(tmp_fd, "w", encoding="utf-8") as fh:
            json.dump(manifest, fh, indent=2, sort_keys=True)
        os.replace(tmp_path, path)
    except Exception:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise


def save_bundle(model_dir: str, kind: str, version: str, bundle: dict[str, Any]) -> str:
    """Persist a bundle and return its absolute path (atomic write)."""
    os.makedirs(model_dir, exist_ok=True)
    path = artifact_path(model_dir, kind, version)
    tmp_fd, tmp_path = tempfile.mkstemp(dir=model_dir, suffix=".tmp")
    os.close(tmp_fd)
    try:
        dump(bundle, tmp_path)
        os.replace(tmp_path, path)
    except Exception:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise
    return path


def load_bundle(model_dir: str, kind: str, version: str | None) -> dict[str, Any] | None:
    """Load a bundle by version (None -> read active version from manifest)."""
    if version is None:
        manifest = load_manifest(model_dir)
        entry = manifest.get(kind)
        if not entry or not isinstance(entry, dict):
            return None
        version = entry.get("version")
        if not version:
            return None
    path = artifact_path(model_dir, kind, version)
    if not os.path.isfile(path):
        return None
    try:
        bundle = load(path)
    except Exception as exc:  # noqa: BLE001 - corrupt artifact must not crash startup
        logger.warning("Failed to load model artifact %s: %s", path, exc)
        return None
    if not isinstance(bundle, dict) or bundle.get("bundle_version") != BUNDLE_VERSION:
        logger.warning("Model artifact %s has unsupported format", path)
        return None
    return bundle


class ModelRegistry:
    """Holds the active bundles for each domain.

    Loaded ONCE at application startup (see app.main.lifespan). Engines
    receive a reference to their bundle; inference never touches the disk.
    """

    def __init__(self, model_dir: str, bundles: dict[str, dict[str, Any]]) -> None:
        self.model_dir = model_dir
        self._bundles: dict[str, dict[str, Any]] = bundles
        self.manifest = load_manifest(model_dir)

    @property
    def available(self) -> set[str]:
        return set(self._bundles.keys())

    @property
    def unavailable(self) -> set[str]:
        return set(self.manifest.keys()) - set(self._bundles.keys())

    def get(self, kind: str) -> dict[str, Any] | None:
        return self._bundles.get(kind)

    def active_version(self, kind: str) -> str | None:
        bundle = self._bundles.get(kind)
        return bundle.get("version") if bundle else None

    def refresh(self, kind: str, bundle: dict[str, Any], version: str) -> None:
        """Replace the in-memory bundle after a re-train (used by engines)."""
        self._bundles[kind] = bundle
        self.manifest[kind] = {
            "file": f"{kind}_{version}.joblib",
            "version": version,
            "features": bundle.get("features", []),
            "class_order": bundle.get("class_order", []),
            "trained_at": bundle.get("trained_at"),
            "metrics": bundle.get("metrics", {}),
            "data_source": bundle.get("data_source"),
            "label_rules": bundle.get("label_rules"),
        }
        write_manifest(self.model_dir, self.manifest)


_registry: ModelRegistry | None = None


def set_registry(registry: ModelRegistry | None) -> None:
    global _registry
    _registry = registry


def get_registry() -> ModelRegistry | None:
    return _registry


def load_registry(model_dir: str) -> ModelRegistry:
    """Build the registry from disk. Never raises: unavailable bundles are
    simply missing, and callers (the dependency factory) degrade to the
    rule engine (plan §11)."""
    manifest = load_manifest(model_dir)
    bundles: dict[str, dict[str, Any]] = {}
    for kind, entry in manifest.items():
        if not isinstance(entry, dict):
            continue
        version = entry.get("version")
        if not version:
            continue
        bundle = load_bundle(model_dir, kind, version)
        if bundle is not None:
            bundles[kind] = bundle
            logger.info("Loaded %s model %s (%s)", kind, version, bundle.get("data_source", "unknown"))
    return ModelRegistry(model_dir, bundles)