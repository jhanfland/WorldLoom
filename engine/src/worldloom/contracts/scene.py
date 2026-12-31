"""SceneDocument: the one format every source writes and every style or edit changes."""

from typing import Annotated, Literal, Self

from pydantic import Field, model_validator

from .base import Contract, Label, Size3, Slot, Vec3
from .recipe import RecipeId

type HexColor = Annotated[str, Field(pattern=r"^#[0-9a-f]{6}$")]


class SceneNode(Contract):
    id: str = Field(min_length=1, max_length=64)
    label: Label
    recipe: RecipeId
    at: Vec3 = Field(description="Position of the object's bottom center, in meters, y up")
    turn: Vec3 = Field(default=(0, 0, 0), description="Degrees about x, then y, then z")
    scale: Size3 = (1, 1, 1)
    colors: dict[Slot, HexColor] = Field(description="Flat color for each slot in the recipe")


class SceneDocument(Contract):
    version: Literal[1]
    name: Label
    nodes: tuple[SceneNode, ...]

    @model_validator(mode="after")
    def _ids_are_unique(self) -> Self:
        ids = [node.id for node in self.nodes]
        if len(ids) != len(set(ids)):
            raise ValueError("node ids must be unique")
        return self
