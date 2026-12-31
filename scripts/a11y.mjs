// Automated accessibility check of every built page. Run "npm run build" first.
// One-time setup: npx playwright install chromium
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = "_site";
const types = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".vtt": "text/vtt",
  ".png": "image/png", ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(root, path));
    response.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);

const pages = (await readdir(root, { recursive: true }))
  .filter((file) => file.endsWith(".html") && !file.startsWith("vendor"))
  .map((file) => `/${file.replace(/index\.html$/, "")}`);

const browser = await chromium.launch();
let failures = 0;

for (const width of [1280, 320]) {
  const context = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await context.newPage();
  for (const path of pages) {
    await page.goto(`http://localhost:${server.address().port}${path}`, { waitUntil: "load" });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const sideScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    for (const violation of violations) {
      console.log(`${path} @${width}px: ${violation.id}: ${violation.help}`);
      violation.nodes.forEach((node) => console.log(`    ${node.target.join(" ")}`));
    }
    if (sideScroll) console.log(`${path} @${width}px: page scrolls sideways`);
    failures += violations.length + Number(sideScroll);
  }
  await context.close();
}

await browser.close();
server.close();
console.log(`Checked ${pages.length} pages at 2 widths: ${failures} problem(s).`);
process.exitCode = failures ? 1 : 0;
