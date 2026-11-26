// ===================== Oberfläche: Icons, Menüs, Dialoge, Seitenleisten =====================
const IC = {
  child: 'M3 8h7v8H3zM10 12h4M14 9h7v6h-7z', sibling: 'M6 3h9v6H6zM6 15h9v6H6zM10.5 9v6', float: 'M4 8h10v8H4zM19 4v6M16 7h6',
  relation: 'M4 19C5 10 10 6 19 6M15 2.5L19 6l-4 3.5', boundary: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z',
  note: ICON_PATHS.note, link: ICON_PATHS.link, image: 'M3 5h18v14H3zM3 16l5-5 5 5M14 14l2-2 5 5M15.5 8.5h.01',
  smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01', task: 'M4 4h16v16H4zM8 12l3 3 5-6',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5', focus: 'M12 2v4M12 18v4M2 12h4M18 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', outline: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  panel: 'M3 4h18v16H3zM15 4v16', play: 'M7 4l13 8-13 8z', moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  maximize: 'M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5', zin: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5M8 11h6M11 8v6',
  zout: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5M8 11h6', fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16', upload: 'M12 21V9M7 14l5-5 5 5M4 3h16',
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  fileplus: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M12 12v6M9 15h6',
  sparkles: 'M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', layout: 'M3 3h18v18H3zM3 9h18M9 21V9',
  palette: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H16a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 21zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01',
  menu: 'M4 6h16M4 12h16M4 18h16', x: 'M6 6l12 12M18 6L6 18', chev: 'M9 6l6 6-6 6', check: 'M5 12l5 5 9-11',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z', history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 3',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  stats: 'M4 20V10M10 20V4M16 20v-7M22 20H2', zen: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  template: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z', keyboard: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10',
  tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01', calendar: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18',
  print: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
  sort: 'M3 6h13M3 12h9M3 18h5M17 8v12M14 17l3 3 3-3', collapse: 'M4 12h16M8 8l4 4 4-4', expand: 'M4 12h16M8 16l4-4 4 4',
  bulb: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z', cloud: 'M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 1 0 6 16.9 3.5 3.5 0 0 0 7 19z',
  filter: 'M3 4h18l-7 8v6l-4 2v-8z', parent: 'M14 8h7v8h-7zM10 12H6M3 9h3v6H3z', branch: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9',
  type: 'M4 7V4h16v3M9 20h6M12 4v16', brush: 'M9.1 14.9l-5.2 5.2M20.6 3.4a2 2 0 0 0-2.8 0L9 12.2l2.8 2.8 8.8-8.8a2 2 0 0 0 0-2.8z', reset: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  arrowRight: 'M5 12h14M13 6l6 6-6 6', arrowLeft: 'M19 12H5M11 6l-6 6 6 6', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
};
const icon = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n] || ''}"/></svg>`;
const iconEl = (n, s) => { const t = document.createElement('template'); t.innerHTML = icon(n, s); return t.content.firstChild; };

// ---------- Toasts, Hinweise, Tooltip ----------
function toast(msg, type = 'info', ms = 2600) {
  const el = h('div', { class: 'toast ' + type, role: 'status' }, msg);
  $('#toasts').appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, ms);
}
function showHint(t) { const el = $('#hint'); el.textContent = t; el.classList.add('on'); }
function hideHint() { $('#hint').classList.remove('on'); }
let ttTimer = 0;
function hoverTooltip(e) {
  const act = e.target.closest?.('[data-act]');
  const tt = $('#tooltip');
  if (!act || !e.target.closest('g.node')) { hideTooltip(); return; }
  const id = e.target.closest('g.node').dataset.id, n = getNode(id);
  if (!n) return;
  let html = '';
  const a = act.dataset.act;
  if (a === 'note' && n.note) html = `<div class="md">${md(n.note.slice(0, 1200))}</div>`;
  else if (a === 'link' && n.link) html = n.link.startsWith('node:') ? `→ Springe zu „${esc(getNode(n.link.slice(5))?.text || '?')}“` : `🔗 ${esc(n.link)}<br><small>Klicken zum Öffnen</small>`;
  else if (a === 'toggle') html = n.collapsed ? `${countNodes(n) - 1} ausgeblendete Unterthemen – klicken zum Ausklappen` : 'Einklappen';
  else if (a === 'task') html = n.task === 'done' ? 'Erledigt – klicken zum Zurücksetzen' : 'Offen – klicken zum Abhaken';
  else if (a === 'prog') html = `Fortschritt ${n.progress}% – klicken für +25%`;
  else if (a === 'prio') html = `Priorität ${n.priority} – klicken zum Ändern`;
  else if (a === 'tag') html = 'Klicken: alle Themen mit diesem Tag finden';
  if (!html) { hideTooltip(); return; }
  clearTimeout(ttTimer);
  ttTimer = setTimeout(() => {
    tt.innerHTML = html;
    const r = stageRect();
    tt.style.left = Math.min(e.clientX - r.left + 14, r.width - 300) + 'px';
    tt.style.top = (e.clientY - r.top + 16) + 'px';
    tt.classList.add('on');
  }, 250);
}
function hideTooltip() { clearTimeout(ttTimer); $('#tooltip')?.classList.remove('on'); }

// ---------- Menüs ----------
let menuStack = [];
function menuOpen() { return menuStack.length > 0; }
function hideMenus() { menuStack.forEach(m => m.remove()); menuStack = []; $$('.menubtn.open').forEach(b => b.classList.remove('open')); }
function showMenu(items, x, y, opt = {}) {
  if (!opt.sub) hideMenus();
  const m = h('div', { class: 'menu', role: 'menu' });
  // Im Modus „Simpel“ erweiterte Einträge ausblenden, doppelte Trennlinien entfernen
  const vis = items.filter(Boolean).filter(it => !it.hidden && !(isSimple() && it.adv) && !(!isSimple() && it.simple));
  items = vis.filter((it, i) => !it.sep || (i > 0 && i < vis.length - 1 && !vis[i - 1].sep));
  items.forEach(it => {
    if (it.sep) { m.appendChild(h('div', { class: 'menu-sep' })); return; }
    if (it.head) { m.appendChild(h('div', { class: 'menu-head' }, it.head)); return; }
    if (it.hidden) return;
    const b = h('button', { class: 'menu-item' + (it.danger ? ' danger' : '') + (it.checked ? ' checked' : ''), role: 'menuitem', disabled: !!it.disabled, type: 'button' });
    b.innerHTML = `<span class="mi-ic">${it.checked ? icon('check', 16) : it.swatch ? `<i class="sw" style="background:${it.swatch}"></i>` : it.emoji ? `<span class="em">${it.emoji}</span>` : it.icon ? icon(it.icon, 16) : ''}</span><span class="mi-l">${esc(it.label)}</span>${it.kbd ? `<kbd>${esc(kbd(it.kbd))}</kbd>` : ''}${it.sub ? `<span class="mi-sub">${icon('chev', 14)}</span>` : ''}`;
    if (it.sub) {
      const open = () => {
        const depth = menuStack.indexOf(m);
        menuStack.slice(depth + 1).forEach(x => x.remove());
        menuStack = menuStack.slice(0, depth + 1);
        const r = b.getBoundingClientRect();
        showMenu(typeof it.sub === 'function' ? it.sub() : it.sub, r.right - 4, r.top - 6, { sub: true, parentRect: r });
      };
      b.addEventListener('mouseenter', open);
      b.addEventListener('click', e => { e.stopPropagation(); open(); });
    } else {
      b.addEventListener('mouseenter', () => { const depth = menuStack.indexOf(m); menuStack.slice(depth + 1).forEach(x => x.remove()); menuStack = menuStack.slice(0, depth + 1); });
      b.addEventListener('click', e => { e.stopPropagation(); hideMenus(); it.action && it.action(); });
    }
    m.appendChild(b);
  });
  document.body.appendChild(m);
  menuStack.push(m);
  const r = m.getBoundingClientRect();
  let left = x, top = y;
  if (left + r.width > innerWidth - 8) left = opt.parentRect ? opt.parentRect.left - r.width + 4 : innerWidth - r.width - 8;
  if (top + r.height > innerHeight - 8) top = Math.max(8, innerHeight - r.height - 8);
  m.style.left = Math.max(8, left) + 'px'; m.style.top = top + 'px';
  if (!opt.sub) setTimeout(() => m.querySelector('.menu-item:not([disabled])')?.focus({ preventScroll: true }), 0);
  return m;
}
function menuKey(e) {
  const m = menuStack[menuStack.length - 1];
  const items = $$('.menu-item:not([disabled])', m);
  const i = items.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); if (menuStack.length > 1) { menuStack.pop().remove(); menuStack[menuStack.length - 1].querySelector('.menu-item')?.focus(); } else hideMenus(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  else if (e.key === 'ArrowRight' && document.activeElement?.querySelector('.mi-sub')) { e.preventDefault(); document.activeElement.click(); setTimeout(() => menuStack[menuStack.length - 1].querySelector('.menu-item')?.focus(), 0); }
  else if (e.key === 'ArrowLeft' && menuStack.length > 1) { e.preventDefault(); menuStack.pop().remove(); }
}

