from pathlib import Path
from typing import Any

import pytest
from pydantic import ValidationError

from worldloom.contracts import MeshRecipe, SceneDocument

PART: dict[str, Any] = {"shape": "box", "size": [1, 1, 1], "at": [0, 0.5, 0], "slot": "wood"}
NODE: dict[str, Any] = {
    "id": "a",
    "label": "crate",
    "recipe": "crate-0123abcd",
    "at": [0, 0, 0],
    "colors": {"wood": "#aabbcc"},
}


@pytest.mark.parametrize(
    "change",
    [
        {"size": [1, 0, 1]},
        {"shape": "teapot"},
        {"slot": "#ff0000"},
        {"texture": "wood.png"},
        {"at": [0, float("nan"), 0]},
    ],
)
def test_recipe_rejects_bad_parts(change: dict[str, Any]) -> None:
    recipe = {
        "version": 1,
        "label": "crate",
        "anchor": "floor",
        "size": [1, 1, 1],
        "parts": [PART | change],
    }
    with pytest.raises(ValidationError):
        MeshRecipe.model_validate(recipe)


@pytest.mark.parametrize("change", [{"colors": {"wood": "red"}}, {"recipe": "../../secrets"}])
def test_scene_rejects_bad_nodes(change: dict[str, Any]) -> None:
    with pytest.raises(ValidationError):
        SceneDocument.model_validate({"version": 1, "name": "room", "nodes": [NODE | change]})


def test_scene_rejects_repeated_ids() -> None:
    with pytest.raises(ValidationError, match="unique"):
        SceneDocument.model_validate({"version": 1, "name": "room", "nodes": [NODE, NODE]})


def test_library_files_stay_tiny() -> None:
    samples = Path(__file__).parents[2] / "contracts" / "samples"
    for path in samples.glob("*.recipe.json"):
        recipe = MeshRecipe.model_validate_json(path.read_bytes())
        assert len(recipe.model_dump_json(exclude_defaults=True)) < 1024
