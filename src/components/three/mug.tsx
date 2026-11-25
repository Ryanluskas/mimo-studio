"use client";

import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useEffect, useMemo, type RefObject } from "react";
import {
  BufferAttribute, CanvasTexture, CatmullRomCurve3, Group, LatheGeometry, MeshPhysicalMaterial,
  SRGBColorSpace, TubeGeometry, Vector2, Vector3,
} from "three";
import mugProfile from "@/config/mug-profile.json";
import type { PatternId } from "@/config/prints";
import { paintPrint, printSize } from "@/lib/prints";

export type Ink = { pattern: PatternId; ink: string; inscription: string };

const porcelain = {
  color: "#faf4e8",
  roughness: .26,
  metalness: 0,
  clearcoat: .5,
  clearcoatRoughness: .24,
  envMapIntensity: .72,
};

function makeBody() {
  const geometry = new LatheGeometry(mugProfile.profile.map(([r, y]) => new Vector2(r, y)), 96, Math.PI);
  const uv = geometry.attributes.uv;
  const printArea = new Float32Array(uv.count);
  const occlusion = new Float32Array(uv.count);
  for (let index = 0; index < uv.count; index++) {
    const point = index % mugProfile.profile.length;
    const y = mugProfile.profile[point][1];
    uv.setY(index, (y + 1.01) / 2.025);
    printArea[index] = point >= 9 && point <= 16 ? 1 : 0;
    occlusion[index] = point < 8 ? .79 : point < 24 ? .92 + .08 * uv.getY(index) : 1 - .42 * (1 - uv.getY(index)) ** .72;
  }
  geometry.setAttribute("canPrint", new BufferAttribute(printArea, 1));
  geometry.setAttribute("occlusion", new BufferAttribute(occlusion, 1));
  return geometry;
}

function makeHandle() {
  const path = new CatmullRomCurve3(mugProfile.handle.map(([x, y]) => new Vector3(x, y, 0)));
  const length = 56;
  const sides = 16;
  const geometry = new TubeGeometry(path, length, .112, sides, false);
  const positions = geometry.attributes.position;
  const vector = new Vector3();
  for (let index = 0; index <= length; index++) {
    const t = index / length;
    const center = path.getPointAt(t);
    const shoulder = 1 + .3 * (1 - Math.sin(Math.PI * t)) ** 2;
    for (let ring = 0; ring <= sides; ring++) {
      const vertex = index * (sides + 1) + ring;
      vector.fromBufferAttribute(positions, vertex).sub(center);
      vector.multiplyScalar(shoulder);
      vector.z *= .87;
      vector.add(center);
      positions.setXYZ(vertex, vector.x, vector.y, vector.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

function useMugMaterial(print: Ink, revealRef: RefObject<number>) {
  const { invalidate } = useThree();
  const surface = useMemo(() => {
    const canvas = document.createElement("canvas");
    Object.assign(canvas, printSize);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    const opacity = { value: 0 };
    const material = new MeshPhysicalMaterial(porcelain);
    material.onBeforeCompile = (shader) => {
      shader.uniforms.printMap = { value: texture };
      shader.uniforms.printReveal = opacity;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>
          attribute float canPrint;
          attribute float occlusion;
          varying vec2 vPrintUv;
          varying float vPrintArea;
          varying float vOcclusion;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vPrintUv = uv;
          vPrintArea = canPrint;
          vOcclusion = occlusion;`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
          uniform sampler2D printMap;
          uniform float printReveal;
          varying vec2 vPrintUv;
          varying float vPrintArea;
          varying float vOcclusion;`)
        .replace("#include <color_fragment>", `#include <color_fragment>
          vec4 ink = texture2D(printMap, vPrintUv);
          float diagonal = vPrintUv.x * .68 + (1.0 - vPrintUv.y) * .32;
          float mask = smoothstep(diagonal - .065, diagonal + .065, printReveal * 1.14 - .07);
          diffuseColor.rgb = mix(diffuseColor.rgb, ink.rgb, ink.a * mask * smoothstep(.35, .96, vPrintArea));
          diffuseColor.rgb *= vOcclusion;`);
    };
    material.customProgramCacheKey = () => "mimo-porcelain-print";
    material.onBeforeRender = () => { opacity.value = revealRef.current; };
    return {
      canvas,
      material,
      upload: () => { texture.needsUpdate = true; },
      dispose: () => { material.dispose(); texture.dispose(); },
    };
  }, [revealRef]);

  useLayoutEffect(() => {
    const context = surface.canvas.getContext("2d");
    if (!context) return;
    let alive = true;
    function redraw() {
      if (!context || !alive) return;
      paintPrint(context, print.pattern, print.ink, print.inscription);
      surface.upload();
      invalidate();
    }
    redraw();
    if (print.inscription) {
      void document.fonts.load('800 32px "Bricolage Grotesque Variable"').then(redraw, () => undefined);
    }
    return () => { alive = false; };
  }, [invalidate, print.pattern, print.ink, print.inscription, surface]);

  useEffect(() => surface.dispose, [surface]);
  return surface;
}

export function Mug({ print, reveal, modelRef }: {
  print: Ink;
  reveal: RefObject<number>;
  modelRef: RefObject<Group | null>;
}) {
  const body = useMemo(() => makeBody(), []);
  const handle = useMemo(() => makeHandle(), []);
  const surface = useMugMaterial(print, reveal);
  useEffect(() => () => {
    body.dispose();
    handle.dispose();
  }, [body, handle]);

  return (
    <group ref={modelRef}>
      <group position={[-.24, 0, 0]}>
        <mesh geometry={body} material={surface.material} />
        <mesh geometry={handle}>
          <meshPhysicalMaterial {...porcelain} />
        </mesh>
      </group>
    </group>
  );
}
