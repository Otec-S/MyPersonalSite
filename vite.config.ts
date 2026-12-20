/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import svgr from "vite-plugin-svgr";

const ROOT_DIR = import.meta.dirname;
// Umami website id is public (visible in every page's source), so it's fine
// to keep it here rather than plumbing it through an env var.
const UMAMI_WEBSITE_ID = "22976432-ef86-4343-ade9-317a46fc02e3";

function buildHtaccess(inlineScriptHashes: string[]): string {
  const scriptSrc = ["'self'", ...inlineScriptHashes, "https://cloud.umami.is"].join(" ");
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://cloud.umami.is https://api-gateway.umami.dev",
    "object-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

  return [
    "ErrorDocument 404 /404.html",
    "",
    "<IfModule mod_headers.c>",
    `  Header always set Content-Security-Policy "${csp}"`,
    '  Header always set X-Content-Type-Options "nosniff"',
    '  Header always set X-Frame-Options "DENY"',
    '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
    '  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"',
    '  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"',
    "</IfModule>",
    "",
  ].join("\n");
}

function collectInlineScriptHashes(html: string): string[] {
  const hashes: string[] = [];
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(scriptRe)) {
    const attrs = match[1];
    const body = match[2];
    if (/\bsrc\s*=/.test(attrs) || /\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) {
      continue;
    }
    if (body.trim().length === 0) continue;
    const digest = crypto.createHash("sha256").update(body, "utf-8").digest("base64");
    hashes.push(`'sha256-${digest}'`);
  }
  return hashes;
}

function htmlMetaPlugin(siteUrl: string, ogImage: string, isRootBuild: boolean): Plugin {
  const umamiScriptTag = isRootBuild
    ? `<script defer src="https://cloud.umami.is/script.js" data-website-id="${UMAMI_WEBSITE_ID}"></script>\n  </head>`
    : "</head>";

  return {
    name: "html-meta",
    transformIndexHtml(html) {
      return html
        .replaceAll("__SITE_URL__", siteUrl)
        .replaceAll("__OG_IMAGE__", ogImage)
        .replace("</head>", umamiScriptTag);
    },
  };
}

// public/robots.txt is copied verbatim by Vite (it doesn't go through
// transformIndexHtml), so substitute its __SITE_URL__ placeholder after the
// bundle is written. For the root build (reg.ru Apache), also emit .htaccess
// with security headers and a hash-pinned CSP for the inline theme script.
function staticMetaPlugin(siteUrl: string, isRootBuild: boolean): Plugin {
  return {
    name: "static-meta",
    closeBundle() {
      const outDir = path.resolve(ROOT_DIR, isRootBuild ? "dist2" : "dist");
      const robotsPath = path.join(outDir, "robots.txt");
      if (fs.existsSync(robotsPath)) {
        const content = fs.readFileSync(robotsPath, "utf-8");
        fs.writeFileSync(robotsPath, content.replaceAll("__SITE_URL__", siteUrl));
      }
      if (isRootBuild) {
        const indexPath = path.join(outDir, "index.html");
        const indexHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, "utf-8") : "";
        const hashes = collectInlineScriptHashes(indexHtml);
        fs.writeFileSync(path.join(outDir, ".htaccess"), buildHtaccess(hashes), "utf-8");
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isRootBuild = process.env.VITE_BUILD_TARGET === "root" || mode === "root";
  const base = isRootBuild ? "/" : "/MyPersonalSite/";
  const siteUrl = (
    process.env.VITE_SITE_URL ??
    (isRootBuild
      ? "https://sergeygrigorash.com"
      : "https://otec-s.github.io/MyPersonalSite")
  ).replace(/\/?$/, "/");
  const ogImage = new URL(`${base}SG-FD.png`.replace(/\/+/g, "/"), siteUrl).href;

  return {
    plugins: [
      svgr({
        include: "**/*.svg",
      }),
      react(),
      htmlMetaPlugin(siteUrl, ogImage, isRootBuild),
      staticMetaPlugin(siteUrl, isRootBuild),
    ],
    base,
    define: {
      // Absolute site URL for per-page canonical/og tags rendered at runtime.
      "import.meta.env.VITE_SITE_URL": JSON.stringify(siteUrl),
    },
    build: {
      outDir: isRootBuild ? "dist2" : "dist",
    },
    resolve: {
      alias: {
        "@assets": path.resolve(ROOT_DIR, "src/assets"),
        "@components": path.resolve(ROOT_DIR, "src/components"),
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.{ts,mjs}"],
      css: { modules: { classNameStrategy: "non-scoped" } },
    },
  };
});
