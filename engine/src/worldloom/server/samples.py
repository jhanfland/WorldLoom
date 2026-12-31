"""The starter scene shown before the user has made anything."""

from pathlib import Path

from worldloom.contracts import MeshRecipe, SceneDocument
from worldloom.library import MeshLibrary


class SampleScene:
    def __init__(self, folder: Path) -> None:
        self._folder = folder

    def load_into(self, library: MeshLibrary) -> SceneDocument:
        for path in self._folder.glob("*.recipe.json"):
            library.save(MeshRecipe.model_validate_json(path.read_bytes()))
        return SceneDocument.model_validate_json((self._folder / "room.scene.json").read_bytes())
