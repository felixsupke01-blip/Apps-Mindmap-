// ===================== Import & Export =====================
function toIndentedText(n, depth = 0, opt = {}) {
  let s = '\t'.repeat(depth) + (n.task ? (n.task === 'done' ? '[x] ' : '[ ] ') : '') + (n.text || '').replace(/\n/g, ' ');
  if (opt.notes && n.note) s += '\n' + n.note.split('\n').map(l => '\t'.repeat(depth + 1) + '> ' + l).join('\n');
  return [s, ...n.children.map(c => toIndentedText(c, depth + 1, opt))].join('\n');
}

function nodeMdLine(n) {
  let t = (n.text || '').replace(/\n/g, ' ');
  if (n.link && !n.link.startsWith('node:')) t = `[${t || n.link}](${n.link})`;
  if (n.icons?.length) t = n.icons.join('') + ' ' + t;
  if (n.priority) t += ` (P${n.priority})`;
  if (n.progress != null) t += ` [${n.progress}%]`;
  if (n.due) t += ` 📅 ${fmtDue(n.due)}`;
  if (n.assignee) t += ` @${n.assignee}`;
  if (n.tags?.length) t += ' ' + n.tags.map(x => '#' + x.replace(/\s+/g, '_')).join(' ');
  return t;
}
function toMarkdown(map = S.map) {
  const out = [];
  const visit = (n, d) => {
    if (d === 0) out.push(`# ${nodeMdLine(n)}`, '');
    else if (d === 1) out.push(`## ${nodeMdLine(n)}`, '');
    else out.push(`${'  '.repeat(d - 2)}- ${n.task ? (n.task === 'done' ? '[x] ' : '[ ] ') : ''}${nodeMdLine(n)}`);
    if (n.note) { const ind = d >= 2 ? '  '.repeat(d - 1) : ''; out.push(...n.note.split('\n').map(l => ind + '> ' + l)); if (d < 2) out.push(''); }
    n.children.forEach(c => visit(c, d + 1));
    if (d === 1 && n.children.length) out.push('');
  };
  visit(map.root, 0);
  if (map.floats.length) { out.push('', '## Freie Themen', ''); map.floats.forEach(f => visit(f, 2)); }
  if (map.relations.length) {
    out.push('', '## Beziehungen', '');
    map.relations.forEach(r => out.push(`- ${getNode(r.from)?.text || '?'} → ${getNode(r.to)?.text || '?'}${r.label ? ` (${r.label})` : ''}`));
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
const xmlEsc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\n/g, '&#10;');
function toOPML(map = S.map) {
  const visit = (n, d) => `${'  '.repeat(d)}<outline text="${xmlEsc(n.text)}"${n.note ? ` _note="${xmlEsc(n.note)}"` : ''}${n.link && !n.link.startsWith('node:') ? ` url="${xmlEsc(n.link)}"` : ''}${n.task === 'done' ? ' _status="checked"' : ''}${n.children.length ? `>\n${n.children.map(c => visit(c, d + 1)).join('\n')}\n${'  '.repeat(d)}</outline>` : '/>'}`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n<head><title>${xmlEsc(map.title)}</title><dateCreated>${new Date(map.created).toUTCString()}</dateCreated></head>\n<body>\n${visit(map.root, 1)}\n${map.floats.map(f => visit(f, 1)).join('\n')}\n</body>\n</opml>\n`;
}
const FM_ICONS = { '💡': 'idea', '✅': 'button_ok', '❌': 'button_cancel', '❓': 'help', '⚠️': 'messagebox_warning', '⛔': 'stop', '⭐': 'bookmark', '❗': 'yes', '❤️': 'love', '🏠': 'gohome', '📅': 'calendar', '💰': 'list', '🚀': 'launch' };
function toFreeMind(map = S.map) {
  const L = S.L;
  const visit = (n, d, isRootChild) => {
    const st = n.style || {}, it = L?.items.get(n.id);
    let a = ` TEXT="${xmlEsc(n.text)}" ID="ID_${n.id}"`;
    if (isRootChild) a += ` POSITION="${it?.side || n.side || 'right'}"`;
    if (n.collapsed) a += ' FOLDED="true"';
    if (n.link && !n.link.startsWith('node:')) a += ` LINK="${xmlEsc(n.link)}"`;
    if (st.color) a += ` COLOR="${st.color}"`;
    if (st.fill && st.fill !== 'none') a += ` BACKGROUND_COLOR="${st.fill}"`;
    let inner = '';
    (n.icons || []).forEach(i => { if (FM_ICONS[i]) inner += `<icon BUILTIN="${FM_ICONS[i]}"/>`; });
    if (n.priority) inner += `<icon BUILTIN="full-${n.priority}"/>`;
    if (n.task === 'done') inner += '<icon BUILTIN="button_ok"/>';
    if (n.note) inner += `<richcontent TYPE="NOTE"><html><head/><body>${n.note.split('\n').map(l => `<p>${xmlEsc(l)}</p>`).join('')}</body></html></richcontent>`;
    for (const r of map.relations.filter(r => r.from === n.id)) inner += `<arrowlink DESTINATION="ID_${r.to}" ENDARROW="Default" STARTARROW="None"/>`;
    inner += n.children.map(c => visit(c, d + 1, d === 0)).join('');
    return `<node${a}>${inner}</node>`;
  };
  return `<map version="1.0.1">\n${visit(map.root, 0, false)}\n</map>\n`;
}
function toMermaid(map = S.map) {
  const clean = s => (s || '…').replace(/\n/g, ' ').replace(/[()[\]{}]/g, m => ({ '(': '❨', ')': '❩', '[': '⟦', ']': '⟧', '{': '❴', '}': '❵' }[m]));
  const out = ['mindmap', `  root((${clean(map.root.text)}))`];
  const visit = (n, d) => { out.push('  '.repeat(d + 1) + clean(n.text)); n.children.forEach(c => visit(c, d + 1)); };
  map.root.children.forEach(c => visit(c, 1));
  return out.join('\n') + '\n';
}
function toCSV(map = S.map) {
  const rows = [['Ebene', 'Pfad', 'Thema', 'Notiz', 'Link', 'Tags', 'Priorität', 'Fortschritt', 'Status', 'Fällig', 'Verantwortlich', 'Icons']];
  const q = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const visit = (n, d, path) => {
    const p = [...path, n.text.replace(/\n/g, ' ')];
    rows.push([d, p.join(' > '), n.text, n.note || '', n.link || '', (n.tags || []).join(', '), n.priority || '', n.progress ?? '', n.task === 'done' ? 'erledigt' : n.task === 'todo' ? 'offen' : '', n.due || '', n.assignee || '', (n.icons || []).join(' ')]);
    n.children.forEach(c => visit(c, d + 1, p));
  };
  visit(map.root, 0, []);
  map.floats.forEach(f => visit(f, 1, ['(frei)']));
  return '﻿' + rows.map(r => r.map(q).join(';')).join('\r\n');
}
function toHTMLDoc(map = S.map) {
  const { svg } = buildExportSVG({ pad: 30 });
  const visit = n => {
    const meta = [n.task ? (n.task === 'done' ? '☑' : '☐') : '', n.priority ? `<span class="p">P${n.priority}</span>` : '', n.progress != null ? `<span class="m">${n.progress}%</span>` : '', n.due ? `<span class="m">📅 ${fmtDue(n.due)}</span>` : '', (n.tags || []).map(t => `<span class="t">#${esc(t)}</span>`).join(' ')].filter(Boolean).join(' ');
    const title = (n.icons || []).join('') + ' ' + (n.link && !n.link.startsWith('node:') ? `<a href="${esc(n.link)}">${esc(n.text)}</a>` : esc(n.text));
    const note = n.note ? `<div class="note">${md(n.note)}</div>` : '';
    if (!n.children.length) return `<li><span>${title}</span> ${meta}${note}</li>`;
    return `<li><details open><summary>${title} ${meta}</summary>${note}<ul>${n.children.map(visit).join('')}</ul></details></li>`;
  };
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(map.title)}</title><style>body{font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;max-width:1100px;margin:2rem auto;padding:0 1rem;color:#1f2933;background:#fff}h1{font-size:1.8rem}.map{border:1px solid #e3e8ee;border-radius:12px;overflow:auto;max-height:80vh;margin:1rem 0 2rem}.map svg{display:block;max-width:100%;height:auto}ul{list-style:none;padding-left:1.3rem;border-left:2px solid #e3e8ee}li{margin:.25rem 0}summary{cursor:pointer;font-weight:600}.note{color:#52606d;font-size:.92rem;margin:.2rem 0 .4rem 1rem;padding-left:.6rem;border-left:3px solid #cbd2d9}.p{background:#e03131;color:#fff;border-radius:4px;padding:0 5px;font-size:.75rem}.m,.t{color:#52606d;font-size:.85rem}.t{color:#1971c2}footer{color:#9aa5b1;font-size:.8rem;margin-top:3rem}</style></head><body><h1>${esc(map.title)}</h1><div class="map">${svg}</div><h2>Gliederung</h2><ul style="border:0;padding:0">${visit(map.root)}</ul>${map.floats.length ? `<h3>Freie Themen</h3><ul>${map.floats.map(visit).join('')}</ul>` : ''}<footer>Erstellt mit ${APP} · ${fmtDate(Date.now())}</footer></body></html>`;
}
function toJSON(map = S.map) { return JSON.stringify({ format: 'gedankenwerk', version: 1, exported: new Date().toISOString(), map }, null, 1); }

