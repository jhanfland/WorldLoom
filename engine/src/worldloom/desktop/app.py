"""DesktopApp: runs the local API in a thread and shows the UI in a native window."""

import secrets
import socket
import sys
import threading
import time
from pathlib import Path
from urllib.request import Request, urlopen

import uvicorn
import webview

from worldloom.library import FileMeshLibrary
from worldloom.server import SampleScene, create_app

HOST = "127.0.0.1"
DEV_PORT = 8765
STARTUP_SECONDS = 15


class DesktopApp:
    def __init__(self, *, token: str | None = None, port: int = 0) -> None:
        # PyInstaller unpacks bundled files to sys._MEIPASS; otherwise use the repo root.
        root = Path(getattr(sys, "_MEIPASS", Path(__file__).parents[4]))
        library = FileMeshLibrary.in_home()
        ui_folder = root / "ui" / "dist"
        self._token = token or secrets.token_urlsafe(32)
        self._port = port
        self._app = create_app(
            library=library,
            sample=SampleScene(root / "contracts" / "samples").load_into(library),
            token=self._token,
            ui_folder=ui_folder if ui_folder.is_dir() else None,
        )

    def serve(self) -> None:
        """Run only the API, for UI development with Vite."""
        uvicorn.run(self._app, host=HOST, port=self._port)

    def open_window(self) -> None:
        server, base_url = self._start_in_background()
        webview.create_window(
            "WorldLoom", f"{base_url}/?token={self._token}", width=1280, height=800
        )
        webview.start()
        server.should_exit = True

    def smoke_test(self) -> None:
        """Prove a packaged build can serve its bundled UI and scene, without a window."""
        server, base_url = self._start_in_background()
        for path in ("/", "/api/scenes/sample"):
            request = Request(base_url + path, headers={"X-WorldLoom-Token": self._token})  # noqa: S310
            urlopen(request, timeout=5).close()  # noqa: S310 - the URL is always our own server
        server.should_exit = True

    def _start_in_background(self) -> tuple[uvicorn.Server, str]:
        # Port 0 lets Windows pick a free port, and binding here means nothing can take it first.
        listener = socket.create_server((HOST, self._port))
        # log_config=None: a windowed exe has no console for uvicorn's default log handlers.
        server = uvicorn.Server(uvicorn.Config(self._app, log_config=None))
        threading.Thread(target=server.run, args=([listener],), daemon=True).start()
        deadline = time.monotonic() + STARTUP_SECONDS
        while not server.started:
            if time.monotonic() > deadline:
                raise TimeoutError("The local WorldLoom server did not start")
            time.sleep(0.02)
        return server, f"http://{HOST}:{listener.getsockname()[1]}"
