// Automated accessibility check of every built page. Run "npm run build" first.
// One-time setup: npx playwright install chromium
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import assert from "node:assert/strict";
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

  try {
    await page.goto(`http://localhost:${server.address().port}/trips/water-canyon-top-rock/`);
    const cover = page.locator(".cover .photo-view");
    const galleryPhoto = page.locator(".gallery .photo-view").nth(1);
    const dialog = page.getByRole("dialog", { name: "Enlarged photo" });
    const close = dialog.getByRole("button", { name: "Close" });

    await cover.focus();
    await page.keyboard.press("Enter");
    assert.equal(await dialog.isVisible(), true);
    const dialogBounds = await dialog.boundingBox();
    assert.deepEqual(dialogBounds, { x: 0, y: 0, width, height: 800 });
    assert.equal(await dialog.getByRole("heading", { name: "Enlarged photo" }).evaluate((heading) =>
      getComputedStyle(heading).clipPath), "inset(50%)");
    assert.equal(await close.evaluate((element) => element === document.activeElement), true);
    for (const name of ["Close", "Previous photo", "Next photo"]) {
      const button = dialog.getByRole("button", { name });
      assert.equal(await button.locator('svg[aria-hidden="true"]').count(), 1);
      const size = await button.boundingBox();
      assert.equal(size.width >= 44 && size.height >= 44, true);
    }
    assert.equal(await dialog.locator("img").getAttribute("alt"), "The frozen spring in Water canyon");
    await dialog.locator("img").evaluate((image) => image.decode());
    assert.match(await dialog.locator("img").evaluate((image) => image.currentSrc), /\/img\//);
    assert.equal(await dialog.locator(".photo-position").innerText(), "1 / 4");
    const headerOrder = await dialog.locator(".photo-dialog-header").evaluate((header) =>
      [...header.children].filter((element) => !element.classList.contains("visually-hidden"))
        .map((element) => element.className));
    assert.deepEqual(headerOrder, ["photo-dialog-caption", "photo-dialog-navigation", "photo-close"]);
    if (width === 1280) {
      const captionBounds = await dialog.locator(".photo-dialog-caption").boundingBox();
      const navigationBounds = await dialog.locator(".photo-dialog-navigation").boundingBox();
      const closeBounds = await close.boundingBox();
      assert.ok(captionBounds.x + captionBounds.width <= navigationBounds.x);
      assert.ok(navigationBounds.x + navigationBounds.width <= closeBounds.x);
    }

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const violation of violations) console.log(`Photo viewer @${width}px: ${violation.id}: ${violation.help}`);
    failures += violations.length;
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false);

    await page.keyboard.press("Enter");
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await cover.evaluate((element) => element === document.activeElement), true);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await cover.evaluate((element) => element === document.activeElement), true);

    await galleryPhoto.focus();
    await page.keyboard.press("Space");
    assert.equal(await dialog.locator("img").getAttribute("alt"), "Looking up into the canyons from Hildale");
    await dialog.locator("img").evaluate((image) => image.decode());
    assert.equal(await dialog.locator("img").evaluate((image) => image.naturalWidth), 1600);
    assert.equal(await dialog.locator("img").evaluate((image) => {
      const bounds = image.getBoundingClientRect();
      return Math.abs(bounds.width / bounds.height - image.naturalWidth / image.naturalHeight) < 0.01;
    }), true);
    assert.match(await dialog.locator(".photo-dialog-caption").innerText(), /Looking up into the canyons from Hildale/);
    await dialog.getByRole("button", { name: "Next photo" }).click();
    assert.equal(await dialog.locator("img").getAttribute("alt"), "Ice coating the canyon wall");
    assert.equal(await dialog.locator(".photo-announcement").textContent(), "Photo 3 of 4: Ice coating the canyon wall");
    await dialog.getByRole("button", { name: "Previous photo" }).click();
    assert.equal(await dialog.locator("img").getAttribute("alt"), "Looking up into the canyons from Hildale");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    assert.equal(await dialog.locator(".photo-position").innerText(), "4 / 4");
    await dialog.getByRole("button", { name: "Next photo" }).click();
    assert.equal(await dialog.locator(".photo-position").innerText(), "1 / 4");
    await close.click();
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await galleryPhoto.evaluate((element) => element === document.activeElement), true);

    const card = page.locator(".gallery figure").nth(1);
    assert.equal(await card.locator(".photo-view").evaluate((button) =>
      button.getBoundingClientRect().top >= button.parentElement.querySelector("time").getBoundingClientRect().bottom), true);
    await card.scrollIntoViewIfNeeded();
    const bounds = await card.boundingBox();
    await page.mouse.click(bounds.x + bounds.width - 10, bounds.y + bounds.height - 10);
    assert.equal(await dialog.locator("img").getAttribute("alt"), "Looking up into the canyons from Hildale");
    await close.click();

    await page.goto(`http://localhost:${server.address().port}/trips/little-finland/`);
    await page.locator(".cover .photo-view").click();
    assert.equal(await dialog.locator(".photo-dialog-navigation").isVisible(), false);
    await close.click();

    await page.goto(`http://localhost:${server.address().port}/trips/peralta-canyon/`);
    await page.locator(".cover .photo-view").click();
    assert.equal(await dialog.locator(".photo-position").innerText(), "1 / 2");
    await dialog.getByRole("button", { name: "Next photo" }).click();
    assert.equal(await dialog.locator("img").getAttribute("alt"), "Weavers needle");
    await page.setViewportSize({ width: 320, height: 240 });
    assert.deepEqual(await dialog.boundingBox(), { x: 0, y: 0, width: 320, height: 240 });
    assert.equal(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth), true);
    await dialog.locator("img").evaluate((image) => image.decode());
    const controls = ["Previous photo", "Next photo", "Close"].map((name) =>
      dialog.getByRole("button", { name }));
    const topPositions = await Promise.all(controls.map(async (button) => (await button.boundingBox()).y));
    const scrolled = await dialog.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      return element.scrollTop;
    });
    assert.ok(scrolled > 0);
    assert.deepEqual(await Promise.all(controls.map(async (button) => (await button.boundingBox()).y)), topPositions);
    await dialog.getByRole("button", { name: "Previous photo" }).click();
    assert.equal(await dialog.locator(".photo-position").innerText(), "1 / 2");
    await close.click();
  } catch (error) {
    console.error(`Photo viewer @${width}px:`, error);
    failures++;
  }
  await context.close();
}

const noJs = await browser.newContext({ javaScriptEnabled: false });
try {
  const page = await noJs.newPage();
  await page.goto(`http://localhost:${server.address().port}/trips/water-canyon-top-rock/`);
  assert.equal(await page.locator(".gallery figure > picture img, .gallery figure > img").count(), 4);
  assert.equal(await page.locator(".photo-view").count(), 0);
  const dialog = page.locator(".photo-dialog");
  await dialog.evaluate((element) => element.showModal());
  await page.getByRole("button", { name: "Close" }).click();
  assert.equal(await dialog.isVisible(), false);
} catch (error) {
  console.error("Photo viewer without JavaScript:", error);
  failures++;
}
await noJs.close();

await browser.close();
server.close();
console.log(`Checked ${pages.length} pages and photo viewer at 2 widths: ${failures} problem(s).`);
process.exitCode = failures ? 1 : 0;
