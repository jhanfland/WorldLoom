---
name: contracts
description: Steps for adding or changing a field or shape in MeshRecipe or SceneDocument, and regenerating schemas and TypeScript types.
---

Read [reference.md](reference.md) first if the change involves units, axes, turning, slots or ids.

1. Edit the Pydantic class in `engine/src/worldloom/contracts/`. Give the field a `description`: the
   language model that writes recipes reads it.
2. If saved files would no longer load, stop and ask. Either give the new field a default, or raise
   `version` and agree on a migration. Users have recipes in `~/.worldloom` that must keep working.
3. From `ui/`, run `npm run contracts`. Never edit `contracts/*.schema.json` or `ui/src/contracts/`.
4. For a new shape, add one unit geometry to `MeshEngine.units` and a sample recipe that uses it.
5. Add a test for what the contract must now reject.
6. Commit the class, schemas and types together. CI fails if they disagree.