// ---------- Dialoge ----------
const dialogs = [];
function anyDialogOpen() { return dialogs.length > 0; }
function closeTopDialog() { const d = dialogs[dialogs.length - 1]; if (d) d.close(); }
function openDialog({ title, body, actions = [], wide = false, cls = '', onClose, icon: ic }) {
  hideMenus();
  if (S.editing) commitEdit();
  const back = h('div', { class: 'dlg-back' });
  const box = h('div', { class: 'dlg ' + (wide ? 'wide ' : '') + cls, role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const head = h('div', { class: 'dlg-head' }, h('h2', { html: (ic ? icon(ic, 20) : '') + esc(title) }), h('button', { class: 'icon-btn', 'aria-label': 'Schließen', html: icon('x'), onclick: () => close() }));
  const content = h('div', { class: 'dlg-body' });
  if (typeof body === 'string') content.innerHTML = body; else if (body) content.append(body);
  box.append(head, content);
  if (actions.length) {
    const foot = h('div', { class: 'dlg-foot' });
    actions.forEach(a => foot.appendChild(h('button', { class: 'btn ' + (a.primary ? 'primary' : '') + (a.danger ? ' danger' : ''), type: 'button', onclick: () => { const r = a.action && a.action(); if (r !== false) close(); } }, a.label)));
    box.appendChild(foot);
  }
  back.appendChild(box);
  back.addEventListener('pointerdown', e => { if (e.target === back) close(); });
  $('#dialogs').appendChild(back);
  let closed = false;
  const d = {
    el: box, body: content, close() {
      if (closed) return; closed = true;
      back.classList.remove('in');
      setTimeout(() => back.remove(), 160);
      dialogs.splice(dialogs.indexOf(d), 1);
      onClose && onClose();
      if (!dialogs.length) $('#stage').focus({ preventScroll: true });
    }
  };
  dialogs.push(d);
  requestAnimationFrame(() => back.classList.add('in'));
  setTimeout(() => (content.querySelector('[autofocus]') || content.querySelector('input,textarea,select') || box.querySelector('.btn.primary'))?.focus(), 30);
  const close = () => d.close();
  return d;
}
function promptDialog(title, label, value = '', opt = {}) {
  return new Promise(res => {
    let done = false;
    const inp = opt.multiline ? h('textarea', { class: 'inp', rows: 5, id: 'dlg-prompt' }) : h('input', { class: 'inp', type: 'text', id: 'dlg-prompt' });
    inp.value = value;
    const body = h('div', { class: 'form' }, h('label', { for: 'dlg-prompt' }, label), inp);
    const d = openDialog({ title, body, actions: [{ label: 'Abbrechen' }, { label: opt.ok || 'OK', primary: true, action: () => { done = true; res(inp.value); } }], onClose: () => { if (!done) res(null); } });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && (!opt.multiline || e.ctrlKey || e.metaKey)) { e.preventDefault(); done = true; res(inp.value); d.close(); } });
    setTimeout(() => { inp.focus(); inp.select(); }, 40);
  });
}
function confirmDialog(title, text, ok = 'OK', danger = false) {
  return new Promise(res => {
    let done = false;
    openDialog({ title, body: h('p', {}, text), actions: [{ label: 'Abbrechen' }, { label: ok, primary: !danger, danger, action: () => { done = true; res(true); } }], onClose: () => { if (!done) res(false); } });
  });
}

// ---------- Farbwahl ----------
const SWATCHES = ['#e03131', '#f76707', '#f59f00', '#fab005', '#2f9e44', '#37b24d', '#0c8599', '#1098ad', '#1971c2', '#4263eb', '#6741d9', '#9c36b5', '#c2255c', '#e64980', '#868e96', '#495057', '#212529', '#ffffff', '#fff3bf', '#d3f9d8', '#d0ebff', '#e5dbff', '#ffe3e3', '#f1f3f5'];
function colorRow(current, onPick, opt = {}) {
  const wrap = h('div', { class: 'swatches' });
  if (opt.def !== false) wrap.appendChild(h('button', { class: 'sw-btn def' + (!current ? ' on' : ''), type: 'button', title: 'Standard (Theme)', 'aria-label': 'Standardfarbe', onclick: () => onPick(null) }, 'A'));
  if (opt.none) wrap.appendChild(h('button', { class: 'sw-btn none' + (current === 'none' ? ' on' : ''), type: 'button', title: 'Keine', 'aria-label': 'Keine Farbe', onclick: () => onPick('none') }));
  const cols = [...new Set([...(S.prefs.recentColors || []).slice(0, 6), ...SWATCHES])];
  cols.forEach(c => wrap.appendChild(h('button', { class: 'sw-btn' + (current && current.toLowerCase() === c ? ' on' : ''), type: 'button', title: c, 'aria-label': 'Farbe ' + c, style: { background: c }, onclick: () => onPick(c) })));
  const ci = h('input', { type: 'color', class: 'sw-custom', title: 'Eigene Farbe', 'aria-label': 'Eigene Farbe wählen', value: current && current[0] === '#' && current.length === 7 ? current : '#888888' });
  ci.addEventListener('input', () => onPick(ci.value, true));
  ci.addEventListener('change', () => pushRecentColor(ci.value));
  wrap.appendChild(h('label', { class: 'sw-btn custom', title: 'Eigene Farbe', html: icon('palette', 15) }, ci));
  return wrap;
}
function seg(options, current, onPick, cls = '') {
  const w = h('div', { class: 'seg ' + cls, role: 'group' });
  Object.entries(options).forEach(([k, v]) => {
    const b = h('button', { type: 'button', class: 'seg-b' + (String(current) === k ? ' on' : ''), title: typeof v === 'object' ? v.title : v, 'aria-pressed': String(String(current) === k) });
    if (typeof v === 'object') b.innerHTML = v.html; else b.textContent = v;
    b.addEventListener('click', () => onPick(k));
    w.appendChild(b);
  });
  return w;
}
function slider(id, min, max, step, val, onInput, fmt = v => v) {
  const out = h('output', { for: id }, fmt(val));
  const r = h('input', { type: 'range', id, min, max, step, value: val });
  r.addEventListener('input', () => { out.textContent = fmt(+r.value); onInput(+r.value); });
  return h('div', { class: 'slider' }, r, out);
}
function selectEl(id, options, current, onChange) {
  const s = h('select', { id, class: 'inp' });
  Object.entries(options).forEach(([k, v]) => s.appendChild(h('option', { value: k, selected: String(current) === k }, v)));
  s.addEventListener('change', () => onChange(s.value));
  return s;
}
const field = (label, ...kids) => h('div', { class: 'field' }, h('div', { class: 'f-label' }, label), ...kids);
const section = (title, ...kids) => h('section', { class: 'p-sec' }, h('h3', {}, title), ...kids);
const toggle = (id, label, on, onChange) => {
  const cb = h('input', { type: 'checkbox', id, checked: !!on });
  cb.addEventListener('change', () => onChange(cb.checked));
  return h('label', { class: 'tgl-row', for: id }, h('span', {}, label), cb, h('i', { class: 'switch' }));
};

