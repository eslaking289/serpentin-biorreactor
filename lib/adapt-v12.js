'use strict';

const { getBrowserPdfRuntimeSource } = require('./pdf-report');

const ADAPTIVE_CSS = `<style id="adaptive-responsive">
:root {
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
}
html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
}
body {
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
}
.app {
  width: 100%;
  max-width: min(1400px, 100%);
  margin: 0 auto;
  padding: calc(10px + var(--safe-top)) calc(12px + var(--safe-right)) calc(32px + var(--safe-bottom)) calc(12px + var(--safe-left));
}
.top {
  flex-wrap: wrap;
}
.top-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.bar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.tabs {
  flex-wrap: wrap;
  gap: 2px;
}
.tabs::-webkit-scrollbar {
  display: none;
}
.tab {
  flex: 1 1 auto;
  min-width: max-content;
  padding: 10px 10px;
  text-align: center;
  white-space: nowrap;
}
.vt-wrap {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.row .f,
.pf,
.dbt code,
.note {
  overflow-wrap: anywhere;
  word-break: break-word;
}
.iso-plate-corner[data-corner="readout"] {
  max-width: 68%;
  overflow: hidden;
  text-overflow: ellipsis;
}
#svg {
  max-height: min(74vh, 660px);
}
#toasts {
  right: calc(14px + var(--safe-right));
  bottom: calc(14px + var(--safe-bottom));
  max-width: min(380px, calc(100vw - 28px - var(--safe-left) - var(--safe-right)));
}
.toast[data-k="ok"] {
  border-color: var(--acc, #2d7d57);
}
.btn-pdf-accent {
  border-color: var(--acc, #2d7d57);
  color: var(--anatomy-strong);
  font-weight: 600;
}
.btn-pdf-accent:disabled {
  opacity: 0.65;
  cursor: wait;
}
.calc-export-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 4px 0 12px;
}
.calc-export-bar .btn {
  width: 100%;
  text-align: center;
  padding: 10px 12px;
}
@media (min-width: 980px) {
  .app {
    padding: calc(14px + var(--safe-top)) calc(20px + var(--safe-right)) calc(36px + var(--safe-bottom)) calc(20px + var(--safe-left));
  }
  .layout {
    grid-template-columns: minmax(0, 1.06fr) minmax(0, .94fr);
    gap: 16px;
    align-items: start;
  }
  .stage {
    position: sticky;
    top: calc(10px + var(--safe-top));
  }
}
@media (min-width: 1360px) {
  .layout {
    grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr);
    gap: 20px;
  }
}
@media (max-width: 979px) and (min-width: 640px) {
  .app {
    padding: calc(12px + var(--safe-top)) calc(16px + var(--safe-right)) calc(32px + var(--safe-bottom)) calc(16px + var(--safe-left));
  }
  #svg {
    max-height: 54vh;
  }
}
@media (max-width: 639px) {
  .app {
    padding: calc(8px + var(--safe-top)) calc(10px + var(--safe-right)) calc(28px + var(--safe-bottom)) calc(10px + var(--safe-left));
  }
  .top {
    padding: 10px 12px;
    gap: 10px;
  }
  .top h1 {
    font-size: 15px;
  }
  .top-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 8px;
  }
  .top-actions .btn {
    width: 100%;
    text-align: center;
  }
  .top-actions #btnPdf {
    grid-column: 1 / -1;
  }
  .side {
    padding: 0 10px 10px;
  }
  .tabs {
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    gap: 2px;
  }
  .tab {
    flex: 0 0 auto;
    font-size: 12.5px;
    padding: 10px 11px;
  }
  #svg {
    max-height: 52vh;
  }
  .bar {
    gap: 8px;
  }
  .seg {
    width: 100%;
  }
  .seg button {
    flex: 1 1 0;
    padding: 8px 8px;
    font-size: 12px;
  }
  .bar-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    gap: 8px;
  }
  .bar-actions .btn {
    width: 100%;
    text-align: center;
  }
}
@media (max-height: 520px) and (orientation: landscape) {
  .iso-plate.stagecard {
    padding: 36px 10px 44px;
  }
  #svg {
    max-height: 76vh;
  }
}
@media (max-width: 560px) {
  .iso-plate.stagecard {
    padding: 40px 8px 82px;
  }
  .iso-plate-corners {
    inset: 12px 12px;
  }
  .iso-plate-corner {
    font-size: 10px;
  }
  .iso-plate-corner[data-corner="hint"] {
    bottom: 34px;
    left: 0;
    right: 0;
    white-space: normal;
  }
  .iso-plate-corner[data-corner="readout"] {
    left: 0;
    right: 0;
    bottom: 0;
    max-width: 100%;
    text-align: left;
    white-space: normal;
    line-height: 1.3;
  }
}
@media (max-width: 440px) {
  .inp {
    flex-wrap: wrap;
    gap: 6px;
  }
  .inp input {
    flex: 1 1 115px;
  }
  .u {
    min-width: auto;
  }
  .dsp {
    margin-left: auto;
  }
  .res {
    grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
  }
}
@media print {
  html, html:has(body[data-theme="light"]) {
    background: #ffffff !important;
    color-scheme: light !important;
  }
  body::before {
    display: none !important;
  }
  body, .iso, .iso[data-theme="light"] {
    --anatomy-page: #ffffff;
    --anatomy-card: #ffffff;
    --anatomy-paper: #ffffff;
    --anatomy-text: #222222;
    --anatomy-strong: #000000;
    --anatomy-muted: #555555;
    --anatomy-lo: #bbbbbb;
    --anatomy-faint: #e2e2e2;
    background: #ffffff !important;
    color: #000000 !important;
  }
  .top-actions, .bar, .tabs, #toasts, .dsp, .calc-export-bar {
    display: none !important;
  }
  .top, .side, .iso-legend {
    background: #ffffff !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  .stage {
    position: static !important;
    break-inside: avoid;
  }
}
</style>`;

