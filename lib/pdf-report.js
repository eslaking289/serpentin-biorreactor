'use strict';

/**
 * Pure PDF 1.4 binary builder and cross-platform report generator.
 * Zero external dependencies so Web, Windows, Android, and iOS work 100% offline.
 */

function formatPdfFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  return (
    'biorreactor-resultados-' +
    d.getFullYear() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    '-' +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    '.pdf'
  );
}

function dataUrlToUint8Array(dataUrl) {
  if (typeof dataUrl !== 'string') {
    throw new Error('Expected data URL string');
  }
  const comma = dataUrl.indexOf(',');
  const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function uint8ArrayToBase64(bytes) {
  if (!(bytes instanceof Uint8Array)) {
    throw new Error('Expected Uint8Array');
  }
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let bin = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    bin += String.fromCharCode.apply(null, slice);
  }
  return btoa(bin);
}

function asciiBytes(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

/**
 * Builds a standards-compliant PDF 1.4 binary document from JPEG page images.
 * @param {Array<{widthPt:number,heightPt:number,pixelWidth:number,pixelHeight:number,jpegBytes:Uint8Array}>} pages
 * @returns {Uint8Array}
 */
function buildPdfFromJpegPages(pages) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('At least one page is required to build PDF.');
  }

  const chunks = [];
  let offset = 0;
  const pushBytes = (arr) => {
    chunks.push(arr);
    offset += arr.length;
  };
  const pushText = (txt) => pushBytes(asciiBytes(txt));

  // Header + binary marker
  pushText('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // Object allocation:
  // 1 = Catalog, 2 = Pages
  // Per page i (0..N-1): imageObj = 3 + i*3, contentObj = 4 + i*3, pageObj = 5 + i*3
  const offsets = [0];
  const pageRefs = [];
  for (let i = 0; i < pages.length; i++) {
    pageRefs.push(`${5 + i * 3} 0 R`);
  }

  offsets[1] = offset;
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = offset;
  pushText(`2 0 obj\n<< /Type /Pages /Count ${pages.length} /Kids [${pageRefs.join(' ')}] >>\nendobj\n`);

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (!(p.jpegBytes instanceof Uint8Array) || p.jpegBytes.length < 4) {
      throw new Error(`Invalid JPEG bytes on page ${i + 1}`);
    }
    const imgId = 3 + i * 3;
    const contentId = 4 + i * 3;
    const pageId = 5 + i * 3;
    const wPt = Number(p.widthPt || 595.28).toFixed(2);
    const hPt = Number(p.heightPt || 841.89).toFixed(2);
    const pxW = Math.max(1, Math.round(p.pixelWidth));
    const pxH = Math.max(1, Math.round(p.pixelHeight));

    offsets[imgId] = offset;
    pushText(
      `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(p.jpegBytes);
    pushText('\nendstream\nendobj\n');

    const streamCmd = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im${i} Do\nQ\n`;
    offsets[contentId] = offset;
    pushText(
      `${contentId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`
    );

    offsets[pageId] = offset;
    pushText(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
  }

  const totalObjs = 2 + pages.length * 3 + 1;
  const xrefOffset = offset;
  pushText(`xref\n0 ${totalObjs}\n`);
  pushText('0000000000 65535 f \n');
  for (let id = 1; id < totalObjs; id++) {
    pushText(String(offsets[id]).padStart(10, '0') + ' 00000 n \n');
  }
  pushText(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const out = new Uint8Array(offset);
  let cursor = 0;
  for (let i = 0; i < chunks.length; i++) {
    out.set(chunks[i], cursor);
    cursor += chunks[i].length;
  }
  return out;
}

/**
 * Returns self-contained browser JS that captures the current 3D SVG bioreactor,
 * renders formatted A4 report pages with results, parameters & verification, and
 * downloads/shares the generated PDF across Web, Windows, Android, and iOS.
 */
function getBrowserPdfRuntimeSource() {
  return `
  // ---------- Generador de reporte PDF con imagen del biorreactor ----------
  ${formatPdfFilename.toString()}
  ${dataUrlToUint8Array.toString()}
  ${uint8ArrayToBase64.toString()}
  ${asciiBytes.toString()}
  ${buildPdfFromJpegPages.toString()}

  function serializeBioreactorSvg(svgEl) {
    if (!svgEl) return null;
    const isoRoot = svgEl.closest(".iso") || document.body;
    const isLight = document.body.dataset.theme === "light";
    const clone = svgEl.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    clone.setAttribute("width", "1240");
    clone.setAttribute("height", "940");
    if (!clone.getAttribute("viewBox")) clone.setAttribute("viewBox", "0 0 620 470");
    if (isLight) clone.setAttribute("data-theme", "light");

    const isoCS = getComputedStyle(isoRoot);
    const svgCS = getComputedStyle(svgEl);
    const varNames = [
      "--anatomy-page", "--anatomy-card", "--anatomy-text", "--anatomy-strong", "--anatomy-muted",
      "--anatomy-paper", "--anatomy-face", "--anatomy-top",
      "--anatomy-shade-0", "--anatomy-shade-1", "--anatomy-shade-2", "--anatomy-shade-3",
      "--anatomy-lit-top", "--anatomy-lit-shade", "--anatomy-hi", "--anatomy-mid",
      "--anatomy-lo", "--anatomy-faint", "--anatomy-lit", "--anatomy-halo",
      "--anatomy-halo-opacity", "--anatomy-dot", "--anatomy-red", "--anatomy-green", "--anatomy-blue",
      "--anatomy-weight", "--anatomy-mono", "--acc",
      "--bx-coil-0", "--bx-coil-1", "--bx-medium", "--bx-liq", "--bx-glass", "--bx-metal"
    ];
    let varCss = "";
    for (const vn of varNames) {
      const val = (svgCS.getPropertyValue(vn) || isoCS.getPropertyValue(vn) || "").trim();
      if (val) varCss += vn + ":" + val + ";";
    }
    clone.setAttribute("style", (clone.getAttribute("style") || "") + ";" + varCss);

    // Inline computed SVG styling from live DOM so stand-alone SVG rasterization matches identically
    const srcNodes = svgEl.querySelectorAll("*");
    const dstNodes = clone.querySelectorAll("*");
    for (let i = 0; i < srcNodes.length && i < dstNodes.length; i++) {
      const s = srcNodes[i];
      const d = dstNodes[i];
      const cs = getComputedStyle(s);
      const tag = s.tagName ? s.tagName.toLowerCase() : "";
      if (tag === "defs" || tag === "lineargradient" || tag === "stop") continue;
      if (cs.display === "none") {
        d.style.display = "none";
        continue;
      }
      const rawStyle = s.getAttribute("style") || "";
      if (s.classList && s.classList.contains("iso-halo")) {
        d.style.display = "none";
        continue;
      }
      if (!rawStyle.includes("fill:") && cs.fill) d.style.fill = cs.fill;
      if (!rawStyle.includes("url(") && cs.stroke) d.style.stroke = cs.stroke;
      if (cs.strokeWidth) d.style.strokeWidth = cs.strokeWidth;
      if (cs.strokeDasharray && cs.strokeDasharray !== "none") d.style.strokeDasharray = cs.strokeDasharray;
      if (cs.strokeLinecap) d.style.strokeLinecap = cs.strokeLinecap;
      if (cs.strokeLinejoin) d.style.strokeLinejoin = cs.strokeLinejoin;
      if (cs.opacity && cs.opacity !== "1") d.style.opacity = cs.opacity;
      if (cs.fillOpacity && cs.fillOpacity !== "1") d.style.fillOpacity = cs.fillOpacity;
      if (cs.strokeOpacity && cs.strokeOpacity !== "1") d.style.strokeOpacity = cs.strokeOpacity;
      if (tag === "text" || tag === "tspan") {
        d.style.fontFamily = '"JetBrains Mono","SF Mono",Menlo,Consolas,monospace';
        if (cs.fontSize) d.style.fontSize = cs.fontSize;
        if (cs.fontWeight) d.style.fontWeight = cs.fontWeight;
        if (cs.letterSpacing && cs.letterSpacing !== "normal") d.style.letterSpacing = cs.letterSpacing;
        if (cs.paintOrder) d.style.paintOrder = cs.paintOrder;
      }
    }

    const xml = new XMLSerializer().serializeToString(clone);
    return xml;
  }

  async function captureBioreactorCanvas() {
    const svgEl = document.getElementById("svg");
    if (!svgEl) return null;
    const xml = serializeBioreactorSvg(svgEl);
    if (!xml) return null;
    const isLight = document.body.dataset.theme === "light";
    const bgHex = isLight ? "#fbfbfa" : "#0b1a13";
    const canvas = document.createElement("canvas");
    canvas.width = 1240;
    canvas.height = 940;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = (err) => reject(err);
        im.src = url;
      });
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function extractReportData() {
    const title = document.querySelector(".top h1")?.textContent?.trim() || "Biorreactor con serpentín helicoidal";
    const subtitle = document.querySelector(".top p")?.textContent?.trim() || "Reporte térmico e hidráulico";
    const readout = document.querySelector('.iso-plate-corner[data-corner="readout"]')?.textContent?.trim() || "";
    const activeView = document.querySelector('.seg button[aria-pressed="true"]')?.textContent?.trim() || "Corte";
    const themeLabel = document.body.dataset.theme === "light" ? "Claro" : "Oscuro";
    const labelsOn = document.getElementById("btnLabels")?.getAttribute("aria-pressed") === "true";

    const kpis = Array.from(document.querySelectorAll("#calc .res > div")).map((el) => ({
      label: el.querySelector("span")?.textContent?.trim() || "",
      value: el.querySelector("b")?.textContent?.trim() || "",
    })).filter((x) => x.label || x.value);

    const statusEl = document.querySelector("#calc .status");
    const status = statusEl
      ? { kind: statusEl.dataset.s || "coherente", text: statusEl.textContent.trim() }
      : null;

    const warnings = Array.from(document.querySelectorAll("#calc .errs li")).map((li) => li.textContent.trim());
    const checks = Array.from(document.querySelectorAll("#calc .chk li")).map((li) => ({
      ok: li.dataset.ok === "true",
      text: li.textContent.trim(),
    }));

    const sections = Array.from(document.querySelectorAll("#calc > section")).map((sec) => {
      const heading = sec.querySelector("h4")?.textContent?.trim() || "";
      const rows = Array.from(sec.querySelectorAll(".row")).map((r) => {
        const k = r.querySelector(".k")?.textContent?.trim() || "";
        const v = r.querySelector(".v")?.textContent?.trim() || "";
        const fEl = r.querySelector(".f");
        const subEl = fEl?.querySelector(".sub");
        const sub = subEl ? subEl.textContent.trim() : "";
        let formula = "";
        if (fEl) {
          formula = Array.from(fEl.childNodes)
            .filter((n) => n !== subEl)
            .map((n) => n.textContent)
            .join("")
            .trim();
        }
        return { label: k, formula, sub, value: v };
      });
      return { heading, rows };
    }).filter((s) => s.rows.length > 0);

    const params = Array.from(document.querySelectorAll("#form .field")).map((f) => {
      const label = f.querySelector("label")?.textContent?.trim() || "";
      const input = f.querySelector("input[type=text]");
      const select = f.querySelector("select");
      const unit = f.querySelector(".u")?.textContent?.trim() || "";
      let value = "";
      if (input) {
        value = input.value.trim() + (unit && unit !== "–" && unit !== "0–1" ? " " + unit : "");
      } else if (select) {
        value = select.options[select.selectedIndex]?.textContent?.trim() || select.value;
      }
      return { label, value };
    }).filter((p) => p.label && p.value);

    const bannerText = document.getElementById("banner")?.hidden === false
      ? document.getElementById("banner").textContent.trim()
      : "";

    return {
      title,
      subtitle,
      readout,
      activeView,
      themeLabel,
      labelsOn,
      generatedAt: new Date().toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }),
      kpis,
      status,
      warnings,
      checks,
      sections,
      params,
      bannerText,
    };
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    const words = String(text || "").split(/\\s+/).filter(Boolean);
    if (!words.length) return [""];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = current + " " + words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function drawRoundedBox(ctx, x, y, w, h, r, fill, stroke, lineWidth = 1.5) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function renderReportPages(data, bioCanvas) {
    const W = 1240;
    const H = 1754; // A4 @ 150 DPI
    const M = 64;
    const CW = W - M * 2;
    const FOOTER_Y = H - 46;
    const MAX_Y = H - 80;
    const SANS = '"Space Grotesk","Chivo",system-ui,-apple-system,"Segoe UI",sans-serif';
    const MONO = '"JetBrains Mono","SF Mono",Menlo,Consolas,monospace';
    const pages = [];

    const newPage = () => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      pages.push(c);
      return ctx;
    };

    let ctx = newPage();
    let y = 52;

    // Header band
    drawRoundedBox(ctx, M, y, CW, 108, 14, "#0b2419", "#1d6342", 2);
    ctx.fillStyle = "#e8f8ee";
    ctx.font = "700 30px " + SANS;
    ctx.fillText(data.title, M + 24, y + 42);
    ctx.fillStyle = "#9fdcb9";
    ctx.font = "400 18px " + SANS;
    ctx.fillText(data.subtitle, M + 24, y + 70);
    ctx.fillStyle = "#7DFFB2";
    ctx.font = "500 15px " + MONO;
    const metaLine = "Generado: " + data.generatedAt + "  ·  Vista: " + data.activeView + "  ·  Tema: " + data.themeLabel;
    ctx.fillText(metaLine, M + 24, y + 95);
    y += 128;

    // Bioreactor final snapshot figure box
    const isDarkBio = document.body.dataset.theme !== "light";
    const figBoxH = 610;
    drawRoundedBox(ctx, M, y, CW, figBoxH, 14, isDarkBio ? "#0b1a13" : "#fbfbfa", "#2d7d57", 2);
    ctx.fillStyle = isDarkBio ? "#8fd4af" : "#3a5a49";
    ctx.font = "600 15px " + MONO;
    ctx.fillText("FIG 1 · COPIA VISUAL DEL BIORREACTOR EN ESTADO FINAL", M + 20, y + 28);
    if (data.readout) {
      const rw = ctx.measureText(data.readout).width;
      ctx.fillText(data.readout, M + CW - 20 - rw, y + 28);
    }
    if (bioCanvas) {
      const availW = CW - 36;
      const availH = figBoxH - 92;
      const scale = Math.min(availW / bioCanvas.width, availH / bioCanvas.height);
      const dw = bioCanvas.width * scale;
      const dh = bioCanvas.height * scale;
      const dx = M + (CW - dw) / 2;
      const dy = y + 40 + (availH - dh) / 2;
      ctx.drawImage(bioCanvas, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = isDarkBio ? "#d5efe0" : "#223b2e";
      ctx.font = "500 20px " + SANS;
      ctx.fillText("Vista gráfica del biorreactor no disponible.", M + 40, y + 280);
    }

    // Flow legend at bottom of figure card
    const legY = y + figBoxH - 22;
    ctx.font = "500 15px " + SANS;
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(M + 24, legY - 7, 22, 3);
    ctx.fillStyle = isDarkBio ? "#cce8d7" : "#244233";
    ctx.fillText("Refrigerante frío", M + 54, legY - 1);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(M + 215, legY - 7, 22, 3);
    ctx.fillStyle = isDarkBio ? "#cce8d7" : "#244233";
    ctx.fillText("Medio caliente", M + 245, legY - 1);
    ctx.fillStyle = isDarkBio ? "#8fd4af" : "#4b6b59";
    ctx.fillText("--- Calor hacia el serpentín", M + 400, legY - 1);

    y += figBoxH + 22;

    // Key KPIs grid (4 x 2)
    ctx.fillStyle = "#0e291d";
    ctx.font = "700 22px " + SANS;
    ctx.fillText("Resultados principales", M, y + 22);
    y += 34;

    if (data.bannerText) {
      drawRoundedBox(ctx, M, y, CW, 56, 10, "#fef2f2", "#dc2626", 1.5);
      ctx.fillStyle = "#991b1b";
      ctx.font = "600 16px " + SANS;
      ctx.fillText(data.bannerText, M + 16, y + 34);
      y += 72;
    }

    if (data.kpis.length) {
      const cols = 4;
      const gap = 14;
      const cardW = (CW - gap * (cols - 1)) / cols;
      const cardH = 78;
      for (let i = 0; i < data.kpis.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = M + col * (cardW + gap);
        const cy = y + row * (cardH + gap);
        drawRoundedBox(ctx, cx, cy, cardW, cardH, 10, "#f4faf6", "#b8dac6", 1.5);
        ctx.fillStyle = "#456857";
        ctx.font = "500 15px " + SANS;
        ctx.fillText(data.kpis[i].label, cx + 14, cy + 28);
        ctx.fillStyle = "#0b2419";
        ctx.font = "700 24px " + MONO;
        ctx.fillText(data.kpis[i].value, cx + 14, cy + 60);
      }
      const totalKpiRows = Math.ceil(data.kpis.length / cols);
      y += totalKpiRows * (cardH + gap) + 8;
    }

    // Status pill
    if (data.status) {
      const ok = data.status.kind === "coherente";
      const warn = data.status.kind === "revisar";
      const fill = ok ? "#ecfdf5" : warn ? "#fffbeb" : "#fef2f2";
      const border = ok ? "#16a34a" : warn ? "#d97706" : "#dc2626";
      const fg = ok ? "#14532d" : warn ? "#92400e" : "#991b1b";
      drawRoundedBox(ctx, M, y, CW, 52, 10, fill, border, 1.5);
      ctx.fillStyle = fg;
      ctx.font = "700 18px " + SANS;
      ctx.fillText((ok ? "✓ " : "! ") + data.status.text, M + 18, y + 32);
      y += 68;
    }

    // Congruence checks on page 1 if space permits, or page 2
    const ensureSpace = (needed) => {
      if (y + needed > MAX_Y) {
        ctx = newPage();
        y = 56;
      }
    };

    if (data.warnings.length) {
      for (const w of data.warnings) {
        ctx.font = "500 16px " + SANS;
        const lines = wrapCanvasLines(ctx, "Aviso: " + w, CW - 32);
        const boxH = Math.max(42, lines.length * 22 + 16);
        ensureSpace(boxH + 10);
        drawRoundedBox(ctx, M, y, CW, boxH, 8, "#fffbeb", "#d97706", 1.2);
        ctx.fillStyle = "#92400e";
        lines.forEach((ln, idx) => ctx.fillText(ln, M + 16, y + 26 + idx * 22));
        y += boxH + 10;
      }
    }

    // Page 2+: Parameters & Detailed Calculations
    ctx = newPage();
    y = 56;

    // Input parameters summary (2-column compact table)
    if (data.params.length) {
      ctx.fillStyle = "#0e291d";
      ctx.font = "700 22px " + SANS;
      ctx.fillText("Parámetros de diseño empleados", M, y + 20);
      y += 34;

      const colW = (CW - 18) / 2;
      const rowH = 30;
      const half = Math.ceil(data.params.length / 2);
      const startY = y;
      for (let i = 0; i < data.params.length; i++) {
        const colIdx = i < half ? 0 : 1;
        const rowIdx = colIdx === 0 ? i : i - half;
        const rx = M + colIdx * (colW + 18);
        const ry = startY + rowIdx * rowH;
        if (ry + rowH > MAX_Y) break;
        if (rowIdx % 2 === 0) {
          ctx.fillStyle = "#f5faf7";
          ctx.fillRect(rx, ry, colW, rowH - 2);
        }
        ctx.fillStyle = "#355345";
        ctx.font = "500 14px " + SANS;
        let lbl = data.params[i].label;
        while (lbl.length > 8 && ctx.measureText(lbl).width > colW - 155) {
          lbl = lbl.slice(0, -2) + "…";
        }
        ctx.fillText(lbl, rx + 8, ry + 20);
        ctx.fillStyle = "#0b2419";
        ctx.font = "700 14px " + MONO;
        const val = data.params[i].value;
        const vw = ctx.measureText(val).width;
        ctx.fillText(val, rx + colW - 8 - vw, ry + 20);
      }
      y = startY + half * rowH + 22;
    }

    // Detailed calculation sections
    for (const sec of data.sections) {
      ensureSpace(76);
      ctx.fillStyle = "#0e291d";
      ctx.font = "700 19px " + SANS;
      ctx.fillText(sec.heading.toUpperCase(), M, y + 20);
      ctx.fillStyle = "#2d7d57";
      ctx.fillRect(M, y + 27, CW, 2);
      y += 38;

      for (const r of sec.rows) {
        ctx.font = "400 13px " + MONO;
        const formulaLine = r.formula + (r.sub ? "   [" + r.sub + "]" : "");
        const fLines = wrapCanvasLines(ctx, formulaLine, CW - 270);
        const rowH = Math.max(36, 22 + fLines.length * 17 + 8);
        ensureSpace(rowH + 4);

        ctx.fillStyle = "#102d20";
        ctx.font = "600 15px " + SANS;
        ctx.fillText(r.label, M + 4, y + 18);

        ctx.fillStyle = "#0b2419";
        ctx.font = "700 15px " + MONO;
        const vw = ctx.measureText(r.value).width;
        ctx.fillText(r.value, M + CW - 4 - vw, y + 18);

        ctx.fillStyle = "#4d6b5b";
        ctx.font = "400 13px " + MONO;
        fLines.forEach((ln, idx) => {
          ctx.fillText(ln, M + 4, y + 36 + idx * 17);
        });

        ctx.fillStyle = "#dfece4";
        ctx.fillRect(M, y + rowH - 2, CW, 1);
        y += rowH + 2;
      }
      y += 14;
    }

    // Congruence checks section
    if (data.checks.length) {
      ensureSpace(70);
      ctx.fillStyle = "#0e291d";
      ctx.font = "700 19px " + SANS;
      ctx.fillText("VERIFICACIONES DE CONGRUENCIA", M, y + 20);
      ctx.fillStyle = "#2d7d57";
      ctx.fillRect(M, y + 27, CW, 2);
      y += 38;
      for (const ch of data.checks) {
        ensureSpace(28);
        ctx.fillStyle = ch.ok ? "#15803d" : "#b91c1c";
        ctx.font = "700 15px " + MONO;
        ctx.fillText(ch.ok ? "✓" : "✗", M + 4, y + 18);
        ctx.fillStyle = "#173326";
        ctx.font = "500 14px " + SANS;
        ctx.fillText(ch.text, M + 28, y + 18);
        y += 26;
      }
    }

    // Stamp footers with page numbers
    const total = pages.length;
    for (let i = 0; i < total; i++) {
      const fctx = pages[i].getContext("2d");
      fctx.fillStyle = "#cfe2d7";
      fctx.fillRect(M, FOOTER_Y - 18, CW, 1);
      fctx.fillStyle = "#527061";
      fctx.font = "500 14px " + MONO;
      fctx.fillText("ThermaBio · Biorreactor con serpentín helicoidal", M, FOOTER_Y + 4);
      const pgTxt = "Página " + (i + 1) + " de " + total;
      const pw = fctx.measureText(pgTxt).width;
      fctx.fillText(pgTxt, M + CW - pw, FOOTER_Y + 4);
    }

    return pages.map((canvas) => {
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      return {
        widthPt: 595.28,
        heightPt: 841.89,
        pixelWidth: canvas.width,
        pixelHeight: canvas.height,
        jpegBytes: dataUrlToUint8Array(dataUrl),
      };
    });
  }

  function showPdfToast(msg, isError) {
    const box = document.getElementById("toasts");
    if (!box) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.dataset.k = isError ? "bad" : "ok";
    t.textContent = msg;
    t.addEventListener("click", () => t.remove());
    box.appendChild(t);
    setTimeout(() => t.remove(), 5500);
    while (box.children.length > 4) box.firstChild.remove();
  }

  async function buildPdfReportPayload() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const bioCanvas = await captureBioreactorCanvas().catch(() => null);
    const data = extractReportData();
    const jpegPages = renderReportPages(data, bioCanvas);
    const pdfBytes = buildPdfFromJpegPages(jpegPages);
    const filename = formatPdfFilename(new Date());
    return {
      filename,
      pdfBytes,
      base64: uint8ArrayToBase64(pdfBytes),
      pageCount: jpegPages.length,
      hasBioreactorImage: Boolean(bioCanvas),
      bioreactorDataUrl: bioCanvas ? bioCanvas.toDataURL("image/png") : null,
      byteLength: pdfBytes.length,
    };
  }

  async function downloadPdfReport() {
    const buttons = [document.getElementById("btnPdf"), document.getElementById("btnCalcPdf")].filter(Boolean);
    buttons.forEach((b) => {
      b.disabled = true;
      b.dataset.origText = b.textContent;
      b.textContent = "Generando PDF…";
    });
    try {
      const payload = await buildPdfReportPayload();
      // Native Android WebView
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.savePdf === "function") {
          window.AndroidBridge.savePdf(payload.filename, payload.base64);
          showPdfToast("PDF listo: elige dónde guardar " + payload.filename);
          return payload;
        }
      } catch (e) {}
      // Native iOS / iPadOS WKWebView
      try {
        if (window.webkit?.messageHandlers?.thermabio) {
          window.webkit.messageHandlers.thermabio.postMessage({
            type: "savePdf",
            filename: payload.filename,
            base64: payload.base64,
          });
          showPdfToast("PDF generado: " + payload.filename);
          return payload;
        }
      } catch (e) {}
      // Native Windows WebView2
      try {
        if (window.chrome?.webview) {
          window.chrome.webview.postMessage({
            type: "savePdf",
            filename: payload.filename,
            base64: payload.base64,
          });
          showPdfToast("Guardando PDF: " + payload.filename);
          return payload;
        }
      } catch (e) {}

      // Standard Browser Download
      const blob = new Blob([payload.pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = payload.filename;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showPdfToast("PDF descargado (" + payload.pageCount + " pág.) con vista del biorreactor");
      return payload;
    } catch (err) {
      showPdfToast("No se pudo generar el PDF: " + (err && err.message ? err.message : err), true);
      throw err;
    } finally {
      buttons.forEach((b) => {
        b.disabled = false;
        if (b.dataset.origText) b.textContent = b.dataset.origText;
      });
    }
  }
`;
}

module.exports = {
  formatPdfFilename,
  dataUrlToUint8Array,
  uint8ArrayToBase64,
  buildPdfFromJpegPages,
  getBrowserPdfRuntimeSource,
};
