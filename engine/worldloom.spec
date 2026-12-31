# PyInstaller recipe for WorldLoom.exe. Build ui/ first, then run from engine/:
#   uv run pyinstaller worldloom.spec --noconfirm
from pathlib import Path

root = Path(SPECPATH).parent
ui = root / "ui" / "dist"
if not ui.is_dir():
    raise SystemExit("ui/dist is missing. Run `npm run build` in ui/ first.")

analysis = Analysis(
    ["src/worldloom/desktop/__main__.py"],
    datas=[(str(ui), "ui/dist"), (str(root / "contracts" / "samples"), "contracts/samples")],
)
EXE(
    PYZ(analysis.pure),
    analysis.scripts,
    analysis.binaries,
    analysis.datas,
    name="WorldLoom",
    console=False,
    upx=False,  # Compressed executables trigger more antivirus false alarms.
)
