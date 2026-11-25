"use client";

import { RotateCcw, RotateCw } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { RenderBoundary } from "../three/render-boundary";
import { useMedia, useVisibility, useWebGL } from "../three/use-graphics";
import type { Ink } from "../three/mug";
import { PrintProjection } from "./print-projection";

const PreviewCanvas = dynamic(() => import("../three/preview-canvas"), { ssr: false });

export function MugViewport({ print, closing = false }: { print: Ink; closing?: boolean }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"waiting" | "ready" | "lost">("waiting");
  const [armed, setArmed] = useState(false);
  const drag = useRef<{ x: number; start: number; id: number } | null>(null);
  const angle = useRef(closing ? -.31 : -.23);
  const requestDrawRef = useRef<(() => void) | null>(null);
  const allowed = useWebGL();
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const mobile = useMedia("(max-width: 820px)");
  const near = useVisibility(viewport, "240px");
  const onReady = useCallback(() => setStatus("ready"), []);
  const onLost = useCallback(() => setStatus("lost"), []);
  if (near && !armed) setArmed(true);

  const enabled = armed && allowed && status !== "lost" && (!closing || !reduced);
  const canDrag = !closing && enabled && status === "ready";

  function rotate(delta: number) {
    angle.current += delta;
    requestDrawRef.current?.();
  }

  return (
    <div
      ref={viewport}
      className={closing ? "mug-viewport closing-viewport" : "mug-viewport custom-viewport"}
      data-renderer={enabled && status === "ready" ? "webgl" : "still"}
      role={closing ? undefined : "group"}
      aria-label={closing ? undefined : "Prévia da caneca personalizada"}
    >
      <div className="mug-shadow" aria-hidden="true" />
      <div className="mug-still" aria-hidden="true">
        <Image src={closing ? "/images/mug-final.webp" : "/images/mug-frente.webp"} width={880} height={880} alt="" sizes="(max-width: 820px) 90vw, 40vw" unoptimized />
        {!closing && armed && !canDrag && <PrintProjection print={print} />}
      </div>
      <div
        className="mug-live"
        aria-hidden="true"
        data-draggable={canDrag}
        onPointerDown={(event) => {
          if (!canDrag || event.button !== 0) return;
          drag.current = { id: event.pointerId, x: event.clientX, start: angle.current };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const point = drag.current;
          if (!point || point.id !== event.pointerId) return;
          angle.current = point.start + (event.clientX - point.x) * .012;
          requestDrawRef.current?.();
        }}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        {enabled && (
          <RenderBoundary onFailure={onLost}>
            <PreviewCanvas print={print} closing={closing} active={near} mobile={mobile} angle={angle} requestDrawRef={requestDrawRef} onReady={onReady} onLost={onLost} />
          </RenderBoundary>
        )}
      </div>
      {!closing && canDrag && (
        <div className="mug-controls">
          <button className="icon-button" type="button" onClick={() => rotate(-Math.PI / 4)} aria-label="Girar caneca à esquerda"><RotateCcw size={18} aria-hidden="true" /></button>
          <span>Arraste para girar</span>
          <button className="icon-button" type="button" onClick={() => rotate(Math.PI / 4)} aria-label="Girar caneca à direita"><RotateCw size={18} aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