// ---------- Seitenleiste rechts ----------
let panelTab = 'style', panelKey = '';
function openPanelTab(tab) {
  if (isSimple()) { toast('Diese Einstellungen gibt es im Modus „Erweitert“ (oben rechts umschalten).'); return; }
  panelTab = tab;
  if (!S.prefs.panel) { S.prefs.panel = true; savePrefs(); applyLayoutPrefs(); }
  updatePanel(true);
}
function updatePanel(force) {
  const panel = $('#panel');
  if (!panel || !S.prefs.panel || !S.map) return;
  const key = [panelTab, [...S.sel].join(','), S.selRel, S.selBnd, S.map.id].join('|');
  if (!force && key === panelKey && panel.contains(document.activeElement) && document.activeElement !== panel) return;
  const scroll = $('#panel-body')?.scrollTop || 0;
  panelKey = key;
  $$('#panel-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === panelTab));
  const body = $('#panel-body');
  body.innerHTML = '';
  if (panelTab === 'map') body.append(buildMapPanel());
  else if (S.selRel) body.append(buildRelationPanel(S.selRel));
  else if (S.selBnd) body.append(buildBoundaryPanel(S.selBnd));
  else if (!S.sel.size) body.append(h('div', { class: 'p-empty' }, h('div', { html: icon('brush', 28) }), h('p', {}, 'Wähle ein Thema, eine Beziehung oder einen Rahmen aus, um es hier zu gestalten.'), h('button', { class: 'btn', type: 'button', onclick: () => openPanelTab('map') }, 'Karteneinstellungen öffnen')));
  else if (panelTab === 'content') body.append(buildContentPanel());
  else body.append(buildStylePanel());
  body.scrollTop = scroll;
}

function buildStylePanel() {
  const ns = targets(), n = ns[0], it = S.L.items.get(n.id), rs = it?.rs || {}, st = n.style || {};
  const f = document.createDocumentFragment();
  if (ns.length > 1) f.appendChild(h('div', { class: 'p-note' }, `${ns.length} Themen ausgewählt – Änderungen gelten für alle.`));
  // Text
  const fontOpts = { '': 'Wie Karte', ...Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v.name])) };
  const flags = h('div', { class: 'seg' },
    ...[['bold', 'B', 'Fett (' + kbd('Mod+B') + ')'], ['italic', 'I', 'Kursiv (' + kbd('Mod+I') + ')'], ['underline', 'U', 'Unterstrichen (' + kbd('Mod+U') + ')'], ['strike', 'S', 'Durchgestrichen']].map(([k, l, t]) => {
      const on = k === 'bold' ? rs.weight >= 600 : !!st[k];
      return h('button', { type: 'button', class: 'seg-b fmt-' + k + (on ? ' on' : ''), title: t, 'aria-pressed': String(on), onclick: () => toggleStyleFlag(k) }, l);
    }));
  f.appendChild(section('Text',
    h('div', { class: 'row2' }, field('Schrift', selectEl('s-font', fontOpts, st.font || '', v => setStyle('font', v || null))), field('Größe', h('input', { class: 'inp', type: 'number', id: 's-size', min: 8, max: 72, step: 1, value: rs.size, onchange: e => setStyle('size', clamp(+e.target.value || 14, 8, 72)) }))),
    h('div', { class: 'row2' }, flags, seg({ left: { html: '⟸', title: 'Linksbündig' }, center: { html: '≡', title: 'Zentriert' }, right: { html: '⟹', title: 'Rechtsbündig' } }, st.align || '', v => setStyle('align', st.align === v ? null : v))),
    field('Textfarbe', colorRow(st.color, (c, live) => setStyle('color', c, { merge: 'color', recent: !live }))),
  ));
  // Form
  const shapes = h('div', { class: 'shape-grid' });
  Object.entries(SHAPES).forEach(([k, name]) => {
    const fakeRs = { shape: k, bw: 1.6, border: 'currentColor', fill: 'none', bs: 'solid' };
    const inner = k === 'underline' ? '<path d="M4 22H40" stroke="currentColor" stroke-width="2"/>' : k === 'none' ? '<text x="22" y="19" text-anchor="middle" font-size="11" fill="currentColor">Abc</text>' : shapeSVG(fakeRs, 44, 26, 'none').replace(/class="shp"/g, '');
    shapes.appendChild(h('button', { type: 'button', class: 'shape-b' + ((st.shape || '') === k ? ' on' : ''), title: name, 'aria-label': name, html: `<svg viewBox="-2 -2 48 30" width="44" height="28">${inner}</svg>`, onclick: () => setStyle('shape', st.shape === k ? null : k) }));
  });
  f.appendChild(section('Form',
    shapes,
    field('Füllung', colorRow(st.fill, (c, live) => setStyle('fill', c, { merge: 'fill', recent: !live }), { none: true })),
    toggle('s-grad', 'Farbverlauf', st.gradient, v => setStyle('gradient', v || null)),
    field('Rahmenfarbe', colorRow(st.border, (c, live) => setStyle('border', c, { merge: 'border', recent: !live }), { none: true })),
    h('div', { class: 'row2' },
      field('Rahmenstärke', slider('s-bw', 0, 8, 0.5, st.bw ?? rs.bw ?? 0, v => setStyle('bw', v, { merge: 'bw' }))),
      field('Rahmenart', seg({ solid: '—', dashed: '- -', dotted: '···' }, st.bs || 'solid', v => setStyle('bs', v === 'solid' ? null : v)))),
    field('Schatten', seg({ '': 'Theme', on: 'An', off: 'Aus' }, st.shadow === true ? 'on' : st.shadow === false ? 'off' : '', v => setStyle('shadow', v === '' ? null : v === 'on'))),
  ));
  // Ast
  f.appendChild(section('Ast & Verbindung',
    field('Astfarbe (vererbt sich)', colorRow(st.branch, (c, live) => setStyle('branch', c, { merge: 'branch', recent: !live }))),
    field('Linienfarbe', colorRow(st.lineColor, (c, live) => setStyle('lineColor', c, { merge: 'lc', recent: !live }))),
    h('div', { class: 'row2' },
      field('Linienstärke', slider('s-lw', 0.5, 12, 0.5, st.lineWidth ?? rs.lineWidth ?? 2, v => setStyle('lineWidth', v, { merge: 'lw' }))),
      field('Strich', seg({ '': '—', dash: '- -', dot: '···' }, st.lineDash || '', v => setStyle('lineDash', v || null)))),
    field('Linienform', seg({ '': 'Karte', curve: 'Kurve', straight: 'Gerade', elbow: 'Winkel', round: 'Rund' }, st.lineStyle || '', v => setStyle('lineStyle', v || null))),
    field('Anordnung der Unterthemen', selectEl('s-sublayout', SUBLAYOUTS, n.layout || '', v => setProp('layout', v || undefined, { nodes: ns }))),
    field('Max. Textbreite', slider('s-maxw', 80, 600, 10, st.width ?? rs.maxW ?? 240, v => setStyle('width', v, { merge: 'maxw' }), v => v + ' px')),
  ));
  f.appendChild(h('div', { class: 'p-actions' },
    h('button', { class: 'btn sm', type: 'button', onclick: copyStyle, html: icon('copy', 15) + 'Stil kopieren' }),
    h('button', { class: 'btn sm', type: 'button', onclick: pasteStyle, disabled: !S.styleClip, html: icon('brush', 15) + 'Stil einfügen' }),
    h('button', { class: 'btn sm', type: 'button', onclick: resetStyle, html: icon('reset', 15) + 'Zurücksetzen' }),
  ));
  return f;
}

