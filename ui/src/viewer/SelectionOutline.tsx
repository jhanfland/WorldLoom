import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  type Camera,
  Color,
  NearestFilter,
  type Scene,
  ShaderMaterial,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { SELECTED_COLOR } from "./colors";

const WIDTH_IN_PIXELS = 5;
const MAX_MARK = 255;

/**
 * Draws a line around selected objects on the finished image. Nothing is added to the scene, so
 * clicks, shadows and neighboring objects cannot be affected.
 *
 * It first draws the scene to a hidden image, the mask, where each selected object is one flat
 * number and everything else is 0. A pixel is part of a line if a higher number is close by.
 */
class OutlineRenderer {
  private readonly mark = { value: 0 };
  private readonly width = { value: 0 };

  private readonly mask = new WebGLRenderTarget(1, 1, {
    // Blending two objects' numbers would give a third object's number.
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });

  private readonly markMaterial = new ShaderMaterial({
    uniforms: { mark: this.mark },
    vertexShader: `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float mark;
      void main() {
        gl_FragColor = vec4(mark / ${MAX_MARK}.0, 0.0, 0.0, 1.0);
      }`,
  });

  private readonly line = new FullScreenQuad(
    new ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        mask: { value: this.mask.texture },
        color: { value: new Color(SELECTED_COLOR) },
        width: this.width,
      },
      vertexShader: `
        void main() {
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D mask;
        uniform vec3 color;
        uniform float width;

        float markAt(vec2 offset) {
          return texelFetch(mask, ivec2(gl_FragCoord.xy + offset), 0).r;
        }

        void main() {
          float here = markAt(vec2(0.0));
          float hits = 0.0;
          for (int i = 0; i < 16; i++) {
            float angle = float(i) * 0.3926990817;
            vec2 direction = vec2(cos(angle), sin(angle));
            // Two distances, so parts thinner than the line are not stepped over.
            hits += float(markAt(direction * width) > here);
            hits += float(markAt(direction * width * 0.5) > here);
          }
          if (hits == 0.0) discard;
          // One hit is the outer rim. Half strength there softens the edge.
          gl_FragColor = vec4(color, min(hits / 2.0, 1.0));
          #include <colorspace_fragment>
        }`,
    }),
  );

  render(gl: WebGLRenderer, scene: Scene, camera: Camera, selected: readonly string[]): void {
    const { autoClear } = gl;
    const { background, overrideMaterial } = scene;
    const shadowsUpdate = gl.shadowMap.autoUpdate;

    this.markMaterial.onBeforeRender = (_gl, _scene, _camera, _geometry, object) => {
      const index = selected.indexOf(object.parent?.name ?? "");
      this.mark.value = index < 0 ? 0 : (index % MAX_MARK) + 1;
      this.markMaterial.uniformsNeedUpdate = true;
    };
    // The background color would otherwise fill the mask with a number of its own.
    scene.background = null;
    scene.overrideMaterial = this.markMaterial;
    gl.shadowMap.autoUpdate = false;
    const size = gl.getDrawingBufferSize(new Vector2());
    this.mask.setSize(size.x, size.y);
    gl.setRenderTarget(this.mask);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    scene.background = background;
    scene.overrideMaterial = overrideMaterial;
    gl.shadowMap.autoUpdate = shadowsUpdate;

    this.width.value = WIDTH_IN_PIXELS * gl.getPixelRatio();
    gl.autoClear = false;
    this.line.render(gl);
    gl.autoClear = autoClear;
  }

  dispose(): void {
    this.mask.dispose();
    this.markMaterial.dispose();
    (this.line.material as ShaderMaterial).dispose();
    this.line.dispose();
  }
}

/** Outlines the scene groups whose names are in `selected`. */
export function SelectionOutline({ selected }: { selected: readonly string[] }): null {
  const outline = useMemo(() => new OutlineRenderer(), []);
  useEffect(() => () => outline.dispose(), [outline]);

  // A priority above 0 hands drawing over to us, so the line can go on top of the finished scene.
  useFrame(({ gl, scene, camera }) => {
    gl.render(scene, camera);
    if (selected.length > 0) outline.render(gl, scene, camera, selected);
  }, 1);

  return null;
}
