import pytest
import os
import json
import tempfile
import shutil

from app.ml.training import train_domain, train_all, DATASET_SIZES
from app.ml.registry import load_manifest, next_version


@pytest.fixture
def tmp_model_dir():
    d = tempfile.mkdtemp()
    yield d
    shutil.rmtree(d, ignore_errors=True)


class TestTrainingPipeline:
    @pytest.mark.parametrize("kind", ["sprint_risk", "task_delay", "burnout"])
    def test_train_domain_creates_artifacts(self, kind, tmp_model_dir):
        bundle, metrics, report = train_domain(
            kind, model_dir=tmp_model_dir, n_synthetic=200, save=True
        )
        # bundle returned
        assert bundle is not None
        assert bundle["kind"] == kind
        assert "version" in bundle and bundle["version"].startswith("ml-v")
        assert "models" in bundle
        assert "features" in bundle and len(bundle["features"]) > 0
        # metrics present
        assert isinstance(metrics, dict) and metrics
        # report dict
        assert report["kind"] == kind
        assert "metrics" in report

        # files on disk
        manifest_path = os.path.join(tmp_model_dir, "manifest.json")
        assert os.path.exists(manifest_path)
        with open(manifest_path) as f:
            manifest = json.load(f)
        assert kind in manifest
        entry = manifest[kind]
        assert entry["version"] == bundle["version"]
        # artifact file exists
        artifact_file = os.path.join(tmp_model_dir, f"{kind}_{bundle['version']}.joblib")
        assert os.path.exists(artifact_file)

    def test_reproducibility_with_fixed_seed(self, tmp_model_dir):
        # train twice with same seed (SEED constant) => same model version? Actually version increments.
        # But model parameters should be identical because of fixed seed and same synthetic data.
        b1, m1, r1 = train_domain("task_delay", model_dir=tmp_model_dir, n_synthetic=200, save=True)
        # delete artifacts to retrain fresh but same seed -> version will increment, but metrics should match
        # remove previous artifacts
        for f in os.listdir(tmp_model_dir):
            path = os.path.join(tmp_model_dir, f)
            try:
                if os.path.isfile(path):
                    os.remove(path)
                elif os.path.isdir(path):
                    import shutil
                    shutil.rmtree(path, ignore_errors=True)
            except PermissionError:
                pass  # ignore permission errors on Windows
        b2, m2, r2 = train_domain("task_delay", model_dir=tmp_model_dir, n_synthetic=200, save=True)
        # metrics dict should be identical (same seed, same data)
        assert m1 == m2

    def test_manifest_increment(self, tmp_model_dir):
        v1 = next_version(tmp_model_dir, "sprint_risk")
        assert v1 == "ml-v1"
        # create dummy file
        open(os.path.join(tmp_model_dir, f"sprint_risk_{v1}.joblib"), "w").close()
        v2 = next_version(tmp_model_dir, "sprint_risk")
        assert v2 == "ml-v2"

    def test_train_all_runs_all_domains(self, tmp_model_dir):
        reports = train_all(model_dir=tmp_model_dir, n_synthetic=200)
        assert len(reports) == 3
        kinds = {r["kind"] for r in reports}
        assert kinds == {"sprint_risk", "task_delay", "burnout"}
        # each has version
        for r in reports:
            assert "version" in r
            assert r["version"].startswith("ml-v")