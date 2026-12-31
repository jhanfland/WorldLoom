import { Box3, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { MeshRecipe, Part } from "../contracts/recipe.schema";
import { MeshEngine, OUTLINE_WIDTH } from "./MeshEngine";
import { sampleRecipes } from "./samples";

const engine = new MeshEngine();

function boundsOf(recipe: MeshRecipe): Box3 {
  const bounds = new Box3();
  for (const geometry of engine.build(recipe).values()) {
    geometry.computeBoundingBox();
    bounds.union(geometry.boundingBox as Box3);
  }
  return bounds;
}

function expectOutlineAround(recipe: MeshRecipe): void {
  const outline = engine.outline(recipe);
  outline.computeBoundingBox();
  const { min, max } = outline.boundingBox as Box3;
  const object = boundsOf(recipe);
  for (const axis of ["x", "y", "z"] as const) {
    // Low-poly cylinders grow by slightly less than the full width on their flat sides.
    for (const gap of [object.min[axis] - min[axis], max[axis] - object.max[axis]]) {
      expect(gap).toBeGreaterThan(OUTLINE_WIDTH * 0.95);
      expect(gap).toBeLessThanOrEqual(OUTLINE_WIDTH + 1e-6);
    }
  }
}

function recipeWith(part: Partial<Part>): MeshRecipe {
  const base: Part = { shape: "box", size: [1, 1, 1], at: [0, 0, 0], turn: [0, 0, 0], slot: "a" };
  return {
    version: 1,
    label: "test",
    anchor: "floor",
    size: [1, 1, 1],
    parts: [{ ...base, ...part }],
  };
}

describe.each(sampleRecipes)("$label", (recipe) => {
  it("stands on the ground and fills its declared size", () => {
    const bounds = boundsOf(recipe);
    const size = bounds.getSize(new Vector3()).toArray();
    expect(bounds.min.y).toBeCloseTo(0);
    // A low-poly cylinder is slightly narrower than the circle it stands in for.
    for (const axis of [0, 1, 2] as const) {
      expect(size[axis]).toBeLessThanOrEqual(recipe.size[axis] + 1e-6);
      expect(size[axis]).toBeGreaterThan(recipe.size[axis] * 0.95);
    }
  });

  it("has an outline that surrounds it", () => {
    expectOutlineAround(recipe);
  });
});

it("outlines a turned part evenly", () => {
  expectOutlineAround(recipeWith({ size: [1, 4, 1], turn: [90, 90, 0] }));
});

it("builds one geometry per slot", () => {
  const chair = sampleRecipes.find((recipe) => recipe.label === "dining chair") as MeshRecipe;
  expect([...engine.build(chair).keys()].sort()).toEqual(["frame", "seat"]);
});

it("turns about x first, then y", () => {
  // Tall on y. Turning x lays it along z, then turning y swings it onto x.
  const size = boundsOf(recipeWith({ size: [1, 4, 1], turn: [90, 90, 0] })).getSize(new Vector3());
  expect(size.x).toBeCloseTo(4);
  expect(size.y).toBeCloseTo(1);
});

it("does not change the shared unit shapes between builds", () => {
  boundsOf(recipeWith({ size: [9, 9, 9] }));
  expect(boundsOf(recipeWith({})).getSize(new Vector3()).x).toBeCloseTo(1);
});
