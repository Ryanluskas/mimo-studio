# Relatório de entrega

## O que foi implementado

- Landing page responsiva em português brasileiro com marca provisória, vitrine de seis categorias, processo de criação, ocasiões, encerramento e rodapé.
- Caneca procedural com parede, cavidade, base, borda suavizada e alça curva. O esmalte usa material físico, iluminação de estúdio e sombreamento mais escuro no interior.
- Quatro capítulos com a mesma caneca em um Canvas persistente. A queda altera enquadramento, inclinação e escala. A explosão usa três lotes instanciados de fragmentos. Uma máscara diagonal revela a estampa sobre a cerâmica.
- Personalizador com quatro estampas, quatro cores, nome ou frase e giro por toque, mouse ou botões. O orçamento copia produto, estampa, cor e texto. O botão de WhatsApp aparece quando o número oficial está configurado.
- Fotogramas originais para quem usa movimento reduzido ou tem WebGL indisponível. A projeção UV em Canvas 2D mantém a mudança de estampa, cor e texto na prévia sem WebGL. O giro depende do renderizador 3D.
- Metadados, Open Graph, favicon, robots e sitemap. A navegação usa âncoras, foco visível e rótulos, e os textos ficam no HTML.

A primeira imagem aparece enquanto o Canvas inicializa, com transição para a renderização em tempo real quando ela está pronta.

## Arquitetura e dependências

| Camada | Implementação |
| --- | --- |
| Página | Next.js 16 com App Router, React 19 e TypeScript 5.9 em modo strict |
| Interface | Tailwind CSS 4, CSS autoral com tokens, fontes locais via Fontsource e ícones funcionais Lucide |
| 3D | Three.js, React Three Fiber, LatheGeometry, TubeGeometry, ambiente de reflexão local e CanvasTexture |
| Movimento | GSAP, ScrollTrigger, integração React do GSAP, Lenis ligado ao ticker do GSAP e transformações 3D por referência |
| Estado comercial | Provedor de orçamento, diálogo nativo e configurações em `src/config` |
| Verificação | ESLint, TypeScript, Chromium e Playwright |

O Canvas narrativo e as prévias têm carregamento sob demanda. Depois da levitação inicial, a narrativa solicita quadros em resposta à timeline. Na abertura, o DPR se ajusta ao custo observado dos quadros. Os modelos WebGL são procedurais. As imagens WebP somam aproximadamente 450 KiB, incluindo o atlas e a imagem Open Graph.

A origem dos modelos, fontes, estampas e referências está na [direção criativa](DIRECAO_CRIATIVA.md).

## Auditoria visual e funcional

As capturas mostram todas as seções, do hero ao rodapé, em desktop e mobile. A revisão separou a caneca do texto no celular, ajustou o espaçamento tipográfico, deu folga à alça na prévia, reduziu a interferência dos fragmentos na manchete e manteve a caneca visível durante a edição em telas móveis altas. A galeria alterna escalas e recuos em tela larga. Os botões e a navegação foram conferidos nos tamanhos menores.

