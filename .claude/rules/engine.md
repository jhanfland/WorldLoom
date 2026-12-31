---
paths:
  - "engine/**"
---

- `contracts` imports nothing from WorldLoom; `library` imports only `contracts`; `server` uses both;
  only `desktop` knows about windows and ports.
- Depend on `MeshLibrary`, not `FileMeshLibrary`, outside `desktop`.
- Write user data only under `WORLDLOOM_HOME`. Tests use `tmp_path`, never the real home folder.
- Tests must pass without a GPU, a network or a language model. Use a small fake class instead.
- Validate everything from a model or a file with a contract before using it.
