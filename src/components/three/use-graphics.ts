"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

export function useMedia(query: string, initial = false) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => initial,
  );
}

let supportsGraphics: boolean | undefined;
const subscribe = () => () => undefined;

function graphicsAvailable() {
  if (supportsGraphics === undefined) {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      supportsGraphics = Boolean(context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      supportsGraphics = false;
    }
  }
  return supportsGraphics;
}

export function useWebGL() {
  return useSyncExternalStore(subscribe, graphicsAvailable, () => false);
}

export function useVisibility(ref: RefObject<HTMLElement | null>, rootMargin = "0px") {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([item]) => setVisible(item.isIntersecting), { rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return visible;
}
