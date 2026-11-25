"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { brand } from "@/config/brand";
import { navigation } from "@/config/content";

export function Wordmark() {
  return (
    <a className="wordmark" href="#inicio" aria-label={brand.logo.label}>
      <Image src={brand.logo.icon} width={34} height={34} alt="" unoptimized />
      <span>{brand.wordmark}</span>
    </a>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header id="inicio" className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        document.getElementById("mobile-menu-button")?.focus();
      }
    }}>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <div className="shell header-inner">
        <Wordmark />
        <button
          type="button"
          id="mobile-menu-button"
          className="menu-toggle"
          aria-controls="menu-principal"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={23} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          {open ? "Fechar" : "Menu"}
        </button>
        <nav className="site-nav" id="menu-principal" data-open={open} aria-label="Navegação principal">
          {navigation.map(({ href, label }) => <a href={href} onClick={() => setOpen(false)} key={href}>{label}</a>)}
          <a className="action action-header" href="#personalizar" onClick={() => setOpen(false)}>
            Personalizar <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
