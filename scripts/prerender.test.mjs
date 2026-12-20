import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import http from "node:http";
import {
  formatSnapshotHtml,
  getLaunchArgs,
  isAllowedRequestUrl,
  startServer,
} from "./prerender.mjs";

function rawGet(port, rawPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, path: rawPath, method: "GET" },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            body: Buffer.concat(chunks).toString("utf-8"),
          })
        );
      }
    );
    req.on("error", reject);
    req.end();
  });
}

describe("prerender security and HTML helpers", () => {
  const tempDirs = [];
  const servers = [];

  afterEach(() => {
    while (servers.length > 0) {
      servers.pop().close();
    }
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop(), { recursive: true, force: true });
    }
  });

  it("blocks encoded path traversal outside rootDir", async () => {
    const parent = mkdtempSync(path.join(tmpdir(), "prerender-test-"));
    tempDirs.push(parent);
    const distDir = path.join(parent, "dist");
    mkdirSync(distDir);
    writeFileSync(path.join(distDir, "index.html"), "<p>ok</p>");
    writeFileSync(path.join(parent, "secret.txt"), "TOP_SECRET");

    const { server, port } = await startServer(distDir, "/MyPersonalSite/", "<p>shell</p>");
    servers.push(server);

    const ok = await rawGet(port, "/MyPersonalSite/");
    expect(ok.status).toBe(200);
    expect(ok.body).toBe("<p>ok</p>");

    const traversal = await rawGet(port, "/MyPersonalSite/%2e%2e/secret.txt");
    expect(traversal.status).toBe(403);
    expect(traversal.body).not.toContain("TOP_SECRET");

    const badEncoding = await rawGet(port, "/MyPersonalSite/%E0%A4%A");
    expect(badEncoding.status).toBe(400);
  });

  it("allows only the prerender server origin and data: URLs", () => {
    const origin = "http://127.0.0.1:41234";
    expect(isAllowedRequestUrl("http://127.0.0.1:41234/en/", origin)).toBe(true);
    expect(isAllowedRequestUrl("data:image/svg+xml;base64,PHN2Zz4=", origin)).toBe(true);
    expect(isAllowedRequestUrl("http://127.0.0.1:9222/json", origin)).toBe(false);
    expect(isAllowedRequestUrl("https://cloud.umami.is/script.js", origin)).toBe(false);
  });

  it("disables Chromium sandbox only in CI", () => {
    expect(getLaunchArgs({})).toEqual([]);
    expect(getLaunchArgs({ CI: "" })).toEqual([]);
    expect(getLaunchArgs({ CI: "true" })).toEqual(["--no-sandbox", "--disable-setuid-sandbox"]);
  });

  it("does not duplicate <!doctype html> when Puppeteer output already has one", () => {
    const fromPuppeteer = "<!DOCTYPE html><html lang=\"en\"><head></head><body></body></html>";
    const formatted = formatSnapshotHtml(fromPuppeteer);
    expect(formatted.match(/<!doctype html>/gi)).toHaveLength(1);
    expect(formatSnapshotHtml("<html></html>")).toBe("<!doctype html>\n<html></html>");
  });
});
