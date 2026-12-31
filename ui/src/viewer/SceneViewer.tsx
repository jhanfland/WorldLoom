import { Canvas } from "@react-three/fiber";
import { type ReactElement, useEffect, useMemo, useState } from "react";
import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneDocument } from "../contracts/scene.schema";
import { MeshEngine } from "../mesh/MeshEngine";
import { CameraControls } from "./CameraControls";
import { SceneObject } from "./SceneObject";
import { SelectionOutline } from "./SelectionOutline";
import { select } from "./selection";

interface Props {
  scene: SceneDocument;
  recipes: ReadonlyMap<string, MeshRecipe>;
}

export function SceneViewer({ scene, recipes }: Props): ReactElement {
  const engine = useMemo(() => new MeshEngine(), []);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    function clearOnEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") setSelected([]);
    }
    // On the window, because the 3D view never has keyboard focus.
    window.addEventListener("keydown", clearOnEscape);
    return () => window.removeEventListener("keydown", clearOnEscape);
  }, []);

  function clearOnDoubleClick(event: MouseEvent): void {
    // With shift held, a near miss should not throw away a selection being built up.
    if (event.type === "dblclick" && !event.shiftKey) setSelected([]);
  }

  return (
    // "flat" turns off tone mapping, so faces show the exact hex colors in the scene.
    <Canvas
      flat
      shadows
      camera={{ position: [3, 2.6, 3.6], fov: 40 }}
      onPointerMissed={clearOnDoubleClick}
    >
      <color attach="background" args={["#f4ede4"]} />
      <hemisphereLight args={["#ffffff", "#d8c3a5", 1.6]} />
      <directionalLight position={[3, 6, 4]} intensity={2} castShadow />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[3, 48]} />
        <meshStandardMaterial color="#e6d5b8" />
      </mesh>
      {scene.nodes.map((node) => {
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
  );
}
