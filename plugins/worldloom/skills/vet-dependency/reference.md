# License and size rules

| Verdict | Licenses |
|---|---|
| Accept | MIT, Apache-2.0, BSD, ISC, Zlib, CC0 |
| Accept with attribution shown in the app | CC BY 4.0, ODbL (map data; shared derived databases must stay ODbL) |
| Ask first | MPL, LGPL, CC BY-SA, custom "community" licenses |
| Reject | Non-commercial (CC BY-NC), GPL or AGPL linked into the app, paid services, no license |

**Hardware:** 8 GB VRAM, about 6.5 GB usable with the desktop open. Models run one at a time.
**Exe:** about 19 MB today. Model weights are downloaded on first use, never bundled.

## Already rejected (checked 2026-12-30)

| Candidate | Reason |
|---|---|
| VGGT-1B, MoGe-2 ViT-L normal, original DA3-Large | Non-commercial weights |
| SAM 3, Hunyuan3D 2.1 | Custom license |
| MapAnything | Apache-2.0, but a third-party test measured 19 GB VRAM for 25 frames |
| Google Street View | Paid API |

Licenses change. `DA3-LARGE-1.1` was later listed as Apache-2.0, so recheck before repeating a rejection.
