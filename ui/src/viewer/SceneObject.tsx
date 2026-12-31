import type { ThreeEvent } from "@react-three/fiber";
import { type ReactElement, useEffect, useMemo } from "react";
import { NotEqualStencilFunc, ReplaceStencilOp } from "three";
import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneNode } from "../contracts/scene.schema";
import { type MeshEngine, toEuler } from "../mesh/MeshEngine";

const UNCOLORED = "#b8b8b8";
const SELECTED = "#22c55e";
const TINT_STRENGTH = 0.06;
// The selected object marks its pixels with this number, and its outline skips them. Without that,
// green lines would also appear between the object's own parts.
const SELECTED_MARK = 1;

interface Props {
  engine: MeshEngine;
  node: SceneNode;
  recipe: MeshRecipe;
  selected: boolean;
  onSelect: (id: string) => void;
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
    onSelect(node.id);
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a 3D object, not an HTML element.
    <group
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
            emissive={SELECTED}
            emissiveIntensity={selected ? TINT_STRENGTH : 0}
            stencilWrite={selected}
            stencilRef={SELECTED_MARK}
            stencilZPass={ReplaceStencilOp}
          />
        </mesh>
      ))}
      {selected && <Outline engine={engine} recipe={recipe} />}
    </group>
  );
}

function Outline({ engine, recipe }: Pick<Props, "engine" | "recipe">): ReactElement {
  const geometry = useMemo(() => engine.outline(recipe), [engine, recipe]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    // Drawn after everything else, once the object has marked its pixels.
    <mesh geometry={geometry} renderOrder={1}>
      <meshBasicMaterial
        color={SELECTED}
        stencilWrite
        stencilRef={SELECTED_MARK}
        stencilFunc={NotEqualStencilFunc}
      />
    </mesh>
  );
}
