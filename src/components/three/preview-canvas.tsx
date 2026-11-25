"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { ACESFilmicToneMapping, Group, MathUtils } from "three";
import { InkBurst } from "./ink-burst";
import { Mug, type Ink } from "./mug";
import { RenderReadiness, StudioLighting } from "./studio-lighting";

function Portrait({ print, angle, requestDrawRef, closing, mobile }: {
  print: Ink;
  angle: RefObject<number>;
  requestDrawRef: RefObject<(() => void) | null>;
  closing: boolean;
  mobile: boolean;
}) {
  const mug = useRef<Group>(null);
  const reveal = useRef(1);
  const scatter = useRef(0);
  const { invalidate } = useThree();

  useEffect(() => {
    requestDrawRef.current = invalidate;
    return () => { requestDrawRef.current = null; };
  }, [invalidate, requestDrawRef]);

  useFrame(({ clock, size }, delta) => {
    if (!mug.current) return;
    const time = clock.elapsedTime;
    const goal = angle.current + (closing ? Math.sin(time * 1.25) * .115 : 0);
    mug.current.rotation.y = MathUtils.damp(mug.current.rotation.y, goal, 22, delta);
    const frame = size.width / Math.max(size.height, 1);
    mug.current.scale.setScalar(closing ? Math.min(1.09, frame * 1.25) : Math.min(.82, frame * .99));
    if (closing) {
      mug.current.rotation.x = .29;
      mug.current.rotation.z = .28;
      mug.current.position.y = Math.sin(time * 1.68) * .045;
      scatter.current = .34 + Math.sin(time * 1.22) * .085;
    } else {
      mug.current.rotation.x = .09;
      mug.current.rotation.z = .055;
      if (Math.abs(mug.current.rotation.y - goal) > .001) invalidate();
    }
  });

  return (
    <>
      <StudioLighting />
      <Mug modelRef={mug} reveal={reveal} print={print} />
      {closing && <group scale={mobile ? .58 : .75}><InkBurst strength={scatter} mobile={mobile} /></group>}
    </>
  );
}

export default function PreviewCanvas({
  print, angle, requestDrawRef, closing, active, mobile, onReady, onLost,
}: {
  print: Ink;
  angle: RefObject<number>;
  requestDrawRef: RefObject<(() => void) | null>;
  closing: boolean;
  active: boolean;
  mobile: boolean;
  onReady: () => void;
  onLost: () => void;
}) {
  return (
    <Canvas
      camera={{ fov: closing ? 32 : 30, position: [0, closing ? .14 : .95, closing ? 6.8 : 6.35], near: .1, far: 24 }}
      dpr={mobile ? [1, 1.25] : [1, 1.5]}
      frameloop={closing && active ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "default", toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.02 }}
    >
      <Portrait print={print} angle={angle} requestDrawRef={requestDrawRef} closing={closing} mobile={mobile} />
      <RenderReadiness onReady={onReady} onLost={onLost} />
    </Canvas>
  );
}
