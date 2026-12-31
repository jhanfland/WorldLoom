"""FileMeshLibrary: one small, readable JSON file per recipe, outside the repo."""

import os
import re
from pathlib import Path
from typing import override

from pydantic import TypeAdapter, ValidationError

from worldloom.contracts import MeshRecipe, RecipeId

from .library import LibraryError, MeshLibrary

_RECIPE_ID: TypeAdapter[str] = TypeAdapter(RecipeId)


class FileMeshLibrary(MeshLibrary):
    def __init__(self, folder: Path) -> None:
        self._folder = folder
        folder.mkdir(parents=True, exist_ok=True)

    @classmethod
    def in_home(cls) -> "FileMeshLibrary":
        home = os.environ.get("WORLDLOOM_HOME")
        return cls((Path(home) if home else Path.home() / ".worldloom") / "library")

    @override
    def save(self, recipe: MeshRecipe) -> RecipeId:
        recipe_id = self.id_for(recipe)
        path = self._path(recipe_id)
        if not path.exists():
            # Write beside the target, then swap, so a crash never leaves half a file.
            partial = path.with_suffix(".partial")
            partial.write_text(recipe.model_dump_json(exclude_defaults=True), encoding="utf-8")
            partial.replace(path)
        return recipe_id

    @override
    def get(self, recipe_id: RecipeId) -> MeshRecipe:
        try:
            return MeshRecipe.model_validate_json(self._path(recipe_id).read_bytes())
        except FileNotFoundError as error:
            raise LibraryError(f"No recipe called {recipe_id}") from error
        except ValidationError as error:
            raise LibraryError(f"Recipe {recipe_id} is damaged") from error

    @override
    def find(self, label: str) -> RecipeId | None:
        wanted = _normalized(label)
        for path in sorted(self._folder.glob(f"{self.slug(label)}-????????.json")):
            if _normalized(self.get(path.stem).label) == wanted:
                return path.stem
        return None

    def _path(self, recipe_id: RecipeId) -> Path:
        # The pattern allows no slashes or dots, so an id can never point outside the folder.
        try:
            return self._folder / f"{_RECIPE_ID.validate_python(recipe_id)}.json"
        except ValidationError as error:
            raise LibraryError("That is not a valid recipe id") from error


def _normalized(label: str) -> str:
    return re.sub(r"[\s_-]+", " ", label).strip().casefold()
