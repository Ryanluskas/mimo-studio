import { expect, test, type Page } from "@playwright/test";

async function jump(page: Page, selector: string) {
  await page.locator(selector).evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
}

function currentProgress(page: Page) {
  return page.locator(".story").evaluate((element) => Number((element as HTMLElement).style.getPropertyValue("--story-progress")));
}

test("navegação, categorias, metadados e arquivos públicos", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("O comum nunca foi tão único.");
  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const anchors = await page.locator("a[href^='#']").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  const missing = await page.evaluate((links) => links.filter((link) => !document.getElementById(link?.slice(1) ?? "")), anchors);
  expect(missing).toEqual([]);
  await page.mouse.move(677, 681);
  await page.mouse.wheel(0, 165);
  await page.getByRole("link", { name: "Role para descobrir" }).click();
  await expect(page).toHaveURL(/#ideia$/);
  await expect(page.getByRole("heading", { name: "Toda grande criação começa com uma ideia." })).toBeInViewport();
  await navigation.getByRole("link", { name: "Produtos" }).click();
  await expect(page).toHaveURL(/#produtos$/);
  await expect(page.locator("#produtos article")).toHaveCount(6);
  await page.getByRole("button", { name: "Pedir orçamento de copos e squeezes" }).click();
  await expect(page.getByRole("textbox", { name: "Mensagem do orçamento" })).toHaveValue(/Produto: Copos e squeezes/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(await page.locator("main").innerText()).not.toMatch(/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u);

  for (const asset of ["/robots.txt", "/sitemap.xml", "/icon.svg", "/images/og.webp"]) {
    expect((await request.get(asset)).ok(), asset).toBeTruthy();
  }
  expect((await request.get("/sitemap.xml")).headers()["content-type"]).toContain("xml");
  expect(errors).toEqual([]);
});

test("menu mobile funciona por toque e pelo teclado", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  try {
    await page.goto(process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3100");
    const menu = page.locator("#mobile-menu-button");
    await expect(menu).toHaveAccessibleName("Menu");
    await menu.tap();
    await expect(menu).toHaveAccessibleName("Fechar");
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.tap();
    await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link", { name: "Como funciona" }).tap();
    await expect(page).toHaveURL(/#como-funciona$/);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("heading", { name: "Do rabisco ao presente." })).toBeInViewport();
  } finally {
    await page.close();
  }
});

for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1366, 768], [1440, 900], [1920, 1080]]) {
  test(`composição sem overflow em ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("link", { name: "Crie algo único" })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator("main h2").count()).toBe(8);
    await expect(page.locator("body")).not.toContainText(/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u);
  });
}

test("a narrativa WebGL avança, reverte e suporta teclado e redimensionamento", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  await expect(page.locator(".story")).toHaveAttribute("data-renderer", "webgl", { timeout: 15_000 });
  await expect(page.locator(".story-stage canvas")).toHaveCount(1);
  await page.keyboard.press("PageDown");
  await expect.poll(() => currentProgress(page)).toBeGreaterThan(.12);
  await page.mouse.move(420, 470);
  const keyboard = await currentProgress(page);
  await page.mouse.wheel(0, 128);
  await expect.poll(() => currentProgress(page)).toBeGreaterThan(keyboard + .015);
  await page.mouse.wheel(0, 950);
  await expect.poll(() => currentProgress(page)).toBeGreaterThan(.48);
  await expect(page.locator("html")).not.toHaveClass(/lenis-scrolling/);
  await jump(page, "#estampa");
  await expect.poll(() => currentProgress(page)).toBeGreaterThan(.94);
  await page.mouse.wheel(0, -460);
  await expect.poll(() => currentProgress(page)).toBeLessThan(.90);
  await expect(page.locator("html")).not.toHaveClass(/lenis-scrolling/);
  await page.setViewportSize({ width: 390, height: 844 });
  await jump(page, "#cor");
  await expect.poll(() => currentProgress(page)).toBeGreaterThan(.55);
  await expect(page.locator(".story-stage canvas")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("o personalizador atualiza a textura, gira e preserva as escolhas no orçamento", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("link", { name: "Crie algo único" }).click();
  await expect(page).toHaveURL(/#personalizar$/);
  const model = page.locator(".custom-viewport");
  await expect(model).toHaveAttribute("data-renderer", "webgl", { timeout: 15_000 });
  const surface = model.locator("canvas");
  const start = await surface.screenshot();
  await page.getByText("Jardim", { exact: true }).click();
  await page.locator(".color-choice").filter({ has: page.getByRole("radio", { name: "Verde folha" }) }).click();
  await page.getByRole("textbox", { name: "Nome ou frase" }).fill("Café com João");
  await expect(page.getByRole("radio", { name: "Jardim" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Verde folha" })).toBeChecked();
  const personalized = await surface.screenshot();
  expect(personalized.equals(start)).toBe(false);

  await model.getByRole("button", { name: "Girar caneca à direita" }).click();
  await expect.poll(async () => (await surface.screenshot()).equals(personalized)).toBe(false);
  const rotated = await surface.screenshot();
  const bounds = await surface.boundingBox();
  if (!bounds) throw new Error("A prévia da caneca não está disponível.");
  await page.mouse.move(bounds.x + bounds.width * .42, bounds.y + bounds.height * .37);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .70, bounds.y + bounds.height * .37, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => (await surface.screenshot()).equals(rotated)).toBe(false);

  const trigger = page.getByRole("button", { name: "Pedir orçamento", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const message = dialog.getByRole("textbox", { name: "Mensagem do orçamento" });
  await expect(message).toHaveValue(/Produto: Canecas\nEstampa: Jardim\nCor: Verde folha\nTexto: Café com João/);
  if (await dialog.getByRole("link", { name: "Abrir no WhatsApp" }).count() === 0) {
    await expect(dialog).toContainText("Orçamento demonstrativo.");
  }
  await dialog.getByRole("button", { name: "Copiar mensagem" }).click();
  await expect(dialog.getByRole("status")).toHaveText("Mensagem copiada.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await message.inputValue());
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await page.getByRole("button", { name: "Vamos criar juntos?" }).click();
  await expect(message).toHaveValue(/Ainda estou escolhendo/);
  await dialog.getByRole("button", { name: "Fechar orçamento" }).click();
  await page.getByRole("link", { name: "Voltar ao topo" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("o fallback projeta a estampa na caneca e mantém o orçamento sem WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value(this: HTMLCanvasElement, name: string, ...args: unknown[]) {
        if (name.startsWith("webgl")) return null;
        return Reflect.apply(original, this, [name, ...args]);
      },
    });
  });
  await page.goto("/");
  await expect(page.locator(".story")).toHaveAttribute("data-renderer", "still");
  await expect(page.locator(".story-stage canvas")).toHaveCount(0);
  await jump(page, "#personalizar");
  const projection = page.locator(".custom-viewport canvas.projected-ink");
  await expect(projection).toBeVisible();
  await expect.poll(() => projection.evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels?.some((value, index) => index % 4 === 3 && value > 200);
  })).toBe(true);
  const before = await projection.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await page.getByText("Festa", { exact: true }).click();
  await expect.poll(() => projection.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())).not.toBe(before);
  await page.getByRole("button", { name: "Pedir orçamento", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Mensagem do orçamento" })).toHaveValue(/Estampa: Festa/);
});

test("movimento reduzido mantém os capítulos estáticos e a página operável", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".story-stage canvas")).toHaveCount(0);
  await expect(page.locator(".story")).toHaveAttribute("data-renderer", "still");
  await jump(page, "#estampa");
  await expect(page.locator(".reveal .chapter-still")).toBeVisible();
  await page.getByRole("link", { name: "Experimente na sua" }).click();
  await expect(page).toHaveURL(/#personalizar$/);
});

test("gestos de toque avançam a história e giram a prévia mobile", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await page.goto(process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3100");
    await expect(page.locator(".story")).toHaveAttribute("data-renderer", "webgl", { timeout: 15_000 });
    const session = await page.context().newCDPSession(page);
    async function swipe(x: number, y: number, dx: number, dy: number) {
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let step = 1; step <= 12; step++) {
        await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * step / 12, y: y + dy * step / 12 }] });
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await swipe(362, 641, 0, -430);
    await expect.poll(() => currentProgress(page)).toBeGreaterThan(.05);
    await jump(page, "#personalizar");
    const model = page.locator(".custom-viewport");
    await expect(model).toHaveAttribute("data-renderer", "webgl", { timeout: 15_000 });
    const surface = model.locator(".mug-live canvas");
    const box = await surface.boundingBox();
    if (!box) throw new Error("A prévia mobile não está disponível.");
    const initial = await surface.screenshot();
    await swipe(box.x + 85, box.y + 130, 170, 0);
    await expect.poll(async () => (await surface.screenshot()).equals(initial)).toBe(false);
  } finally {
    await page.close();
  }
});
