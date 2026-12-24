#!/usr/bin/env node
/**
 * Builds a clean static deploy directory (`dist/`) for Cloudflare Pages / GitHub Pages
 * enforcing strict `connect-src 'none'` CSP at both HTTP header and <meta> layers.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");
const FILES = ["index.html", "app.mjs", "scanner-core.mjs", "receipt-card.mjs", "og-card.png"];

function parseOrigin(argv) {
  const idx = argv.indexOf("--origin");
  const raw = idx >= 0 ? argv[idx + 1] : process.env.SITE_URL || "";
  if (!raw) return "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!/^https:\/\/[^\s"'<>]+$/i.test(trimmed)) {
    throw new Error(`Invalid --origin URL (must start with https://): ${raw}`);
  }
  return trimmed;
}

export function buildDist({ origin = "", outDir = DIST } = {}) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  for (const rel of FILES) {
    const src = path.join(__dirname, rel);
    if (!fs.existsSync(src)) throw new Error(`Missing required asset: ${rel}`);
    const dst = path.join(outDir, rel);
    if (rel === "index.html" && origin) {
      let html = fs.readFileSync(src, "utf8");
      const absOg = `${origin}/og-card.png`;
      html = html
        .replace('property="og:image" content="./og-card.png"', `property="og:image" content="${absOg}"`)
        .replace('name="twitter:image" content="./og-card.png"', `name="twitter:image" content="${absOg}"`)
        .replace(
          '<meta property="og:type" content="website">',
          `<meta property="og:type" content="website">\n  <meta property="og:url" content="${origin}/">\n  <link rel="canonical" href="${origin}/">`
        );
      fs.writeFileSync(dst, html, "utf8");
    } else {
      fs.copyFileSync(src, dst);
    }
  }

  const headers = `/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none';
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`;
  fs.writeFileSync(path.join(outDir, "_headers"), headers, "utf8");

  let totalBytes = 0;
  for (const rel of [...FILES, "_headers"]) totalBytes += fs.statSync(path.join(outDir, rel)).size;
  return { outDir, fileCount: FILES.length + 1, totalBytes, origin };
}

if (path.resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) {
  const origin = parseOrigin(process.argv.slice(2));
  const res = buildDist({ origin });
  console.log(`DIST_BUILD_OK: ${res.outDir} (${res.fileCount} files, ${(res.totalBytes / 1024).toFixed(1)} KB, origin=${res.origin || "relative"})`);
}
