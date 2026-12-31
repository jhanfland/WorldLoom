import pytest
from fastapi.testclient import TestClient

from worldloom.contracts import SceneDocument
from worldloom.library import FileMeshLibrary
from worldloom.server import SampleScene, create_app

from .conftest import SAMPLES

TOKEN = {"X-WorldLoom-Token": "secret"}


@pytest.fixture
def client(library: FileMeshLibrary) -> TestClient:
    sample = SampleScene(SAMPLES).load_into(library)
    app = create_app(library=library, sample=sample, token="secret", ui_folder=None)  # noqa: S106
    return TestClient(app, base_url="http://127.0.0.1")


def test_every_object_in_the_sample_scene_has_a_recipe(client: TestClient) -> None:
    scene = SceneDocument.model_validate(client.get("/api/scenes/sample", headers=TOKEN).json())
    for node in scene.nodes:
        recipe = client.get(f"/api/recipes/{node.recipe}", headers=TOKEN).json()
        assert {part["slot"] for part in recipe["parts"]} == set(node.colors)


@pytest.mark.parametrize("headers", [{}, {"X-WorldLoom-Token": "wrong"}])
def test_requests_without_the_launch_token_are_refused(
    client: TestClient, headers: dict[str, str]
) -> None:
    assert client.get("/api/scenes/sample", headers=headers).status_code == 401


def test_other_host_names_are_refused(client: TestClient) -> None:
    headers = TOKEN | {"Host": "evil.example"}
    assert client.get("/api/scenes/sample", headers=headers).status_code == 400


def test_unknown_recipe_is_not_found(client: TestClient) -> None:
    assert client.get("/api/recipes/ghost-01234567", headers=TOKEN).status_code == 404