function buildContentPanel() {
  const ns = targets(), n = ns[0];
  const f = document.createDocumentFragment();
  if (ns.length > 1) f.appendChild(h('div', { class: 'p-note' }, `${ns.length} Themen ausgewählt – Aufgabe, Priorität, Fortschritt, Tags und Icons gelten für alle.`));
  // Notiz
  if (ns.length === 1) {
    const ta = h('textarea', { class: 'inp note-ta', id: 'f-note', rows: 6, placeholder: 'Notiz (Markdown: **fett**, *kursiv*, - Liste, [Link](https://…))' });
    ta.value = n.note || '';
    const prev = h('div', { class: 'md note-prev' });
    const upd = () => { prev.innerHTML = md(ta.value) || '<p class="muted">Keine Notiz</p>'; };
    upd();
    ta.addEventListener('input', () => { setProp('note', ta.value || undefined, { nodes: [n], merge: 'note-' + n.id }); upd(); });
    const tabs = seg({ edit: 'Bearbeiten', view: 'Vorschau' }, 'edit', v => { ta.hidden = v === 'view'; prev.hidden = v !== 'view'; $$('.seg-b', tabs).forEach((b, i) => b.classList.toggle('on', (i === 0) === (v === 'edit'))); });
    prev.hidden = true;
    f.appendChild(section('Notiz', tabs, ta, prev));
    // Link
    const li = h('input', { class: 'inp', id: 'f-link', type: 'text', placeholder: 'https://… oder Thema wählen', value: n.link && !n.link.startsWith('node:') ? n.link : '' });
    li.addEventListener('change', () => setProp('link', li.value.trim() || undefined, { nodes: [n] }));
    const opts = { '': '– Thema verknüpfen –' };
    allNodes().filter(x => x.id !== n.id).slice(0, 400).forEach(x => { opts['node:' + x.id] = (x.text || '(leer)').slice(0, 50); });
    const nodeSel = selectEl('f-linknode', opts, n.link?.startsWith('node:') ? n.link : '', v => setProp('link', v || undefined, { nodes: [n] }));
    f.appendChild(section('Link',
      h('div', { class: 'row-inline' }, li, externalUrl(n.link) ? h('a', { class: 'btn sm', href: externalUrl(n.link), target: '_blank', rel: 'noopener noreferrer', html: icon('arrowRight', 15) + 'Öffnen' }) : h('button', { class: 'btn sm', type: 'button', disabled: !n.link, onclick: () => openNodeLink(n.id), html: icon('arrowRight', 15) + 'Springen' })),
      field('Oder interner Sprung zu Thema', nodeSel)));
  }
  // Aufgabe
  const taskState = ns.every(x => x.task === 'done') ? 'done' : ns.every(x => x.task === 'todo') ? 'todo' : ns.every(x => !x.task) ? '' : 'mixed';
  const prio = ns.every(x => (x.priority || 0) === (n.priority || 0)) ? String(n.priority || '') : 'x';
  const prioSeg = h('div', { class: 'seg prio-seg' }, h('button', { type: 'button', class: 'seg-b' + (prio === '' ? ' on' : ''), onclick: () => setPriority(0), title: 'Keine Priorität' }, '–'),
    ...[1, 2, 3, 4, 5, 6].map(p => h('button', { type: 'button', class: 'seg-b prio' + (prio === String(p) ? ' on' : ''), style: { '--pc': PRIO_COLORS[p - 1] }, title: 'Priorität ' + p + ' (Alt+' + p + ')', onclick: () => setPriority(p) }, String(p))));
  const due = h('input', { class: 'inp', type: 'date', id: 'f-due', value: ns.length === 1 ? n.due || '' : '' });
  due.addEventListener('change', () => setProp('due', due.value || undefined));
  const who = h('input', { class: 'inp', type: 'text', id: 'f-who', placeholder: 'Name', value: ns.length === 1 ? n.assignee || '' : '' });
  who.addEventListener('change', () => setProp('assignee', who.value.trim() || undefined));
  f.appendChild(section('Aufgabe & Planung',
    field('Status', seg({ '': 'Keine', todo: 'Offen', done: 'Erledigt' }, taskState, v => { setProp('task', v || undefined); if (v === 'done') ns.forEach(x => celebrate(x.id)); })),
    field('Priorität', prioSeg),
    field('Fortschritt', slider('f-prog', 0, 100, 5, n.progress ?? 0, v => setProp('progress', v, { merge: 'prog' }), v => v + ' %'),
      h('div', { class: 'row-inline' }, ...[0, 25, 50, 75, 100].map(v => h('button', { class: 'chip-b', type: 'button', onclick: () => setProp('progress', v) }, v + '%')), h('button', { class: 'chip-b', type: 'button', onclick: () => setProp('progress', undefined) }, 'Aus'))),
    h('div', { class: 'row2' }, field('Fällig am', due), field('Verantwortlich', who)),
  ));
  // Tags
  const tagWrap = h('div', { class: 'tags-edit' });
  const allTags = [...new Set(ns.flatMap(x => x.tags || []))];
  allTags.forEach(t => tagWrap.appendChild(h('span', { class: 'tag-chip', style: { '--tc': tagColor(t) } }, t, h('button', { type: 'button', 'aria-label': 'Tag entfernen', onclick: () => setProp('tags', (old) => { const a = (old || []).filter(x => x !== t); return a.length ? a : undefined; }) }, '×'))));
  const ti = h('input', { class: 'inp', id: 'f-tag', type: 'text', placeholder: 'Tag hinzufügen + Enter', list: 'tag-list' });
  const dl = h('datalist', { id: 'tag-list' }, ...Object.keys(tagCounts()).map(t => h('option', { value: t })));
  ti.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const v = ti.value.trim().replace(/^#/, '');
      if (v) { setProp('tags', old => [...new Set([...(old || []), v])]); setTimeout(() => $('#f-tag')?.focus(), 30); }
    }
  });
  f.appendChild(section('Tags', tagWrap, ti, dl));
  // Icons
  const icRow = h('div', { class: 'emoji-row' });
  const quick = [...new Set([...(S.prefs.recentEmoji || []), '⭐', '✅', '❗', '❓', '💡', '🔥', '🚀', '🎯', '⚠️', '❤️', '👍', '📌'])].slice(0, 16);
  quick.forEach(e => icRow.appendChild(h('button', { type: 'button', class: 'emoji-b' + (ns.every(x => (x.icons || []).includes(e)) ? ' on' : ''), onclick: () => toggleIcon(e) }, e)));
  icRow.appendChild(h('button', { type: 'button', class: 'emoji-b more', onclick: () => openEmojiPicker(), html: icon('smile', 16), title: 'Alle Icons (Alt+E)' }));
  f.appendChild(section('Icons & Sticker', icRow, (n.icons || []).length ? h('button', { class: 'btn sm', type: 'button', onclick: () => setProp('icons', undefined) }, 'Alle Icons entfernen') : null));
  // Bild
  if (ns.length === 1) {
    const kids = [];
    if (n.image) {
      kids.push(h('img', { class: 'img-prev', src: n.image.src, alt: '' }));
      kids.push(field('Bildbreite', slider('f-imgw', 30, 600, 5, n.image.w, v => { const r = n.image.nh / n.image.nw || n.image.h / n.image.w; setProp('image', { ...n.image, w: v, h: Math.round(v * r) }, { nodes: [n], merge: 'imgw' }); }, v => v + ' px')));
      kids.push(h('div', { class: 'row-inline' }, h('button', { class: 'btn sm', type: 'button', onclick: insertImage, html: icon('image', 15) + 'Ersetzen' }), h('button', { class: 'btn sm danger', type: 'button', onclick: () => setProp('image', undefined, { nodes: [n] }), html: icon('trash', 15) + 'Entfernen' })));
    } else kids.push(h('button', { class: 'btn sm', type: 'button', onclick: insertImage, html: icon('image', 15) + 'Bild hinzufügen…' }), h('p', { class: 'muted small' }, 'Tipp: Bilder auch per Einfügen (' + kbd('Mod+V') + ') oder Drag & Drop auf die Fläche.'));
    f.appendChild(section('Bild', ...kids));
    const words = (n.text.match(/\S+/g) || []).length;
    f.appendChild(h('p', { class: 'muted small info-line' }, `${countNodes(n) - 1} Unterthemen · ${words} Wörter · Ebene ${ancestors(n.id).length}`));
  }
  return f;
}

