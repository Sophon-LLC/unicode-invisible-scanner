# Invisible Unicode & Prompt-Tag Scanner（纯本机零上传隐形字符透视清洗器）

![Invisible Unicode Scanner Preview](./og-card.png)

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

## Install as an Agent Skill (Claude Code, Codex, Cursor, Antigravity, Windsurf)

This scanner is bundled as the MIT `unicode-invisible-scanner` skill in [`Sophon-LLC/agent-plugins`](https://github.com/Sophon-LLC/agent-plugins) (`v1.0.2`):

```bash
claude plugin marketplace add Sophon-LLC/agent-plugins
claude plugin install sophon-office-security@sophon-agent-plugins
```

See also [Cue Office Agent & Developer Docs](https://cueoffice.ai/docs) (CLI / MCP / Skills).

Built by **Eli (Sophon LLC)** while crafting calm local desktop & office tools ([heycue.io](https://heycue.io/) / [cueoffice.ai](https://cueoffice.ai/)).
