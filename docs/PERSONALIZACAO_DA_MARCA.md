# Personalização da marca

## Identidade, catálogo e conteúdo

| O que alterar | Arquivo |
| --- | --- |
| Nome, palavra-marca, descrição e referência do logotipo | `src/config/brand.ts` |
| Símbolo atual da marca | `public/icon.svg` |
| Manchetes, textos comerciais, etapas e navegação | `src/config/content.ts` |
| Categorias, nomes, textos alternativos e tamanhos das imagens | `src/config/products.ts` |
| Paleta principal, tipografia e escala de margens | `src/styles/theme.css` |
| Nomes das estampas e cores do seletor | `src/config/prints.ts` |
| Desenhos das estampas e posição do texto na caneca | `src/lib/prints.ts` |
| Perfil do corpo de cerâmica e da alça | `src/config/mug-profile.json` |
| Imagem de compartilhamento | `public/images/og.webp` |

Para trocar uma categoria, use uma imagem WebP em `public/images` com o nome do seu `id` e atualize dimensões e texto alternativo. O campo `size` define a largura da composição. O botão de orçamento usa o nome da categoria automaticamente.

Ao trocar a identidade, atualize também a imagem de compartilhamento com uma composição de 1200 × 630. `NEXT_PUBLIC_SITE_URL` alimenta a URL canônica, o sitemap e os metadados. A publicação na Vercel pode usar `VERCEL_PROJECT_PRODUCTION_URL` quando a variável explícita estiver vazia.

## WhatsApp e outros canais

Em `.env.local` ou nas variáveis de ambiente da Vercel, defina `NEXT_PUBLIC_WHATSAPP_NUMBER` no formato `55 + DDD + telefone`, usando somente dígitos. Para aplicar a alteração em produção, gere um novo build.

O diálogo monta o link `wa.me` com produto, estampa, cor e texto da caneca. Com o número em branco ou fora do formato esperado, o diálogo exibe o modo demonstrativo e permite copiar ou selecionar a mensagem. Instagram e e-mail são campos opcionais em `src/config/contact.ts`. Preencha esses campos com os canais confirmados para exibi-los no rodapé.

## Regenerar imagens de cerâmica e catálogo

Os WebPs usados pelo site já estão em `public/images`. A regeneração só é necessária para alterar o modelo, as estampas de campanha ou os produtos ilustrados. Ela usa Blender 4.3, Chromium e ImageMagick.

```sh
npx playwright install chromium
node scripts/render_prints.mjs /tmp/mimo-renders
blender -b --python-exit-code 1 -P scripts/render_assets.py -- /tmp/mimo-renders
```

Converta os renders PNG de cada produto para WebP com qualidade próxima de 85 e mantenha as dimensões originais. O arquivo `mug-frente-uv.webp` deve usar compressão **sem perdas**, pois os canais RGB armazenam coordenadas da estampa. A composição 3D principal é criada em tempo real pelo Three.js.
