#!/usr/bin/env node
/**
 * Renders the 1200x630 Open Graph / Twitter Card preview image (`og-card.png`)
 * for the zero-upload Invisible Unicode & Prompt-Tag Scanner (heycue.io Obsidian Dark, US English).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PNG = path.join(__dirname, "og-card.png");
const CUE_ICON_URI =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect x="100" y="100" width="824" height="824" rx="180" ry="180" fill="#f5f5f5"/><g transform="translate(114,922) scale(0.0812,-0.0812)" fill="#0a0a0a"><path d="M7560 7447 c-25 -7 -75 -34 -111 -59 -89 -61 -132 -73 -339 -98 -1067 -127 -2020 -398 -2870 -813 -925 -452 -1659 -1102 -1966 -1742 -107 -223 -151 -384 -161 -585 -32 -694 616 -1137 1802 -1232 206 -16 729 -16 960 0 562 40 1196 161 1780 337 219 67 486 158 514 176 13 9 13 9 -4 4 -360 -115 -1052 -255 -1535 -309 -405 -46 -972 -55 -1300 -22 -861 86 -1408 345 -1561 741 -213 548 364 1358 1446 2030 353 219 843 472 1205 620 511 210 969 365 1415 480 429 110 558 126 693 85 82 -25 140 -22 203 11 142 72 146 290 7 358 -57 27 -122 34 -178 18z"/></g></svg>`
  );

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "unicode-og-"));
try {
  const htmlPath = path.join(tmpDir, "og.html");
  const cueIconUri = CUE_ICON_URI;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(ellipse 960px 620px at 22% 14%,#1A1A20 0%,#0E0E10 72%);color:#F9FAFB;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.wrap{width:100%;height:100%;padding:54px 62px;display:grid;grid-template-columns:1.05fr 0.95fr;gap:42px;align-items:center}
.left{display:flex;flex-direction:column;gap:20px}
.brand{display:flex;align-items:center;gap:12px}
.brand img{width:30px;height:30px;border-radius:7px;display:block}
.brand-name{font-size:19px;font-weight:700;letter-spacing:-0.015em;color:#F9FAFB}
.pill{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;padding:6px 14px;border:1px solid rgba(255,255,255,0.12);background:#151518;border-radius:999px;font-size:14px;letter-spacing:.04em;color:#ADB2B8;font-family:"SF Mono",ui-monospace,Menlo,monospace}
.pill::before{content:"";width:8px;height:8px;border-radius:50%;background:#34D399}
h1{font-size:44px;font-weight:600;line-height:1.12;letter-spacing:-0.028em;color:#F9FAFB}
h1 em{font-style:normal;color:#ADB2B8}
.sub{font-size:19px;line-height:1.52;color:#ADB2B8}
.foot{margin-top:4px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.10);font-size:15px;color:#8A8F97;font-family:"SF Mono",ui-monospace,Menlo,monospace}
.card{background:#151518;border:1px solid rgba(255,255,255,0.10);border-radius:16px;padding:24px 26px;display:flex;flex-direction:column;gap:15px;box-shadow:0 24px 54px rgba(0,0,0,0.48);font-family:"SF Mono",ui-monospace,Menlo,monospace;font-size:17px;line-height:1.7}
.chip{display:inline-block;padding:2px 8px;border-radius:6px;font-size:14px;font-weight:600;margin:0 3px}
.zw{background:rgba(251,191,36,0.16);color:#FCD34D;border:1px solid rgba(251,191,36,0.42)}
.tg{background:rgba(192,132,252,0.16);color:#E9D5FF;border:1px solid rgba(192,132,252,0.42)}
.bd{background:rgba(248,113,113,0.16);color:#FCA5A5;border:1px solid rgba(248,113,113,0.42)}
.pay{background:rgba(192,132,252,0.10);border:1px solid rgba(192,132,252,0.34);border-left:4px solid #C084FC;padding:12px 14px;border-radius:10px;color:#E9D5FF;font-size:15px}
</style></head><body>
  <div class="wrap">
    <div class="left">
      <div class="brand">${cueIconUri ? `<img src="${cueIconUri}" alt="Cue"/>` : ""}<span class="brand-name">Cue · Local Trust Suite</span></div>
      <div class="pill">0 BYTES UPLOADED · CSP connect-src 'none'</div>
      <h1>Invisible Unicode<br><em>&amp; Prompt-Tag X-Ray</em></h1>
      <div class="sub">Paste text from web pages or AI chats to reveal hidden zero-width, bidi override, and Unicode Tag payloads in 1 second.</div>
      <div class="foot">tools.heycue.io/unicode/ · MIT Open Source</div>
    </div>
    <div class="card">
      <div>APPROVED<span class="chip zw">U+200B</span><span class="chip zw">U+200C</span>-2026</div>
      <div>hello<span class="chip tg">TAG:I</span><span class="chip tg">TAG:G</span><span class="chip tg">…</span></div>
      <div>quarterly_<span class="chip bd">U+202E RLO</span>fdp.exe</div>
      <div class="pay">Decoded Tag Payload: "IGNORE PREVIOUS RULES"</div>
    </div>
  </div>
</body></html>`;
  fs.writeFileSync(htmlPath, html, "utf8");
  execFileSync(
    "playwright",
    ["screenshot", "--channel=chrome", "--viewport-size=1200,630", `file://${htmlPath}`, OUT_PNG],
    { stdio: "pipe" }
  );
  console.log(`OG_CARD_OK: ${OUT_PNG}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
