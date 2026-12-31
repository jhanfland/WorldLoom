import type { MeshRecipe } from "../contracts/recipe.schema";

const files = import.meta.glob<MeshRecipe>("../../../contracts/samples/*.recipe.json", {
  eager: true,
  import: "default",
});

/** Samples omit defaulted fields, as library files do. The server fills them in; so do we. */
export const sampleRecipes = Object.values(files).map((recipe) => ({
  ...recipe,
  parts: recipe.parts.map((part) => ({ ...part, turn: part.turn ?? [0, 0, 0] })),
})) as MeshRecipe[];
