import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.join(process.cwd(), 'public');
const dataSrc = readFileSync(path.join(root, 'js/siteData.js'), 'utf8');
const sandbox = {};
const window = sandbox;
new Function('window', dataSrc)(sandbox);
const data = window.FALSENOW_DATA;

const missing = [];
function need(rel) {
  const clean = rel.replace(/^\//, '');
  if (!existsSync(path.join(root, clean))) missing.push(clean);
}

for (const item of data.episodes) {
  if (!item.id || !item.article) throw new Error('Episode data is incomplete');
}
for (const item of data.codex) {
  if (!item.id || !item.summary) throw new Error('Codex data is incomplete');
}
for (const item of data.vault.freeDownloads) need(item.downloadUrl);
for (const wp of data.vault.wallpapers.phones) need(wp.url);
for (const wp of data.vault.wallpapers.desktop) need(wp.url);
need('assets/falsenow-logo.png');
need('assets/falsenow-banner.png');
need('assets/hero-horizon.jpg');
need('assets/vault-edition.jpg');

if (missing.length) {
  console.error('Missing files:\n' + missing.map((m) => ' - ' + m).join('\n'));
  process.exit(1);
}

const mustExist = [
  'index.html',
  'styles/main.css',
  'styles/home.css',
  'styles/pages.css',
  'styles/immersive.css',
  'js/core.js',
  'js/views.js',
  'js/motion.js',
  'js/app.js',
  'js/immersive.bundle.min.js',
  'vendor/gsap.min.js',
  'vendor/ScrollTrigger.min.js',
  'vendor/SplitText.min.js'
];
for (const rel of mustExist) {
  if (!existsSync(path.join(root, rel)) || statSync(path.join(root, rel)).size < 10) {
    console.error('Missing or empty: ' + rel);
    process.exit(1);
  }
}

console.log(
  `Content OK: ${data.episodes.length} episodes, ${data.codex.length} codex entries, ` +
  `${data.vault.wallpapers.phones.length + data.vault.wallpapers.desktop.length} wallpapers, ` +
  `${data.vault.freeDownloads.length} downloads.`
);
