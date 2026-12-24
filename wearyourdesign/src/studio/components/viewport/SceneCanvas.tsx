"use client";

import { ContactShadows, Environment, Grid, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { ModelLoader } from "@/studio/components/viewport/ModelLoader";
import { useStudioStore } from "@/studio/stores/useStudioStore";
import type { CameraPreset } from "@/studio/types";

const CAMERA_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  perspective: [2.1, 0.8, 3.1],
  front: [0, 0.15, 3.5],
  back: [0, 0.15, -3.5],
  left: [-3.5, 0.15, 0],
  right: [3.5, 0.15, 0],
};

function CameraRig({
  onRegisterScreenshot,
}: {
  onRegisterScreenshot: (fn: () => string) => void;
}) {
  const { camera: threeCam, gl, scene } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const cameraState = useStudioStore((s) => s.camera);

  useEffect(() => {
    const [x, y, z] = CAMERA_POSITIONS[cameraState.preset];
    const invZoom = 1 / cameraState.zoom;
    threeCam.position.set(x * invZoom, y * invZoom, z * invZoom);
    threeCam.lookAt(0, 0, 0);
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
  }, [cameraState.preset, cameraState.zoom, cameraState.resetNonce, threeCam]);

  useEffect(() => {
    onRegisterScreenshot(() => {
      gl.render(scene, threeCam);
      return gl.domElement.toDataURL("image/png");
    });
  }, [gl, scene, threeCam, onRegisterScreenshot]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.6}
      maxDistance={6.5}
      autoRotate={cameraState.autoRotate}
      autoRotateSpeed={1.2}
    />
  );
}

export function SceneCanvas({
  modelUrl,
  onRegisterScreenshot,
}: {
  modelUrl?: string;
  onRegisterScreenshot: (fn: () => string) => void;
}) {
  const selectedCategory = useStudioStore((s) => s.selectedCategory);
  const showGrid = useStudioStore((s) => s.camera.showGrid);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={{ position: CAMERA_POSITIONS.perspective, fov: 38 }}
      className="h-full w-full"
    >
      <color attach="background" args={["#1A1918"]} />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-3, 2, -3]} intensity={0.45} color="#E9DFD0" />

      <Environment preset="studio" />

      <ModelLoader category={selectedCategory} modelUrl={modelUrl} />

      <ContactShadows
        position={[0, -1.05, 0]}
        opacity={0.42}
        scale={6}
        blur={2.4}
        far={3}
      />

      {showGrid ? (
        <Grid
          position={[0, -1.06, 0]}
          args={[10, 10]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#383532"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#57514A"
          fadeDistance={9}
        />
      ) : null}

      <CameraRig onRegisterScreenshot={onRegisterScreenshot} />
    </Canvas>
  );
}
