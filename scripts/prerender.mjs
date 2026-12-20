/* global document */
// Post-build step: snapshot the fully client-rendered page into the built
// index.html so crawlers/ATS parsers that don't execute JS see real content.
// Real users still get the interactive app: main.tsx keeps using createRoot,
// which re-renders over this static markup once JS loads.
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { listPosts } from "./posts-manifest.mjs";
import { buildSitemap } from "./sitemap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) {
      args[argv[i].slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function isInsideRoot(candidatePath, resolvedRoot) {
  const rel = path.relative(resolvedRoot, candidatePath);
  return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

export function startServer(rootDir, urlBase, fallbackHtml) {
  const resolvedRoot = path.resolve(rootDir);

  const server = createServer(async (req, res) => {
    try {
      let urlPath;
      try {
        urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
      } catch {
        res.writeHead(400).end("Bad request");
        return;
      }

      if (urlPath.includes("\0")) {
        res.writeHead(400).end("Bad request");
        return;
      }

      if (!urlPath.startsWith(urlBase)) {
        res.writeHead(404).end("Not found");
        return;
      }

      let relativePath = urlPath.slice(urlBase.length);
      if (relativePath === "" || relativePath.endsWith("/")) {
        relativePath += "index.html";
      }

      let filePath = path.resolve(resolvedRoot, `.${path.sep}${relativePath}`);
      if (!isInsideRoot(filePath, resolvedRoot)) {
        res.writeHead(403).end("Forbidden");
        return;
      }

      try {
        const stats = await stat(filePath);
        if (stats.isDirectory()) {
          filePath = path.join(filePath, "index.html");
        }
        await stat(filePath);
      } catch {
        // Unknown paths get the original (not yet prerendered) app shell,
        // like a SPA fallback, so the client router decides what to render.
        res.writeHead(200, { "Content-Type": MIME_TYPES[".html"] });
        res.end(fallbackHtml);
        return;
      }

      const ext = path.extname(filePath);
      const content = await readFile(filePath);
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream" });
      res.end(content);
    } catch (err) {
      console.error("[prerender][server]", err);
      res.writeHead(500).end("Internal server error");
    }
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

export function isAllowedRequestUrl(requestUrl, localOrigin) {
  if (requestUrl.startsWith("data:")) return true;
  try {
    return new URL(requestUrl).origin === localOrigin;
  } catch {
    return false;
  }
}

export function getLaunchArgs(env = process.env) {
  // CI runners (GitHub Actions) don't have unprivileged user namespaces, so
  // Chrome's setuid sandbox fails to initialize there. Keep the sandbox on
  // local developer machines.
  return env.CI ? ["--no-sandbox", "--disable-setuid-sandbox"] : [];
}

export function formatSnapshotHtml(html) {
  return /^\s*<!doctype\b/i.test(html) ? html : `<!doctype html>\n${html}`;
}

async function waitForReady(page) {
  // Wait for the i18next-suspended Loader (role="status") to disappear,
  // i.e. translations have loaded and the real content has mounted.
  await page.waitForSelector('[role="status"]', { hidden: true, timeout: 30000 });
  // Extra safety: make sure real heading content is present.
  await page.waitForFunction(
    () => {
      const heading = document.querySelector("h1, h2");
      return !!heading && heading.textContent.trim().length > 0;
    },
    { timeout: 30000 }
  );
}

async function writeSnapshot(destPath, html) {
  await mkdir(path.dirname(destPath), { recursive: true });
  await writeFile(destPath, formatSnapshotHtml(html), "utf-8");
  console.log(`[prerender] Snapshot written to ${destPath}`);
}

async function runPrerender({ outDir, base, siteUrl }) {
  const distPath = path.resolve(root, outDir);
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedSiteUrl = siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`;
  const ruUrl = `${normalizedSiteUrl}ru/`;

  const templateHtml = await readFile(path.join(distPath, "index.html"), "utf-8");
  const { server, port } = await startServer(distPath, normalizedBase, templateHtml);
  const localOrigin = `http://127.0.0.1:${port}`;
  const posts = listPosts(path.join(root, "src", "content", "posts"));

  const browser = await puppeteer.launch({
    headless: "new",
    args: getLaunchArgs(),
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    page.on("pageerror", (err) => console.error("[prerender][pageerror]", err));
    // Only the local build server is needed for a snapshot. Blocking external
    // and other-port requests prevents analytics pings and local SSRF.
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      if (isAllowedRequestUrl(request.url(), localOrigin)) {
        request.continue();
      } else {
        request.abort();
      }
    });

    // English snapshot: the template's canonical/og:url/hreflang already
    // point at the `en/` URL, so the same captured HTML is correct for both
    // the root URL (canonicalized to en/) and the en/ URL itself.
    await page.goto(`${localOrigin}${normalizedBase}en/`, {
      waitUntil: "networkidle0",
      timeout: 30000,
    });
    await waitForReady(page);
    const enHtml = await page.content();
    await writeSnapshot(path.join(distPath, "index.html"), enHtml);
    await writeSnapshot(path.join(distPath, "en", "index.html"), enHtml);

    // Russian snapshot: needs its own canonical/og:url/og:locale, but must
    // keep the hreflang="en" alternate link pointing at the en/ URL.
    await page.goto(`${localOrigin}${normalizedBase}ru/`, {
      waitUntil: "networkidle0",
      timeout: 30000,
    });
    await waitForReady(page);
    await page.evaluate(
      (targetRuUrl) => {
        document.querySelector('link[rel="canonical"]')?.setAttribute("href", targetRuUrl);
        document
          .querySelector('meta[property="og:url"]')
          ?.setAttribute("content", targetRuUrl);
        document
          .querySelector('meta[property="og:locale"]')
          ?.setAttribute("content", "ru_RU");
      },
      ruUrl
    );
    const ruHtml = await page.content();
    await writeSnapshot(path.join(distPath, "ru", "index.html"), ruHtml);

    // Post pages set their own title, canonical, hreflang and JSON-LD at
    // runtime (usePageMeta), so the snapshot already carries them.
    for (const { slug } of posts) {
      for (const lng of ["en", "ru"]) {
        const route = `${lng}/posts/${slug}/`;
        await page.goto(`${localOrigin}${normalizedBase}${route}`, {
          waitUntil: "networkidle0",
          timeout: 30000,
        });
        await waitForReady(page);
        await writeSnapshot(path.join(distPath, route, "index.html"), await page.content());
      }
    }

    // GitHub Pages serves 404.html for unknown addresses.
    await page.goto(`${localOrigin}${normalizedBase}404/`, {
      waitUntil: "networkidle0",
      timeout: 30000,
    });
    await waitForReady(page);
    await writeSnapshot(path.join(distPath, "404.html"), await page.content());

    await writeFile(
      path.join(distPath, "sitemap.xml"),
      buildSitemap(normalizedSiteUrl, posts),
      "utf-8"
    );
    console.log(`[prerender] Sitemap written with ${posts.length} posts`);
  } finally {
    await browser.close();
    server.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { outDir, base, siteUrl } = parseArgs(process.argv.slice(2));
  if (!outDir || !base || !siteUrl) {
    console.error(
      "Usage: node scripts/prerender.mjs --outDir <dist|dist2> --base </path/> --siteUrl <https://...//>"
    );
    process.exit(1);
  }

  runPrerender({ outDir, base, siteUrl }).catch((err) => {
    console.error("[prerender] Failed:", err);
    process.exit(1);
  });
}
