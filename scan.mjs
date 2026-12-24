#!/usr/bin/env node
/**
 * scan.mjs — Zero-dependency CLI scanner & cleaner for invisible Unicode characters.
 * Usage:
 *   node scan.mjs <file.txt>
 *   node scan.mjs --clean <file.txt>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanText } from "./scanner-core.mjs";

export { scanText };

if (path.resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (!args.length || args.includes("-h") || args.includes("--help")) {
    console.log("Usage: node scan.mjs [--clean] <file>");
    process.exit(0);
  }
  const cleanMode = args.includes("--clean");
  const target = args.find((a) => !a.startsWith("-"));
  if (!target) {
    console.error("Missing input file path.");
    process.exit(1);
  }
  const raw = fs.readFileSync(path.resolve(target), "utf8");
  const res = scanText(raw);
  if (cleanMode) {
    process.stdout.write(res.cleanedText);
    process.exit(0);
  }
  if (res.clean) {
    console.log(`UNICODE_SCAN_CLEAN: ${target} (${res.totalCodePoints} code points, 0 invisible traps)`);
    process.exit(0);
  }
  console.error(
    `UNICODE_SCAN_FOUND: ${target} (${res.totalHidden} hidden char(s): zw=${res.counts.zero_width}, bidi=${res.counts.bidi_control}, tag=${res.counts.unicode_tag})`
  );
  if (res.decodedTagPayload) {
    console.error(`  Decoded Unicode Tag payload: "${res.decodedTagPayload}"`);
  }
  process.exit(1);
}
