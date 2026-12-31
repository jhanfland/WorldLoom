# WorldLoom

Turn a description, an address or a phone scan into a low-poly 3D scene, then style it and play with
every object in it. WorldLoom is a free Windows desktop app that runs entirely on your computer.

![A sample room with a table, three chairs and a lamp](docs/sample-scene.png)

**Status:** the foundation works. The app opens, loads object recipes and draws the sample room above.
Double-click an object to select it, and hold Shift to select several. Press Escape or
double-click empty space to clear the selection. Right-click to delete what is selected. Undo and redo
go back and forward up to 10 steps.
Creating your own scenes starts with milestone 1.

- [Run it](#run-it)
- [How it works](#how-it-works)
- [Why these technologies](#why-these-technologies)
- [Existing work we build on](#existing-work-we-build-on)
- [Where things live](#where-things-live)
- [Claude Code setup](#claude-code-setup)
- [GitHub setup](#github-setup)
- [Roadmap](#roadmap)

## Run it

You need Windows 10 or 11, [uv](https://docs.astral.sh/uv/) and [Node.js](https://nodejs.org) 24.2 or later.

```powershell
uv sync --project engine
npm ci --prefix ui
```

**Develop**, with instant reload. Run each in its own terminal, then open <http://localhost:5173>:

```powershell
uv run --project engine worldloom --serve
npm --prefix ui run dev
```

**Build `engine/dist/WorldLoom.exe`:**

```powershell
npm --prefix ui run build
uv run --directory engine pyinstaller worldloom.spec --noconfirm
```

The exe keeps the interface it was built with, so run both again after changing code.

The exe is about 19 MB. It is not signed, because certificates cost money, so Windows may show a
warning on other computers.

## How it works

### One document in the middle

Every feature reads or writes a `SceneDocument`. That is what stops three inputs, styling and editing
from becoming five separate apps.

```mermaid
flowchart LR
  T[Description] --> D
  A[Address] --> D
  S[Phone scan] --> D
  D[SceneDocument] --> V[Viewer]
  D <--> Y[Styles and edits]
  L[(Recipe library)] --> V
```

A scene is a list of objects. Each has a position, a recipe id, and one flat color per named area. The
format has no field for a texture, so "faces are plain colors" cannot be broken by accident.

### Objects are recipes, not mesh files

A recipe describes an object as simple shapes:

```json
{"shape": "box", "size": [0.45, 0.05, 0.45], "at": [0, 0.475, 0], "slot": "seat"}
```

| | Recipe | Raw mesh |
|---|---|---|
| Six-part dining chair | 543 bytes | 3,888 bytes |
| Color | Set by the scene, so one chair suits every theme | Often baked in |
| Smoother version | Same recipe, more detail | A second file |
| Written by a language model | Yes, as short validated data | Not practical |

`MeshEngine` keeps each shape once at size 1 × 1 × 1. A part is that shape scaled, turned and moved.
Building one sample object takes about **0.08 ms** on an i7-9700F (`npm run bench`).

Recipes are saved in `C:\Users\<you>\.worldloom\library`, outside this repo. Set `WORLDLOOM_HOME` to
move them. An id is a name plus a hash of the content, so the same id always means the same shape.

**The trade-off:** recipes suit furniture, buildings and street objects. Animals and detailed plants
will look crude. If that matters later, a real mesh can be stored behind the same `MeshLibrary`.

### Classes

| Class | Job | Why it is separate |
|---|---|---|
| `MeshRecipe`, `SceneDocument` | Define and validate the data | Python is the only source; schemas and TypeScript types are generated from it |
| `MeshLibrary` → `FileMeshLibrary` | Keep recipes | A database can replace files without touching anything else |
| `SampleScene` | Provide the starter room | Will step aside once users have scenes |
| `create_app` | Local API | The future web version can host the same one |
| `DesktopApp` | Window, port and launch token | The only part that knows it is a desktop app |
| `EngineClient` | Calls the API from the UI | One place for the token and errors |
| `MeshEngine` | Recipe to geometry | No React, so it can be tested and timed alone |
| `History` | Undo and redo | Keeps past scenes, not meshes, so deleted objects free their graphics memory |

Later classes such as `SceneSource`, `SceneStyle`, `SceneEdit` and `RecipeWriter` are added when
something uses them. There are no empty placeholders.

## Why these technologies

| Choice | Why | Instead of |
|---|---|---|
| Python 3.12, FastAPI, Pydantic | Vision models are written in Python, and Pydantic turns classes into schemas | Node, which would still need Python beside it |
| pywebview | A native window using the browser engine Windows already has | Electron ships a whole browser; Tauri adds Rust and still needs Python bundled |
| PyInstaller | One exe, and its license allows bundling any app | Nuitka, which builds more slowly |
| React, TypeScript, Vite | The same interface can become the web version | Python UI toolkits, which are weak at 3D |
| Three.js, React Three Fiber | Each object is a component, so click, edit and delete are ordinary React | Godot, which would mean a second viewer for the web |
| uv, Ruff, mypy, pytest | One fast tool per job | pip, Black, isort and flake8 |
| Biome, Vitest | One tool for lint and format, one for tests | ESLint, Prettier and Jest |
| JSON files | One user on one computer, and easy to read | A database server |

**Why a web API inside a desktop app?** It keeps the interface and the engine separate, and it is what
we would host later. The API listens only on this computer, on a random port, and refuses requests
without a token created at launch.

## Existing work we build on

Installed packages and their licenses are in [THIRD_PARTY.md](THIRD_PARTY.md). These are the picks for
later milestones, rechecked before each is added:

| Job | Pick | License | Milestone |
|---|---|---|---|
| Plan rooms and write recipes | [Qwen3.5](https://huggingface.co/Qwen/Qwen3.5-4B) on [Ollama](https://github.com/ollama/ollama) | Apache-2.0, MIT | 1 |
| Find similar saved objects | [MiniLM](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) | Apache-2.0 | 1 |
| Sound effects made in code | [ZzFX](https://github.com/KilledByAPixel/ZzFX) | MIT | 1 |
| Building shapes | [Overture Maps](https://github.com/OvertureMaps/overturemaps-py) | MIT; data is ODbL | 2 |
| Address lookup | [Nominatim](https://operations.osmfoundation.org/policies/nominatim/) | Free, with a strict usage policy | 2 |
| Depth and camera position | [Depth Anything 3 Base](https://huggingface.co/depth-anything/DA3-BASE) | Apache-2.0 | 3 |
| Find and outline objects | [Grounding DINO](https://huggingface.co/IDEA-Research/grounding-dino-tiny), [SAM 2.1](https://huggingface.co/facebook/sam2.1-hiera-small) | Apache-2.0 | 3 |
| Find walls and floors | [Open3D](https://github.com/isl-org/Open3D) | MIT | 3 |

[Holodeck](https://github.com/allenai/Holodeck) inspired one design idea: the language model says what
goes where in words, and ordinary code works out the coordinates.

Popular options we rejected, with reasons, are in the plugin's
[license rules](plugins/worldloom/skills/vet-dependency/reference.md). Several well-known vision models
turned out to be non-commercial.

## Where things live

```
engine/     Python: src/worldloom/
              contracts/  data formats        library/  recipe storage
              server/     local API           desktop/  window and startup
ui/         TypeScript: src/
              contracts/  generated types     mesh/     recipe to geometry
              viewer/     drawing the scene
contracts/  Generated JSON schemas, plus samples used by both test suites
plugins/    This project's Claude Code plugin
.claude/    Project permissions and rules that load only for matching files
.github/    Checks, releases and Claude on pull requests
```

Imports go one way: `desktop` → `server` → `library` → `contracts`.

## Claude Code setup

**A feature is here only if it has a job.** Claude Code has 35 hook events; this project uses three.

### The `worldloom` plugin

```
/plugin install worldloom --marketplace jhanfland/WorldLoom
```

Opening this repo in Claude Code and trusting the folder offers the plugin automatically.

| Piece | Job |
|---|---|
| `contracts` skill | Steps for changing a data format; unit and axis rules load only when needed |
| `vet-dependency` skill | License, cost and size check before anything is added |
| `scene-reviewer` agent | Reviews geometry and class boundaries in its own context window |
| After an edit | Formats that one file, and speaks up only about problems it cannot fix |
| When Claude stops | Checks the side that changed, once per version of the code, and allows one fix attempt |
| After compaction | Restates the branch, recent commits and changed files |

### What it costs

| Loaded in every session | Size |
|---|---|
| Plugin | about 116 tokens, by Claude Code's own estimate |
| `CLAUDE.md` | about 400 tokens, estimated from its length |
| Hooks | none; they report only failures |
| `.claude/rules` | none until a file in `engine/` or `ui/` is read |

### Added when needed, or left out

| Feature | Decision |
|---|---|
| MCP server | Milestone 1: summarize a scene in a few lines, so Claude never reads thousands of lines of JSON |
| Scheduled routine | After milestone 1: a monthly check for license changes and better small models |
| GitHub MCP server | Left out; the `gh` command does the same job |
| Hooks that ask a model | Left out; every check here has a definite answer, so a script is faster and free |

Secret guards and usage warnings are personal settings that apply to every project, so they live in
`~/.claude` rather than here.

### Which mode to work in

| Situation | Mode |
|---|---|
| Changing a contract or the architecture | Plan |
| Issue labeled `hands-on` | Manual: Claude writes the interface and tests, a person writes the core |
| Issue labeled `claude` | Accept edits, then `/explain-diff` before merging |
| Long task with good tests | Auto |

To keep long sessions on track: one issue per session, `/clear` between issues, `/compact` with a note
on what to keep, `/rewind` instead of arguing with a wrong turn, and a subagent for wide searches.

## GitHub setup

| Workflow | Runs when | Job |
|---|---|---|
| `ci.yml` | Every pull request | Lint, types, tests, and proof that generated types match Python |
| `claude-review.yml` | A pull request opens or is marked ready | One review; it can comment but not change code |
| `claude.yml` | A collaborator comments `@claude ...` | Fixes the comment and pushes to that pull request |
| `release.yml` | A `v*` tag is pushed | Builds, checks and publishes the exe |

- Every action is pinned to an exact commit, so a hijacked tag cannot change what runs.
- Every job starts with the fewest permissions that work.
- `CLAUDE_CODE_OAUTH_TOKEN` is the only secret. It uses the owner's Claude plan, not paid API credit.
- Dependabot proposes grouped updates weekly.

**Practice loop:** open a pull request, read Claude's review, reply `@claude fix this` to one comment,
then check the fix with `/explain-diff` before merging.

## Roadmap

| Milestone | Result |
|---|---|
| 1. Describe | Type a description and get a furnished scene. Add objects with a word, a poof and a sound |
| 2. Address | Type an address and get the street |
| 3. Scan | Add a phone video and get the room |
| 4. Style | Themes, palettes and smoother shapes |
| 5. Edit | Click anything to move, restyle or delete it, with undo |
| Later | A shared recipe database and a hosted web version |

Milestone 1 starts with a test: can a small local model write recipes that look good? Everything after
it depends on the answer.
