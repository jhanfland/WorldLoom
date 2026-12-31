"""Building blocks shared by every contract."""

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

type Vec3 = tuple[float, float, float]
type Size3 = tuple[
    Annotated[float, Field(gt=0)], Annotated[float, Field(gt=0)], Annotated[float, Field(gt=0)]
]
type Slot = Annotated[str, Field(pattern=r"^[a-z][a-z0-9_]*$", max_length=32)]
type Label = Annotated[str, Field(min_length=1, max_length=80)]


class Contract(BaseModel):
    """Immutable, and strict about unknown fields so typos fail loudly."""

    model_config = ConfigDict(
        extra="forbid",
        frozen=True,
        allow_inf_nan=False,
        json_schema_serialization_defaults_required=True,
    )
