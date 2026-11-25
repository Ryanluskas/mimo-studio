"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function StudioLighting() {
  const get = useThree((state) => state.get);
  useEffect(() => {
    const { gl, scene, invalidate } = get();
    const studio = new RoomEnvironment();
    const filter = new PMREMGenerator(gl);
    const environment = filter.fromScene(studio, .065);
    scene.environment = environment.texture;
    scene.environmentIntensity = .68;
    studio.dispose();
    filter.dispose();
    invalidate();

    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [get]);

  return (
    <>
      <directionalLight position={[-4.4, 5, 2.8]} intensity={2.55} color="#fff5e5" />
      <directionalLight position={[3.8, 1.4, 2]} intensity={.38} color="#e9eafe" />
      <directionalLight position={[0, 3.2, -3.1]} intensity={1.05} color="#fff1d7" />
    </>
  );
}

export function RenderReadiness({ onReady, onLost }: { onReady: () => void; onLost: () => void }) {
  const { gl, invalidate } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = () => onLost();
    let painted = 0;
    const next = requestAnimationFrame(() => {
      invalidate();
      painted = requestAnimationFrame(onReady);
    });
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(next);
      cancelAnimationFrame(painted);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, [gl, invalidate, onLost, onReady]);

  return null;
}
