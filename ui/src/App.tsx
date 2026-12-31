import { type ReactElement, useEffect, useState } from "react";
import type { MeshRecipe } from "./contracts/recipe.schema";
import type { SceneDocument } from "./contracts/scene.schema";
import type { EngineClient } from "./viewer/EngineClient";
import { SceneViewer } from "./viewer/SceneViewer";

type State =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; scene: SceneDocument; recipes: Map<string, MeshRecipe> };

async function loadSample(client: EngineClient): Promise<State> {
  const scene = await client.sampleScene();
  const ids = [...new Set(scene.nodes.map((node) => node.recipe))];
  const recipes = await Promise.all(ids.map(async (id) => [id, await client.recipe(id)] as const));
  return { status: "ready", scene, recipes: new Map(recipes) };
}

export function App({ client }: { client: EngineClient }): ReactElement {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    loadSample(client)
      .then(setState)
      .catch((error: unknown) => {
        console.error(error);
        setState({ status: "failed" });
      });
  }, [client]);

  if (state.status === "loading") return <p className="message">Weaving your world…</p>;
  if (state.status === "failed")
    return (
      <p className="message">WorldLoom couldn't load this scene. Close it and open it again.</p>
    );
  return <SceneViewer scene={state.scene} recipes={state.recipes} />;
}