function tagCounts() {
  const c = {};
  allNodes().forEach(n => (n.tags || []).forEach(t => { c[t] = (c[t] || 0) + 1; }));
  return c;
}

function layoutIcon(k) {
  const L = {
    mindmap: 'M24 16h6M18 16h-6M30 16c4 0 4-7 9-7M30 16c4 0 4 7 9 7M12 16c-4 0-4-7-9-7M12 16c-4 0-4 7-9 7',
    right: 'M12 16c5 0 5-9 11-9M12 16h11M12 16c5 0 5 9 11 9M23 7h12M23 16h12M23 25h12', left: 'M32 16c-5 0-5-9-11-9M32 16H21M32 16c-5 0-5 9-11 9M21 7H9M21 16H9M21 25H9',
    down: 'M22 10v5M8 15h28M8 15v5M22 15v5M36 15v5', up: 'M22 22v-5M8 17h28M8 17v-5M22 17v-5M36 17v-5',
    tree: 'M10 9v18M10 14h8M10 21h8M10 27h8', radial: 'M22 16L10 6M22 16l12-10M22 16L10 26M22 16l12 10M22 16H6M22 16h16',
    timeline: 'M4 16h36M10 16V7M20 16v9M30 16V7M38 16v9', fishbone: 'M6 16h30M14 16L9 7M24 16l-5-9M14 16l-5 9M24 16l-5 9M36 12v8l5-4z',
  };
  const box = { mindmap: '<rect x="16" y="12" width="10" height="8" rx="2"/>', right: '<rect x="4" y="12" width="8" height="8" rx="2"/>', left: '<rect x="32" y="12" width="8" height="8" rx="2"/>', down: '<rect x="17" y="3" width="10" height="7" rx="2"/>', up: '<rect x="17" y="22" width="10" height="7" rx="2"/>', tree: '<rect x="6" y="3" width="10" height="6" rx="2"/>', radial: '<circle cx="22" cy="16" r="4"/>', timeline: '', fishbone: '' }[k];
  return `<svg viewBox="0 0 44 32" width="44" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${box ? box.replace('/>', ' fill="currentColor"/>') : ''}<path d="${L[k]}"/></svg>`;
}
function setLayout(k) {
  change(() => { S.map.settings.layout = k; });
  setTimeout(() => fitView(), 260);
}
function setTheme(k) {
  change(() => { S.map.settings.theme = k; ['line', 'taper', 'rainbow', 'palette', 'bg', 'pattern', 'font', 'shadow'].forEach(x => S.map.settings[x] = null); });
}
function setMapSetting(key, val, merge) { change(() => { S.map.settings[key] = val; }, { merge, animate: !merge }); }

function themeSwatch(k, T) {
  const pal = (PALETTES[T.palette] || PALETTES.lebhaft).c;
  const rootFill = T.root.fill === 'none' ? T.bg : T.root.fill;
  return `<svg viewBox="0 0 64 40" width="64" height="40"><rect width="64" height="40" rx="6" fill="${T.bg}"/><path d="M32 20C40 20 40 9 50 9M32 20C40 20 40 31 50 31M32 20C24 20 24 9 14 9M32 20C24 20 24 31 14 31" stroke-width="2" fill="none" stroke="${pal[0]}"/><path d="M32 20C40 20 40 31 50 31" stroke-width="2" fill="none" stroke="${pal[1]}"/><path d="M32 20C24 20 24 31 14 31" stroke-width="2" fill="none" stroke="${pal[2]}"/><path d="M32 20C24 20 24 9 14 9" stroke-width="2" fill="none" stroke="${pal[3] || pal[0]}"/><rect x="22" y="14" width="20" height="12" rx="${T.root.shape === 'rect' ? 1 : 6}" fill="${rootFill}" stroke="${T.root.border && T.root.border !== 'none' ? T.root.border : 'none'}"/></svg>`;
}