const NATIVE_HOST_BRIDGE = `
  // ---------- Puente multiplataforma (Web, Windows, Android, iOS) ----------
  const THEME_COLORS = { dark: "#06140e", light: "#e8f5ee" };
  function syncNativeHostTheme(theme) {
    const t = theme === "light" ? "light" : "dark";
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[t]);
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.onThemeChange === "function") {
        window.AndroidBridge.onThemeChange(t);
      }
    } catch (e) {}
    try {
      window.webkit?.messageHandlers?.thermabio?.postMessage({ type: "theme", theme: t });
    } catch (e) {}
    try {
      window.chrome?.webview?.postMessage({ type: "theme", theme: t });
    } catch (e) {}
  }
  function triggerNativePrint() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.print === "function") {
        window.AndroidBridge.print();
        return;
      }
    } catch (e) {}
    try {
      if (window.webkit?.messageHandlers?.thermabio) {
        window.webkit.messageHandlers.thermabio.postMessage({ type: "print" });
        return;
      }
    } catch (e) {}
    try {
      if (window.chrome?.webview) {
        window.chrome.webview.postMessage({ type: "print" });
        return;
      }
    } catch (e) {}
    window.print();
  }
  window.ThermaBioNative = {
    setSafeInsets: (top = 0, right = 0, bottom = 0, left = 0) => {
      const r = document.documentElement.style;
      r.setProperty("--safe-top", Number(top) + "px");
      r.setProperty("--safe-right", Number(right) + "px");
      r.setProperty("--safe-bottom", Number(bottom) + "px");
      r.setProperty("--safe-left", Number(left) + "px");
    },
    setTheme: (theme) => {
      const t = theme === "light" ? "light" : "dark";
      document.body.dataset.theme = t;
      syncNativeHostTheme(t);
    },
    print: triggerNativePrint,
    downloadPdf: () => downloadPdfReport(),
    buildPdfReport: () => buildPdfReportPayload(),
  };
  ${getBrowserPdfRuntimeSource()}
  function ensureCalcPdfButton() {
    const calcBox = document.getElementById("calc");
    if (!calcBox) return;
    const resBox = calcBox.querySelector(".res");
    if (!resBox || calcBox.querySelector("#btnCalcPdf")) return;
    const bar = document.createElement("div");
    bar.className = "calc-export-bar";
    const btn = document.createElement("button");
    btn.className = "btn btn-pdf-accent";
    btn.id = "btnCalcPdf";
    btn.type = "button";
    btn.textContent = "Descargar resultados en PDF (con imagen)";
    btn.addEventListener("click", () => downloadPdfReport());
    bar.appendChild(btn);
    resBox.insertAdjacentElement("afterend", bar);
  }
  const calcElForPdf = document.getElementById("calc");
  if (calcElForPdf && typeof MutationObserver !== "undefined") {
    new MutationObserver(() => ensureCalcPdfButton()).observe(calcElForPdf, { childList: true });
  }
`;

