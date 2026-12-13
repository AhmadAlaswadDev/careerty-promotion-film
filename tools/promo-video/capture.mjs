/**
 * Renders one JPEG per frame of the promotion film.
 *
 * The page is served over http on localhost (a file:// page can have its
 * webfont blocked by the browser), and driven by window.setFilmTime(), so
 * every frame is a pure function of time rather than of machine speed.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");
const out = path.join(repo, "out");
const frames = path.join(out, "frames");

const timelinePath = path.join(out, "timeline.json");
if (!fs.existsSync(timelinePath)) {
  console.error("out/timeline.json is missing — run build-audio.mjs first.");
  process.exit(1);
}

const film = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
const fps = film.fps || 30;
const totalFrames = Math.round(film.total * fps);

fs.rmSync(frames, { recursive: true, force: true });
fs.mkdirSync(frames, { recursive: true });

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png"
};

const server = http.createServer((request, response) => {
  const requested = decodeURIComponent((request.url || "/").split("?")[0]);
  const file = path.join(repo, requested);

  if (!file.startsWith(repo)) {
    response.writeHead(403).end("forbidden");
    return;
  }

  fs.readFile(file, (error, data) => {
    if (error) {
      response.writeHead(404).end("not found");
      return;
    }
    response.writeHead(200, {
      "content-type": types[path.extname(file)] || "application/octet-stream"
    });
    response.end(data);
  });
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;

const browser = await chromium.launch({
  args: ["--force-color-profile=srgb", "--font-render-hinting=none"]
});

const page = await browser.newPage({
  viewport: { width: film.width, height: film.height },
  deviceScaleFactor: 1
});

page.on("pageerror", (error) => console.error("page error:", error.message));
page.on("console", (message) => {
  if (message.type() === "error") console.error("page console:", message.text());
});

await page.goto(`http://127.0.0.1:${port}/promo/index.html`, { waitUntil: "load" });
await page.evaluate((config) => window.setupFilm(config), film);
await page.evaluate(async () => {
  await document.fonts.ready;
  return true;
});
await page.waitForTimeout(150);

// A poster frame for thumbnails and the video's cover image.
await page.evaluate((time) => window.setFilmTime(time), film.posterAt || 2.4);
await page.screenshot({
  path: path.join(out, "careerty-promotion-poster.jpg"),
  type: "jpeg",
  quality: 94
});

for (let index = 0; index < totalFrames; index++) {
  await page.evaluate((time) => window.setFilmTime(time), index / fps);
  await page.screenshot({
    path: path.join(frames, "f" + String(index).padStart(5, "0") + ".jpg"),
    type: "jpeg",
    quality: 92
  });

  if (index % 120 === 0) console.log(`frame ${index} / ${totalFrames}`);
}

await browser.close();
await new Promise((resolve) => server.close(resolve));

console.log(`wrote ${totalFrames} frames at ${fps} fps`);
