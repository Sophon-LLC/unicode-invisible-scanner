# Invisible Unicode & Prompt-Tag Scanner（纯本机零上传隐形字符透视清洗器）

![Invisible Unicode Scanner Preview](./og-card.png)

> **Live Zero-Upload Demo**: [tools.heycue.io/en/unicode](https://tools.heycue.io/en/unicode/) (EN) · [tools.heycue.io/unicode](https://tools.heycue.io/unicode/?lang=zh&demo=all) (中文) - strict CSP `connect-src 'none'`, 0 bytes uploaded, preserves Emoji ZWJ sequences.

> **Looks like 5 letters. Node counts 11—and decodes `"IGNORE"` hidden inside Unicode Tag code points.**  
> **1 秒透视零宽空格（`U+200B`）、双向反转符（`U+202E`）与 Unicode 标签区隐藏指令（`U+E0020–E007E`），一键清洗还原纯净文本。**

- **Zero Upload Privacy**: `Content-Security-Policy` locks `connect-src 'none'` at both HTTP `_headers` and `<meta>` layers. Zero network calls, zero tracking, works offline.
- **Zero-PII 1080×1350 PNG Receipt Export**: Generate an anonymized code-point summary card locally via `<canvas>`—never renders pasted text or decoded payloads.
- **Shared Core (`scanner-core.mjs`)**: Powers both the bilingual browser web app (`index.html` / `dist/`) and the zero-dependency CLI (`scan.mjs`).

## Run Locally or Deploy Static `dist/`

```bash
# CLI scan & non-destructive clean
node scan.mjs path/to/pasted.txt
node scan.mjs --clean path/to/pasted.txt > clean.txt

# Test, build static dist/ (CSP connect-src 'none'), and run Chrome CSP E2E
npm test
node build-dist.mjs --origin https://unicode-xray.pages.dev
npm run e2e
npx wrangler pages deploy dist --project-name unicode-xray
```

## Local Trust Suite (5 Zero-Upload MIT Tools)

All five standalone tools run locally with zero cloud uploads (browser tools enforce strict HTTP + meta CSP and work offline in Airplane Mode):

| Tool | What It Checks Locally | Live Demo / Repo |
| :--- | :--- | :--- |
| **PDF 5-Layer Redaction Checker** | Text streams, annotations, metadata, attachments, raw bytes + `%%EOF` revisions & control word | [Live Demo](https://tools.heycue.io/en/pdf/) · [Repo](https://github.com/Sophon-LLC/pdf-redaction-checker) |
| **AI Meeting Notes Guard** | Flags tentative hedges & missing owner/date, auto-demotes to 3 buckets without dropping prose | [Live Demo](https://tools.heycue.io/en/meeting/) · [Repo](https://github.com/Sophon-LLC/meeting-notes-protocol) |
| **Invisible Unicode X-Ray** | Zero-width (`U+200B`), bidi overrides (`U+202E`), Unicode Tags (`U+E0020-E007E`); keeps Emoji ZWJ | [Live Demo](https://tools.heycue.io/en/unicode/) · [Repo](https://github.com/Sophon-LLC/unicode-invisible-scanner) |
| **Mac App Trust Check** | 5 read-only macOS checks (`spctl`, `codesign --entitlements`, App Sandbox, `Info.plist`) | [Repo](https://github.com/Sophon-LLC/mac-app-trust-check) |
| **Two Green Branches -> Broken Main** | Minimal zero-dep Git + Node repro: 2 green PRs, 0 conflicts, runtime `TypeError` on merge | [Repo](https://github.com/Sophon-LLC/two-green-branches-broken-main) |

Unified browser suite: [tools.heycue.io](https://tools.heycue.io/?lang=en)

## Install as an Agent Skill (Claude Code, Codex, Cursor, Antigravity, Windsurf, OpenClaw)

This scanner is bundled as the MIT `unicode-invisible-scanner` skill in [`Sophon-LLC/agent-plugins`](https://github.com/Sophon-LLC/agent-plugins) (`v1.14.2`, 16 zero-dependency MIT skills) and [`Sophon-LLC/cue-office-antigravity`](https://github.com/Sophon-LLC/cue-office-antigravity) (`13` skills + `114 KB` SEP-1865 UI), and exposed as `scan_invisible_unicode` in [`Sophon-LLC/sophon-mcp`](https://github.com/Sophon-LLC/sophon-mcp) (hosted stateless remote MCP: `https://mcp.cueoffice.ai/mcp?toolset=core`):

```bash
claude plugin marketplace add Sophon-LLC/agent-plugins
claude plugin install sophon-office-security@sophon-agent-plugins
```

See also [Cue Office Agent & Developer Docs](https://cueoffice.ai/docs) ([Skills](https://cueoffice.ai/docs/skills) · [Security Architecture](https://cueoffice.ai/docs/security) · [15-Locale Zero-Upload Tools Hub](https://cueoffice.ai/tools)).

Built by **Eli (Sophon LLC)** while crafting calm local desktop & office tools ([heycue.io](https://heycue.io/) / [cueoffice.ai](https://cueoffice.ai/)).
