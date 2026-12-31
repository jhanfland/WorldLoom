# Contract conventions

| Topic | Rule |
|---|---|
| Units | Meters, and degrees for turning |
| Axes | y is up. An object's front faces +z |
| Object origin | Center of its base, so `at.y = 0` rests it on the floor |
| Part position | `at` is the part's center, measured from the object's origin |
| Size | Full width, height, depth before turning. Every shape fills this box: a cylinder's width and depth are its diameters |
| Turning | About x, then y, then z, in fixed axes (`"ZYX"` in Three.js) |
| Slots | Named areas such as `seat`. Colors live only in the scene, never in a recipe |
| Anchor | What the object rests on: floor, wall, ceiling or surface |

**Recipe ids** are the label plus a hash of the content, for example `dining-chair-01ccc22f`. Editing
a recipe gives it a new id, so existing scenes never change by surprise. Default values are left out
of the hash and the file, so adding a field with a default keeps old ids valid. Changing an existing
default changes what old files mean; treat it as a version change.

**Size budget:** a recipe should stay under 1 KB. A test checks the samples.
