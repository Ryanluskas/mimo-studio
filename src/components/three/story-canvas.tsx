"use client";

import { useGSAP } from "@gsap/react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";
import { ACESFilmicToneMapping, Group, MathUtils } from "three";
import { narrativePrint } from "@/config/prints";
import { InkBurst } from "./ink-burst";
import { Mug } from "./mug";
import { RenderReadiness, StudioLighting } from "./studio-lighting";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const fov = 33;

function Choreography({ story, mobile, active }: {
  active: boolean;
  story: RefObject<HTMLElement | null>;
  mobile: boolean;
}) {
  const { invalidate } = useThree();
  const frameBudget = useRef({ frames: 0, seconds: 0, adjusted: false });
  const mug = useRef<Group>(null);
  const confetti = useRef<Group>(null);
  const ink = useRef(0);
  const burst = useRef(0);
  const cursor = useRef({ x: 0, y: 0 });
  const motion = useRef({ x: .737, y: .46, rx: .29, ry: -.37, rz: .25, zoom: 7.25, lift: 0, scale: 1, paint: 0, scatter: 0, progress: 0 });

  useEffect(() => {
    const section = story.current;
    if (mobile || !section) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      cursor.current.x = (event.clientX / window.innerWidth - .5) * .22;
      cursor.current.y = (event.clientY / window.innerHeight - .5) * .17;
    };
    const reset = () => { cursor.current = { x: 0, y: 0 }; };
    section.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerleave", reset);
    return () => {
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", reset);
    };
  }, [mobile, story]);

  useGSAP(() => {
    const section = story.current;
    if (!section) return;

    const work = motion.current;
    const heroSlot = section.querySelector(".hero-product-slot");
    const stage = section.querySelector(".story-stage");
    const heroPosition = () => {
      if (!heroSlot || !stage) return mobile ? .505 : .46;
      const slot = heroSlot.getBoundingClientRect();
      return (slot.top - section.getBoundingClientRect().top + slot.height * .5) / stage.clientHeight;
    };
    const heroScale = () => {
      if (!mobile || !heroSlot || !stage) return .84;
      return heroSlot.getBoundingClientRect().height * 1.66 / stage.clientHeight;
    };
    const hero = {
      x: mobile ? .5 : .737,
      y: heroPosition,
      rx: .43,
      ry: -.37,
      rz: .22,
      zoom: mobile ? 7.8 : 7.25,
      lift: 0,
      scale: heroScale,
      paint: 0,
      scatter: 0,
      progress: 0,
    };
    Object.assign(work, hero, { y: heroPosition(), scale: heroScale() });

    const timeline = gsap.timeline({
      defaults: { ease: "sine.inOut" },
      onUpdate: invalidate,
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: .42,
        invalidateOnRefresh: true,
        onRefresh: (trigger) => {
          if (trigger.progress === 0) {
            Object.assign(work, hero, { y: heroPosition(), scale: heroScale() });
          }
        },
        onUpdate: (trigger) => {
          section.style.setProperty("--story-progress", String(trigger.progress));
        },
      },
    });

    timeline
      .set(work, hero)
      .to(work, { x: mobile ? .54 : .749, y: () => heroPosition() - .041, rx: .41, ry: -.58, rz: .32, duration: .07 })
      .to(work, { x: mobile ? .44 : .48, y: mobile ? .48 : .37, zoom: 6.24, rx: -.08, ry: -1.18, rz: .68, lift: .24, duration: .105, ease: "power2.in" })
      .to(work, { x: mobile ? .49 : .275, y: mobile ? .67 : .505, zoom: mobile ? 7.15 : 6.65, rx: .15, ry: -1.72, rz: -.57, lift: -.25, duration: .14, ease: "power2.out" })
      .to(work, { x: mobile ? .52 : .329, y: mobile ? .75 : .63, ry: -2.83, rz: -1.05, zoom: 6.28, duration: .115 })
      .to(work, { x: mobile ? .47 : .58, y: mobile ? .61 : .42, rx: .39, ry: -4.62, rz: -.66, zoom: 5.9, lift: .18, scatter: .14, duration: .145, ease: "power2.in" })
      .to(work, { x: mobile ? .50 : .715, y: mobile ? .68 : .49, rx: .21, ry: -6.63, rz: -.21, zoom: mobile ? 7.2 : 6.82, lift: -.07, paint: .54, scatter: .68, duration: .125, ease: "power3.out" })
      .to(work, { x: mobile ? .46 : .52, y: mobile ? .70 : .56, rx: .25, ry: -6.9, rz: .04, zoom: 7.1, paint: 1, scatter: 1, duration: .145 })
      .to(work, { x: mobile ? .5 : .294, y: mobile ? .67 : .49, rx: .38, ry: -6.46, rz: .16, zoom: mobile ? 7.8 : 7.22, lift: 0, duration: .155, ease: "power2.out" })
      .to(work, { progress: 1, duration: 1, ease: "none" }, 0);

    return () => { section.style.removeProperty("--story-progress"); };
  }, { dependencies: [invalidate, mobile, story], revertOnUpdate: true });

  useFrame(({ camera, clock, size, viewport, setDpr }, delta) => {
    if (!mug.current || !confetti.current) return;
    const value = motion.current;
    const visible = 2 * Math.tan(MathUtils.degToRad(fov / 2)) * value.zoom;
    const aspect = size.width / Math.max(1, size.height);
    const ceremony = MathUtils.clamp(1 - value.progress * 7, 0, 1);
    const float = Math.sin(clock.elapsedTime * 1.67) * .046 * ceremony;
    camera.position.set(value.lift * .52, value.lift, value.zoom);
    camera.lookAt(0, 0, 0);
    const x = (value.x - .5) * visible * aspect;
    const y = (.5 - value.y) * visible;
    mug.current.position.set(x, y + float, 0);
    const rx = value.rx + cursor.current.y * ceremony;
    const ry = value.ry + cursor.current.x * ceremony;
    mug.current.rotation.x = MathUtils.damp(mug.current.rotation.x, rx, 13, delta);
    mug.current.rotation.y = MathUtils.damp(mug.current.rotation.y, ry, 14, delta);
    mug.current.rotation.z = value.rz;
    mug.current.scale.setScalar(value.scale);
    confetti.current.position.set(x + (mobile ? 0 : .14), y, 0);
    confetti.current.scale.setScalar(mobile ? .69 : 1);
    ink.current = value.paint;
    burst.current = value.scatter;

    if (!active) return;
    if (ceremony > 0 || Math.abs(mug.current.rotation.x - rx) + Math.abs(mug.current.rotation.y - ry) > .003) invalidate();

    const budget = frameBudget.current;
    if (!budget.adjusted && ceremony > .85 && clock.elapsedTime > .65 && delta > 0 && delta < .42) {
      budget.frames++;
      budget.seconds += delta;
      if (budget.frames >= 14) {
        budget.adjusted = true;
        if (budget.seconds / budget.frames > .030) setDpr(Math.max(.75, viewport.dpr * .78));
      }
    }
  });

  return (
    <>
      <StudioLighting />
      <Mug modelRef={mug} print={narrativePrint} reveal={ink} />
      <group ref={confetti}><InkBurst strength={burst} mobile={mobile} /></group>
    </>
  );
}

export default function StoryCanvas({ story, active, mobile, onReady, onLost }: {
  story: RefObject<HTMLElement | null>;
  active: boolean;
  mobile: boolean;
  onReady: () => void;
  onLost: () => void;
}) {
  return (
    <Canvas
      camera={{ fov, position: [0, 0, 7.25], near: .1, far: 30 }}
      dpr={mobile ? [1, 1.25] : [1, 1.6]}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, powerPreference: "default", toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.02 }}
    >
      <Choreography story={story} mobile={mobile} active={active} />
      <RenderReadiness onReady={onReady} onLost={onLost} />
    </Canvas>
  );
}
