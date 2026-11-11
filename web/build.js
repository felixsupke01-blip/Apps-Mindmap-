// Baut aus src/ eine einzige, eigenständige HTML-Datei: mindmap.html
const fs = require('fs'), path = require('path');
const src = p => fs.readFileSync(path.join(__dirname, 'src', p), 'utf8');
const js = fs.readdirSync(path.join(__dirname, 'src/js')).filter(f => f.endsWith('.js')).sort()
  .map(f => `// ---- ${f} ----\n` + src('js/' + f)).join('\n');
let html = src('index.html')
  .replace('/*__CSS__*/', () => src('style.css'))
  .replace('/*__JS__*/', () => `(() => {\n'use strict';\n${js}\n})();`);
fs.writeFileSync(path.join(__dirname, 'mindmap.html'), html);
console.log('mindmap.html', (html.length / 1024).toFixed(1) + ' KB');