function escapeAttr(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function adaptV12Html(rawHtml, metadata = {}) {
  if (typeof rawHtml !== 'string' || rawHtml.length < 1000) {
    throw new Error('Invalid v12 HTML source.');
  }
  const title = metadata.name || 'Biorreactor con serpentín helicoidal';
  const description =
    metadata.description ||
    'Diseño interactivo 3D y cálculo térmico-hidráulico de serpentín helicoidal para biorreactor de fermentación aeróbica.';

  let html = rawHtml;

  const oldTitleTag = '<title>Biorreactor con serpentín helicoidal</title>';
  if (!html.includes(oldTitleTag)) {
    throw new Error('Expected v12 title tag not found.');
  }
  const newHeadMeta = [
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}">`,
    `<meta property="og:title" content="${escapeAttr(title)}">`,
    `<meta property="og:description" content="${escapeAttr(description)}">`,
    `<meta id="meta-theme-color" name="theme-color" content="#06140e">`
  ].join('');
  html = html.replace(oldTitleTag, newHeadMeta);

  if (!html.includes('</style></head>')) {
    throw new Error('Expected </style></head> boundary not found.');
  }
  html = html.replace('</style></head>', `</style>${ADAPTIVE_CSS}</head>`);

  const oldHeader = '<div style="display:flex;gap:8px"><button class="btn" id="btnTheme" type="button">Claro / oscuro</button><button class="btn" type="button" onclick="window.print()">Imprimir</button></div>';
  if (!html.includes(oldHeader)) {
    throw new Error('Expected v12 header action buttons not found.');
  }
  const newHeader = '<div class="top-actions"><button class="btn" id="btnTheme" type="button">Claro / oscuro</button><button class="btn" id="btnPrint" type="button">Imprimir</button><button class="btn btn-pdf-accent" id="btnPdf" type="button">Descargar PDF</button></div>';
  html = html.replace(oldHeader, newHeader);

  const oldBarActions = '<div style="display:flex;gap:8px"><button class="btn" id="btnLabels" type="button" aria-pressed="true">Etiquetas</button><button class="btn" id="btnPause" type="button" aria-pressed="false">Pausar</button></div>';
  if (!html.includes(oldBarActions)) {
    throw new Error('Expected v12 bar actions not found.');
  }
  html = html.replace(
    oldBarActions,
    '<div class="bar-actions"><button class="btn" id="btnLabels" type="button" aria-pressed="true">Etiquetas</button><button class="btn" id="btnPause" type="button" aria-pressed="false">Pausar</button></div>'
  );

  const oldVerTable = '<table class="vt"><tr><th>Magnitud</th><th>Publicado</th><th>Calculado</th><th>Diferencia</th></tr>${rows}</table>';
  if (!html.includes(oldVerTable)) {
    throw new Error('Expected v12 verification table markup not found.');
  }
  html = html.replace(
    oldVerTable,
    '<div class="vt-wrap"><table class="vt"><tr><th>Magnitud</th><th>Publicado</th><th>Calculado</th><th>Diferencia</th></tr>${rows}</table></div>'
  );

  const oldThemeClick = '$("#btnTheme").addEventListener("click", () => { const light = document.body.dataset.theme !== "light"; document.body.dataset.theme = light ? "light" : "dark"; });';
  if (!html.includes(oldThemeClick)) {
    throw new Error('Expected #btnTheme click handler not found.');
  }
  html = html.replace(
    oldThemeClick,
    NATIVE_HOST_BRIDGE +
      '  $("#btnTheme").addEventListener("click", () => { const light = document.body.dataset.theme !== "light"; const next = light ? "light" : "dark"; document.body.dataset.theme = next; syncNativeHostTheme(next); });\n' +
      '    $("#btnPrint")?.addEventListener("click", () => triggerNativePrint());\n' +
      '    $("#btnPdf")?.addEventListener("click", () => downloadPdfReport());'
  );

  const oldInitialTheme = 'document.body.dataset.theme = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";';
  if (!html.includes(oldInitialTheme)) {
    throw new Error('Expected initial prefers-color-scheme setup not found.');
  }
  html = html.replace(
    oldInitialTheme,
    'document.body.dataset.theme = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; syncNativeHostTheme(document.body.dataset.theme);'
  );

  return html;
}

module.exports = {
  adaptV12Html,
  ADAPTIVE_CSS,
  NATIVE_HOST_BRIDGE,
};
