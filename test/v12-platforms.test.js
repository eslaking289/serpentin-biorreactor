'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { adaptV12Html } = require('../lib/adapt-v12.js');
const {
  formatPdfFilename,
  dataUrlToUint8Array,
  uint8ArrayToBase64,
  buildPdfFromJpegPages,
} = require('../lib/pdf-report.js');
const {
  syncAllPlatforms,
  TARGETS,
  SOURCE_HTML,
  SERPENTIN_TARGETS,
  SERPENTIN_SOURCE_HTML,
} = require('../scripts/sync-platforms.js');

const ROOT = path.resolve(__dirname, '..');

test('adaptV12Html injects meta tags, adaptive responsive CSS, and multi-platform native bridge', () => {
  const rawHtml = fs.readFileSync(SOURCE_HTML, 'utf8');
  const metadata = JSON.parse(fs.readFileSync(path.join(ROOT, 'metadata.json'), 'utf8'));
  const adapted = adaptV12Html(rawHtml, metadata);

  assert.ok(adapted.includes(`<title>${metadata.name}</title>`));
  assert.ok(adapted.includes(`<meta name="description" content="${metadata.description}">`));
  assert.ok(adapted.includes(`<meta property="og:title" content="${metadata.name}">`));
  assert.ok(adapted.includes('<style id="adaptive-responsive">'));
  assert.ok(adapted.includes('--safe-top: env(safe-area-inset-top, 0px)'));
  assert.ok(adapted.includes('@media print'));
  assert.ok(adapted.includes('id="btnPrint"'));
  assert.ok(adapted.includes('id="btnPdf"'));
  assert.ok(adapted.includes('btnCalcPdf'));
  assert.ok(adapted.includes('downloadPdf'));
  assert.ok(adapted.includes('captureBioreactorCanvas'));
  assert.ok(adapted.includes('window.ThermaBioNative'));
  assert.ok(adapted.includes('window.AndroidBridge.onThemeChange'));
  assert.ok(adapted.includes('window.AndroidBridge.print'));
  assert.ok(adapted.includes('window.AndroidBridge.savePdf'));
  assert.ok(adapted.includes('window.webkit?.messageHandlers?.thermabio'));
  assert.ok(adapted.includes('window.chrome?.webview'));
  assert.ok(adapted.includes('estequiometria'));
  assert.ok(adapted.includes('Problema 9.13'));
  assert.ok(!adapted.includes('onclick="window.print()"'));
});

test('all platform targets share identical synchronized v12 HTML', () => {
  syncAllPlatforms();
  const contents = TARGETS.map((target) => fs.readFileSync(target, 'utf8'));
  assert.equal(contents.length, 4);
  for (let i = 1; i < contents.length; i++) {
    assert.equal(contents[i], contents[0], `Mismatch in ${TARGETS[i]}`);
  }
});

test('Android and Windows bundle the same current SERPENTIN-CALC HTML source', () => {
  syncAllPlatforms();
  const source = fs.readFileSync(SERPENTIN_SOURCE_HTML, 'utf8');
  for (const target of SERPENTIN_TARGETS) {
    assert.equal(fs.readFileSync(target, 'utf8'), source, `Out of date: ${target}`);
  }
  assert.ok(source.includes('id="thermabio-native-bridge"'));
  assert.ok(source.includes('--tb-inset-top'));
  assert.ok(source.includes('id="mobile-native-polish"'));
  assert.ok(source.includes('--acc:#66efaa'));
  assert.ok(source.includes('max-width:380px'));
  assert.ok(source.includes('height:66px'));
  assert.ok(source.includes('SERPENTÍN-CALC'));
});

