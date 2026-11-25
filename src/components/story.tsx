"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { content } from "@/config/content";
import { BurstArt, FallArt, HeroArt, RevealArt } from "./graphics";
import { RenderBoundary } from "./three/render-boundary";
import { useMedia, useVisibility, useWebGL } from "./three/use-graphics";

const StoryCanvas = dynamic(() => import("./three/story-canvas"), { ssr: false });

function Still({ name, eager = false }: { name: string; eager?: boolean }) {
  return (
    <Image
      className="chapter-still"
      src={`/images/${name}.webp`}
      alt=""
      width={880}
      height={880}
      sizes="(max-width: 820px) 88vw, 46vw"
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      unoptimized
    />
  );
}

export function Story() {
  const story = useRef<HTMLElement>(null);
  const primary = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState<"waiting" | "ready" | "lost">("waiting");
  const active = useVisibility(story, "160px");
  const mobile = useMedia("(max-width: 820px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const supported = useWebGL();
  const onReady = useCallback(() => setStatus("ready"), []);
  const onLost = useCallback(() => setStatus("lost"), []);
  const enabled = supported && !reduced && status !== "lost";

  return (
    <section className="story" ref={story} data-renderer={enabled && status === "ready" ? "webgl" : "still"} aria-label="Da ideia à estampa">
      <div className="story-layer" aria-hidden="true">
        <div className="story-stage">
          {enabled && (
            <RenderBoundary onFailure={onLost}>
              <StoryCanvas story={story} active={active} mobile={mobile} onReady={onReady} onLost={onLost} />
            </RenderBoundary>
          )}
        </div>
      </div>

      <section className="chapter hero">
        <div className="chapter-back" />
        <div className="shell hero-layout">
          <div className="hero-heading">
            <p className="keystroke">{brand.descriptor}</p>
            <h1>{content.hero.lines.map((line, index) => <span key={line} className={index === 2 ? "hero-accent" : undefined}>{line}{index < content.hero.lines.length - 1 ? " " : ""}</span>)}</h1>
          </div>
          <div className="hero-product-slot" aria-hidden="true">
            <HeroArt />
            <div className="chapter-shadow" />
            <Still name="mug-branca" eager />
          </div>
          <div className="hero-description">
            <p>{content.hero.description}</p>
            <div className="hero-actions">
              <a
                ref={primary}
                className="action action-solid action-magnetic"
                href="#personalizar"
                onPointerMove={(event) => {
                  if (reduced || event.pointerType !== "mouse") return;
                  const bounds = event.currentTarget.getBoundingClientRect();
                  primary.current?.style.setProperty("--magnet-x", `${(event.clientX - bounds.left - bounds.width / 2) * .07}px`);
                  primary.current?.style.setProperty("--magnet-y", `${(event.clientY - bounds.top - bounds.height / 2) * .16}px`);
                }}
                onPointerLeave={() => {
                  primary.current?.style.removeProperty("--magnet-x");
                  primary.current?.style.removeProperty("--magnet-y");
                }}
              >
                {content.hero.primary} <ArrowUpRight aria-hidden="true" size={19} />
              </a>
              <a className="text-link" href="#produtos">{content.hero.secondary}<ArrowUpRight aria-hidden="true" size={16} /></a>
            </div>
          </div>
          <a className="scroll-note" href="#ideia"><ArrowDown size={15} aria-hidden="true" /> Role para descobrir</a>
        </div>
      </section>

      <section className="chapter fall" id="ideia">
        <div className="chapter-back" />
        <FallArt />
        <Still name="mug-queda" />
        <div className="shell chapter-layout">
          <div className="chapter-copy">
            <p className="keystroke">{content.story.premise}</p>
            <h2>{content.story.drop.title}</h2>
            <p>{content.story.drop.note}</p>
          </div>
        </div>
      </section>

      <section className="chapter burst" id="cor">
        <div className="chapter-back" />
        <BurstArt />
        <Still name="mug-impacto" />
        <div className="shell chapter-layout">
          <div className="chapter-copy">
            <h2>{content.story.burst.title}</h2>
            <p>{content.story.burst.note}</p>
          </div>
        </div>
      </section>

      <section className="chapter reveal" id="estampa">
        <div className="chapter-back" />
        <RevealArt />
        <div className="chapter-shadow" aria-hidden="true" />
        <Still name="mug-recorte" />
        <div className="shell chapter-layout">
          <div className="chapter-copy">
            <h2>{content.story.reveal.title}</h2>
            <p>{content.story.reveal.note}</p>
            <a className="text-link" href="#personalizar">Experimente na sua<ArrowUpRight size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </section>
  );
}