function buildMapPanel() {
  const M = S.map, st = M.settings, f = document.createDocumentFragment();
  const lg = h('div', { class: 'layout-grid' });
  Object.entries(LAYOUTS).forEach(([k, v]) => lg.appendChild(h('button', { type: 'button', class: 'layout-b' + (st.layout === k ? ' on' : ''), title: v.desc, html: layoutIcon(k) + `<span>${esc(v.name)}</span>`, onclick: () => setLayout(k) })));
  f.appendChild(section('Layout', lg));
  const tg = h('div', { class: 'theme-grid' });
  Object.entries(THEMES).forEach(([k, T]) => tg.appendChild(h('button', { type: 'button', class: 'theme-b' + (st.theme === k ? ' on' : ''), title: T.name, html: themeSwatch(k, T) + `<span>${esc(T.name)}</span>`, onclick: () => setTheme(k) })));
  f.appendChild(section('Theme', tg));
  const palSel = h('div', { class: 'pal-list' });
  Object.entries(PALETTES).forEach(([k, p]) => palSel.appendChild(h('button', { type: 'button', class: 'pal-b' + (setting('palette') === k ? ' on' : ''), title: p.name, onclick: () => setMapSetting('palette', k), html: `<span class="pal-sw">${p.c.slice(0, 6).map(c => `<i style="background:${c}"></i>`).join('')}</span><span>${esc(p.name)}</span>` })));
  f.appendChild(section('Äste',
    field('Linienform', seg(LINESTYLES, setting('line'), v => setMapSetting('line', v))),
    toggle('m-taper', 'Verjüngte Hauptäste', setting('taper'), v => setMapSetting('taper', v)),
    toggle('m-rainbow', 'Regenbogen-Äste (jeder Ast eigene Farbe)', setting('rainbow'), v => setMapSetting('rainbow', v)),
    toggle('m-shadow', 'Schatten unter Themen', setting('shadow'), v => setMapSetting('shadow', v)),
    field('Farbpalette', palSel),
  ));
  f.appendChild(section('Abstände & Text',
    field('Horizontaler Abstand', slider('m-hgap', 16, 160, 2, st.hGap, v => setMapSetting('hGap', v, 'hgap'), v => v + ' px')),
    field('Vertikaler Abstand', slider('m-vgap', 2, 70, 1, st.vGap, v => setMapSetting('vGap', v, 'vgap'), v => v + ' px')),
    field('Max. Textbreite', slider('m-maxw', 100, 520, 10, st.maxW, v => setMapSetting('maxW', v, 'maxw'), v => v + ' px')),
    field('Schriftart der Karte', selectEl('m-font', Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v.name])), setting('font'), v => setMapSetting('font', v))),
    field('Nummerierung', seg({ none: 'Aus', '1.1': '1.1', 'A.1': 'A.1', 'I.A.1': 'I.A.1' }, st.numbering || 'none', v => setMapSetting('numbering', v))),
  ));
  f.appendChild(section('Hintergrund',
    field('Farbe', colorRow(st.bg, (c, live) => setMapSetting('bg', c, live ? 'bg' : undefined))),
    field('Muster', seg({ none: 'Keins', dots: 'Punkte', grid: 'Raster', lines: 'Linien' }, setting('pattern'), v => setMapSetting('pattern', v))),
  ));
  // Filter
  const tc = tagCounts();
  const fl = h('div', { class: 'filter-chips' });
  const fchip = (label, filt, color) => {
    const on = S.filter && JSON.stringify(S.filter) === JSON.stringify(filt);
    return h('button', { type: 'button', class: 'tag-chip btn-chip' + (on ? ' on' : ''), style: color ? { '--tc': color } : null, onclick: () => setFilter(on ? null : filt) }, label);
  };
  Object.entries(tc).sort((a, b) => b[1] - a[1]).forEach(([t, c]) => fl.appendChild(fchip(`${t} · ${c}`, { type: 'tag', v: t }, tagColor(t))));
  fl.appendChild(fchip('Offene Aufgaben', { type: 'todo' }, '#1971c2'));
  fl.appendChild(fchip('Erledigt', { type: 'done' }, '#2f9e44'));
  fl.appendChild(fchip('Priorität 1–2', { type: 'prio' }, '#e03131'));
  fl.appendChild(fchip('Überfällig', { type: 'overdue' }, '#c92a2a'));
  fl.appendChild(fchip('Mit Notiz', { type: 'note' }, '#6741d9'));
  f.appendChild(section('Filter & Tags', h('p', { class: 'muted small' }, 'Hebt passende Themen hervor und blendet den Rest ab.'), fl, S.filter ? h('button', { class: 'btn sm', type: 'button', onclick: () => setFilter(null) }, 'Filter aufheben') : null));
  const st2 = mapStats();
  f.appendChild(section('Überblick', h('div', { class: 'mini-stats' },
    h('div', {}, h('b', {}, String(st2.nodes)), h('span', {}, 'Themen')),
    h('div', {}, h('b', {}, String(st2.depth)), h('span', {}, 'Ebenen')),
    h('div', {}, h('b', {}, `${st2.tasksDone}/${st2.tasks}`), h('span', {}, 'Aufgaben')),
    h('div', {}, h('b', {}, String(st2.words)), h('span', {}, 'Wörter'))),
    h('button', { class: 'btn sm', type: 'button', onclick: openStats, html: icon('stats', 15) + 'Ausführliche Statistik' })));
  return f;
}

function buildRelationPanel(rid) {
  const r = S.map.relations.find(x => x.id === rid);
  const f = document.createDocumentFragment();
  if (!r) return f;
  const upd = (k, v, merge) => change(() => { if (v === null || v === undefined) delete r[k]; else r[k] = v; }, { merge, animate: false });
  const li = h('input', { class: 'inp', id: 'r-label', type: 'text', value: r.label || '', placeholder: 'z. B. „führt zu“' });
  li.addEventListener('input', () => upd('label', li.value, 'rlabel-' + r.id));
  f.appendChild(section('Beziehung',
    h('p', { class: 'muted small' }, `${getNode(r.from)?.text || '?'} → ${getNode(r.to)?.text || '?'}`),
    field('Beschriftung', li),
    field('Farbe', colorRow(r.color, (c, live) => upd('color', c, 'rcol'))),
    field('Linienstärke', slider('r-w', 1, 8, 0.5, r.width || 2, v => upd('width', v, 'rw'))),
    field('Strich', seg({ dash: '- -', dot: '···', solid: '—' }, r.dash === false ? 'solid' : r.dash === 'dot' ? 'dot' : 'dash', v => upd('dash', v === 'solid' ? false : v === 'dot' ? 'dot' : null))),
    field('Pfeile', seg({ none: 'Keine', end: '→', start: '←', both: '↔' }, r.arrow || 'end', v => upd('arrow', v))),
    h('div', { class: 'p-actions' },
      h('button', { class: 'btn sm', type: 'button', onclick: () => change(() => { [r.from, r.to] = [r.to, r.from]; [r.c1, r.c2] = [r.c2, r.c1]; }), html: icon('arrowLeft', 15) + 'Umkehren' }),
      h('button', { class: 'btn sm', type: 'button', onclick: () => { const id = r.id, from = r.from, to = r.to; change(() => { S.map.relations = S.map.relations.filter(x => x.id !== id); }); createRelation(from, to); }, html: icon('reset', 15) + 'Kurve zurücksetzen' }),
      h('button', { class: 'btn sm danger', type: 'button', onclick: () => deleteSelection(), html: icon('trash', 15) + 'Löschen' })),
    h('p', { class: 'muted small' }, 'Tipp: Ziehe die runden Griffpunkte, um die Kurve zu formen. Doppelklick auf die Linie bearbeitet die Beschriftung.')));
  return f;
}
function buildBoundaryPanel(id) {
  const n = getNode(id), b = n?.boundary;
  const f = document.createDocumentFragment();
  if (!b) return f;
  const upd = (k, v, merge) => change(() => { if (v === null || v === undefined || v === '') delete b[k]; else b[k] = v; }, { merge, animate: !merge });
  const li = h('input', { class: 'inp', id: 'b-label', type: 'text', value: b.label || '', placeholder: 'Beschriftung des Rahmens' });
  li.addEventListener('input', () => upd('label', li.value, 'blabel-' + id));
  f.appendChild(section('Rahmen um „' + (n.text || '…').slice(0, 30) + '“',
    field('Beschriftung', li),
    field('Farbe', colorRow(b.color, c => upd('color', c, 'bcol'))),
    toggle('b-solid', 'Durchgezogene Linie', b.solid, v => upd('solid', v || null)),
    h('div', { class: 'p-actions' }, h('button', { class: 'btn sm danger', type: 'button', onclick: () => deleteSelection(), html: icon('trash', 15) + 'Rahmen entfernen' }))));
  return f;
}

