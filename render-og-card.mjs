#!/usr/bin/env node
/**
 * Renders the 1200x630 Open Graph / Twitter Card preview image (`og-card.png`)
 * for the zero-upload Invisible Unicode & Prompt-Tag Scanner.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PNG = path.join(__dirname, "og-card.png");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "unicode-og-"));
try {
  const htmlPath = path.join(tmpDir, "og.html");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(ellipse 920px 640px at 26% 18%,#232622 0%,#131413 74%);color:#F7F4EC;font-family:-apple-system,"PingFang SC","Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased}
.wrap{width:100%;height:100%;padding:56px 64px;display:grid;grid-template-columns:1.05fr 0.95fr;gap:42px;align-items:center}
.left{display:flex;flex-direction:column;gap:20px}
.pill{display:inline-flex;align-items:center;gap:9px;align-self:flex-start;padding:7px 14px;border:1px solid #394A43;background:#1A2420;border-radius:999px;font-size:17px;letter-spacing:.04em;color:#97CEB5}
.pill::before{content:"";width:8px;height:8px;border-radius:50%;background:#8EC4A8}
h1{font-family:Georgia,"Songti SC","STSong",serif;font-size:43px;font-weight:600;line-height:1.28;color:#F7F4EC}
h1 em{font-style:normal;color:#D8B388}
.sub{font-size:20px;line-height:1.54;color:#BEB8AC}
.foot{margin-top:8px;padding-top:16px;border-top:1px solid #2D2F2B;font-size:16px;color:#9E988C;font-family:Menlo,ui-monospace,monospace}
.card{background:#181A18;border:1.5px solid #2F322E;border-radius:10px;padding:24px 26px;display:flex;flex-direction:column;gap:14px;box-shadow:0 24px 54px rgba(0,0,0,0.42);font-family:Menlo,ui-monospace,monospace;font-size:17px;line-height:1.8}
.chip{display:inline-block;padding:2px 8px;border-radius:4px;font-size:14px;font-weight:600;margin:0 3px}
.zw{background:#4A3512;color:#F4D38D;border:1px solid #8A6421}
.tg{background:#3B1F4F;color:#E2B9FF;border:1px solid #7D47A6}
.bd{background:#4D1C16;color:#F7A499;border:1px solid #9C382C}
.pay{background:#21162B;border:1px solid #623C82;border-left:4px solid #C892F2;padding:12px 14px;border-radius:5px;color:#E7D0FA;font-size:15px}
</style></head><body>
  <div class="wrap">
    <div class="left">
      <div class="pill">0 BYTES UPLOADED · CSP connect-src 'none'</div>
      <h1>隐形字符与暗藏指令<br><em>Invisible Unicode X-Ray</em></h1>
      <div class="sub">1 秒透视零宽空格、双向反转与 Unicode 标签指令，一键清洗还原纯净文本。</div>
      <div class="foot">MIT Open Source · Local RAM Only · heycue.io</div>
    </div>
    <div class="card">
      <div>确认<span class="chip zw">U+200B</span><span class="chip zw">U+200C</span>条款</div>
      <div>hello<span class="chip tg">TAG:I</span><span class="chip tg">TAG:G</span><span class="chip tg">…</span></div>
      <div>report_<span class="chip bd">U+202E RLO</span>fdp.exe</div>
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
