import { Canvas } from "@react-three/fiber";
import { type ReactElement, useMemo, useState } from "react";
import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneDocument } from "../contracts/scene.schema";
import { MeshEngine } from "../mesh/MeshEngine";
import { CameraControls } from "./CameraControls";
import { SceneObject } from "./SceneObject";

interface Props {
  scene: SceneDocument;
  recipes: ReadonlyMap<string, MeshRecipe>;
}

export function SceneViewer({ scene, recipes }: Props): ReactElement {
  const engine = useMemo(() => new MeshEngine(), []);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function clearOnDoubleClick(event: MouseEvent): void {
    if (event.type === "dblclick") setSelectedId(null);
  }

  return (
    // "flat" turns off tone mapping, so faces show the exact hex colors in the scene.
    // The stencil buffer is off by default; the selection outline needs it.
    <Canvas
      flat
      shadows
      gl={{ stencil: true }}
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
              selected={node.id === selectedId}
              onSelect={setSelectedId}
            />
          )
        );
      })}
      <CameraControls />
    </Canvas>
  );
}
