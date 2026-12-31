import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  type Camera,
  Color,
  DepthTexture,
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
 * It first draws two hidden images. One holds the full shapes of the selected objects, each as its
 * own number, as if nothing stood in front of them. The other holds the unselected objects. The line
 * goes just outside each full shape, except where an unselected object is closer to the camera.
 */
class OutlineRenderer {
  private readonly mark = { value: 0 };
  private readonly width = { value: 0 };
  private readonly shapes = createMask();
  private readonly blockers = createMask();

  private readonly markMaterial = new ShaderMaterial({
    uniforms: { mark: this.mark },
    vertexShader: `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float mark;
      void main() {
        if (mark == 0.0) discard;
        gl_FragColor = vec4(mark / ${MAX_MARK}.0, 0.0, 0.0, 1.0);
      }`,
  });

  private readonly line = new FullScreenQuad(
    new ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        shapes: { value: this.shapes.texture },
        shapeDepth: { value: this.shapes.depthTexture },
        blockerDepth: { value: this.blockers.depthTexture },
        color: { value: new Color(SELECTED_COLOR) },
        width: this.width,
      },
      vertexShader: `
        void main() {
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D shapes;
        uniform sampler2D shapeDepth;
        uniform sampler2D blockerDepth;
        uniform vec3 color;
        uniform float width;

        void main() {
          ivec2 here = ivec2(gl_FragCoord.xy);
          float mark = texelFetch(shapes, here, 0).r;
          float blocker = texelFetch(blockerDepth, here, 0).r;
          float hits = 0.0;
          for (int i = 0; i < 32; i++) {
            float angle = float(i) * 0.3926990817;
            // Two distances, so parts thinner than the line are not stepped over.
            float reach = i < 16 ? width : width * 0.5;
            ivec2 there = ivec2(gl_FragCoord.xy + reach * vec2(cos(angle), sin(angle)));
            bool isEdge = texelFetch(shapes, there, 0).r > mark;
            bool isHidden = blocker < texelFetch(shapeDepth, there, 0).r;
            hits += float(isEdge && !isHidden);
          }
          if (hits == 0.0) discard;
          // One hit is the outer rim. Half strength there softens the edge.
          gl_FragColor = vec4(color, min(hits / 2.0, 1.0));
          #include <colorspace_fragment>
        }`,
    }),
  );

  render(gl: WebGLRenderer, scene: Scene, camera: Camera, selected: readonly string[]): void {
    this.drawMask(gl, scene, camera, this.shapes, (id) => {
      const index = selected.indexOf(id);
      return index < 0 ? 0 : (index % MAX_MARK) + 1;
    });
    // The ground has no name. It must not hide the line where an object stands on it.
    this.drawMask(gl, scene, camera, this.blockers, (id) =>
      id === "" || selected.includes(id) ? 0 : 1,
    );

    this.width.value = WIDTH_IN_PIXELS * gl.getPixelRatio();
    const { autoClear } = gl;
    gl.autoClear = false;
    this.line.render(gl);
    gl.autoClear = autoClear;
  }

  /** Draws each object as the number `markOf` gives for its id. Objects given 0 are left out. */
  private drawMask(
    gl: WebGLRenderer,
    scene: Scene,
    camera: Camera,
    mask: WebGLRenderTarget,
    markOf: (id: string) => number,
  ): void {
    const { background, overrideMaterial } = scene;
    const shadowsUpdate = gl.shadowMap.autoUpdate;

    this.markMaterial.onBeforeRender = (_gl, _scene, _camera, _geometry, object) => {
      this.mark.value = markOf(object.parent?.name ?? "");
      this.markMaterial.uniformsNeedUpdate = true;
    };
    // The background color would otherwise fill the mask with a number of its own.
    scene.background = null;
    scene.overrideMaterial = this.markMaterial;
    gl.shadowMap.autoUpdate = false;
    const size = gl.getDrawingBufferSize(new Vector2());
    mask.setSize(size.x, size.y);
    gl.setRenderTarget(mask);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    scene.background = background;
    scene.overrideMaterial = overrideMaterial;
    gl.shadowMap.autoUpdate = shadowsUpdate;
  }

  dispose(): void {
    for (const mask of [this.shapes, this.blockers]) {
      mask.depthTexture?.dispose();
      mask.dispose();
    }
    this.markMaterial.dispose();
    (this.line.material as ShaderMaterial).dispose();
    this.line.dispose();
  }
}

function createMask(): WebGLRenderTarget {
  return new WebGLRenderTarget(1, 1, {
    // Blending two objects' numbers would give a third object's number.
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthTexture: new DepthTexture(1, 1),
  });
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
