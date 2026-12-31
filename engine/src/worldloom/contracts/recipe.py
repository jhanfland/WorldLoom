"""MeshRecipe: a tiny description of one object that the UI turns into a mesh."""

from enum import StrEnum
from typing import Annotated, Literal

from pydantic import Field

from .base import Contract, Label, Size3, Slot, Vec3

type RecipeId = Annotated[str, Field(pattern=r"^[a-z0-9]+(-[a-z0-9]+)*-[0-9a-f]{8}$")]


class Shape(StrEnum):
    BOX = "box"
    CYLINDER = "cylinder"


class Anchor(StrEnum):
    """What the object rests on or hangs from."""

    FLOOR = "floor"
    WALL = "wall"
    CEILING = "ceiling"
    SURFACE = "surface"


class Part(Contract):
    shape: Shape
    size: Size3 = Field(description="Full width, height, depth in meters, before turning")
    at: Vec3 = Field(description="Center of the part; the object's origin is its bottom center")
    turn: Vec3 = Field(default=(0, 0, 0), description="Degrees about x, then y, then z")
    slot: Slot = Field(description="Named color area, such as seat or frame. Never a color")


class MeshRecipe(Contract):
    version: Literal[1]
    label: Label
    anchor: Anchor
    size: Size3 = Field(description="Overall width, height, depth in meters. The front faces +z")
    parts: tuple[Part, ...] = Field(min_length=1, max_length=64)
