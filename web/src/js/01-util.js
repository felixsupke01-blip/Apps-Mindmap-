// ===================== Hilfsfunktionen =====================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
const uid = () => Math.random().toString(36).slice(2, 9) + (Date.now() % 1e6).toString(36);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const r1 = v => Math.round(v * 10) / 10;
const sum = a => a.reduce((s, v) => s + v, 0);
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = isMac ? '⌘' : 'Strg';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function debounce(fn, ms) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.flush = (...a) => { clearTimeout(t); fn(...a); };
  d.cancel = () => clearTimeout(t);
  return d;
}

// Element-Helfer: h('div', {class:'x', onclick: fn}, 'Text', child)
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
}

// ---------- Farben ----------
function parseColor(c) {
  if (!c) return null;
  c = String(c).trim();
  if (c[0] === '#') {
    let x = c.slice(1);
    if (x.length === 3 || x.length === 4) x = [...x].map(ch => ch + ch).join('');
    const n = parseInt(x.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) return m[1].split(',').slice(0, 3).map(v => parseFloat(v));
  return null;
}
const toHex = rgb => '#' + rgb.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function mix(a, b, t) {
  const A = parseColor(a), B = parseColor(b);
  if (!A || !B) return a || b;
  return toHex(A.map((v, i) => lerp(v, B[i], t)));
}
function alpha(c, a) {
  const A = parseColor(c);
  return A ? `rgba(${A[0]},${A[1]},${A[2]},${a})` : c;
}
function luminance(c) {
  const A = parseColor(c);
  if (!A) return 1;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(A[0]) + 0.7152 * f(A[1]) + 0.0722 * f(A[2]);
}
const contrastText = (bg, dark = '#1b232c', light = '#ffffff') => luminance(bg) > 0.42 ? dark : light;
const darken = (c, t = 0.25) => mix(c, '#000000', t);
const lighten = (c, t = 0.25) => mix(c, '#ffffff', t);
function hashColor(str, palette) {
  let h = 0;
  for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
}

// ---------- Text messen ----------
const _mctx = document.createElement('canvas').getContext('2d');
const _mcache = new Map();
function textWidth(str, font) {
  const k = font + '\u0001' + str;
  let w = _mcache.get(k);
  if (w === undefined) {
    _mctx.font = font;
    w = _mctx.measureText(str).width;
    if (_mcache.size > 20000) _mcache.clear();
    _mcache.set(k, w);
  }
  return w;
}
function clearMeasureCache() { _mcache.clear(); }

// Bricht Text in Zeilen um (respektiert manuelle Zeilenumbrüche)
function wrapText(text, font, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    if (para === '') { out.push(''); continue; }
    const words = para.split(/(\s+)/);
    let line = '';
    for (const w of words) {
      if (w === '') continue;
      const test = line + w;
      if (textWidth(test, font) <= maxW || line === '') {
        if (textWidth(test, font) > maxW && line === '') {
          // überlanges Wort zeichenweise umbrechen
          let chunk = '';
          for (const ch of w) {
            if (textWidth(chunk + ch, font) > maxW && chunk) { out.push(chunk); chunk = ch; }
            else chunk += ch;
          }
          line = chunk;
        } else line = test;
      } else {
        out.push(line.replace(/\s+$/, ''));
        line = /^\s+$/.test(w) ? '' : w;
        if (textWidth(line, font) > maxW) {
          let chunk = '';
          for (const ch of line) {
            if (textWidth(chunk + ch, font) > maxW && chunk) { out.push(chunk); chunk = ch; }
            else chunk += ch;
          }
          line = chunk;
        }
      }
    }
    out.push(line.replace(/\s+$/, ''));
  }
  return out;
}

// ---------- Datum ----------
function fmtDate(ts, withTime = true) {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}` + (withTime ? ` ${p(d.getHours())}:${p(d.getMinutes())}` : '');
}
function fmtDue(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y.slice(2)}`;
}
function relTime(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'gerade eben';
  if (s < 3600) return `vor ${Math.floor(s / 60)} Min.`;
  if (s < 86400) return `vor ${Math.floor(s / 3600)} Std.`;
  if (s < 86400 * 7) return `vor ${Math.floor(s / 86400)} Tag${s >= 172800 ? 'en' : ''}`;
  return fmtDate(ts, false);
}
const todayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// ---------- Mini-Markdown (sicher: erst escapen) ----------
function md(src) {
  if (!src) return '';
  const lines = esc(src).split('\n');
  let html = '', list = null, code = false;
  const inline = s => s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|\s)(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const l of lines) {
    if (/^```/.test(l)) { close(); html += code ? '</pre>' : '<pre>'; code = !code; continue; }
    if (code) { html += l + '\n'; continue; }
    let m;
    if ((m = l.match(/^(#{1,3})\s+(.*)/))) { close(); html += `<h${m[1].length + 2}>${inline(m[2])}</h${m[1].length + 2}>`; }
    else if ((m = l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/i))) { if (list !== 'ul') { close(); html += '<ul class="tasks">'; list = 'ul'; } html += `<li>${m[1].trim() ? '☑' : '☐'} ${inline(m[2])}</li>`; }
    else if ((m = l.match(/^\s*[-*]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^&gt;\s?(.*)/))) { close(); html += `<blockquote>${inline(m[1])}</blockquote>`; }
    else if (l.trim() === '') { close(); }
    else { close(); html += `<p>${inline(l)}</p>`; }
  }
  close();
  if (code) html += '</pre>';
  return html;
}

// ---------- Kompression (für Teilen-Links) ----------
async function compressToB64(str) {
  if (!window.CompressionStream) return 'r' + btoa(unescape(encodeURIComponent(str)));
  const cs = new Blob([str]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = new Uint8Array(await new Response(cs).arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return 'z' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function decompressB64(s) {
  if (s[0] === 'r') return decodeURIComponent(escape(atob(s.slice(1))));
  const b64 = s.slice(1).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const buf = Uint8Array.from(bin, c => c.charCodeAt(0));
  const ds = new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return await new Response(ds).text();
}

// ---------- Bilder verkleinern ----------
function loadImageFile(file, maxDim = 900) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const img = new Image();
      img.onerror = rej;
      img.onload = () => {
        let { width: w, height: hh } = img;
        const s = Math.min(1, maxDim / Math.max(w, hh));
        const cw = Math.max(1, Math.round(w * s)), ch = Math.max(1, Math.round(hh * s));
        const c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, cw, ch);
        const isPng = /png|gif|svg|webp/.test(file.type);
        let data = c.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.86);
        if (isPng && data.length > 350000) data = c.toDataURL('image/jpeg', 0.86);
        res({ src: data, nw: cw, nh: ch });
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

// Plattformneutral: Taste als Text
const kbd = s => s.replace(/Mod/g, MOD);
