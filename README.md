# Mimo Studio

Landing page interativa para um estúdio de produtos personalizados. Uma caneca de cerâmica muda ao longo da rolagem até chegar ao personalizador, onde o visitante escolhe cor, estampa e texto e monta um pedido de orçamento.

![Capa do projeto Mimo Studio](.github/cover.png)

[Abrir a demonstração](https://personalizadosss.vercel.app/) · [Ver a experiência em imagens](docs/RELATORIO_FINAL.md#capturas-do-build-de-produção)

## O que o projeto faz

- Usa uma única caneca modelada em código nas cenas de queda, explosão e aplicação da estampa.
- Permite girar a caneca e experimentar quatro cores e quatro estampas com um nome ou frase.
- Monta uma mensagem de orçamento pronta para copiar. O atalho para WhatsApp aparece quando há um número configurado.
- Mantém a personalização em uma prévia 2D quando WebGL está indisponível. As cenas também têm versões estáticas para movimento reduzido.

A marca é provisória e o catálogo é demonstrativo. A aplicação usa Next.js, TypeScript, Three.js, React Three Fiber e GSAP.

## Rodar localmente

Use Node.js 22 ou mais recente e npm.

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). As imagens e fontes ficam no projeto, e o modo demonstrativo funciona sem variáveis de ambiente.

## Configuração e publicação

- Ajuste identidade, textos e categorias em `src/config/brand.ts`, `src/config/content.ts`, `src/config/products.ts` e `src/styles/theme.css`.
- Copie `.env.example` para `.env.local`. Configure `NEXT_PUBLIC_WHATSAPP_NUMBER` quando houver um número oficial e `NEXT_PUBLIC_SITE_URL` com a URL canônica antes de publicar.
- Na Vercel, selecione o preset **Next.js** e configure as variáveis do projeto. O comando de build é `npm run build`.

## Validação

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

O Playwright serve o build de produção na porta 3100. Use `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` para indicar um Chromium já instalado ou `PLAYWRIGHT_BASE_URL` para conferir uma instância que esteja rodando.

## Documentação

- [Direção criativa](docs/DIRECAO_CRIATIVA.md)
- [Personalização da marca](docs/PERSONALIZACAO_DA_MARCA.md)
- [Arquitetura, verificação e capturas](docs/RELATORIO_FINAL.md)
