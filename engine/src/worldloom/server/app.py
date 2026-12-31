"""The local HTTP API. The desktop window uses it now; a hosted version could later."""

import secrets
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException, status
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

from worldloom.contracts import MeshRecipe, SceneDocument
from worldloom.library import LibraryError, MeshLibrary


def create_app(
    *, library: MeshLibrary, sample: SceneDocument, token: str, ui_folder: Path | None
) -> FastAPI:
    def require_token(x_worldloom_token: Annotated[str, Header()] = "") -> None:
        if not secrets.compare_digest(x_worldloom_token.encode(), token.encode()):
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing or wrong launch token")

    api = APIRouter(prefix="/api", dependencies=[Depends(require_token)])

    @api.get("/scenes/sample")
    def sample_scene() -> SceneDocument:
        return sample

    @api.get("/recipes/{recipe_id}")
    def recipe(recipe_id: str) -> MeshRecipe:
        try:
            return library.get(recipe_id)
        except LibraryError as error:
            raise HTTPException(status.HTTP_404_NOT_FOUND, str(error)) from error

    app = FastAPI(title="WorldLoom", docs_url=None, redoc_url=None, openapi_url=None)
    # Refusing other host names stops a web page from reaching us through DNS rebinding.
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1"])
    app.include_router(api)
    if ui_folder:
        app.mount("/", StaticFiles(directory=ui_folder, html=True))
    return app
