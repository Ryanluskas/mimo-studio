# Mimo Studio

Landing page em português para um estúdio de produtos personalizados. Uma caneca de cerâmica passa pela queda, pela cor e pela impressão antes de chegar ao personalizador. A marca é provisória e o catálogo é demonstrativo.

## Desenvolvimento

Use Node.js 22 ou mais recente e npm.

```sh
npm ci
npm run dev
```

Abra `http://localhost:3000`. A página funciona com os assets locais e sem variáveis de ambiente. O orçamento gera uma mensagem copiável com as opções escolhidas.

## Validação

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

O Playwright inicia o build de produção na porta 3100. Em um ambiente com Chromium instalado, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o caminho do binário. Para conferir uma instância que já esteja rodando, defina `PLAYWRIGHT_BASE_URL` com sua URL.

## Configuração e publicação

- Use `src/config/brand.ts`, `src/config/content.ts`, `src/config/products.ts` e `src/styles/theme.css` para ajustar identidade, textos e categorias.
- Copie `.env.example` para `.env.local` e configure `NEXT_PUBLIC_WHATSAPP_NUMBER` quando houver um número oficial. Configure `NEXT_PUBLIC_SITE_URL` com a URL canônica antes de publicar.
- Na Vercel, importe o repositório, selecione o preset **Next.js**, configure as variáveis necessárias e faça o deploy autorizado. O build padrão é `npm run build`.

## Entrega

- [Direção criativa](docs/DIRECAO_CRIATIVA.md)
- [Personalização da marca](docs/PERSONALIZACAO_DA_MARCA.md)
- [Relatório de entrega e capturas](docs/RELATORIO_FINAL.md)
