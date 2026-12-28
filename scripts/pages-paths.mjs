// Adds the repository name to asset paths for GitHub Pages
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const base = process.env.PAGES_BASE_PATH ?? '';
for (const f of readdirSync('out', { recursive: true })) {
  if (!/\.(js|css|html|txt)$/.test(f) || f === 'sw.js') continue;
  const text = readFileSync(`out/${f}`, 'utf8');
  writeFileSync(`out/${f}`, text.replace(/(["'`(])\/(art\/|wallpapers\/|fonts\/|sw\.js|manifest\.webmanifest|icon-)/g, `$1${base}/$2`));
}
