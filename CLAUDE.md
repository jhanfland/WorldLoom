# WorldLoom

A Windows desktop app that turns a description, address or phone scan into a low-poly 3D scene.
`README.md` explains the design and the reasons behind it.

- `engine/` Python: contracts, recipe library, local API, desktop window
- `ui/` TypeScript: mesh engine and viewer, shown inside that window
- `contracts/` generated schemas and shared samples
- `plugins/worldloom/` this project's Claude Code plugin

## Commands

| Task | From | Command |
|---|---|---|
| Run while developing | root | `uv run --project engine worldloom --serve` and `npm --prefix ui run dev` |
| Regenerate types | `ui/` | `npm run contracts` |
| Test | `engine/`, `ui/` | `uv run pytest`, `npm test` |
| Build the exe | `ui/`, then `engine/` | `npm run build`, then `uv run pyinstaller worldloom.spec --noconfirm` |

Formatting, linting and tests run through hooks. Don't run them again just to confirm.

## Rules

- Everything passes through `SceneDocument`. Objects are recipes, not mesh files.
- Faces have flat colors. No textures.
- The app is free and local: no paid services, and it never calls Claude.
- Keep the code as small as possible. Before writing a class, type or function, search for an existing
  one to use or extend.
- When the same logic is needed in a second place, move it into one method on the class it belongs to
  and call that from both. Never copy it.
- Create a class when something uses it, not before.
- Branches are named `<issue>-<short-name>`. Never commit to `main`.
- Issue label `hands-on`: write the interface and failing tests, explain the idea, then stop. The
  user writes the core. Give hints, not solutions, unless asked.
- Issue label `claude`: implement it in a small PR that explains the choices.