test('Native shells reference their bundled HTML and platform APIs', () => {
  const androidActivity = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/java/com/thermabio/app/MainActivity.java'),
    'utf8'
  );
  const androidManifest = fs.readFileSync(
    path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'),
    'utf8'
  );
  const iosController = fs.readFileSync(
    path.join(ROOT, 'ios/ThermaBio/BioreactorViewController.swift'),
    'utf8'
  );
  const iosPbxproj = fs.readFileSync(
    path.join(ROOT, 'ios/ThermaBio.xcodeproj/project.pbxproj'),
    'utf8'
  );
  const windowsMain = fs.readFileSync(
    path.join(ROOT, 'windows/MainWindow.xaml.cs'),
    'utf8'
  );
  const windowsCsproj = fs.readFileSync(
    path.join(ROOT, 'windows/ThermaBio.Windows.csproj'),
    'utf8'
  );

  assert.ok(androidActivity.includes('file:///android_asset/serpentin-calc.html'));
  assert.ok(androidActivity.includes('setSafeInsets'));
  assert.ok(androidActivity.includes('PrintManager'));
  assert.ok(androidActivity.includes('savePdf'));
  assert.ok(androidManifest.includes('android:resizeableActivity="true"'));
  assert.ok(androidManifest.includes('android:windowSoftInputMode="adjustResize"'));
  assert.ok(androidManifest.includes('orientation|screenSize|smallestScreenSize|screenLayout'));

  assert.ok(iosController.includes('biorreactor-v12'));
  assert.ok(iosController.includes('setSafeInsets'));
  assert.ok(iosController.includes('UIPrintInteractionController'));
  assert.ok(iosController.includes('savePdf'));
  assert.ok(iosController.includes('UIActivityViewController'));
  assert.ok(iosPbxproj.includes('biorreactor-v12.html'));
  assert.ok(iosPbxproj.includes('TARGETED_DEVICE_FAMILY = "1,2"'));

  assert.ok(windowsMain.includes('/serpentin-calc.html'));
  assert.ok(windowsMain.includes('SystemParameters.WorkArea'));
  assert.ok(windowsMain.includes('ShowPrintUI'));
  assert.ok(windowsMain.includes('savePdf'));
  assert.ok(windowsMain.includes('SaveFileDialog'));
  assert.ok(windowsCsproj.includes('Microsoft.Web.WebView2'));
  assert.ok(windowsCsproj.includes('EmbeddedResource Include="Assets\\serpentin-calc.html"'));
  assert.ok(windowsMain.includes('ThermaBio.Windows.Assets.serpentin-calc.html'));
});

test('buildPdfFromJpegPages constructs a valid multi-page PDF 1.4 with xref offsets and DCTDecode streams', () => {
  const sampleJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
  const pdf = buildPdfFromJpegPages([
    { widthPt: 595.28, heightPt: 841.89, pixelWidth: 1240, pixelHeight: 1754, jpegBytes: sampleJpeg },
    { widthPt: 595.28, heightPt: 841.89, pixelWidth: 1240, pixelHeight: 1754, jpegBytes: sampleJpeg },
  ]);

  const text = Buffer.from(pdf).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('/Type /Catalog /Pages 2 0 R'));
  assert.ok(text.includes('/Count 2 /Kids [5 0 R 8 0 R]'));
  assert.ok(text.includes('/Filter /DCTDecode /Length 12'));
  assert.ok(text.includes('/Im0 Do'));
  assert.ok(text.includes('/Im1 Do'));
  assert.ok(text.includes('xref\n0 9\n'));
  assert.ok(text.endsWith('%%EOF\n'));

  // Verify every non-zero xref offset points directly to "<id> 0 obj"
  const xrefMatch = text.match(/xref\n0 9\n([\s\S]*?)trailer/);
  assert.ok(xrefMatch);
  const entries = xrefMatch[1].trim().split('\n');
  assert.equal(entries.length, 9);
  for (let id = 1; id < entries.length; id++) {
    const off = parseInt(entries[id].slice(0, 10), 10);
    assert.ok(text.slice(off, off + 12).startsWith(`${id} 0 obj`), `Object ${id} offset mismatch`);
  }
});

test('PDF encoding and filename helpers round-trip cleanly', () => {
  const original = new Uint8Array([0, 1, 127, 128, 254, 255]);
  const b64 = uint8ArrayToBase64(original);
  const decoded = dataUrlToUint8Array('data:application/pdf;base64,' + b64);
  assert.deepEqual(decoded, original);

  const name = formatPdfFilename(new Date(2026, 10, 28, 16, 45));
  assert.equal(name, 'biorreactor-resultados-20261128-1645.pdf');
});
