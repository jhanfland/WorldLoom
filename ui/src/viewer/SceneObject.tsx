import { type ReactElement, useEffect, useMemo } from "react";
import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneNode } from "../contracts/scene.schema";
import { type MeshEngine, toEuler } from "../mesh/MeshEngine";

const UNCOLORED = "#b8b8b8";

interface Props {
  engine: MeshEngine;
  node: SceneNode;
  recipe: MeshRecipe;
}

export function SceneObject({ engine, node, recipe }: Props): ReactElement {
  const geometries = useMemo(() => [...engine.build(recipe)], [engine, recipe]);
  useEffect(
    () => () => {
      for (const [, geometry] of geometries) geometry.dispose();
    },
    [geometries],
  );

  return (
    <group position={node.at} rotation={toEuler(node.turn)} scale={node.scale}>
      {geometries.map(([slot, geometry]) => (
        <mesh key={slot} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color={node.colors[slot] ?? UNCOLORED} flatShading />
        </mesh>
      ))}
    </group>
  );
}
