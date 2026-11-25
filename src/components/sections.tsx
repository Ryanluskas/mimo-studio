import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { contact } from "@/config/contact";
import { content, navigation } from "@/config/content";
import { closingPrint } from "@/config/prints";
import { products } from "@/config/products";
import { MugViewport } from "./customizer/mug-viewport";
import { ClosingArtwork, ProcessArtwork, Spark } from "./graphics";
import { Wordmark } from "./header";
import { QuoteButton } from "./quotes";

export function Catalog() {
  return (
    <section id="produtos" className="catalog section-space" aria-labelledby="catalog-title">
      <div className="shell">
        <div className="catalog-heading">
          <div>
            <p className="keystroke">Universo de personalizados</p>
            <h2 id="catalog-title">{content.products.title}</h2>
          </div>
          <p>{content.products.description}</p>
        </div>
        <div className="catalog-grid">
          {products.map((product) => (
            <article className={`product product-${product.id} product-${product.size}`} key={product.id}>
              <div className={`product-plate tone-${product.tone}`}>
                <div className="product-pattern" aria-hidden="true" />
                <Image
                  src={`/images/${product.id}.webp`}
                  alt={product.alt}
                  width={product.width}
                  height={product.height}
                  sizes="(max-width: 820px) 92vw, 50vw"
                  unoptimized
                />
              </div>
              <div className="product-caption">
                <h3>{product.name}</h3>
                <QuoteButton quote={{ product: product.name }} className="icon-button product-link" label={`Pedir orçamento de ${product.name.toLowerCase()}`}>
                  <ArrowUpRight aria-hidden="true" size={23} />
                </QuoteButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="process section-space" id="como-funciona" aria-labelledby="process-title">
      <div className="shell">
        <p className="keystroke">Como funciona</p>
        <h2 id="process-title">{content.process.title}</h2>
        <ProcessArtwork />
        <ol className="process-steps">
          {content.process.steps.map(({ title, description }, index) => (
            <li key={title}>
              <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="about section-space" id="sobre" aria-labelledby="about-title">
      <div className="shell about-layout">
        <div className="about-image">
          <div className="gift-sun" aria-hidden="true" />
          <Image src="/images/ocasioes.webp" width={880} height={863} sizes="(max-width: 820px) 92vw, 42vw" alt="Três caixas de papel texturizado em cores quentes, atadas com fitas" unoptimized />
          <Spark className="gift-spark" />
        </div>
        <div className="about-copy">
          <p className="keystroke">Presentes com significado</p>
          <h2 id="about-title">{content.about.title}</h2>
          <p className="about-lede">{content.about.description}</p>
          <p>{content.about.note}</p>
          <ul className="occasion-list" aria-label="Ocasiões">
            {content.about.occasions.map((occasion) => <li key={occasion}>{occasion}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section id="contato" className="closing" aria-labelledby="closing-title">
      <div className="shell closing-layout">
        <div className="closing-copy">
          <h2 id="closing-title">{content.closing.title} <em>{content.closing.emphasis}</em></h2>
          <QuoteButton className="action action-light">{content.closing.action}<ArrowUpRight size={20} aria-hidden="true" /></QuoteButton>
        </div>
        <div className="closing-illustration" aria-hidden="true">
          <ClosingArtwork />
          <MugViewport print={closingPrint} closing />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-layout">
          <div className="footer-brand">
            <Wordmark />
            <p>{brand.description}</p>
          </div>
          <nav aria-label="Navegação de rodapé">
            {navigation.map(({ href, label }) => <a href={href} key={href}>{label}</a>)}
            {contact.instagram && <a href={contact.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
            {contact.email && <a href={`mailto:${contact.email}`}>E-mail</a>}
          </nav>
          <a className="footer-top text-link" href="#inicio">Voltar ao topo <ArrowDownRight size={17} aria-hidden="true" /></a>
        </div>
        <div className="footer-base"><span>{brand.name}</span><span>Projeto demonstrativo</span></div>
      </div>
    </footer>
  );
}
