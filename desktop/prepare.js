// Übernimmt die gebaute App (mindmap.html) ins Desktop-Projekt: ohne Web-Schriften, mit strenger CSP
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'web', 'mindmap.html');
let html = fs.readFileSync(src, 'utf8');
html = html.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '');
const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:; media-src data: blob:">`;
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + csp);
fs.mkdirSync(path.join(__dirname, 'app'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'app', 'index.html'), html);
console.log('app/index.html', (html.length / 1024).toFixed(1) + ' KB', /googleapis/.test(html) ? 'FONT-LINK NOCH DA' : 'ok');