// ---------- Filter ----------
function setFilter(f) { S.filter = f; drawAll(); updatePanel(true); updateStatus(); }
function filterSet() {
  const f = S.filter, out = new Set();
  const today = todayISO();
  const test = n => {
    switch (f.type) {
      case 'tag': return (n.tags || []).includes(f.v);
      case 'todo': return n.task === 'todo';
      case 'done': return n.task === 'done';
      case 'prio': return n.priority && n.priority <= 2;
      case 'overdue': return n.due && n.due < today && n.task !== 'done';
      case 'note': return !!n.note;
    }
    return true;
  };
  for (const it of S.L.items.values()) if (test(it.node)) { out.add(it.id); let p = it.parent; while (p) { out.add(p.id); p = p.parent; } }
  return out;
}

// ---------- Emoji-Auswahl ----------
const EMOJI = {
  'Häufig': '⭐ ✅ ❌ ❓ ❗ 💡 🔥 🚀 🎯 📌 ⚠️ 💬 ❤️ 👍 👎 🏆 ⏰ 📅 🔑 💎',
  'Symbole': '✔️ ✖️ ➕ ➖ ➡️ ⬅️ ⬆️ ⬇️ 🔁 🔒 🔓 🔔 ♻️ ⚡ ✨ 💯 🆕 🆗 🆘 ⛔ 🚫 ✳️ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟥 🟧 🟨 🟩 🟦 🟪 ❇️ 🔺 🔻',
  'Personen': '😀 😃 😄 😁 😅 😂 🙂 😉 😊 😍 🤔 😐 😕 😟 😢 😡 😴 🤯 🥳 😎 🤝 👏 🙌 💪 👀 🧠 👤 👥 👨‍💻 👩‍💻 🧑‍🏫 🧑‍🎓 🧑‍⚕️ 🧑‍🔧 🙋 🤷',
  'Arbeit': '💼 📁 📂 📄 📝 📊 📈 📉 🗂️ 🗃️ 📎 ✏️ 🖊️ 📐 🧮 💻 🖥️ 📱 ⌨️ 🖨️ ☎️ 📧 📦 🏷️ 💰 💶 💳 🧾 🏢 🏭 🔧 🔨 ⚙️ 🧰 🔬 🧪 📣 🗓️ ⏳',
  'Natur & Orte': '🌍 🌱 🌳 🌸 🌻 🍀 🌞 🌙 ☁️ 🌧️ ❄️ 🌊 🏠 🏫 🏥 🏛️ ✈️ 🚗 🚲 🚆 🗺️ 🏖️ ⛰️ 🏕️ 🐶 🐱 🦊 🐝 🦋',
  'Freizeit': '🎉 🎁 🎈 🎨 🎵 🎬 📷 📚 📖 ⚽ 🏀 🎾 🎮 🧩 ♟️ 🍎 🍕 ☕ 🍰 🥗 🍷 🏋️ 🧘 🚴',
};
const EMOJI_KW = { '⭐': 'stern favorit wichtig', '✅': 'erledigt fertig haken ok', '❌': 'nein falsch fehler', '❓': 'frage unklar', '❗': 'wichtig achtung', '💡': 'idee glühbirne', '🔥': 'feuer heiß dringend', '🚀': 'rakete start launch', '🎯': 'ziel', '📌': 'pin merken', '⚠️': 'warnung risiko achtung', '💬': 'kommentar sprechen', '❤️': 'herz liebe', '👍': 'gut daumen ja', '👎': 'schlecht nein', '🏆': 'pokal erfolg sieg', '⏰': 'zeit wecker frist', '📅': 'kalender datum termin', '💰': 'geld budget kosten', '📊': 'diagramm statistik daten', '📈': 'wachstum steigen', '📉': 'sinken fallen', '🔒': 'sicher schloss', '🧠': 'gehirn denken', '👥': 'team gruppe leute', '📚': 'bücher lernen', '🔧': 'werkzeug technik', '⚙️': 'einstellungen technik', '🌱': 'wachsen pflanze neu', '🎉': 'feier party', '✏️': 'stift schreiben', '📝': 'notiz schreiben', '💻': 'computer laptop', '🏠': 'haus zuhause', '✈️': 'reise flug', '☕': 'kaffee pause' };
function openEmojiPicker() {
  if (!S.sel.size) return toast('Wähle zuerst ein Thema aus');
  const body = h('div', { class: 'emoji-picker' });
  const search = h('input', { class: 'inp', type: 'search', id: 'emoji-search', placeholder: 'Suchen, z. B. „idee“, „ziel“, „geld“' });
  const grid = h('div', { class: 'emoji-grid' });
  const render = q => {
    grid.innerHTML = '';
    const cats = q ? { 'Treffer': Object.values(EMOJI).join(' ') } : { ...(S.prefs.recentEmoji.length ? { 'Zuletzt': S.prefs.recentEmoji.join(' ') } : {}), ...EMOJI };
    for (const [cat, list] of Object.entries(cats)) {
      let ems = list.split(' ').filter(Boolean);
      if (q) ems = [...new Set(ems)].filter(e => (EMOJI_KW[e] || '').includes(q.toLowerCase()) || e === q);
      if (!ems.length) continue;
      grid.appendChild(h('h4', {}, cat));
      const row = h('div', { class: 'emoji-row' });
      const sel = targets();
      ems.forEach(e => row.appendChild(h('button', { type: 'button', class: 'emoji-b' + (sel.length && sel.every(x => (x.icons || []).includes(e)) ? ' on' : ''), title: EMOJI_KW[e] || '', onclick: () => { toggleIcon(e); render(search.value.trim()); } }, e)));
      grid.appendChild(row);
    }
    if (!grid.children.length) grid.appendChild(h('p', { class: 'muted' }, 'Keine Treffer – probiere einen anderen Begriff.'));
  };
  search.addEventListener('input', () => render(search.value.trim()));
  render('');
  body.append(search, grid);
  openDialog({ title: 'Icons & Sticker', body, icon: 'smile', actions: [{ label: 'Fertig', primary: true }] });
}

// ---------- Bilder ----------
function pickFile(accept, multiple = false) {
  return new Promise(res => {
    $$('input.gw-picker').forEach(x => x.remove());
    const inp = h('input', { type: 'file', accept, multiple, class: 'gw-picker', style: { display: 'none' } });
    inp.addEventListener('change', () => { res([...inp.files]); inp.remove(); });
    document.body.appendChild(inp);
    inp.click();
  });
}
async function insertImage() {
  const files = await pickFile('image/*');
  if (files[0]) addImageFile(files[0]);
}
async function addImageFile(file, at) {
  try {
    const img = await loadImageFile(file);
    const w = Math.min(220, img.nw), hh = Math.round(w * img.nh / img.nw);
    const im = { src: img.src, w, h: hh, nw: img.nw, nh: img.nh };
    const target = S.primary ? getNode(S.primary) : null;
    if (target) change(() => { target.image = im; });
    else {
      const p = at || toWorld(stageRect().left + stageRect().width / 2, stageRect().top + stageRect().height / 2);
      change(() => { const n = newNode(''); n.image = im; n.fx = Math.round(p[0]); n.fy = Math.round(p[1]); S.map.floats.push(n); S.sel = new Set([n.id]); S.primary = n.id; });
    }
    toast('Bild eingefügt');
  } catch (e) { toast('Das Bild konnte nicht geladen werden.', 'warn'); }
}

