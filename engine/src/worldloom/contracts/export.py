"""Writes the JSON schemas that the TypeScript types are generated from."""

import json
from pathlib import Path

from .base import Contract
from .recipe import MeshRecipe
from .scene import SceneDocument

SCHEMAS: dict[str, type[Contract]] = {"recipe": MeshRecipe, "scene": SceneDocument}


def export(folder: Path) -> None:
    for name, contract in SCHEMAS.items():
        # "serialization" marks defaulted fields as always present, which is what the UI receives.
        schema = json.dumps(contract.model_json_schema(mode="serialization"), indent=2)
        (folder / f"{name}.schema.json").write_text(schema + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    export(Path(__file__).parents[4] / "contracts")
