# Direção criativa

**Tudo começa em branco. A criatividade transforma.**

## Identidade

O Mimo Studio toma a cerâmica branca como ponto de partida. O creme lembra o papel de uma prova gráfica. Amarelo, coral e lavanda marcam os cortes da narrativa. O verde distingue a área onde o visitante controla a estampa. A Bricolage Grotesque dá volume às manchetes e a Manrope mantém a leitura nos controles e nas descrições.

A estrela do logotipo nasce de quatro curvas desenhadas. Ela também aparece em estampas, embalagens e marcas de registro das ilustrações. Retículas, contornos pontilhados e sombras de contato colocam os objetos entre uma composição impressa e uma fotografia de produto.

## A trajetória da caneca

| Capítulo | Decisão visual e de movimento |
| --- | --- |
| Abertura | Cerâmica branca suspensa sobre um recorte amarelo. A perspectiva mostra o interior da caneca e a alça. O ponteiro altera de leve o ângulo do objeto. |
| Queda | O produto cruza a composição e se aproxima da câmera. As curvas do fundo deixam visível a ideia de trajetória, e o texto aparece no lado oposto. |
| Explosão | Recortes planos, sementes facetadas e fitas curvas abrem em direções distintas, com avanço e recolhimento ligados ao scroll. |
| Estampa | A arte avança em diagonal pela superfície. A rotação dá tempo para ler a impressão e perceber a curvatura. |
| Personalizador | A órbita dá lugar a marcas de registro, com uma prévia que pode ser girada. As quatro escolhas de estampa usam miniaturas da arte real. |
| Produtos | Seis imagens de estúdio alternam escalas, cores e posições. Em telas menores a galeria acompanha a rolagem vertical. |
| Processo | Um traço conecta desenho, composição e embalagem. Ele é revelado à medida que o leitor chega às etapas. |
| Ocasiões | As embalagens ficam em primeiro plano. A lista de ocasiões usa texto corrido em duas colunas compactas. |
| Encerramento | A caneca retorna com uma segunda estampa e recortes suspensos. O fundo escuro enquadra a última chamada de orçamento. |

## Referências e alcance da comparação

O código público de Fizzi permitiu examinar ViewCanvas, as cenas de abertura e de queda, o uso de referências mutáveis para controlar o Three e a ligação com ScrollTrigger. A ideia aproveitada foi manter o objeto e a tipografia HTML na mesma composição durante a rolagem. O Mimo usa uma única caneca e uma única timeline nos quatro primeiros capítulos. [Fizzi no GitHub](https://github.com/a-trost/fizzi)

A comparação visual direta com as demos e os cases restantes ficou indisponível porque o proxy da instância recusou o acesso. A revisão aplicou os critérios descritos no briefing, como ritmo tipográfico de SPYLT, iluminação e material de Oryzo, paletas por produto de MANA, continuidade de Tabasco e permanência do objeto de Poura. [Fizzi Demo](https://fizzi-demo.vercel.app/) · [Curso Fizzi](https://prismic.io/courses/fizzi-3d-website) · [SPYLT](https://spylt-milk.webflow.io/) · [Oryzo](https://lusion.co/projects/oryzo_ai/) · [MANA](https://manayerbamate.com/) · [Tabasco](https://tabasco.hilostudiolab.com/) · [Poura](https://www.wagemut.studio/en/projects/poura)

## Origem dos recursos

- Caneca procedural desenhada em `src/config/mug-profile.json`. Three.js e Blender usam o mesmo perfil para construir a peça.
- Modelos e renders originais em `scripts/render_assets.py`. As estampas vêm de `src/lib/prints.ts`. O atlas UV da prévia estática é renderizado pelo mesmo script que fotografa a caneca frontal.
- Vinhetas, retículas e marca vetorial originais em `src/components/graphics.tsx`, `public/icon.svg` e `public/images/fibra.svg`.
- Fontes Bricolage Grotesque e Manrope com licença SIL Open Font License, servidas localmente via Fontsource. Ícones funcionais de Lucide, licença ISC. [Fontsource](https://fontsource.org/) · [Lucide](https://lucide.dev/)
