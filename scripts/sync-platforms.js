'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { adaptV12Html } = require('../lib/adapt-v12.js');

const ROOT = path.resolve(__dirname, '..');
const SOURCE_HTML = path.join(ROOT, 'public/assets/aistudio/BiorreactorSerpentinHelicoidal_v12_ca4cfa09.html');
const SERPENTIN_SOURCE_HTML = path.join(ROOT, 'public/assets/serpentin-calc.html');
const METADATA_PATH = path.join(ROOT, 'metadata.json');

const TARGETS = [
  path.join(ROOT, 'public/index.html'),
  path.join(ROOT, 'android/app/src/main/assets/biorreactor-v12.html'),
  path.join(ROOT, 'ios/ThermaBio/Assets/biorreactor-v12.html'),
  path.join(ROOT, 'windows/Assets/biorreactor-v12.html'),
];

const SERPENTIN_TARGETS = [
  path.join(ROOT, 'android/app/src/main/assets/serpentin-calc.html'),
  path.join(ROOT, 'windows/Assets/serpentin-calc.html'),
];

function syncAllPlatforms() {
  const rawHtml = fs.readFileSync(SOURCE_HTML, 'utf8');
  const metadata = JSON.parse(fs.readFileSync(METADATA_PATH, 'utf8'));
  const adapted = adaptV12Html(rawHtml, metadata);

  for (const target of TARGETS) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, adapted, 'utf8');
  }
  const serpentinHtml = fs.readFileSync(SERPENTIN_SOURCE_HTML, 'utf8');
  for (const target of SERPENTIN_TARGETS) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, serpentinHtml, 'utf8');
  }
  return {
    targets: [...TARGETS, ...SERPENTIN_TARGETS],
    bytes: Buffer.byteLength(adapted, 'utf8') + Buffer.byteLength(serpentinHtml, 'utf8'),
  };
}

if (require.main === module) {
  const res = syncAllPlatforms();
  console.log(`Synced platform HTML (${res.bytes} bytes) to ${res.targets.length} targets.`);
}

module.exports = { syncAllPlatforms, TARGETS, SOURCE_HTML, SERPENTIN_TARGETS, SERPENTIN_SOURCE_HTML };
