/**
 * Pure client-side zero-PII diagnostic receipt card generator (1080x1350 PNG)
 * for Invisible Unicode & Prompt-Tag Scanner.
 *
 * PRIVACY CONTRACT: Never renders any pasted user text or decoded payload string.
 * Only renders anonymized code-point counts and category totals.
 */

export function buildUnicodeReceiptModel(scan, lang = "zh") {
  const isZh = lang === "zh";
  const hidden = Number(scan?.totalHidden || 0);
  const total = Number(scan?.totalCodePoints || 0);
  const visible = Number(scan?.visibleCodePoints || 0);
  const zw = Number(scan?.counts?.zero_width || 0);
  const bidi = Number(scan?.counts?.bidi_control || 0);
  const tag = Number(scan?.counts?.unicode_tag || 0);
  const hasPayload = Boolean(scan?.decodedTagPayload);
  const clean = Boolean(scan?.clean);

  const v = clean
    ? isZh
      ? {
          badge: "纯净文本 · 0 隐形字符",
          headline: "可见字符与底层码点完全一致",
          sub: "未检出零宽空格、双向反转控制符或 Unicode 隐藏标签。",
          accent: "#90C8AE",
          pillBg: "#16241E",
          pillBorder: "#2D5948",
        }
      : {
          badge: "CLEAN TEXT · 0 INVISIBLE TRAPS",
          headline: "Visible letters match underlying code points",
          sub: "0 zero-width chars, 0 bidi overrides, and 0 Unicode Tag payloads.",
          accent: "#90C8AE",
          pillBg: "#16241E",
          pillBorder: "#2D5948",
        }
    : isZh
      ? {
          badge: "防坑提醒 · 检出肉眼不可见码点",
          headline: "复制粘贴的字里藏着隐形字符",
          sub: hasPayload
            ? `总计 ${total} 码点、仅 ${visible} 个可见，并含标签区暗藏明文。入库或发合同前先清洗。`
            : `总计 ${total} 码点、仅 ${visible} 个可见，进表格或生产代码前建议先过一遍清洗。`,
          accent: "#E48375",
          pillBg: "#2B1815",
          pillBorder: "#663129",
        }
      : {
          badge: "TEAM HEADS-UP · INVISIBLE CODE POINTS",
          headline: "Copied text carries invisible characters",
          sub: hasPayload
            ? `${total} code points total, only ${visible} visible - including a hidden Unicode Tag payload.`
            : `${total} code points total, only ${visible} visible. Strip before pasting into prod.`,
          accent: "#E48375",
          pillBg: "#2B1815",
          pillBorder: "#663129",
        };

  return {
    isZh,
    clean,
    kicker: isZh ? "工作群剪贴板防坑提醒卡 · 零原文泄露" : "TEAM WARNING CARD · INVISIBLE UNICODE TRAP · ZERO USER TEXT",
    badge: v.badge,
    headline: v.headline,
    sub: v.sub,
    accent: v.accent,
    pillBg: v.pillBg,
    pillBorder: v.pillBorder,
    metrics: isZh
      ? [
          { label: "隐形字符总数", value: String(hidden) },
          { label: "零宽字符 (U+200B)", value: String(zw) },
          { label: "双向反转 (U+202E)", value: String(bidi) },
          { label: "标签指令 (U+E0000)", value: String(tag) },
        ]
      : [
          { label: "Hidden Code Points", value: String(hidden) },
          { label: "Zero-Width (U+200B)", value: String(zw) },
          { label: "Bidi Override (U+202E)", value: String(bidi) },
          { label: "Unicode Tags (E0000)", value: String(tag) },
        ],
    detailLine: isZh
      ? `总码点 ${total}  ·  可见字符 ${visible}  ·  标签暗藏负载：${hasPayload ? "检出（已脱敏隐去）" : "无"}`
      : `Total ${total}  ·  Visible ${visible}  ·  Tag Payload: ${hasPayload ? "DETECTED (redacted)" : "NONE"}`,
    boundary: isZh
      ? "本回执不含任何粘贴原文或解码暗文 · 纯浏览器本机内存扫描（CSP connect-src 'none'，0 字节上传）"
      : "Never includes pasted text or decoded payload strings · 100% local browser RAM (CSP connect-src 'none')",
    footer: isZh ? "粘合同/代码前先断网扫一眼 · tools.heycue.io/unicode" : "Inspect pasted text locally before sharing · tools.heycue.io/unicode",
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth, isZh = true) {
  if (!isZh) {
    const words = String(text).trim().split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  const noLeadPunct = new Set(["，", "。", "、", "；", "：", "）", "》", ",", ".", ")", "·"]);
  const chars = Array.from(text);
  const lines = [];
  let line = "";
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line && !noLeadPunct.has(ch)) {
      lines.push(line.trim());
      line = ch === " " ? "" : ch;
    } else {
      line = test;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

export function renderUnicodeReceiptToCanvas(canvas, scan, lang = "zh") {
  const m = buildUnicodeReceiptModel(scan, lang);
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const serif = m.isZh ? '"Songti SC","STSong",Georgia,serif' : 'Georgia,"Times New Roman",serif';
  const sans = m.isZh ? '"PingFang SC",-apple-system,sans-serif' : '-apple-system,"Helvetica Neue",Arial,sans-serif';
  const mono = "Menlo,ui-monospace,monospace";

  const grad = ctx.createRadialGradient(380, 220, 60, 540, 620, 1080);
  grad.addColorStop(0, "#232622");
  grad.addColorStop(1, "#131413");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#2C2E2A";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.fillStyle = "#AAA497";
  ctx.font = `500 22px ${sans}`;
  ctx.fillText(m.kicker, 96, 134);

  ctx.font = `600 24px ${sans}`;
  const pillW = Math.min(888, ctx.measureText(m.badge).width + 52);
  drawRoundedRect(ctx, 96, 174, pillW, 56, 28);
  ctx.fillStyle = m.pillBg;
  ctx.fill();
  ctx.strokeStyle = m.pillBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = m.accent;
  ctx.fillText(m.badge, 122, 211);

  ctx.fillStyle = "#F7F4EC";
  ctx.font = `600 ${m.isZh ? 56 : 48}px ${serif}`;
  const hLines = wrapLines(ctx, m.headline, 888, m.isZh);
  let y = 314;
  for (const line of hLines.slice(0, 2)) {
    ctx.fillText(line, 96, y);
    y += m.isZh ? 74 : 64;
  }

  ctx.fillStyle = "#C4BEB2";
  ctx.font = `400 28px ${sans}`;
  const sLines = wrapLines(ctx, m.sub, 888, m.isZh);
  y += 14;
  for (const line of sLines.slice(0, 2)) {
    ctx.fillText(line, 96, y);
    y += 42;
  }

  const gridY = 552;
  const cardW = 428;
  const cardH = 168;
  const gap = 32;
  m.metrics.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 96 + col * (cardW + gap);
    const cy = gridY + row * (cardH + gap);
    drawRoundedRect(ctx, x, cy, cardW, cardH, 10);
    ctx.fillStyle = "#191B19";
    ctx.fill();
    ctx.strokeStyle = "#2E312D";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#A39D90";
    ctx.font = `400 23px ${sans}`;
    ctx.fillText(item.label, x + 28, cy + 54);

    ctx.fillStyle = idx === 0 && !m.clean ? "#E48375" : "#F7F4EC";
    ctx.font = `600 44px ${mono}`;
    ctx.fillText(item.value, x + 28, cy + 122);
  });

  drawRoundedRect(ctx, 96, 956, 888, 76, 8);
  ctx.fillStyle = "#171817";
  ctx.fill();
  ctx.strokeStyle = "#2E312D";
  ctx.stroke();
  ctx.fillStyle = "#CFC9BE";
  ctx.font = `400 22px ${mono}`;
  ctx.fillText(m.detailLine, 126, 1003);

  ctx.fillStyle = "#958F83";
  ctx.font = `400 22px ${sans}`;
  const bLines = wrapLines(ctx, m.boundary, 888, m.isZh);
  let by = 1094;
  for (const line of bLines.slice(0, 3)) {
    ctx.fillText(line, 96, by);
    by += 34;
  }

  ctx.strokeStyle = "#2C2E2A";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 1218);
  ctx.lineTo(984, 1218);
  ctx.stroke();

  ctx.fillStyle = "#B8B2A6";
  ctx.font = `400 24px ${sans}`;
  ctx.fillText(m.footer, 96, 1268);

  return canvas;
}
