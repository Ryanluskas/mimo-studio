"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { content } from "@/config/content";
import { colors, defaultCustomization, inscriptionLimit, patterns, type PatternId } from "@/config/prints";
import { products } from "@/config/products";
import { paintPrint, printSize } from "@/lib/prints";
import { Spark } from "../graphics";
import { QuoteButton } from "../quotes";
import { MugViewport } from "./mug-viewport";

function PatternThumbnail({ pattern, ink }: { pattern: PatternId; ink: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    context.save();
    context.scale(144 / printSize.width, 72 / printSize.height);
    paintPrint(context, pattern, ink);
    context.restore();
  }, [pattern, ink]);
  return <canvas ref={ref} width={144} height={72} aria-hidden="true" />;
}

export function Customizer() {
  const [selection, setSelection] = useState(defaultCustomization);
  const print = { pattern: selection.pattern, ink: selection.color.hex, inscription: selection.inscription };

  return (
    <section id="personalizar" className="customizer" aria-labelledby="custom-title">
      <div className="custom-display">
        <div className="custom-back" aria-hidden="true" />
        <div className="custom-dials" aria-hidden="true"><i /><i /><i /><i /></div>
        <Spark className="custom-spark" />
        <MugViewport print={print} />
      </div>
      <div className="custom-content">
        <div className="custom-form">
          <p className="keystroke">Personalize a sua</p>
          <h2 id="custom-title">{content.customizer.title}</h2>
          <p className="custom-intro">{content.customizer.description}</p>

          <fieldset>
            <legend>Estampa</legend>
            <div className="pattern-picker">
              {patterns.map(({ id, name }) => (
                <label key={id} className="pattern-choice">
                  <input type="radio" className="sr-only" name="estampa" checked={selection.pattern === id} onChange={() => setSelection({ ...selection, pattern: id })} />
                  <span className="pattern-paper"><PatternThumbnail pattern={id} ink={selection.color.hex} /></span>
                  <span>{name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Cor de destaque <span className="current-color">{selection.color.name}</span></legend>
            <div className="color-picker">
              {colors.map((color) => (
                <label className="color-choice" key={color.id} style={{ "--swatch": color.hex } as CSSProperties} title={color.name}>
                  <input type="radio" className="sr-only" name="cor" aria-label={color.name} checked={selection.color.id === color.id} onChange={() => setSelection({ ...selection, color })} />
                  <span><Check size={16} strokeWidth={2.5} aria-hidden="true" /></span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="inscription-label" htmlFor="inscription">Nome ou frase <span>Opcional</span></label>
          <input
            className="inscription"
            id="inscription"
            type="text"
            placeholder="Escreva aqui"
            value={selection.inscription}
            maxLength={inscriptionLimit}
            onChange={(event) => setSelection({
              ...selection,
              inscription: event.target.value.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200D\uFE0F\u20E3]/gu, ""),
            })}
          />
          <QuoteButton className="action action-solid custom-quote" quote={{ product: products[0].name, customization: selection }}>
            {content.customizer.action}<ArrowUpRight size={19} aria-hidden="true" />
          </QuoteButton>
        </div>
      </div>
    </section>
  );
}