A varredura no conteúdo renderizado e no código voltou sem emojis. O texto comercial usa português brasileiro. As categorias e os contatos foram revisados para evitar preços, prazos e dados empresariais inventados. O código público do Fizzi foi consultado. O proxy devolveu 403 para as demos, estudos de caso e referências complementares, o que limitou a comparação visual direta. [Fizzi no GitHub](https://github.com/a-trost/fizzi)

| Verificação | Resultado |
| --- | --- |
| Instalação limpa com npm ci | Aprovada usando o lockfile |
| ESLint, TypeScript e build de produção | Aprovados |
| Playwright contra o build de produção | 13 testes aprovados |
| Responsividade | 360 × 800, 390 × 844, 768 × 1024, 1366 × 768, 1440 × 900 e 1920 × 1080 |
| Rolagem e âncoras | Teclado, toque, roda em duas intensidades, retorno, âncora durante a rolagem e redimensionamento |
| Personalização e orçamento | Atualização da prévia, giro por botão, mouse e toque, diálogo, fechamento, foco e cópia |
| Fallback | Mudança de arte na projeção 2D sem WebGL e capítulos estáticos com movimento reduzido |
| WhatsApp | Geração do link verificada localmente com número de teste e modo demonstrativo verificado sem telefone |
| Console | Sem erros nos cenários inspecionados. O Three.js emite um aviso de depreciação de Clock pela integração com o Fiber. |

## Performance

Medianas de três navegações com contexto novo do Chromium 156, build de produção em localhost, sem limitação artificial de rede e com WebGL SwiftShader em CPU. O FPS é uma estimativa por requestAnimationFrame durante a levitação no hero. A montagem WebGL é o instante em que o Canvas se torna visível.

| Métrica | Desktop 1440 × 900 | Mobile emulado 390 × 844 |
| --- | ---: | ---: |
| TTFB | 9 ms | 9 ms |
| LCP | 308 ms | 232 ms |
| CLS | 0,0026 | 0 |
| Montagem WebGL | 2.662 ms | 2.765 ms |
| FPS estimado no hero | 10,4 | 18,4 |
| DPR após ajuste | 0,78 | 0,97 |
| Transferência observada na abertura | 694 KiB | 694 KiB |

Os tempos locais incluem o carregamento da imagem de abertura antes do WebGL. A renderização por software ficou abaixo da meta de 60 FPS. A validação em GPU e celulares físicos, além do INP de campo, permanece pendente. O script de medição é `scripts/measure.mjs` e recebe a URL do build em `AUDIT_URL`.

## Capturas do build de produção

| Seção | Desktop · 1440 × 900 | Mobile · 390 × 844 |
| --- | --- | --- |
| Abertura | [Desktop](capturas/desktop-hero.webp) | [Mobile](capturas/mobile-hero.webp) |
| Queda | [Desktop](capturas/desktop-queda.webp) | [Mobile](capturas/mobile-queda.webp) |
| Explosão | [Desktop](capturas/desktop-explosao.webp) | [Mobile](capturas/mobile-explosao.webp) |
| Estampa | [Desktop](capturas/desktop-estampa.webp) | [Mobile](capturas/mobile-estampa.webp) |
| Personalizador | [Desktop](capturas/desktop-personalizador.webp) | [Mobile](capturas/mobile-personalizador.webp) |
| Edição ao vivo | [Desktop](capturas/desktop-personalizador-edicao.webp) | [Mobile](capturas/mobile-personalizador-edicao.webp) |
| Catálogo completo | [Desktop](capturas/desktop-catalogo.webp) | [Mobile](capturas/mobile-catalogo.webp) |
| Processo | [Desktop](capturas/desktop-processo.webp) | [Mobile](capturas/mobile-processo.webp) |
| Ocasiões | [Desktop](capturas/desktop-ocasioes.webp) | [Mobile](capturas/mobile-ocasioes.webp) |
| Encerramento | [Desktop](capturas/desktop-encerramento.webp) | [Mobile](capturas/mobile-encerramento.webp) |
| Rodapé | [Desktop](capturas/desktop-rodape.webp) | [Mobile](capturas/mobile-rodape.webp) |
| Orçamento | [Desktop](capturas/desktop-orcamento.webp) | [Mobile](capturas/mobile-orcamento.webp) |

## Rodar, configurar e publicar

O [README](../README.md) documenta instalação, desenvolvimento, testes e deploy na Vercel. Use o [guia de personalização](PERSONALIZACAO_DA_MARCA.md) para alterar marca, catálogo, textos, paleta e WhatsApp. A entrega está no workspace e foi executada localmente.

## Próxima etapa de e-commerce

A configuração atual já separa categorias, estampas e opções de orçamento. Uma próxima etapa pode ligar as categorias a produtos reais, com páginas individuais, variações e imagens confirmadas. A estrutura de personalização pode ser reaproveitada ao introduzir seleção de quantidade, frete e pedidos.
