from pathlib import Path

import pytest

from worldloom.contracts import MeshRecipe
from worldloom.library import FileMeshLibrary, LibraryError


def test_saved_recipe_comes_back_unchanged(library: FileMeshLibrary, crate: MeshRecipe) -> None:
    assert library.get(library.save(crate)) == crate


def test_saving_twice_keeps_one_file(
    library: FileMeshLibrary, crate: MeshRecipe, tmp_path: Path
) -> None:
    assert library.save(crate) == library.save(crate)
    assert len(list((tmp_path / "library").iterdir())) == 1


def test_find_ignores_case_and_spacing(library: FileMeshLibrary, crate: MeshRecipe) -> None:
    recipe_id = library.save(crate)
    assert library.find(" wooden-crate ") == recipe_id
    assert library.find("crate") is None


def test_find_tells_apart_labels_without_latin_letters(
    library: FileMeshLibrary, crate: MeshRecipe
) -> None:
    library.save(crate.model_copy(update={"label": "椅子"}))
    assert library.find("椅子") is not None
    assert library.find("机") is None


def test_damaged_file_gives_a_clear_error(
    library: FileMeshLibrary, crate: MeshRecipe, tmp_path: Path
) -> None:
    recipe_id = library.save(crate)
    (tmp_path / "library" / f"{recipe_id}.json").write_text("{ not json")
    with pytest.raises(LibraryError, match="damaged"):
        library.get(recipe_id)


@pytest.mark.parametrize("recipe_id", ["../../etc/passwd", "C:\\x-01234567", "missing-01234567"])
def test_unknown_or_unsafe_ids_are_refused(library: FileMeshLibrary, recipe_id: str) -> None:
    with pytest.raises(LibraryError):
        library.get(recipe_id)


def test_home_folder_can_be_moved(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("WORLDLOOM_HOME", str(tmp_path))
    FileMeshLibrary.in_home()
    assert (tmp_path / "library").is_dir()
