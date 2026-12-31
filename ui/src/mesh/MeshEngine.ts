import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  Euler,
  MathUtils,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { MeshRecipe, Part, Vec3 } from "../contracts/recipe.schema";

const CYLINDER_SIDES = 10;

/** Recipes turn about x, then y, then z in fixed axes. Three.js spells that order "ZYX". */
export function toEuler([x, y, z]: Vec3): Euler {
  return new Euler(MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z), "ZYX");
}

/**
 * Turns a MeshRecipe into geometry.
 *
 * Every shape is kept once at size 1 x 1 x 1. A part is that shape scaled, turned and moved, so
 * supporting a new shape means adding one entry to `units`.
 */
export class MeshEngine {
  private readonly units: Record<Part["shape"], BufferGeometry> = {
    box: new BoxGeometry(1, 1, 1),
    cylinder: new CylinderGeometry(0.5, 0.5, 1, CYLINDER_SIDES),
  };

  /** Returns one merged geometry per slot, so each color costs one draw call. */
  build(recipe: MeshRecipe): Map<string, BufferGeometry> {
    const partsBySlot = Map.groupBy(recipe.parts, (part) => part.slot);
    return new Map(
      [...partsBySlot].map(([slot, parts]) => [
        slot,
        mergeGeometries(parts.map((part) => this.shape(part))),
      ]),
    );
  }

  private shape(part: Part): BufferGeometry {
    const transform = new Matrix4().compose(
      new Vector3(...part.at),
      new Quaternion().setFromEuler(toEuler(part.turn)),
      new Vector3(...part.size),
    );
    return this.units[part.shape].clone().applyMatrix4(transform);
  }
}
