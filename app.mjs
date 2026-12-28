import { scanText, DEMOS } from "./scanner-core.mjs";
import { renderUnicodeReceiptToCanvas } from "./receipt-card.mjs";

const I18N = {
  zh: {
    brandTitle: "隐形字符与暗藏指令扫描器",
    zeroBadge: "纯本机内存解析 · CSP 锁死零外连",
    heroTitle: "复制粘贴的文字看着正常，1 秒透视藏在里面的隐形字符",
    heroSub:
      "粘贴来自网页、邮件或 AI 对话的文案、提示词、合同编号与代码，瞬间显形零宽空格（U+200B）、双向反转符（U+202E）和 Unicode 标签区隐藏指令（U+E0020–E007E），并一键清洗还原纯净文本。全程零上传，断网可用。",
    inputTitle: "1. 粘贴待检文本（仅留在本机内存）",
    demoBtn: "载入三类隐形陷阱样本",
    clearBtn: "清空",
    cleanCopyBtn: "一键清洗并复制纯净文本",
    copiedClean: "已清洗并复制纯净文本",
    replaceBtn: "直接替换左侧为纯净文本",
    resultTitle: "2. 码点透视与隐藏负载解码",
    foundTitle: (n) => `检出 ${n} 个隐形/控制字符`,
    foundDesc: (tot, vis) => `原始总码点 ${tot} 个，可见字符仅 ${vis} 个。下方透视窗已用彩色标签标出全部隐藏码点。`,
    cleanTitle: "未检出隐形字符（0 隐藏码点）",
    cleanDesc: (tot) => `共扫描 ${tot} 个码点，零宽字符、双向反转符与 Unicode 标签区均为 0。`,
    mHidden: "隐形总数",
    mZw: "零宽字符",
    mBidi: "双向反转",
    mTag: "标签指令",
    payloadHead: "解码出的 Unicode 标签区暗藏明文：",
    cleanPreviewTitle: "清洗后纯净文本预览：",
    inlineCopyBtn: "复制纯净文本",
    inlineCopied: "已复制 ✓",
    receiptBtn: "生成工作群防坑提醒卡 (PNG · 零原文)",
    receiptReady: "已生成工作群防坑提醒卡（不含粘贴原文与解码暗文，可直接转发）",
    receiptDownload: "下载 PNG",
    emptyHint: "请在左侧粘贴任意文本，或点击「载入三类隐形陷阱样本」立即透视。",
    footerLeft: "© 2026 Cue · Sophon LLC · MIT 开源 · 零追踪 · CSP connect-src 'none'",
    footerRightPrefix: "本地优先 Mac & Windows AI 助手：",
  },
  en: {
    brandTitle: "Invisible Unicode Scanner",
    zeroBadge: "100% In-Browser · CSP connect-src 'none'",
    heroTitle: "Looks like plain text? Reveal every invisible character in 1 second.",
    heroSub:
      "Paste any prompt, ID, filename, or snippet locally. Surfaces zero-width spaces (U+200B), bidi overrides (U+202E), and hidden Unicode Tag payloads (U+E0020–E007E) with 1-click stripping. Zero bytes uploaded, works offline.",
    inputTitle: "1. Paste text to inspect (stays strictly in local RAM)",
    demoBtn: "Load 3-Trap Demo",
    clearBtn: "Clear",
    cleanCopyBtn: "Strip & Copy Clean Text",
    copiedClean: "Clean text copied",
    replaceBtn: "Replace Editor with Clean Text",
    resultTitle: "2. Code-Point X-Ray & Hidden Payload Decoder",
    foundTitle: (n) => `${n} invisible / control code point(s) detected`,
    foundDesc: (tot, vis) => `${tot} total code points vs. ${vis} visible characters. Every hidden character is highlighted below.`,
    cleanTitle: "CLEAN: 0 invisible traps detected",
    cleanDesc: (tot) => `Scanned ${tot} code points: 0 zero-width, 0 bidi overrides, 0 Unicode Tags.`,
    mHidden: "Hidden Total",
    mZw: "Zero-Width",
    mBidi: "Bidi Override",
    mTag: "Unicode Tags",
    payloadHead: "Decoded hidden Unicode Tag message:",
    cleanPreviewTitle: "Cleaned plain-text preview:",
    inlineCopyBtn: "Copy Clean Text",
    inlineCopied: "Copied ✓",
    receiptBtn: "Export Team Warning Card (PNG)",
    receiptReady: "Zero-text team warning card ready (never includes pasted text or payload)",
    receiptDownload: "Download PNG",
    emptyHint: "Paste any text on the left, or click 'Load 3-Trap Demo' to inspect live.",
    footerLeft: "© 2026 Cue · Sophon LLC · MIT Open Source · CSP connect-src 'none'",
    footerRightPrefix: "Local-first Mac & Windows AI: ",
  },
};

let lang = "zh";
let lastScan = null;
const $ = (id) => document.getElementById(id);
const input = $("text-input");
const resultRoot = $("result-root");
const receiptBox = $("receipt-box");
const receiptPreview = $("receipt-preview");
const receiptDownload = $("receipt-download");

