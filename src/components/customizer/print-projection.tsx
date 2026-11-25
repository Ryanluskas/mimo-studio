"use client";

import { useEffect, useRef, useState } from "react";
import { paintPrint, printSize } from "@/lib/prints";
import type { Ink } from "../three/mug";

type Projection = { width: number; height: number; colors: Uint8ClampedArray };

// O atlas guarda as coordenadas de impressão do mesmo render usado sob o canvas.
export function PrintProjection({ print }: { print: Ink }) {
  const preview = useRef<HTMLCanvasElement>(null);
  const [atlas, setAtlas] = useState<Projection | null>(null);

  useEffect(() => {
    let active = true;
    const image = new Image();
    image.src = "/images/mug-frente-uv.webp";
    void image.decode().then(() => {
      if (!active) return;
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const uv = canvas.getContext("2d");
      if (!uv) return;
      uv.drawImage(image, 0, 0);
      setAtlas({ width: canvas.width, height: canvas.height, colors: uv.getImageData(0, 0, canvas.width, canvas.height).data });
    }, () => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!atlas || !preview.current) return;
    let active = true;
    const target = preview.current.getContext("2d");
    const canvas = document.createElement("canvas");
    Object.assign(canvas, printSize);
    const source = canvas.getContext("2d", { willReadFrequently: true });
    if (!source || !target) return;

    function apply() {
      if (!active || !source || !target || !atlas) return;
      paintPrint(source, print.pattern, print.ink, print.inscription);
      const ink = source.getImageData(0, 0, canvas.width, canvas.height).data;
      const image = target.createImageData(atlas.width, atlas.height);
      const pixels = image.data;
      for (let index = 0; index < atlas.colors.length; index += 4) {
        if (atlas.colors[index + 2] < 180 || atlas.colors[index + 3] < 160) continue;
        const u = Math.round(atlas.colors[index] * (canvas.width - 1) / 255);
        const v = Math.round((255 - atlas.colors[index + 1]) * (canvas.height - 1) / 255);
        const origin = (v * canvas.width + u) * 4;
        pixels[index] = ink[origin];
        pixels[index + 1] = ink[origin + 1];
        pixels[index + 2] = ink[origin + 2];
        pixels[index + 3] = ink[origin + 3];
      }
      target.putImageData(image, 0, 0);
    }

    apply();
    if (print.inscription) {
      void document.fonts.load('800 32px "Bricolage Grotesque Variable"').then(apply, () => undefined);
    }
    return () => { active = false; };
  }, [atlas, print.ink, print.inscription, print.pattern]);

  return <canvas ref={preview} className="projected-ink" width={atlas?.width ?? 440} height={atlas?.height ?? 440} aria-hidden="true" />;
}
