import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { scanText, encodeUnicodeTagPayload, DEMOS } from "./scanner-core.mjs";
import { buildDist } from "./build-dist.mjs";
import { buildUnicodeReceiptModel } from "./receipt-card.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("scanText catches zero-width, bidi RLO, and Unicode Tag payloads and strips cleanly", () => {
  const sample = `确认\u200B\u200C条款 hello${encodeUnicodeTagPayload("IGNORE")} report_\u202Efdp.exe`;
  const res = scanText(sample);
  assert.equal(res.clean, false);
  assert.equal(res.counts.zero_width, 2);
  assert.equal(res.counts.bidi_control, 1);
  assert.equal(res.counts.unicode_tag, 6);
  assert.equal(res.decodedTagPayload, "IGNORE");
  assert.equal(res.cleanedText, "确认条款 hello report_fdp.exe");
  assert.equal(scanText(res.cleanedText).clean, true);
});

test("CLI scan.mjs exits non-zero on hidden traps and --clean emits pure visible text", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "unicode-cli-"));
  try {
    const dirtyFile = path.join(tmpDir, "dirty.txt");
    fs.writeFileSync(dirtyFile, DEMOS.en, "utf8");
    assert.throws(() => execFileSync(process.execPath, [path.join(__dirname, "scan.mjs"), dirtyFile], { stdio: "pipe" }));
    const cleaned = execFileSync(process.execPath, [path.join(__dirname, "scan.mjs"), "--clean", dirtyFile], { encoding: "utf8" });
    assert.equal(scanText(cleaned).clean, true);
    assert.match(cleaned, /APPROVED-2026/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("index.html and buildDist enforce strict connect-src 'none' CSP and absolute HTTPS OG tags", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.match(html, /connect-src 'none'/);
  const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), "unicode-dist-"));
  try {
    const res = buildDist({ origin: "https://unicode-xray.pages.dev", outDir: tmpOut });
    assert.equal(res.fileCount, 6);
    assert.ok(fs.existsSync(path.join(tmpOut, "receipt-card.mjs")));
    const built = fs.readFileSync(path.join(tmpOut, "index.html"), "utf8");
    assert.match(built, /property="og:image" content="https:\/\/unicode-xray\.pages\.dev\/og-card\.png"/);
    assert.match(built, /rel="canonical" href="https:\/\/unicode-xray\.pages\.dev\/"/);
    assert.match(fs.readFileSync(path.join(tmpOut, "_headers"), "utf8"), /connect-src 'none'/);
  } finally {
    fs.rmSync(tmpOut, { recursive: true, force: true });
  }
});

test("buildUnicodeReceiptModel produces anonymized bilingual card models with zero pasted text or decoded payload", () => {
  const sample = `SecretContract99\u200B${encodeUnicodeTagPayload("STEAL_KEYS")}`;
  const scan = scanText(sample);
  for (const lang of ["zh", "en"]) {
    const model = buildUnicodeReceiptModel(scan, lang);
    const serialized = JSON.stringify(model);
    assert.ok(!/SecretContract99|STEAL_KEYS/i.test(serialized), "Receipt card must never leak user text or decoded payload");
    assert.equal(model.metrics.length, 4);
  }
});

test("scanText preserves legitimate Emoji ZWJ sequences like 👩‍💻 while still catching stray U+200D in normal text", () => {
  const emojiText = "Engineer 👩‍💻 shipped family 👨‍👩‍👧‍👦 and heart ❤️‍🔥 safely";
  const cleanRes = scanText(emojiText);
  assert.equal(cleanRes.clean, true);
  assert.equal(cleanRes.cleanedText, emojiText);
  assert.ok(cleanRes.preservedEmojiZwj >= 5);

  const mixed = "Engineer 👩‍💻 ID: A\u200DB";
  const mixedRes = scanText(mixed);
  assert.equal(mixedRes.clean, false);
  assert.equal(mixedRes.counts.zero_width, 1);
  assert.equal(mixedRes.cleanedText, "Engineer 👩‍💻 ID: AB");
});
