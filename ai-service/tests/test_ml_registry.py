import pytest
import os
import json
import tempfile
import shutil

from app.ml.registry import (
    save_bundle,
    load_bundle,
    load_manifest,
    write_manifest,
    next_version,
    ModelRegistry,
    load_registry,
    set_registry,
    get_registry,
    BUNDLE_VERSION,
)
from app.ml.training import train_domain


@pytest.fixture
def tmp_model_dir():
    d = tempfile.mkdtemp()
    yield d
    shutil.rmtree(d, ignore_errors=True)


class TestRegistryCoreFunctions:
    def test_next_version_increments(self, tmp_model_dir):
        v1 = next_version(tmp_model_dir, "sprint_risk")
        assert v1 == "ml-v1"
        # create dummy artifact to simulate existing version
        open(os.path.join(tmp_model_dir, f"sprint_risk_{v1}.joblib"), "w").close()
        v2 = next_version(tmp_model_dir, "sprint_risk")
        assert v2 == "ml-v2"

    def test_save_and_load_bundle(self, tmp_model_dir):
        bundle = {
            "bundle_version": 1,
            "kind": "sprint_risk",
            "version": "ml-v1",
            "features": ["a", "b"],
            "class_order": ["low", "medium", "high"],
            "models": {"risk_clf": "dummy", "delay_clf": "dummy"},
            "trained_at": "2024-01-01T00:00:00",
            "data_source": "synthetic",
            "metrics": {"f1": 0.8},
            "label_rules": "v1",
            "seed": 42,
        }
        path = save_bundle(tmp_model_dir, "sprint_risk", "ml-v1", bundle)
        assert os.path.exists(path)
        loaded = load_bundle(tmp_model_dir, "sprint_risk", "ml-v1")
        assert loaded is not None
        assert loaded["kind"] == "sprint_risk"
        assert loaded["version"] == "ml-v1"

    def test_load_bundle_nonexistent_returns_none(self, tmp_model_dir):
        loaded = load_bundle(tmp_model_dir, "sprint_risk", "ml-v99")
        assert loaded is None

    def test_load_bundle_corrupt_returns_none(self, tmp_model_dir):
        # write a corrupt file
        path = os.path.join(tmp_model_dir, "sprint_risk_ml-v1.joblib")
        with open(path, "w") as f:
            f.write("not a joblib")
        loaded = load_bundle(tmp_model_dir, "sprint_risk", "ml-v1")
        assert loaded is None

    def test_load_bundle_wrong_version_returns_none(self, tmp_model_dir):
        bad_bundle = {"bundle_version": 99, "kind": "sprint_risk"}
        save_bundle(tmp_model_dir, "sprint_risk", "ml-v1", bad_bundle)
        loaded = load_bundle(tmp_model_dir, "sprint_risk", "ml-v1")
        assert loaded is None

    def test_manifest_write_and_load(self, tmp_model_dir):
        manifest = {
            "sprint_risk": {
                "file": "sprint_risk_ml-v1.joblib",
                "version": "ml-v1",
                "features": ["a"],
                "class_order": ["low", "high"],
                "trained_at": "2024-01-01",
                "metrics": {"f1": 0.9},
                "data_source": "synthetic",
                "label_rules": "v1",
            }
        }
        write_manifest(tmp_model_dir, manifest)
        loaded = load_manifest(tmp_model_dir)
        assert "sprint_risk" in loaded
        assert loaded["sprint_risk"]["version"] == "ml-v1"

    def test_load_manifest_missing_file_returns_empty(self, tmp_model_dir):
        assert load_manifest(tmp_model_dir) == {}

    def test_load_manifest_corrupt_json_returns_empty(self, tmp_model_dir):
        path = os.path.join(tmp_model_dir, "manifest.json")
        with open(path, "w") as f:
            f.write("{ not json }")
        assert load_manifest(tmp_model_dir) == {}


