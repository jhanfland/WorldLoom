import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const EYE_LEVEL_OF_SCENE = 0.5;
const JUST_ABOVE_GROUND = Math.PI / 2.05;

/** Drag to orbit, scroll to zoom, right-drag to pan. */
export function CameraControls(): null {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, EYE_LEVEL_OF_SCENE, 0);
    controls.maxPolarAngle = JUST_ABOVE_GROUND;
    controls.update();
    return () => controls.dispose();
  }, [camera, canvas]);

  return null;
}