// ---------- Rasterisieren ----------
async function rasterize(opt = {}) {
  const { svg, w, h: hh } = buildExportSVG({ transparent: opt.transparent, expandAll: opt.expandAll });
  let s = opt.scale || 2;
  s = Math.min(s, 14000 / w, 14000 / hh, Math.sqrt(80e6 / (w * hh)));
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(hh * s));
  const ctx = c.getContext('2d');
  if (opt.white) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const canvasBlob = (c, type = 'image/png', q = 0.92) => new Promise(res => c.toBlob(res, type, q));

// Minimaler PDF-Generator mit eingebettetem JPEG
async function makePDF(opt = {}) {
  const c = await rasterize({ scale: opt.scale || 2.5, expandAll: opt.expandAll, white: true });
  const blob = await canvasBlob(c, 'image/jpeg', 0.92);
  const jpg = new Uint8Array(await blob.arrayBuffer());
  const iw = c.width, ih = c.height;
  const sizes = { a4l: [841.89, 595.28], a4p: [595.28, 841.89], a3l: [1190.55, 841.89], a3p: [841.89, 1190.55] };
  let pw, ph;
  if (opt.page && sizes[opt.page]) [pw, ph] = sizes[opt.page];
  else if (opt.page === 'auto-a4') [pw, ph] = iw >= ih ? sizes.a4l : sizes.a4p;
  else { const k = Math.min(1, 1600 / Math.max(iw, ih) * 1.0) * 0.75 * 1.6; pw = Math.max(200, iw * k / 2); ph = Math.max(150, ih * k / 2); }
  const m = 24, sc = Math.min((pw - m * 2) / iw, (ph - m * 2) / ih);
  const dw = iw * sc, dh = ih * sc, dx = (pw - dw) / 2, dy = (ph - dh) / 2;
  const enc = new TextEncoder();
  const parts = []; const offsets = []; let len = 0;
  const push = p => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); len += b.length; };
  const obj = (n, body) => { offsets[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  const utf16 = s => '<FEFF' + [...s].map(ch => { const cp = ch.codePointAt(0); if (cp > 0xffff) { const v = cp - 0x10000; return ((0xd800 + (v >> 10)).toString(16) + (0xdc00 + (v & 0x3ff)).toString(16)).toUpperCase().padStart(8, '0'); } return cp.toString(16).toUpperCase().padStart(4, '0'); }).join('') + '>';
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => { push(`<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push('\nendstream'); });
  const content = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im0 Do Q`;
  obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  obj(6, () => push(`<< /Title ${utf16(S.map.title)} /Creator ${utf16(APP)} /Producer ${utf16(APP)} >>`));
  const xref = len;
  push(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

// ---------- Datei speichern ----------
const safeName = s => (s || 'mindmap').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'mindmap';
async function saveFile(filename, data, mime = 'text/plain') {
  if (DESK) {
    try {
      const payload = data instanceof Blob ? new Uint8Array(await data.arrayBuffer()) : String(data);
      const where = await DESK.saveFile(filename, payload);
      if (where) toast('Gespeichert: ' + where, 'info', 4000);
      return !!where;
    } catch (e) { toast('Speichern fehlgeschlagen: ' + (e.message || e), 'warn', 5000); return false; }
  }
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime + ';charset=utf-8' });
  if (S.caps.downloads) {
    try { await S.caps.downloads.save({ filename, data: blob }); toast('Datei gespeichert: ' + filename); return true; }
    catch (e) {
      if (e?.code === 'declined') return false;
      if (e?.code === 'rate_limited') { toast('Bitte einen Moment warten und erneut versuchen.', 'warn'); return false; }
      return fallbackSave(filename, blob, typeof data === 'string' ? data : null, e?.code);
    }
  }
  if (S.caps.inArtifact && window.top !== window) return fallbackSave(filename, blob, typeof data === 'string' ? data : null);
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Download gestartet: ' + filename);
  return true;
}
function fallbackSave(filename, blob, text, code) {
  const body = h('div', { class: 'form' });
  if (text != null) {
    const ta = h('textarea', { class: 'inp mono', rows: 12, readonly: true, id: 'fallback-text' }); ta.value = text;
    body.append(h('p', {}, code === 'rejected_extension' ? `Dateien vom Typ „${filename.split('.').pop()}“ können hier nicht direkt gespeichert werden. Kopiere den Inhalt oder speichere ihn als .txt.` : 'Direktes Speichern ist in dieser Ansicht nicht möglich. Kopiere den Inhalt:'), ta);
    openDialog({ title: filename, body, wide: true, actions: [
      { label: 'Als .txt speichern', action: () => { if (S.caps.downloads) S.caps.downloads.save({ filename: filename.replace(/\.[^.]+$/, '') + '.txt', data: text }).then(() => toast('Gespeichert'), () => { }); return true; } },
      { label: 'Kopieren', primary: true, action: () => { copyText(text); } }] });
  } else if (/^image\//.test(blob.type)) {
    const url = URL.createObjectURL(blob);
    body.append(h('p', {}, 'Direktes Speichern ist hier nicht möglich. Rechtsklick (oder lange drücken) auf das Bild → „Bild speichern unter…“.'), h('img', { src: url, class: 'export-prev', alt: 'Exportiertes Bild' }));
    openDialog({ title: filename, body, wide: true, actions: [{ label: 'Schließen', primary: true }] });
  } else toast('Speichern ist in dieser Ansicht nicht möglich.', 'warn');
  return false;
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('In die Zwischenablage kopiert'); }
  catch {
    const ta = h('textarea', { style: { position: 'fixed', opacity: 0 } }); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('In die Zwischenablage kopiert'); } catch { toast('Kopieren nicht möglich', 'warn'); }
    ta.remove();
  }
}

async function exportAs(fmt, opt = {}) {
  const name = safeName(S.map.title);
  try {
    switch (fmt) {
      case 'png': { const c = await rasterize(opt); return saveFile(name + '.png', await canvasBlob(c)); }
      case 'jpg': { const c = await rasterize({ ...opt, white: true }); return saveFile(name + '.jpg', await canvasBlob(c, 'image/jpeg', 0.92)); }
      case 'svg': return saveFile(name + '.svg', buildExportSVG({ transparent: opt.transparent, expandAll: opt.expandAll }).svg, 'image/svg+xml');
      case 'pdf': return saveFile(name + '.pdf', await makePDF(opt));
      case 'json': return saveFile(name + '.json', toJSON(), 'application/json');
      case 'md': return saveFile(name + '.md', toMarkdown(), 'text/markdown');
      case 'txt': return saveFile(name + '.txt', toIndentedText(S.map.root, 0, { notes: true }), 'text/plain');
      case 'opml': return saveFile(name + '.opml', toOPML(), 'text/x-opml');
      case 'mm': return saveFile(name + '.mm', toFreeMind(), 'application/x-freemind');
      case 'mmd': return saveFile(name + '.md', '```mermaid\n' + toMermaid() + '```\n', 'text/markdown');
      case 'csv': return saveFile(name + '.csv', toCSV(), 'text/csv');
      case 'html': return saveFile(name + '.html', toHTMLDoc(), 'text/html');
    }
  } catch (e) { console.error(e); toast('Export fehlgeschlagen: ' + (e.message || e), 'warn', 5000); }
}
async function copyAsImage() {
  try {
    const c = await rasterize({ scale: 2 });
    const blob = await canvasBlob(c);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('Bild in die Zwischenablage kopiert');
  } catch { toast('Bild kopieren wird hier nicht unterstützt – nutze den PNG-Export.', 'warn'); }
}

function openExport() {
  const opt = { scale: 2, transparent: false, expandAll: false, page: 'auto-a4' };
  const body = h('div', { class: 'export' });
  const cards = [
    ['png', 'PNG-Bild', 'Hochauflösendes Bild für Präsentationen & Chats', 'image'],
    ['pdf', 'PDF', 'Zum Drucken und Versenden', 'print'],
    ['svg', 'SVG-Vektor', 'Verlustfrei skalierbar, editierbar', 'brush'],
    ['jpg', 'JPEG', 'Kleine Bilddatei mit weißem Hintergrund', 'image'],
    ['html', 'HTML-Seite', 'Bild + aufklappbare Gliederung in einer Datei', 'book'],
    ['md', 'Markdown', 'Überschriften & Listen für Notiz-Apps', 'type'],
    ['txt', 'Text (Einrückung)', 'Einfache Gliederung mit Tabs', 'outline'],
    ['opml', 'OPML', 'Für Outliner wie Workflowy, OmniOutliner', 'outline'],
    ['mm', 'FreeMind / Freeplane', 'Austausch mit anderen Mindmap-Programmen', 'branch'],
    ['mmd', 'Mermaid', 'Mindmap-Code für GitHub, Notion & Co.', 'template'],
    ['csv', 'CSV / Excel', 'Tabelle mit Pfad, Notizen, Aufgaben', 'stats'],
    ['json', `${APP}-Datei`, 'Vollständige Sicherung zum späteren Öffnen', 'download'],
  ];
  const textFmt = { md: toMarkdown, txt: () => toIndentedText(S.map.root, 0, { notes: true }), opml: toOPML, mm: toFreeMind, mmd: toMermaid, csv: toCSV, json: toJSON, svg: () => buildExportSVG(opt).svg };
  const grid = h('div', { class: 'export-grid' });
  cards.forEach(([k, t, d, ic]) => {
    if (isSimple() && !['png', 'pdf', 'json', 'md'].includes(k)) return;
    const card = h('div', { class: 'exp-card' },
      h('div', { class: 'exp-ic', html: icon(ic, 22) }),
      h('div', { class: 'exp-t' }, h('b', {}, t), h('span', {}, d)),
      h('div', { class: 'exp-a' },
        textFmt[k] ? h('button', { class: 'btn sm ghost', type: 'button', title: 'In die Zwischenablage kopieren', onclick: () => copyText(textFmt[k]()), html: icon('copy', 15) }) : null,
        h('button', { class: 'btn sm primary', type: 'button', onclick: () => exportAs(k, opt), html: icon('download', 15) + 'Speichern' })));
    grid.appendChild(card);
  });
  const opts = h('div', { class: 'export-opts' },
    field('Bildauflösung', seg({ 1: '1×', 2: '2×', 3: '3×', 4: '4×' }, '2', v => { opt.scale = +v; $$('.export-opts .seg')[0].querySelectorAll('.seg-b').forEach(b => b.classList.toggle('on', b.textContent === v + '×')); })),
    field('PDF-Seite', selectEl('exp-page', { 'auto-a4': 'A4 (automatisch)', a4l: 'A4 quer', a4p: 'A4 hoch', a3l: 'A3 quer', a3p: 'A3 hoch', fit: 'Passend zur Karte' }, opt.page, v => { opt.page = v; })),
    toggle('exp-transp', 'Transparenter Hintergrund (PNG/SVG)', false, v => { opt.transparent = v; }),
    toggle('exp-expand', 'Eingeklappte Zweige mit exportieren', false, v => { opt.expandAll = v; }),
    h('button', { class: 'btn sm', type: 'button', onclick: copyAsImage, html: icon('copy', 15) + 'Als Bild kopieren' }),
    !S.caps.inArtifact ? h('button', { class: 'btn sm', type: 'button', onclick: printMap, html: icon('print', 15) + 'Drucken' }) : null);
  body.append(opts, grid);
  openDialog({ title: 'Exportieren', body, wide: true, icon: 'download' });
}

function printMap() {
  const { svg } = buildExportSVG({ pad: 20 });
  let pa = $('#print-area');
  if (!pa) { pa = h('div', { id: 'print-area' }); document.body.appendChild(pa); }
  pa.innerHTML = `<h1>${esc(S.map.title)}</h1>` + svg;
  setTimeout(() => { try { window.print(); } catch { toast('Drucken ist hier nicht verfügbar – exportiere als PDF.', 'warn'); } }, 50);
}

// ---------- Import ----------
function parseOutline(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const roots = [], stack = [];
  let firstLineMermaid = /^\s*mindmap\s*$/i.test(lines[0] || '');
  for (let raw of lines) {
    if (!raw.trim()) continue;
    if (firstLineMermaid && /^\s*mindmap\s*$/i.test(raw)) continue;
    if (/^\s*(```|---\s*$)/.test(raw)) continue;
    const exp = raw.replace(/\t/g, '    ');
    const indent = exp.match(/^ */)[0].length;
    let s = exp.trim(), level, node = {};
    const hm = s.match(/^(#{1,6})\s+(.*)$/);
    if (/^>\s?/.test(s) && stack.length) { const last = stack[stack.length - 1].node; last.note = (last.note ? last.note + '\n' : '') + s.replace(/^>\s?/, ''); continue; }
    if (hm) { level = hm[1].length; s = hm[2]; }
    else { level = 10 + indent; s = s.replace(/^([-*+•◦▪–]|\d+[.)])\s+/, ''); }
    const tm = s.match(/^\[( |x|X)\]\s+(.*)$/);
    if (tm) { node.task = tm[1].trim() ? 'done' : 'todo'; s = tm[2]; }
    if (firstLineMermaid) s = s.replace(/^[\w-]*\s*(\(\(|\(|\[\[|\[|\{\{|\)\)|\))\s*(.*?)\s*(\)\)|\)|\]\]|\]|\}\}|\(\()?\s*$/, '$2').replace(/^::icon\(.*\)$/, '');
    const lm = s.match(/^\[([^\]]+)\]\((https?:[^)]+)\)(.*)$/);
    if (lm) { node.link = lm[2]; s = lm[1] + lm[3]; }
    const tags = [...s.matchAll(/(?:^|\s)#([\p{L}\p{N}_-]+)/gu)].map(m => m[1]);
    if (tags.length && !hm) { node.tags = tags; s = s.replace(/(?:^|\s)#[\p{L}\p{N}_-]+/gu, '').trim(); }
    const pm = s.match(/\s\(P([1-9])\)/);
    if (pm) { node.priority = +pm[1]; s = s.replace(pm[0], ''); }
    s = s.replace(/\*\*(.+?)\*\*/g, '$1').trim();
    if (!s && !node.task) continue;
    const n = { ...node, id: uid(), text: s, children: [] };
    while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
    if (stack.length) stack[stack.length - 1].node.children.push(n); else roots.push(n);
    stack.push({ level, node: n });
  }
  return roots;
}
function parseOPML(xml) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('Ungültiges OPML');
  const title = doc.querySelector('head > title')?.textContent || '';
  const conv = el => {
    const n = { id: uid(), text: el.getAttribute('text') || el.getAttribute('title') || '', children: [] };
    const note = el.getAttribute('_note'); if (note) n.note = note;
    const url = el.getAttribute('url') || el.getAttribute('htmlUrl'); if (url) n.link = url;
    if (el.getAttribute('_status') === 'checked') n.task = 'done';
    n.children = [...el.children].filter(c => c.tagName === 'outline').map(conv);
    return n;
  };
  const body = doc.querySelector('body');
  return { title, nodes: [...(body?.children || [])].filter(c => c.tagName === 'outline').map(conv) };
}
const FM_REV = Object.fromEntries(Object.entries(FM_ICONS).map(([e, n]) => [n, e]));
function parseFreeMind(xml) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('Ungültige FreeMind-Datei');
  const idMap = new Map(), rels = [];
  const conv = el => {
    let text = el.getAttribute('TEXT');
    const rc = [...el.children].filter(c => c.tagName === 'richcontent');
    if (text == null) { const nodeRc = rc.find(r => (r.getAttribute('TYPE') || 'NODE') === 'NODE'); text = nodeRc ? nodeRc.textContent.trim() : ''; }
    const n = { id: uid(), text: text || '', children: [] };
    if (el.getAttribute('ID')) idMap.set(el.getAttribute('ID'), n.id);
    const noteRc = rc.find(r => r.getAttribute('TYPE') === 'NOTE' || r.getAttribute('TYPE') === 'DETAILS');
    if (noteRc) { const ps = [...noteRc.querySelectorAll('p')]; n.note = (ps.length ? ps.map(p => p.textContent.trim()).join('\n') : noteRc.textContent.trim()); }
    if (el.getAttribute('LINK')) n.link = el.getAttribute('LINK');
    if (el.getAttribute('FOLDED') === 'true') n.collapsed = true;
    const pos = el.getAttribute('POSITION'); if (pos) n.side = pos;
    const col = el.getAttribute('COLOR'), bg = el.getAttribute('BACKGROUND_COLOR');
    if (col || bg) { n.style = {}; if (col) n.style.color = col; if (bg) n.style.fill = bg; }
    for (const ic of [...el.children].filter(c => c.tagName === 'icon')) {
      const b = ic.getAttribute('BUILTIN') || '';
      const pm = b.match(/^full-(\d)$/);
      if (pm) n.priority = +pm[1];
      else if (b === 'button_ok') n.task = 'done';
      else if (FM_REV[b]) (n.icons ||= []).push(FM_REV[b]);
    }
    for (const al of [...el.children].filter(c => c.tagName === 'arrowlink')) rels.push([n.id, al.getAttribute('DESTINATION')]);
    n.children = [...el.children].filter(c => c.tagName === 'node').map(conv);
    return n;
  };
  const top = doc.querySelector('map > node');
  if (!top) throw new Error('Keine Knoten gefunden');
  const root = conv(top);
  const relations = rels.filter(([, d]) => idMap.has(d)).map(([f, d]) => ({ id: uid(), from: f, to: idMap.get(d), label: '', c1: [60, -60], c2: [-60, -60], arrow: 'end' }));
  return { root, relations };
}

function mapFromNodes(nodes, title) {
  const m = newMap(title || 'Importierte Mindmap');
  if (nodes.length === 1) { m.root = nodes[0]; if (!title) m.title = (nodes[0].text || 'Importierte Mindmap').slice(0, 80); }
  else { m.root = newNode(title || 'Import'); m.root.children = nodes; }
  delete m.root.side;
  return m;
}
async function importFile(file, mode = 'new') {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/')) return addImageFile(file);
  const text = await file.text();
  try {
    let map = null, nodes = null, title = file.name.replace(/\.[^.]+$/, '');
    if (name.endsWith('.json') || /^\s*\{/.test(text)) {
      const d = JSON.parse(text);
      const m = d.map || d;
      if (!m.root) throw new Error('Keine Mindmap-Daten gefunden');
      map = { ...newMap(), ...m, id: uid(), floats: m.floats || [], relations: m.relations || [], settings: { ...defaultSettings(), ...(m.settings || {}) } };
    } else if (name.endsWith('.opml') || /<opml/i.test(text)) { const r = parseOPML(text); nodes = r.nodes; title = r.title || title; }
    else if (name.endsWith('.mm') || /<map[\s>]/i.test(text)) { const r = parseFreeMind(text); map = newMap(r.root.text || title); map.root = r.root; map.relations = r.relations; }
    else nodes = parseOutline(text);
    if (mode === 'insert' && (nodes || map)) {
      const ns = nodes || [map.root];
      pasteNodes({ nodes: ns, rels: map?.relations || [] }, S.primary || S.map.root.id);
      toast(`${countAll(ns)} Themen eingefügt`);
      return;
    }
    if (!map) { if (!nodes?.length) throw new Error('Keine Themen erkannt'); map = mapFromNodes(nodes, nodes.length === 1 ? null : title); }
    map.created = Date.now(); map.modified = Date.now();
    openMapObject(map, { fresh: true });
    toast(`„${map.title}“ importiert`);
  } catch (e) { console.error(e); toast('Import fehlgeschlagen: ' + (e.message || 'Unbekanntes Format'), 'warn', 5000); }
}

function openImport() {
  const body = h('div', { class: 'import' });
  let mode = 'new';
  const modeSeg = seg({ new: 'Als neue Mindmap', insert: 'Unter ausgewähltem Thema' }, 'new', v => { mode = v; $$('.seg-b', modeSeg).forEach(b => b.classList.toggle('on', b.textContent.startsWith(v === 'new' ? 'Als' : 'Unter'))); });
  const drop = h('div', { class: 'dropzone', tabindex: 0, role: 'button', html: `${icon('upload', 28)}<b>Datei hierher ziehen oder klicken</b><span>JSON (${APP}), Markdown, Text, OPML, FreeMind/Freeplane (.mm), Mermaid</span>` });
  const choose = async () => { const fs = await pickFile('.json,.md,.markdown,.txt,.opml,.xml,.mm,.mmd,text/plain'); if (fs[0]) { d.close(); importFile(fs[0], mode); } };
  drop.addEventListener('click', choose);
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') choose(); });
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); const f = e.dataTransfer.files[0]; if (f) { d.close(); importFile(f, mode); } });
  const ta = h('textarea', { class: 'inp mono', id: 'import-text', rows: 9, placeholder: 'Projekt\n\tZiele\n\t\tUmsatz steigern\n\tTeam\n\nOder Markdown:\n# Projekt\n## Ziele\n- Umsatz steigern' });
  body.append(field('Ziel', modeSeg), drop, h('div', { class: 'or' }, 'oder Text einfügen'), ta);
  const d = openDialog({ title: 'Importieren', body, wide: true, icon: 'upload', actions: [{ label: 'Abbrechen' }, { label: 'Text importieren', primary: true, action: () => {
    const t = ta.value.trim(); if (!t) { toast('Bitte Text eingeben'); return false; }
    const nodes = parseOutline(t);
    if (!nodes.length) { toast('Keine Themen erkannt'); return false; }
    if (mode === 'insert') pasteNodes({ nodes, rels: [] }, S.primary || S.map.root.id);
    else openMapObject(mapFromNodes(nodes), { fresh: true });
  } }] });
}

// Teilen
async function openShare() {
  const body = h('div', { class: 'form' });
  if (!S.caps.inArtifact && !DESK) {
    const m = clone(S.map);
    let stripped = false;
    allNodes(m).forEach(n => { if (n.image) { delete n.image; stripped = true; } });
    const data = await compressToB64(JSON.stringify({ title: m.title, root: m.root, floats: m.floats, relations: m.relations, settings: m.settings }));
    const url = location.href.split('#')[0] + '#m=' + data;
    const inp = h('input', { class: 'inp', readonly: true, value: url, id: 'share-url' });
    body.append(h('p', {}, 'Dieser Link enthält die komplette Mindmap (komprimiert). Wer ihn öffnet, kann sie als Kopie importieren.'), inp,
      h('p', { class: 'muted small' }, `Länge: ${url.length.toLocaleString('de')} Zeichen${stripped ? ' · Bilder sind nicht enthalten' : ''}${url.length > 8000 ? ' · Sehr lang – manche Dienste kürzen solche Links.' : ''}`));
    openDialog({ title: 'Teilen', body, icon: 'share', actions: [{ label: 'Schließen' }, { label: 'Link kopieren', primary: true, action: () => { copyText(url); } }] });
  } else {
    body.append(h('p', {}, 'So gibst du diese Mindmap weiter:'),
      h('ul', { class: 'list' },
        h('li', {}, h('b', {}, 'Als Datei: '), `Exportiere eine ${APP}-Datei (.json) – andere öffnen sie über „Importieren“.`),
        h('li', {}, h('b', {}, 'Als Bild/PDF: '), 'Für Präsentationen, E-Mails und Chats.'),
        h('li', {}, h('b', {}, 'Als Text: '), 'Gliederung kopieren und in Dokumente oder Notiz-Apps einfügen.')));
    openDialog({ title: 'Teilen', body, icon: 'share', actions: [
      { label: 'Gliederung kopieren', action: () => { copyText(toMarkdown()); } },
      { label: 'Exportieren…', primary: true, action: () => { setTimeout(openExport, 50); } }] });
  }
}
async function checkShareHash() {
  const m = location.hash.match(/^#m=(.+)$/);
  if (!m) return;
  try {
    const d = JSON.parse(await decompressB64(m[1]));
    history.replaceState(null, '', location.href.split('#')[0]);
    const ok = await confirmDialog('Geteilte Mindmap öffnen', `Möchtest du „${d.title}“ als Kopie in deiner Bibliothek öffnen?`, 'Öffnen');
    if (ok) openMapObject({ ...newMap(d.title), ...d, id: uid(), created: Date.now(), modified: Date.now() }, { fresh: true });
  } catch (e) { toast('Der geteilte Link ist ungültig oder beschädigt.', 'warn'); }
}