class TestModelRegistry:
    def test_registry_available_unavailable(self, tmp_model_dir):
        # create a valid bundle and manifest
        bundle = {
            "bundle_version": 1,
            "kind": "sprint_risk",
            "version": "ml-v1",
            "features": ["a"],
            "class_order": ["low", "high"],
            "models": {},
            "trained_at": "2024-01-01",
            "data_source": "synthetic",
            "metrics": {},
            "label_rules": "v1",
            "seed": 42,
        }
        save_bundle(tmp_model_dir, "sprint_risk", "ml-v1", bundle)
        manifest = {"sprint_risk": {"version": "ml-v1", "file": "sprint_risk_ml-v1.joblib"}}
        write_manifest(tmp_model_dir, manifest)

        reg = load_registry(tmp_model_dir)
        assert "sprint_risk" in reg.available
        assert "sprint_risk" not in reg.unavailable

    def test_registry_missing_model_unavailable(self, tmp_model_dir):
        # manifest lists a model but artifact missing
        manifest = {"sprint_risk": {"version": "ml-v1", "file": "sprint_risk_ml-v1.joblib"}}
        write_manifest(tmp_model_dir, manifest)
        reg = load_registry(tmp_model_dir)
        assert "sprint_risk" in reg.unavailable
        assert "sprint_risk" not in reg.available

    def test_get_and_active_version(self, tmp_model_dir):
        bundle = {
            "bundle_version": 1,
            "kind": "burnout",
            "version": "ml-v3",
            "features": ["a"],
            "class_order": ["low", "high"],
            "models": {},
            "trained_at": "2024-01-01",
            "data_source": "synthetic",
            "metrics": {},
            "label_rules": "v1",
            "seed": 42,
        }
        save_bundle(tmp_model_dir, "burnout", "ml-v3", bundle)
        write_manifest(tmp_model_dir, {"burnout": {"version": "ml-v3", "file": "burnout_ml-v3.joblib"}})

        reg = load_registry(tmp_model_dir)
        assert reg.get("burnout") is not None
        assert reg.active_version("burnout") == "ml-v3"

    def test_refresh_updates_bundle_and_manifest(self, tmp_model_dir):
        # initial bundle
        bundle1 = {
            "bundle_version": 1,
            "kind": "task_delay",
            "version": "ml-v1",
            "features": ["a"],
            "class_order": ["0", "1"],
            "models": {},
            "trained_at": "2024-01-01",
            "data_source": "synthetic",
            "metrics": {},
            "label_rules": "v1",
            "seed": 42,
        }
        save_bundle(tmp_model_dir, "task_delay", "ml-v1", bundle1)
        write_manifest(tmp_model_dir, {"task_delay": {"version": "ml-v1", "file": "task_delay_ml-v1.joblib"}})

        reg = load_registry(tmp_model_dir)
        # new bundle
        bundle2 = dict(bundle1)
        bundle2["version"] = "ml-v2"
        bundle2["trained_at"] = "2024-02-01"
        reg.refresh("task_delay", bundle2, "ml-v2")

        assert reg.active_version("task_delay") == "ml-v2"
        # manifest updated
        manifest = load_manifest(tmp_model_dir)
        assert manifest["task_delay"]["version"] == "ml-v2"


class TestGlobalRegistrySingleton:
    def test_set_and_get_registry(self, tmp_model_dir):
        bundle = {
            "bundle_version": 1,
            "kind": "sprint_risk",
            "version": "ml-v1",
            "features": ["a"],
            "class_order": ["low", "high"],
            "models": {},
            "trained_at": "2024-01-01",
            "data_source": "synthetic",
            "metrics": {},
            "label_rules": "v1",
            "seed": 42,
        }
        save_bundle(tmp_model_dir, "sprint_risk", "ml-v1", bundle)
        write_manifest(tmp_model_dir, {"sprint_risk": {"version": "ml-v1", "file": "sprint_risk_ml-v1.joblib"}})

        reg = load_registry(tmp_model_dir)
        set_registry(reg)
        assert get_registry() is reg
        set_registry(None)
        assert get_registry() is None


class TestLoadRegistryIntegration:
    def test_load_registry_from_trained_models(self, tmp_model_dir):
        # use training pipeline to produce real bundles
        train_domain("sprint_risk", model_dir=tmp_model_dir, n_synthetic=300, save=True)
        train_domain("burnout", model_dir=tmp_model_dir, n_synthetic=300, save=True)

        reg = load_registry(tmp_model_dir)
        assert "sprint_risk" in reg.available
        assert "burnout" in reg.available
        assert reg.active_version("sprint_risk").startswith("ml-v")
        assert reg.active_version("burnout").startswith("ml-v")