// ---------- Beschriftungen bearbeiten ----------
async function editRelationLabel(rid) {
  const r = S.map.relations.find(x => x.id === rid);
  if (!r) return;
  selectRelation(rid);
  const v = await promptDialog('Beziehung beschriften', 'Beschriftung', r.label || '');
  if (v !== null) change(() => { r.label = v.trim(); });
}
async function editBoundaryLabel(id) {
  const n = getNode(id); if (!n?.boundary) return;
  selectBoundary(id);
  const v = await promptDialog('Rahmen beschriften', 'Beschriftung', n.boundary.label || '');
  if (v !== null) change(() => { n.boundary.label = v.trim(); });
}

// ---------- Statusleiste & Werkzeugleiste ----------
function mapStats() {
  let nodes = 0, words = 0, depth = 0, tasks = 0, tasksDone = 0, notes = 0, links = 0, images = 0, chars = 0;
  const levels = [];
  const visit = (n, d) => {
    nodes++; depth = Math.max(depth, d); levels[d] = (levels[d] || 0) + 1;
    words += (n.text.match(/\S+/g) || []).length; chars += n.text.length;
    if (n.task) { tasks++; if (n.task === 'done') tasksDone++; }
    if (n.note) notes++; if (n.link) links++; if (n.image) images++;
    n.children.forEach(c => visit(c, d + 1));
  };
  visit(S.map.root, 0);
  S.map.floats.forEach(f => visit(f, 1));
  return { nodes, words, depth: depth + 1, tasks, tasksDone, notes, links, images, chars, levels, rels: S.map.relations.length, floats: S.map.floats.length };
}
function updateStatus() {
  const s = $('#st-count');
  if (!s) return;
  const st = mapStats();
  s.textContent = `${st.nodes} Themen · ${st.words} Wörter` + (st.tasks ? ` · ${st.tasksDone}/${st.tasks} Aufgaben` : '');
  const fc = $('#st-filter');
  if (S.filter) {
    const lbl = { tag: '#' + S.filter.v, todo: 'Offene Aufgaben', done: 'Erledigt', prio: 'Priorität 1–2', overdue: 'Überfällig', note: 'Mit Notiz' }[S.filter.type];
    fc.innerHTML = `${icon('filter', 13)} Filter: ${esc(lbl)} <button type="button" aria-label="Filter aufheben">×</button>`;
    fc.hidden = false;
    fc.querySelector('button').onclick = () => setFilter(null);
  } else fc.hidden = true;
}
function setStatusSaved(ok = true) {
  const el = $('#st-saved');
  if (!el) return;
  el.innerHTML = ok ? `${icon('check', 13)} Gespeichert${Cloud.ready ? ' · Cloud' : LS.ok ? ' · lokal' : ''}` : `${icon('x', 13)} Nicht gespeichert`;
  el.classList.toggle('warn', !ok);
}
function setStatusCloud(on) { setStatusSaved(true); }
function updateToolbarState() {
  const has = S.sel.size > 0;
  $$('[data-needsel]').forEach(b => { b.disabled = !has; });
  const u = $('#btn-undo'), r = $('#btn-redo');
  if (u) u.disabled = !S.undo.length;
  if (r) r.disabled = !S.redo.length;
  const lay = $('#tb-layout-label'); if (lay) lay.textContent = LAYOUTS[S.map.settings.layout]?.name || 'Layout';
  const th = $('#tb-theme-label'); if (th) th.textContent = theme().name;
  const ft = $('#btn-focus'); if (ft) ft.classList.toggle('on', !!S.focusId);
}
function updateBreadcrumbs() {
  const bc = $('#breadcrumbs');
  if (!S.focusId) { bc.hidden = true; return; }
  const chain = [...ancestors(S.focusId).reverse(), getNode(S.focusId)];
  bc.innerHTML = '';
  bc.appendChild(h('span', { class: 'bc-ic', html: icon('focus', 15) }));
  chain.forEach((n, i) => {
    if (i) bc.appendChild(h('span', { class: 'bc-sep' }, '›'));
    bc.appendChild(h('button', { type: 'button', class: 'bc-b' + (i === chain.length - 1 ? ' cur' : ''), onclick: () => setFocus(i === 0 ? null : n.id) }, (n.text || '…').slice(0, 28)));
  });
  bc.appendChild(h('button', { type: 'button', class: 'bc-x', onclick: () => setFocus(null), title: 'Fokus beenden (Esc)', html: icon('x', 14) }));
  bc.hidden = false;
}

// Nach jedem Render
function afterRender() {
  updateExampleBar();
  updateStatus();
  updateToolbarState();
  updatePanel();
  drawMinimap();
  if (S.prefs.outline) renderOutline();
  if (S.search?.open) updateSearchMatches(false);
  const t = $('#map-title');
  if (t && document.activeElement !== t) t.value = S.map.title;
  document.title = `${S.map.title} – ${APP}`;
}

function setMode(m) {
  hideMenus();
  S.prefs.mode = m;
  savePrefs();
  if (m === 'simple' && isExample(S.map) && !S.undo.length) closeExample(true);
  applyLayoutPrefs();
  setTimeout(() => applyView(), 60);
  toast(m === 'advanced' ? 'Erweitert: alle Funktionen sind eingeblendet' : 'Simpel: nur die wichtigsten Funktionen');
}
function applyLayoutPrefs() {
  updateExampleBar();
  document.body.classList.toggle('simple', isSimple());
  $$('.mode-switch [data-mode]').forEach(b => { const on = (b.dataset.mode === 'advanced') !== isSimple(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  const app = $('#app');
  app.classList.toggle('with-outline', !!S.prefs.outline);
  app.classList.toggle('with-panel', !!S.prefs.panel);
  app.classList.toggle('no-status', S.prefs.status === false);
  $('#minimap-wrap').hidden = !S.prefs.minimap;
  $('#btn-outline')?.classList.toggle('on', !!S.prefs.outline);
  $('#btn-panel')?.classList.toggle('on', !!S.prefs.panel);
  applyDark();
  if (S.prefs.outline) renderOutline();
  if (S.prefs.panel) updatePanel(true);
}
function applyDark() {
  const dark = S.prefs.dark ?? matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const b = $('#btn-dark'); if (b) b.innerHTML = icon(dark ? 'sun' : 'moon');
}
function togglePref(k) { S.prefs[k] = !S.prefs[k]; savePrefs(); applyLayoutPrefs(); setTimeout(() => { applyView(); }, 260); }
function toggleZen() { document.body.classList.toggle('zen'); if (document.body.classList.contains('zen')) toast('Zen-Modus – Esc zum Beenden'); setTimeout(() => applyView(), 50); }
async function toggleFullscreen() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { toast('Vollbild ist hier nicht verfügbar'); }
}
