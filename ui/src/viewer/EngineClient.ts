import type { MeshRecipe } from "../contracts/recipe.schema";
import type { SceneDocument } from "../contracts/scene.schema";

const TOKEN_KEY = "worldloom-token";

/** Talks to the local WorldLoom engine. */
export class EngineClient {
  private constructor(private readonly token: string) {}

  /** Takes the launch token out of the address, keeping it only for this window. */
  static fromWindow(): EngineClient {
    const url = new URL(window.location.href);
    const token = url.searchParams.get("token");
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
      url.searchParams.delete("token");
      window.history.replaceState(null, "", url);
    }
    return new EngineClient(sessionStorage.getItem(TOKEN_KEY) ?? "");
  }

  sampleScene(): Promise<SceneDocument> {
    return this.get("/api/scenes/sample");
  }

  recipe(id: string): Promise<MeshRecipe> {
    return this.get(`/api/recipes/${encodeURIComponent(id)}`);
  }

  private async get<T>(path: string): Promise<T> {
    // Under Vite there is no token: its proxy adds the development one.
    const headers = this.token ? { "X-WorldLoom-Token": this.token } : undefined;
    const response = await fetch(path, { headers });
    if (!response.ok) throw new Error(`${path} answered ${response.status}`);
    return response.json();
  }
}
