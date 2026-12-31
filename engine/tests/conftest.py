from pathlib import Path

import pytest

from worldloom.contracts import Anchor, MeshRecipe, Part, Shape
from worldloom.library import FileMeshLibrary

SAMPLES = Path(__file__).parents[2] / "contracts" / "samples"


@pytest.fixture
def library(tmp_path: Path) -> FileMeshLibrary:
    return FileMeshLibrary(tmp_path / "library")


@pytest.fixture
def crate() -> MeshRecipe:
    part = Part(shape=Shape.BOX, size=(1, 1, 1), at=(0, 0.5, 0), slot="wood")
    return MeshRecipe(
        version=1, label="Wooden Crate", anchor=Anchor.FLOOR, size=(1, 1, 1), parts=(part,)
    )
