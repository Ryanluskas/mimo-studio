"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function StudioMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false, syncTouch: false, duration: .92, anchors: { immediate: true } });
      const update = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(update);

      const thread = document.querySelector(".process-thread");
      if (thread) {
        gsap.fromTo(thread, { strokeDasharray: "1", strokeDashoffset: 1 }, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: ".process", start: "top 84%", end: "center 55%", scrub: .35 },
        });
      }

      return () => {
        gsap.ticker.remove(update);
        lenis.destroy();
      };
    });

    return () => media.revert();
  });

  return null;
}
