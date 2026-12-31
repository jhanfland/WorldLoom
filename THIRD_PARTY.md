# Third-party software

Everything here is free and open source. Licenses were read from each package's own metadata on
2026-12-30. Exact versions of every package, including indirect ones, are in `engine/uv.lock` and
`ui/package-lock.json`. To add something, use the `vet-dependency` skill.

## Shipped inside the app

| Package | Job | License |
|---|---|---|
| [FastAPI](https://github.com/fastapi/fastapi) | Local API | MIT |
| [Pydantic](https://github.com/pydantic/pydantic) | Contracts and validation | MIT |
| [Uvicorn](https://github.com/encode/uvicorn) | Runs the API | BSD-3-Clause |
| [pywebview](https://github.com/r0x0r/pywebview) | Native window | BSD-3-Clause |
| [React](https://github.com/facebook/react) | Interface | MIT |
| [Three.js](https://github.com/mrdoob/three.js) | 3D rendering and shapes | MIT |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | Three.js scenes as React components | MIT |

## Used only for development

| Package | Job | License |
|---|---|---|
| [PyInstaller](https://github.com/pyinstaller/pyinstaller) | Builds the exe | GPL-2.0-or-later, with an exception allowing any app to be bundled |
| [Ruff](https://github.com/astral-sh/ruff), [mypy](https://github.com/python/mypy), [pytest](https://github.com/pytest-dev/pytest), [HTTPX2](https://github.com/pydantic/httpx2) | Python lint, types, tests | MIT; HTTPX2 is BSD-3-Clause and MIT |
| [Biome](https://github.com/biomejs/biome) | TypeScript lint and format | MIT or Apache-2.0 |
| [TypeScript](https://github.com/microsoft/TypeScript) | Types | Apache-2.0 |
| [Vite](https://github.com/vitejs/vite), [Vitest](https://github.com/vitest-dev/vitest) | Build and tests | MIT |
| [json-schema-to-typescript](https://github.com/bcherny/json-schema-to-typescript) | Generates types | MIT |

## Considered and left out

| Package | Reason |
|---|---|
| `@react-three/drei` | Only its camera controls were needed, which Three.js includes. It also pulls in `webgl-constants`, which declares no license |
