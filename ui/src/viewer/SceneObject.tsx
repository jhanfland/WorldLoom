import type { ThreeEvent } from "@react-three/fiber";
import { type ReactElement, useEffect, useMemo } from "react";
import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneNode } from "../contracts/scene.schema";
import { type MeshEngine, toEuler } from "../mesh/MeshEngine";
import { SELECTED_COLOR } from "./colors";

const UNCOLORED = "#b8b8b8";
const TINT_STRENGTH = 0.06;

interface Props {
  engine: MeshEngine;
  node: SceneNode;
  recipe: MeshRecipe;
  selected: boolean;
  onSelect: (id: string, extend: boolean) => void;
}

export function SceneObject({ engine, node, recipe, selected, onSelect }: Props): ReactElement {
  const geometries = useMemo(() => [...engine.build(recipe)], [engine, recipe]);
  useEffect(
    () => () => {
      for (const [, geometry] of geometries) geometry.dispose();
    },
    [geometries],
  );

  function select(event: ThreeEvent<MouseEvent>): void {
    // Otherwise objects behind this one would be selected too.
    event.stopPropagation();
    onSelect(node.id, event.shiftKey);
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a 3D object, not an HTML element.
    <group
      // SelectionOutline finds the object by this name.
      name={node.id}
      position={node.at}
      rotation={toEuler(node.turn)}
      scale={node.scale}
      onDoubleClick={select}
    >
      {geometries.map(([slot, geometry]) => (
        <mesh key={slot} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial
            color={node.colors[slot] ?? UNCOLORED}
            flatShading
            emissive={SELECTED_COLOR}
            emissiveIntensity={selected ? TINT_STRENGTH : 0}
          />
        </mesh>
      ))}
    </group>
  );
}
