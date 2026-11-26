// Baut aus src/ eine einzige, eigenständige HTML-Datei.
//   node build.js          -> mindmap.html   (Komplettversion, inkl. claude.ai-Anbindung)
//   node build.js --site   -> ../site/index.html (Website-Version: ohne claude.ai, ohne externe Schriften)
const fs = require('fs'), path = require('path');
const SITE = process.argv.includes('--site');
const src = p => fs.readFileSync(path.join(__dirname, 'src', p), 'utf8');
let js = fs.readdirSync(path.join(__dirname, 'src/js')).filter(f => f.endsWith('.js')).sort()
  .map(f => `// ---- ${f} ----\n` + src('js/' + f)).join('\n');
let page = src('index.html');
if (SITE) {
  // claude.ai-Teile entfernen, Website-Ersatz aktivieren
  js = js.replace(/\/\*<claude\*\/[\s\S]*?\/\*claude>\*\//g, '').replace(/\/\*<site\n?/g, '').replace(/\nsite>\*\//g, '\n');
  page = page.replace(/<!--<claude-->[\s\S]*?<!--claude>-->/g, '')
    .replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '');
}
const html = page
  .replace('/*__CSS__*/', () => src('style.css'))
  .replace('/*__JS__*/', () => `(() => {\n'use strict';\n${js}\n})();`);
const out = SITE ? path.join(__dirname, '..', 'site', 'index.html') : path.join(__dirname, 'mindmap.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(path.relative(process.cwd(), out), (html.length / 1024).toFixed(1) + ' KB');
if (SITE) {
  const bad = html.match(/claude|anthropic|googleapis|gstatic/gi);
  console.log(bad ? 'WARNUNG – gefunden: ' + [...new Set(bad)].join(', ') : 'Keine Verweise auf claude.ai oder externe Dienste.');
}