function esc(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function renderScan() {
  const d = I18N[lang];
  const raw = input.value;
  if (!raw) {
    lastScan = null;
    receiptBox.hidden = true;
    resultRoot.innerHTML = `<div class="verdict">${esc(d.emptyHint)}</div>`;
    return;
  }
  const res = scanText(raw);
  lastScan = res;

  const verdict = res.clean
    ? `<div class="verdict CLEAN"><div class="verdict-title">${esc(d.cleanTitle)}</div><div class="verdict-desc">${esc(d.cleanDesc(res.totalCodePoints))}</div></div>`
    : `<div class="verdict FOUND"><div class="verdict-title">${esc(d.foundTitle(res.totalHidden))}</div><div class="verdict-desc">${esc(d.foundDesc(res.totalCodePoints, res.visibleCodePoints))}</div></div>`;

  const metrics = `<div class="metrics">
    <div class="metric"><span>${esc(d.mHidden)}</span><strong>${res.totalHidden}</strong></div>
    <div class="metric"><span>${esc(d.mZw)}</span><strong>${res.counts.zero_width}</strong></div>
    <div class="metric"><span>${esc(d.mBidi)}</span><strong>${res.counts.bidi_control}</strong></div>
    <div class="metric"><span>${esc(d.mTag)}</span><strong>${res.counts.unicode_tag}</strong></div>
  </div>`;

  const payload = res.decodedTagPayload
    ? `<div class="payload-box"><div>${esc(d.payloadHead)}</div><code id="decoded-tag-payload">${esc(res.decodedTagPayload)}</code></div>`
    : "";

  const xrayInner = res.segments
    .map((seg) => {
      if (seg.type === "text") return esc(seg.value);
      const label = seg.decoded ? `${seg.code}:${seg.decoded}` : seg.code;
      return `<span class="chip chip-${esc(seg.category)}" title="${esc(seg.name)}">${esc(label)}</span>`;
    })
    .join("");

  const cleanBox = !res.clean
    ? `<div class="clean-preview"><div class="clean-preview-head"><h3>${esc(d.cleanPreviewTitle)}</h3><button type="button" class="btn btn-primary" id="btn-inline-clean-copy" style="padding:5px 12px;font-size:12px;">${esc(d.inlineCopyBtn)}</button></div><pre id="clean-preview-text">${esc(res.cleanedText)}</pre></div>`
    : "";

  resultRoot.innerHTML = verdict + metrics + payload + `<div class="xray" id="xray-box">${xrayInner}</div>` + cleanBox;
  const inlineCopy = document.getElementById("btn-inline-clean-copy");
  if (inlineCopy) {
    inlineCopy.addEventListener("click", async () => {
      if (!lastScan) return;
      inlineCopy.dataset.lastCopied = lastScan.cleanedText;
      try { await navigator.clipboard.writeText(lastScan.cleanedText); } catch {}
      inlineCopy.textContent = I18N[lang].inlineCopied;
      setTimeout(() => {
        if (document.body.contains(inlineCopy)) inlineCopy.textContent = I18N[lang].inlineCopyBtn;
      }, 1600);
    });
  }
}

function applyLang(next, { swapDemo = false } = {}) {
  lang = next;
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title =
    lang === "zh"
      ? "隐形字符与 AI 暗藏指令扫描清洗 · 纯本机零上传"
      : "Invisible Unicode & Prompt-Tag Scanner - 0 Bytes Uploaded";
  $("btn-zh").setAttribute("aria-pressed", String(lang === "zh"));
  $("btn-en").setAttribute("aria-pressed", String(lang === "en"));
  const d = I18N[lang];
  for (const el of document.querySelectorAll("[data-i18n]")) {
    const k = el.dataset.i18n;
    if (typeof d[k] === "string") el.textContent = d[k];
  }
  if (swapDemo) input.value = DEMOS[lang];
  renderScan();
}

$("btn-zh").addEventListener("click", () => applyLang("zh", { swapDemo: input.value === DEMOS.en }));
$("btn-en").addEventListener("click", () => applyLang("en", { swapDemo: input.value === DEMOS.zh }));
$("btn-demo").addEventListener("click", () => {
  input.value = DEMOS[lang];
  renderScan();
});
$("btn-clear").addEventListener("click", () => {
  input.value = "";
  renderScan();
});
$("btn-replace").addEventListener("click", () => {
  if (!lastScan) return;
  input.value = lastScan.cleanedText;
  renderScan();
});
$("btn-clean-copy").addEventListener("click", async () => {
  if (!lastScan) return;
  const btn = $("btn-clean-copy");
  try { await navigator.clipboard.writeText(lastScan.cleanedText); } catch {}
  btn.textContent = I18N[lang].copiedClean;
  setTimeout(() => { btn.textContent = I18N[lang].cleanCopyBtn; }, 1800);
});
$("btn-receipt").addEventListener("click", () => {
  if (!lastScan) return;
  const canvas = document.createElement("canvas");
  renderUnicodeReceiptToCanvas(canvas, lastScan, lang);
  const dataUrl = canvas.toDataURL("image/png");
  receiptPreview.src = dataUrl;
  receiptDownload.href = dataUrl;
  receiptDownload.download = `unicode-xray-receipt-${lang}.png`;
  receiptBox.hidden = false;
});
input.addEventListener("input", () => {
  receiptBox.hidden = true;
  renderScan();
});
input.addEventListener("dragover", (e) => {
  e.preventDefault();
  input.classList.add("drag-over");
});
input.addEventListener("dragleave", () => input.classList.remove("drag-over"));
input.addEventListener("drop", async (e) => {
  const file = e.dataTransfer?.files?.[0];
  input.classList.remove("drag-over");
  if (!file || file.size > 2 * 1024 * 1024) return;
  e.preventDefault();
  input.value = await file.text();
  receiptBox.hidden = true;
  renderScan();
});

function resolveInitialLang(searchParams) {
  return (searchParams.get("lang") || "").toLowerCase() === "zh" ? "zh" : "en";
}

const params = new URLSearchParams(window.location.search);
const initLang = resolveInitialLang(params);
applyLang(initLang);
if (params.get("demo") !== "empty") {
  input.value = DEMOS[initLang];
}
renderScan();
document.documentElement.dataset.appReady = "1";
