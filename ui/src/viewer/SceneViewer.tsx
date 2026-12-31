import { Canvas } from "@react-three/fiber";
import {
  type ReactElement,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneDocument } from "../contracts/scene.schema";
import { MeshEngine } from "../mesh/MeshEngine";
import { CameraControls } from "./CameraControls";
import { History } from "./History";
import { ObjectMenu, openMenuAt } from "./ObjectMenu";
import { SceneObject } from "./SceneObject";
import { SelectionOutline } from "./SelectionOutline";
import { select } from "./selection";

const MAX_CLICK_MOVEMENT = 4;

interface Props {
  scene: SceneDocument;
  recipes: ReadonlyMap<string, MeshRecipe>;
}

export function SceneViewer({ scene, recipes }: Props): ReactElement {
  const engine = useMemo(() => new MeshEngine(), []);
  const [history, setHistory] = useState(() => new History(scene));
  const [selected, setSelected] = useState<string[]>([]);
  const menu = useRef<HTMLDivElement>(null);
  const press = useRef({ x: 0, y: 0, moved: 0 });

  const step = useCallback(
    (direction: "undo" | "redo"): void => {
      const next = history[direction]();
      if (next === history) return;
      setHistory(next);
      // The step may have removed a selected object, which would leave the menu with nothing to act on.
      setSelected([]);
      menu.current?.hidePopover();
    },
    [history],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      const key = event.key.toLowerCase();
      if (key === "escape") {
        // The first Escape only closes the menu, which the browser does itself.
        if (!menu.current?.matches(":popover-open")) setSelected([]);
      } else if (event.ctrlKey && (key === "y" || (key === "z" && event.shiftKey))) {
        step("redo");
      } else if (event.ctrlKey && key === "z") {
        step("undo");
      }
    }
    // On the window, because the 3D view never has keyboard focus.
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  function clearOnDoubleClick(event: MouseEvent): void {
    // With shift held, a near miss should not throw away a selection being built up.
    if (event.type === "dblclick" && !event.shiftKey) setSelected([]);
  }

  function trackPress(event: ReactPointerEvent): void {
    const { x, y, moved } = press.current;
    // The furthest point counts, because a drag can end where it began.
    press.current.moved = Math.max(moved, Math.hypot(event.clientX - x, event.clientY - y));
  }

  function openMenu(event: ReactMouseEvent): void {
    // Dragging with the right button pans the camera, and ends with this event too.
    if (menu.current && selected.length > 0 && press.current.moved <= MAX_CLICK_MOVEMENT)
      openMenuAt(menu.current, event.clientX, event.clientY);
  }

  function deleteSelected(): void {
    const { present } = history;
    const nodes = present.nodes.filter((node) => !selected.includes(node.id));
    setHistory(history.change({ ...present, nodes }));
    setSelected([]);
    menu.current?.hidePopover();
  }

  return (
    <>
      {/* "flat" turns off tone mapping, so faces show the exact hex colors in the scene. */}
      <Canvas
        flat
        shadows
        camera={{ position: [3, 2.6, 3.6], fov: 40 }}
        onPointerMissed={clearOnDoubleClick}
        onPointerDown={(event) => {
          press.current = { x: event.clientX, y: event.clientY, moved: 0 };
        }}
        onPointerMove={trackPress}
        onContextMenu={openMenu}
      >
        <color attach="background" args={["#f4ede4"]} />
        <hemisphereLight args={["#ffffff", "#d8c3a5", 1.6]} />
        <directionalLight position={[3, 6, 4]} intensity={2} castShadow />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[3, 48]} />
          <meshStandardMaterial color="#e6d5b8" />
        </mesh>
        {history.present.nodes.map((node) => {
          const recipe = recipes.get(node.recipe);
          return (
            recipe && (
              <SceneObject
                key={node.id}
                engine={engine}
                node={node}
                recipe={recipe}
                selected={selected.includes(node.id)}
                onSelect={(id, extend) => setSelected((ids) => select(ids, id, extend))}
              />
            )
          );
        })}
        <CameraControls />
        <SelectionOutline selected={selected} />
      </Canvas>
      <div className="history">
        <button type="button" disabled={!history.canUndo} onClick={() => step("undo")}>
          Undo
        </button>
        <button type="button" disabled={!history.canRedo} onClick={() => step("redo")}>
          Redo
        </button>
      </div>
      <ObjectMenu ref={menu} onDelete={deleteSelected} />
    </>
  );
}
