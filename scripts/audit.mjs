import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, devices } from "@playwright/test";

const output = resolve(process.argv[2] ?? "docs/capturas");
const base = process.env.AUDIT_URL ?? "http://localhost:3000";
const quick = process.env.AUDIT_HERO_ONLY === "1";
const editorOnly = process.env.AUDIT_EDITOR_ONLY === "1";
await mkdir(output, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const sections = [
  ["hero", ".hero"], ["queda", "#ideia"], ["explosao", "#cor"], ["estampa", "#estampa"],
  ["personalizador", "#personalizar"], ["catalogo", "#produtos"], ["processo", "#como-funciona"],
  ["ocasioes", "#sobre"], ["encerramento", "#contato"], ["rodape", ".site-footer"],
];

try {
  for (const [name, options] of [
    ["desktop", { viewport: { width: 1440, height: 900 } }],
    ["mobile", { ...devices["iPhone 13"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, defaultBrowserType: "chromium" }],
  ]) {
    const page = await browser.newPage(options);
    page.on("pageerror", (error) => console.error(name, error.message));
    page.on("console", (message) => {
      if (message.type() === "error") console.error(name, message.text().slice(0, 1100));
    });
    await page.goto(base, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.story[data-renderer="webgl"]').waitFor({ timeout: 20000 }).catch(() => {});
    console.log(name, await page.locator(".story").getAttribute("data-renderer"));

    for (const [chapter, selector] of editorOnly ? [] : quick ? sections.slice(0, 1) : sections) {
      if (chapter !== "hero") {
        await page.locator(selector).evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
      }
      if (chapter === "personalizador" || chapter === "encerramento") {
        await page.locator(`${selector} .mug-viewport[data-renderer="webgl"]`).waitFor({ timeout: 9000 }).catch(() => {});
      }
      await page.waitForTimeout(chapter === "hero" ? 450 : 620);
      console.log(name, chapter, await page.evaluate(() => ({ y: window.scrollY, height: document.documentElement.scrollHeight })));
      const target = chapter === "catalogo" || chapter === "rodape" ? page.locator(selector) : page;
      await target.screenshot({ path: resolve(output, `${name}-${chapter}.png`), animations: "disabled", timeout: 20000 });
    }
    if (!quick) {
      await page.locator("#personalizar").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
      await page.locator('.custom-viewport[data-renderer="webgl"]').waitFor({ timeout: 9000 }).catch(() => {});
      await page.getByText("Jardim", { exact: true }).click();
      await page.getByRole("textbox", { name: "Nome ou frase" }).fill("Café com João");
      if (name === "mobile") await page.evaluate(() => window.scrollBy({ top: 143, behavior: "instant" }));
      await page.waitForTimeout(250);
      await page.screenshot({ path: resolve(output, `${name}-personalizador-edicao.png`) });
      await page.getByRole("button", { name: "Pedir orçamento", exact: true }).click();
      await page.screenshot({ path: resolve(output, `${name}-orcamento.png`) });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
