"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { Color, DoubleSide, InstancedMesh, Object3D, QuadraticBezierCurve3, Vector3 } from "three";

const inkColors = ["#f1c45e", "#9951b7", "#fbefd2", "#406a51", "#7c332d", "#ed8872"];

function fragments(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2.39996;
    const variation = ((index * 17) % 41) / 41;
    const distance = .86 + 1.1 * variation;
    return {
      angle,
      distance,
      radius: .045 + variation * .145,
      depth: Math.sin(angle * 1.84) * .72,
      color: new Color(inkColors[index % inkColors.length]),
    };
  });
}

export function InkBurst({ strength, mobile }: { strength: RefObject<number>; mobile: boolean }) {
  const sheets = useRef<InstancedMesh>(null);
  const seeds = useRef<InstancedMesh>(null);
  const stripe = useRef<InstancedMesh>(null);
  const scraps = useMemo(() => fragments(mobile ? 29 : 51), [mobile]);
  const object = useMemo(() => new Object3D(), []);
  const ribbon = useMemo(() => new QuadraticBezierCurve3(
    new Vector3(-.33, -.2, .1),
    new Vector3(-.02, .45, -.12),
    new Vector3(.34, .14, .05),
  ), []);

  useFrame(() => {
    const value = strength.current;
    const ripple = Math.sin(Math.PI * value) ** .65;
    for (const [batch, start, end] of [[sheets.current, 0, scraps.length - 12], [seeds.current, scraps.length - 12, scraps.length - 4], [stripe.current, scraps.length - 4, scraps.length]] as const) {
      if (!batch) continue;
      batch.visible = value > .005 && value < .999;
      if (!batch.visible) continue;
      for (let index = start; index < end; index++) {
        const scrap = scraps[index];
        const angle = scrap.angle + value * .88;
        const radius = .45 + value * scrap.distance;
        object.position.set(
          Math.cos(angle) * radius * (mobile ? 1.03 : 1.16),
          Math.sin(angle) * radius + .22 - value * .43,
          scrap.depth * (value + .26),
        );
        object.rotation.set(value * 4 + scrap.angle, scrap.angle * .51, angle * .8);
        object.scale.setScalar(ripple * (index >= scraps.length - 4 ? 1 : scrap.radius));
        object.updateMatrix();
        batch.setMatrixAt(index - start, object.matrix);
        batch.setColorAt(index - start, scrap.color);
      }
      batch.instanceMatrix.needsUpdate = true;
      if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={sheets} args={[undefined, undefined, scraps.length - 12]} frustumCulled={false} visible={false}>
        <circleGeometry args={[1, 3]} />
        <meshStandardMaterial roughness={.73} side={DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={seeds} args={[undefined, undefined, 8]} frustumCulled={false} visible={false}>
        <icosahedronGeometry args={[.66, 0]} />
        <meshStandardMaterial roughness={.41} />
      </instancedMesh>
      <instancedMesh ref={stripe} args={[undefined, undefined, 4]} frustumCulled={false} visible={false}>
        <tubeGeometry args={[ribbon, 12, .026, 5, false]} />
        <meshStandardMaterial roughness={.6} />
      </instancedMesh>
    </group>
  );
}
