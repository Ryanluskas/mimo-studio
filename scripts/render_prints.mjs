import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import ts from "typescript";

const output = resolve(process.argv[2] ?? "/tmp/mimo-renders");
await mkdir(output, { recursive: true });

async function browserModule(page, filename) {
  const source = await readFile(filename, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  await page.addScriptTag({ content: `((exports) => { ${outputText}\n})(window.printModules);` });
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  const font = await readFile("node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2");
  await page.setContent(`<style>@font-face{font-family:"Bricolage Grotesque Variable";font-weight:200 800;src:url(data:font/woff2;base64,${font.toString("base64")})}</style>`);
  await page.evaluate(() => { window.printModules = {}; });
  await browserModule(page, "src/config/prints.ts");
  await browserModule(page, "src/lib/prints.ts");
  const prints = await page.evaluate(async () => {
    await document.fonts.load('800 32px "Bricolage Grotesque Variable"');
    const { printSize, paintPrint, narrativePrint, closingPrint } = window.printModules;
    const canvas = document.createElement("canvas");
    Object.assign(canvas, printSize);
    return [narrativePrint, closingPrint].map(({ pattern, ink, inscription }) => {
      paintPrint(canvas.getContext("2d"), pattern, ink, inscription);
      return [pattern, canvas.toDataURL("image/png").split(",")[1]];
    });
  });
  for (const [pattern, data] of prints) {
    await writeFile(resolve(output, `print-${pattern}.png`), Buffer.from(data, "base64"));
  }
} finally {
  await browser.close();
}
