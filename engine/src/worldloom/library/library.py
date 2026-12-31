"""MeshLibrary: where recipes are kept. Files today, a database later."""

import hashlib
import re
import unicodedata
from abc import ABC, abstractmethod

from worldloom.contracts import MeshRecipe, RecipeId


class LibraryError(Exception):
    """A stored recipe is missing or unreadable."""


class MeshLibrary(ABC):
    @abstractmethod
    def save(self, recipe: MeshRecipe) -> RecipeId:
        """Store a recipe and return its id. Saving the same recipe twice changes nothing."""

    @abstractmethod
    def get(self, recipe_id: RecipeId) -> MeshRecipe:
        """Load a recipe, or raise LibraryError."""

    @abstractmethod
    def find(self, label: str) -> RecipeId | None:
        """Return a recipe with this label, ignoring case and spacing."""

    @staticmethod
    def id_for(recipe: MeshRecipe) -> RecipeId:
        """Readable name plus content hash, so an id always means the same shape."""
        digest = hashlib.sha256(recipe.model_dump_json(exclude_defaults=True).encode()).hexdigest()[
            :8
        ]
        return f"{MeshLibrary.slug(recipe.label)}-{digest}"

    @staticmethod
    def slug(label: str) -> str:
        ascii_label = unicodedata.normalize("NFKD", label).encode("ascii", "ignore").decode()
        words = re.findall(r"[a-z0-9]+", ascii_label.lower())
        return "-".join(words) or "object"
