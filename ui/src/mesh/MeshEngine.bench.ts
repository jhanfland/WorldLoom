import { expect, it } from "vitest";
import { MeshEngine } from "./MeshEngine";
import { sampleRecipes } from "./samples";

const TARGET_MS = 5;
const engine = new MeshEngine();

it.for(sampleRecipes)("$label", async (recipe, { bench }) => {
  const result = await bench(recipe.label, () => {
    engine.build(recipe);
  }).run();
  console.log(`${recipe.label}: ${result.latency.mean.toFixed(3)} ms`);
  expect(result.latency.mean).toBeLessThan(TARGET_MS);
});
