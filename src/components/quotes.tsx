"use client";

import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { whatsappLink } from "@/config/contact";
import { content } from "@/config/content";
import { patterns, type Customization } from "@/config/prints";
import type { Product } from "@/config/products";

type Quote = { product?: Product["name"]; customization?: Customization };
const QuoteContext = createContext<(quote: Quote, trigger: HTMLButtonElement) => void>(() => undefined);

function quoteMessage({ product, customization }: Quote) {
  const greeting = `Oi, ${brand.name}! Queria conversar sobre um orçamento.`;
  const details = product ? [`Produto: ${product}`] : ["Ainda estou escolhendo o que personalizar."];
  if (customization) {
    details.push(`Estampa: ${patterns.find(({ id }) => id === customization.pattern)?.name}`);
    details.push(`Cor: ${customization.color.name}`);
    details.push(`Texto: ${customization.inscription.trim() || "sem texto"}`);
  }
  return [greeting, "", ...details].join("\n");
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const whatsapp = whatsappLink(message);

  function open(quote: Quote, trigger: HTMLButtonElement) {
    origin.current = trigger;
    setStatus("idle");
    setMessage(quoteMessage(quote));
    dialog.current?.showModal();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("copied");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("manual");
    }
  }

  return (
    <QuoteContext.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className="quote-dialog"
        data-lenis-prevent
        aria-labelledby="quote-title"
        aria-describedby="quote-description"
        onClose={() => origin.current?.focus()}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        <div className="quote-panel">
          <button className="icon-button quote-close" type="button" aria-label="Fechar orçamento" onClick={() => dialog.current?.close()}><X size={21} aria-hidden="true" /></button>
          <p className="keystroke">Orçamento</p>
          <h2 id="quote-title">{content.quote.title}</h2>
          <p id="quote-description">{whatsapp ? content.quote.description : content.quote.demo}</p>
          <label className="sr-only" htmlFor="quote-message">Mensagem do orçamento</label>
          <textarea id="quote-message" ref={field} readOnly value={message} rows={8} />
          <div className="quote-actions">
            {whatsapp && <a href={whatsapp} className="action action-solid" target="_blank" rel="noopener noreferrer">{content.quote.whatsapp}<ArrowUpRight size={18} aria-hidden="true" /></a>}
            <button type="button" className={`action ${whatsapp ? "action-outline" : "action-solid"}`} onClick={copy}>
              {content.quote.copy} {status === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            </button>
          </div>
          <p className="copy-status" role="status">{status === "copied" ? content.quote.copied : status === "manual" ? content.quote.copyError : ""}</p>
        </div>
      </dialog>
    </QuoteContext.Provider>
  );
}

export function QuoteButton({ quote = {}, children, className, label }: {
  quote?: Quote;
  children: ReactNode;
  className: string;
  label?: string;
}) {
  const open = useContext(QuoteContext);
  return <button type="button" className={className} aria-label={label} onClick={(event) => open(quote, event.currentTarget)}>{children}</button>;
}
