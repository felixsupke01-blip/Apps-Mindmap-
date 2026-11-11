// ===================== Ansicht, Bearbeiten, Maus/Touch, Tastatur =====================
function stageRect() { return $('#stage').getBoundingClientRect(); }
function toWorld(cx, cy) { const r = stageRect(), v = S.view; return [(cx - r.left - v.x) / v.k, (cy - r.top - v.y) / v.k]; }
function worldToScreen(x, y) { const r = stageRect(), v = S.view; return [x * v.k + v.x + r.left, y * v.k + v.y + r.top]; }

let viewAnim = 0;
function animateView(target, dur = 320) {
  cancelAnimationFrame(viewAnim);
  if (!S.prefs.anim || reducedMotion()) { Object.assign(S.view, target); applyView(); return; }
  const from = { ...S.view }, t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
    S.view.x = lerp(from.x, target.x, e); S.view.y = lerp(from.y, target.y, e); S.view.k = lerp(from.k, target.k, e);
    applyView(t >= 1);
    if (t < 1) viewAnim = requestAnimationFrame(step);
  };
  viewAnim = requestAnimationFrame(step);
}
function zoomAt(cx, cy, factor, animate = false) {
  const r = stageRect(), v = S.view;
  const k = clamp(v.k * factor, 0.08, 4);
  const px = cx - r.left, py = cy - r.top;
  const target = { k, x: px - (px - v.x) * k / v.k, y: py - (py - v.y) * k / v.k };
  if (animate) animateView(target, 200); else { Object.assign(S.view, target); applyView(); }
}
function zoomBy(f) { const r = stageRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f, true); }
function zoomTo(k) { const r = stageRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, k / S.view.k, true); }
function fitBox(b, animate = true, maxK = 1.4, pad = 50) {
  const r = stageRect();
  const W = b.x1 - b.x0, H = b.y1 - b.y0;
  const k = clamp(Math.min((r.width - pad * 2) / Math.max(W, 1), (r.height - pad * 2) / Math.max(H, 1)), 0.08, maxK);
  const target = { k, x: r.width / 2 - (b.x0 + W / 2) * k, y: r.height / 2 - (b.y0 + H / 2) * k };
  if (animate) animateView(target); else { Object.assign(S.view, target); applyView(); }
}
function fitView(animate = true) { if (S.L) fitBox(S.L.bounds, animate, 1.2); }
function centerOn(id, animate = true) {
  const it = S.L.items.get(id); if (!it) return;
  const r = stageRect(), k = S.view.k;
  const target = { k, x: r.width / 2 - (it.x + it.w / 2) * k, y: r.height / 2 - (it.y + it.h / 2) * k };
  if (animate) animateView(target); else { Object.assign(S.view, target); applyView(); }
}
function ensureVisible(id) {
  const it = S.L?.items.get(id); if (!it) return;
  const r = stageRect(), v = S.view, m = 60;
  const x0 = it.x * v.k + v.x, y0 = it.y * v.k + v.y, x1 = (it.x + it.w) * v.k + v.x, y1 = (it.y + it.h) * v.k + v.y;
  let dx = 0, dy = 0;
  if (x0 < m) dx = m - x0; else if (x1 > r.width - m) dx = r.width - m - x1;
  if (y0 < m) dy = m - y0; else if (y1 > r.height - m) dy = r.height - m - y1;
  if (dx || dy) animateView({ k: v.k, x: v.x + dx, y: v.y + dy }, 260);
}

// ---------- Text bearbeiten ----------
function startEdit(id, opt = {}) {
  if (S.present) return;
  if (S.editing) commitEdit();
  const n = getNode(id);
  if (!n) return;
  revealNode(id);
  S.editing = { id, before: snapshotState(), orig: n.text, isNew: !!opt.isNew };
  if (opt.replace != null) n.text = opt.replace;
  S.sel = new Set([id]); S.primary = id;
  refresh({ animate: false });
  const ed = $('#editor');
  ed.value = n.text;
  ed.classList.add('on');
  positionEditor();
  const focusEd = () => {
    if (!S.editing || S.editing.id !== id) return;
    ed.focus({ preventScroll: true });
    if (opt.replace != null) ed.setSelectionRange(ed.value.length, ed.value.length);
    else ed.select();
  };
  focusEd();
  requestAnimationFrame(() => { if (document.activeElement !== ed) focusEd(); });
  ensureVisible(id);
  hideTooltip();
}
function positionEditor() {
  if (!S.editing) return;
  const it = S.L?.items.get(S.editing.id), ed = $('#editor');
  if (!it) return;
  const v = S.view, m = it.m, rs = it.rs;
  const r = stageRect();
  const sx = (it.x + m.textX) * v.k + v.x, sy = (it.y + m.textY) * v.k + v.y;
  const w = Math.max(m.textW, rs.size * 2.4) + 6;
  Object.assign(ed.style, {
    left: (sx - 3 * v.k) + 'px', top: sy + 'px', width: (w * v.k) + 'px', height: (Math.max(m.textH, m.lineH) * v.k + 2) + 'px',
    font: `${rs.italic ? 'italic ' : ''}${rs.weight} ${rs.size * v.k}px ${rs.font}`,
    lineHeight: (m.lineH * v.k) + 'px', color: rs.text, textAlign: rs.align, caretColor: rs.text,
  });
}
function commitEdit() {
  const e = S.editing;
  if (!e) return;
  const ed = $('#editor');
  const n = getNode(e.id);
  S.editing = null;
  ed.classList.remove('on');
  if (document.activeElement === ed) ed.blur();
  if (!n) { refresh(); return; }
  n.text = ed.value.replace(/\s+$/, '');
  if (!n.text.trim() && !n.image) {
    if (e.isNew) { // leeres neues Thema verwerfen
      restoreState(e.before);
      return;
    }
    n.text = e.orig;
  }
  if (pushUndoRaw(e.before)) afterChange({ animate: true });
  else refresh({ animate: true });
  $('#stage').focus({ preventScroll: true });
}
function onEditorInput() {
  if (!S.editing) return;
  const n = getNode(S.editing.id);
  if (!n) return;
  n.text = $('#editor').value;
  refresh({ animate: false });
}

// ---------- Zeiger-Ereignisse ----------
const ptrs = new Map();
let G = null, lastDown = null, longPress = 0;

function targetInfo(t) {
  return {
    node: t.closest('g.node'), act: t.closest('[data-act]'), rel: t.closest('[data-rel]'),
    hnd: t.closest('[data-h]'), bnd: t.closest('[data-bnd]'),
  };
}

function onPointerDown(e) {
  hideMenus();
  const svg = $('#canvas');
  if (e.button === 0 && e.target.closest?.('a.ext-link')) return; // Browser öffnet den Link selbst
  if (S.editing && e.target !== $('#editor')) commitEdit();
  try { svg.setPointerCapture(e.pointerId); } catch { }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  // Fokus selbst steuern (verhindert, dass der Editor sofort wieder den Fokus verliert)
  e.preventDefault();
  if (document.activeElement !== $('#stage') && !S.editing) $('#stage').focus({ preventScroll: true });
  if (ptrs.size === 2) {
    cancelDrag();
    const [a, b] = [...ptrs.values()];
    G = { type: 'pinch', d0: Math.hypot(a[0] - b[0], a[1] - b[1]), k0: S.view.k, m0: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v0: { ...S.view } };
    clearTimeout(longPress);
    return;
  }
  if (S.present) { G = { type: 'pan', sx: e.clientX, sy: e.clientY, vx: S.view.x, vy: S.view.y, moved: false, present: true }; return; }
  const ti = targetInfo(e.target);
  const w = toWorld(e.clientX, e.clientY);
  const key = ti.node?.dataset.id || ti.rel?.dataset.rel || ti.bnd?.dataset.bnd || 'bg';
  const now = performance.now();
  const dbl = lastDown && now - lastDown.t < 400 && Math.hypot(e.clientX - lastDown.x, e.clientY - lastDown.y) < 10 && lastDown.key === key && e.button === 0;
  lastDown = dbl ? null : { t: now, x: e.clientX, y: e.clientY, key };

  if (e.pointerType === 'touch') {
    clearTimeout(longPress);
    longPress = setTimeout(() => { if (G && !G.moved && !G.started) { const ev = { clientX: e.clientX, clientY: e.clientY, target: e.target, preventDefault() { } }; G = null; onContextMenu(ev); } }, 550);
  }
  if (e.button === 1) { G = { type: 'pan', sx: e.clientX, sy: e.clientY, vx: S.view.x, vy: S.view.y, moved: true }; $('#stage').classList.add('panning'); return; }
  if (e.button !== 0) { G = null; return; }

  if (S.mode === 'relation') {
    if (ti.node) createRelation(S.relFrom, ti.node.dataset.id); else cancelMode();
    G = null; return;
  }
  if (ti.hnd) { G = { type: 'handle', rid: ti.hnd.dataset.rel, h: ti.hnd.dataset.h, before: snapshotState() }; return; }
  if (ti.act && ti.act.dataset.act === 'add') { addChild(S.primary); G = null; return; }
  if (ti.node && ti.act && !dbl) {
    const id = ti.node.dataset.id, act = ti.act.dataset.act;
    if (handleNodeAct(act, id, ti.act, e)) { G = null; return; }
  }
  if (ti.node) {
    const id = ti.node.dataset.id;
    if (dbl) { G = null; startEdit(id); return; }
    if (e.shiftKey || e.ctrlKey || e.metaKey) { toggleSel(id); G = null; return; }
    const wasSel = S.sel.has(id);
    if (!wasSel) selectOnly(id, { reveal: false }); else if (S.primary !== id) { S.primary = id; onSelectionChanged({ reveal: false }); }
    G = { type: 'node', id, sx: e.clientX, sy: e.clientY, w0: w, wasSel, started: false };
    return;
  }
  if (ti.rel) {
    const rid = ti.rel.dataset.rel;
    if (dbl || (ti.act && ti.act.dataset.act === 'rel-label' && S.selRel === rid)) editRelationLabel(rid); else selectRelation(rid);
    G = null; return;
  }
  if (ti.bnd) {
    const id = ti.bnd.dataset.bnd;
    if (dbl) editBoundaryLabel(id); else selectBoundary(id);
    G = null; return;
  }
  if (dbl) { G = null; addFloat(w[0], w[1]); return; }
  if (e.shiftKey) { G = { type: 'box', base: new Set(S.sel) }; S.box = { x0: w[0], y0: w[1], x1: w[0], y1: w[1] }; return; }
  G = { type: 'pan', sx: e.clientX, sy: e.clientY, vx: S.view.x, vy: S.view.y, moved: false };
  $('#stage').classList.add('panning');
}

function onPointerMove(e) {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (S.mode === 'relation') { S.mouseW = toWorld(e.clientX, e.clientY); drawOverlay(); }
  if (!G) { hoverTooltip(e); return; }
  if (G.type === 'pinch') {
    if (ptrs.size < 2) return;
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const k = clamp(G.k0 * d / G.d0, 0.08, 4);
    const r = stageRect();
    const wx = (G.m0[0] - r.left - G.v0.x) / G.v0.k, wy = (G.m0[1] - r.top - G.v0.y) / G.v0.k;
    S.view.k = k; S.view.x = m[0] - r.left - wx * k; S.view.y = m[1] - r.top - wy * k;
    applyView();
    return;
  }
  const dx = e.clientX - (G.sx ?? e.clientX), dy = e.clientY - (G.sy ?? e.clientY);
  if (G.type === 'pan') {
    if (Math.abs(dx) + Math.abs(dy) > 3) { G.moved = true; clearTimeout(longPress); }
    S.view.x = G.vx + dx; S.view.y = G.vy + dy;
    applyView();
  } else if (G.type === 'box') {
    const w = toWorld(e.clientX, e.clientY);
    S.box.x1 = w[0]; S.box.y1 = w[1];
    const x0 = Math.min(S.box.x0, S.box.x1), x1 = Math.max(S.box.x0, S.box.x1), y0 = Math.min(S.box.y0, S.box.y1), y1 = Math.max(S.box.y0, S.box.y1);
    S.sel = new Set(G.base);
    for (const it of S.L.items.values()) if (it.x < x1 && it.x + it.w > x0 && it.y < y1 && it.y + it.h > y0) S.sel.add(it.id);
    S.primary = [...S.sel].pop() || null;
    drawAll();
  } else if (G.type === 'handle') {
    const r = S.map.relations.find(x => x.id === G.rid);
    if (!r) return;
    const w = toWorld(e.clientX, e.clientY);
    const it = visibleItem(G.h === 'c1' ? r.from : r.to, S.L);
    if (!it) return;
    const c = center(it);
    r[G.h] = [Math.round(w[0] - c[0]), Math.round(w[1] - c[1])];
    $('#L-rel').innerHTML = relationsSVG(S.L);
  } else if (G.type === 'node') {
    if (!G.started) {
      if (Math.abs(dx) + Math.abs(dy) < 6) return;
      clearTimeout(longPress);
      startDrag(e);
      if (!G || G.type !== 'node') return;
    }
    updateDrag(e);
  }
}

function onPointerUp(e) {
  ptrs.delete(e.pointerId);
  clearTimeout(longPress);
  $('#stage').classList.remove('panning');
  if (!G) return;
  const g = G;
  if (g.type === 'pinch') { if (ptrs.size < 2) G = null; return; }
  G = null;
  if (g.type === 'pan') {
    if (!g.moved && !g.present && !e.shiftKey) { if (S.sel.size || S.selRel || S.selBnd) clearSelection(); }
    drawMinimap();
  } else if (g.type === 'box') { S.box = null; onSelectionChanged({ reveal: false }); }
  else if (g.type === 'handle') { if (pushUndoRaw(g.before)) afterChange({ animate: false }); }
  else if (g.type === 'node') {
    if (g.started) finishDrag(e, g);
    else if (g.wasSel && S.sel.size > 1) selectOnly(g.id, { reveal: false });
  }
}

function startDrag(e) {
  const id = G.id;
  let roots = S.sel.has(id) ? topSelected() : [id];
  if (roots.includes(S.map.root.id) || roots.includes(S.focusId)) {
    // Zentrum ziehen = Ansicht verschieben
    G = { type: 'pan', sx: G.sx, sy: G.sy, vx: S.view.x, vy: S.view.y, moved: true };
    return;
  }
  const ids = new Set(), base = new Map();
  for (const r of roots) { const it = S.L.items.get(r); if (!it) continue; const visit = t => { ids.add(t.id); base.set(t.id, [t.x, t.y]); t.children.forEach(visit); }; visit(it); }
  S.drag = { roots, ids, base, target: null, side: null };
  G.started = true;
  $('#stage').classList.add('dragging-node');
  // gezogene Knoten nach oben legen
  for (const r of ids) { const rec = nodeEls.get(r); if (rec) $('#L-nodes').appendChild(rec.g); }
}
function updateDrag(e) {
  const d = S.drag; if (!d) return;
  const w = toWorld(e.clientX, e.clientY);
  const dx = w[0] - G.w0[0], dy = w[1] - G.w0[1];
  for (const [id, b] of d.base) { const it = S.L.items.get(id); if (it) { it.x = b[0] + dx; it.y = b[1] + dy; } }
  d.dx = dx; d.dy = dy;
  d.target = (e.altKey || e.shiftKey) ? null : findDropTarget(w, d);
  if (d.target && d.target.id === S.map.root.id && S.map.settings.layout === 'mindmap') d.side = w[0] < S.L.root.x + S.L.root.w / 2 ? 'left' : 'right';
  drawAll();
  // Rand-Autoscroll
  const r = stageRect(), m = 40;
  let sx = 0, sy = 0;
  if (e.clientX < r.left + m) sx = 12; else if (e.clientX > r.right - m) sx = -12;
  if (e.clientY < r.top + m) sy = 12; else if (e.clientY > r.bottom - m) sy = -12;
  if (sx || sy) { S.view.x += sx; S.view.y += sy; applyView(false); }
  showHint(d.target ? (d.target.mode === 'child' ? 'Loslassen: als Unterthema einfügen' : 'Loslassen: ' + (d.target.mode === 'before' ? 'davor' : 'danach') + ' einfügen') : 'Alt: frei verschieben · Umschalt: als freies Thema lösen');
}
function findDropTarget(w, d) {
  let best = null, bestD = Infinity;
  const M = 28;
  for (const it of S.L.items.values()) {
    if (d.ids.has(it.id)) continue;
    if (w[0] < it.x - M || w[0] > it.x + it.w + M || w[1] < it.y - M || w[1] > it.y + it.h + M) continue;
    const cx = clamp(w[0], it.x, it.x + it.w), cy = clamp(w[1], it.y, it.y + it.h);
    const dd = Math.hypot(w[0] - cx, w[1] - cy);
    if (dd < bestD) { bestD = dd; best = it; }
  }
  if (!best) return null;
  const isTop = !best.parent;
  if (isTop) return { id: best.id, mode: 'child' };
  const vert = ['down', 'up', 'tl-up', 'tl-down'].includes(best.cdir);
  const inside = w[0] >= best.x && w[0] <= best.x + best.w && w[1] >= best.y && w[1] <= best.y + best.h;
  const rel = vert ? (w[0] - best.x) / best.w : (w[1] - best.y) / best.h;
  let mode = 'child';
  if (inside) mode = rel < 0.28 ? 'before' : rel > 0.72 ? 'after' : 'child';
  else if (vert) mode = w[0] < best.x ? 'before' : w[0] > best.x + best.w ? 'after' : 'child';
  else mode = w[1] < best.y ? 'before' : w[1] > best.y + best.h ? 'after' : 'child';
  return { id: best.id, mode };
}
function cancelDrag() {
  if (!S.drag) return;
  for (const [id, b] of S.drag.base) { const it = S.L.items.get(id); if (it) { it.x = b[0]; it.y = b[1]; } }
  S.drag = null; G = null;
  $('#stage').classList.remove('dragging-node');
  hideHint();
  drawAll();
}
function finishDrag(e, g) {
  const d = S.drag;
  S.drag = null;
  $('#stage').classList.remove('dragging-node');
  hideHint();
  if (!d) return;
  const dx = d.dx || 0, dy = d.dy || 0;
  if (d.target) { moveNodes(d.roots, d.target.id, d.target.mode, d.side); return; }
  const allFloat = d.roots.every(isFloatRoot);
  if (allFloat) { change(() => d.roots.forEach(id => { const n = getNode(id); n.fx = Math.round((n.fx || 0) + dx); n.fy = Math.round((n.fy || 0) + dy); }), { animate: false }); return; }
  if (e.shiftKey) {
    const w = toWorld(e.clientX, e.clientY);
    change(() => d.roots.forEach((id, i) => {
      if (isFloatRoot(id)) { const n = getNode(id); n.fx += dx; n.fy += dy; return; }
      const it = S.L.items.get(id);
      const sibs = siblingsOf(id), k = sibs.findIndex(n => n.id === id), n = sibs.splice(k, 1)[0];
      delete n.side; delete n.offset;
      n.fx = Math.round(it ? it.x + it.w / 2 : w[0]); n.fy = Math.round(it ? it.y + it.h / 2 : w[1] + i * 50);
      S.map.floats.push(n);
    }), { animate: false });
    return;
  }
  if (e.altKey) {
    change(() => d.roots.forEach(id => {
      const n = getNode(id);
      if (isFloatRoot(id)) { n.fx += dx; n.fy += dy; return; }
      const o = n.offset || { x: 0, y: 0 };
      n.offset = { x: Math.round(o.x + dx), y: Math.round(o.y + dy) };
    }), { animate: false });
    return;
  }
  refresh({ animate: true });
}

// Klicks auf Elemente innerhalb eines Knotens
function handleNodeAct(act, id, el, e) {
  switch (act) {
    case 'toggle': toggleCollapse(id); return true;
    case 'task': cycleTaskState(id); return true;
    case 'prog': cycleProgress([id]); return true;
    case 'prio': { const n = getNode(id); change(() => { n.priority = n.priority >= 6 ? undefined : (n.priority || 0) + 1; if (!n.priority) delete n.priority; }); return true; }
    case 'note': selectOnly(id, { reveal: false }); openPanelTab('content'); setTimeout(() => $('#f-note')?.focus(), 60); return true;
    case 'link': openNodeLink(id); return true;
    case 'tag': openSearch(false, '#' + el.dataset.v); return true;
    case 'due': case 'who': selectOnly(id, { reveal: false }); openPanelTab('content'); return true;
  }
  return false;
}
function openNodeLink(id) {
  const n = getNode(id); if (!n?.link) return;
  if (n.link.startsWith('node:')) {
    const tid = n.link.slice(5);
    if (!getNode(tid)) return toast('Ziel-Thema existiert nicht mehr', 'warn');
    revealNode(tid); selectOnly(tid); centerOn(tid); return;
  }
  const url = externalUrl(n.link);
  if (!url) return toast('Dieser Link-Typ wird nicht geöffnet');
  const a = h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' });
  document.body.appendChild(a); a.click(); a.remove();
}

function onWheel(e) {
  e.preventDefault();
  if (S.present && !e.ctrlKey) return;
  const zoom = e.ctrlKey || e.metaKey || (S.prefs.wheel === 'zoom' && !e.shiftKey);
  if (zoom) {
    const dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
    zoomAt(e.clientX, e.clientY, Math.exp(-clamp(dy, -60, 60) * (e.ctrlKey ? 0.01 : 0.004)));
  } else {
    const f = e.deltaMode === 1 ? 30 : 1;
    S.view.x -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * f;
    S.view.y -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * f;
    applyView();
  }
  hideTooltip();
}

function onContextMenu(e) {
  e.preventDefault();
  if (S.present) return;
  if (S.editing) commitEdit();
  const el = document.elementFromPoint(e.clientX, e.clientY) || e.target;
  const ti = targetInfo(el.closest ? el : e.target);
  const w = toWorld(e.clientX, e.clientY);
  if (ti.node) {
    const id = ti.node.dataset.id;
    if (!S.sel.has(id)) selectOnly(id, { reveal: false });
    showMenu(nodeMenuItems(id), e.clientX, e.clientY);
  } else if (ti.rel) { selectRelation(ti.rel.dataset.rel); showMenu(relationMenuItems(ti.rel.dataset.rel), e.clientX, e.clientY); }
  else if (ti.bnd) { selectBoundary(ti.bnd.dataset.bnd); showMenu(boundaryMenuItems(ti.bnd.dataset.bnd), e.clientX, e.clientY); }
  else showMenu(canvasMenuItems(w), e.clientX, e.clientY);
}

// ---------- Tastatur ----------
function navigate(dir, extend) {
  const L = S.L;
  const cur = L.items.get(S.primary);
  if (!cur) { selectOnly(S.focusId || S.map.root.id); return; }
  const [cx, cy] = center(cur);
  let best = null, bs = Infinity;
  for (const it of L.items.values()) {
    if (it === cur) continue;
    const [x, y] = center(it), dx = x - cx, dy = y - cy;
    let main, cross;
    if (dir === 'left') { main = -dx; cross = Math.abs(dy); }
    else if (dir === 'right') { main = dx; cross = Math.abs(dy); }
    else if (dir === 'up') { main = -dy; cross = Math.abs(dx); }
    else { main = dy; cross = Math.abs(dx); }
    if (main < 6) continue;
    // Überlappung in Querrichtung bevorzugen
    const overlap = (dir === 'left' || dir === 'right') ? (it.y < cur.y + cur.h && it.y + it.h > cur.y) : (it.x < cur.x + cur.w && it.x + it.w > cur.x);
    const score = main + cross * (overlap ? 0.6 : 2.5) + (it.parent === cur || cur.parent === it ? -20 : 0);
    if (score < bs) { bs = score; best = it; }
  }
  if (!best) return;
  if (extend) { S.sel.add(best.id); S.primary = best.id; onSelectionChanged(); }
  else selectOnly(best.id);
}

function onKeyDown(e) {
  if (S.present) return presentKey(e);
  if (e.target === $('#editor')) return;
  if (anyDialogOpen()) { if (e.key === 'Escape') { e.preventDefault(); closeTopDialog(); } return; }
  if (menuOpen()) { menuKey(e); return; }
  const tag = e.target.tagName;
  const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || e.target.isContentEditable;
  if (inField) { if (e.key === 'Escape') e.target.blur(); return; }
  const mod = e.ctrlKey || e.metaKey, k = e.key;
  const run = fn => { e.preventDefault(); fn(); };
  if (mod) {
    switch (k.toLowerCase()) {
      case 'z': return run(e.shiftKey ? redo : undo);
      case 'y': return run(redo);
      case 'a': return run(selectAll);
      case 'f': return run(e.shiftKey ? toggleFocusMode : () => openSearch());
      case 'h': return run(() => openSearch(true));
      case 's': return run(() => { saveNow(); takeSnapshot('Manuell gespeichert'); toast('Gespeichert – Version angelegt'); });
      case 'o': return run(openLibrary);
      case 'e': return run(openExport);
      case 'd': return run(duplicate);
      case 'b': return run(() => toggleStyleFlag('bold'));
      case 'i': return run(() => toggleStyleFlag('italic'));
      case 'u': return run(() => toggleStyleFlag('underline'));
      case 'k': return run(() => { if (S.primary) { openPanelTab('content'); setTimeout(() => $('#f-link')?.focus(), 60); } });
      case 'enter': return run(addParent);
      case '/': case '7': if (k === '/' || e.shiftKey) return run(toggleCollapseSel); break;
      case '0': return run(() => fitView());
      case '1': return run(() => zoomTo(1));
      case '=': case '+': return run(() => zoomBy(1.25));
      case '-': return run(() => zoomBy(0.8));
      case 'arrowup': return run(() => moveSibling(-1));
      case 'arrowdown': return run(() => moveSibling(1));
      case 'arrowleft': return run(outdent);
      case 'arrowright': return run(indent);
      case 'p': return run(openExport);
      case 'l': return run(openLibrary);
    }
    return;
  }
  if (e.altKey) {
    const c = e.code;
    if (/^Digit[0-6]$/.test(c)) return run(() => setPriority(+c.slice(5)));
    switch (c) {
      case 'KeyN': return run(() => { if (S.primary) { openPanelTab('content'); setTimeout(() => $('#f-note')?.focus(), 60); } });
      case 'KeyL': return run(() => { if (S.primary) { openPanelTab('content'); setTimeout(() => $('#f-link')?.focus(), 60); } });
      case 'KeyI': return run(insertImage);
      case 'KeyE': return run(() => openEmojiPicker());
      case 'KeyT': return run(toggleTask);
      case 'KeyR': return run(startRelationMode);
      case 'KeyB': return run(() => toggleBoundary());
      case 'KeyP': return run(() => cycleProgress());
      case 'KeyG': return run(() => openAI());
      case 'ArrowUp': return run(() => moveSibling(-1));
      case 'ArrowDown': return run(() => moveSibling(1));
      case 'ArrowLeft': return run(outdent);
      case 'ArrowRight': return run(indent);
    }
  }
  switch (k) {
    case 'Tab': case 'Insert': return run(() => e.shiftKey ? addParent() : addChild());
    case 'Enter': return run(() => addSibling(e.shiftKey));
    case 'Delete': case 'Backspace': return run(() => deleteSelection(e.shiftKey));
    case 'F2': case ' ': return run(() => { if (S.primary) startEdit(S.primary); else if (S.selRel) editRelationLabel(S.selRel); else if (S.selBnd) editBoundaryLabel(S.selBnd); });
    case 'Escape': return run(() => {
      if (S.mode) cancelMode();
      else if (S.search?.open) closeSearch();
      else if (S.sel.size || S.selRel || S.selBnd) clearSelection();
      else if (S.focusId) setFocus(null);
      else if (document.body.classList.contains('zen')) toggleZen();
    });
    case 'Home': return run(() => { selectOnly(S.focusId || S.map.root.id); centerOn(S.focusId || S.map.root.id); });
    case 'F5': return run(() => startPresentation());
    case 'ArrowUp': return run(() => navigate('up', e.shiftKey));
    case 'ArrowDown': return run(() => navigate('down', e.shiftKey));
    case 'ArrowLeft': return run(() => navigate('left', e.shiftKey));
    case 'ArrowRight': return run(() => navigate('right', e.shiftKey));
    case 'F1': case '?': if (k === 'F1' || e.shiftKey) return run(openShortcuts); break;
  }
  if (k.length === 1 && S.primary && !e.repeat) { e.preventDefault(); startEdit(S.primary, { replace: k }); }
}

// ---------- Zwischenablage ----------
const CLIP_MARK = '⁣gw⁣';
function onCopy(e, cut) {
  if (S.editing || isTypingTarget(e.target)) return;
  const data = serializeSelection();
  if (!data) return;
  S.clip = data;
  e.clipboardData.setData('text/plain', data.text);
  try { e.clipboardData.setData('text/html', `<meta name="gw-clip" content="${CLIP_MARK}"><pre>${esc(data.text)}</pre>`); } catch { }
  e.preventDefault();
  if (cut) deleteSelection(); else toast(data.nodes.length > 1 ? `${data.nodes.length} Themen kopiert` : 'Kopiert');
}
function isTypingTarget(t) { return t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); }
async function onPaste(e) {
  if (S.editing || isTypingTarget(e.target) || anyDialogOpen()) return;
  const cd = e.clipboardData;
  if (!cd) return;
  const file = [...cd.files].find(f => f.type.startsWith('image/'));
  if (file) { e.preventDefault(); return addImageFile(file); }
  const text = cd.getData('text/plain');
  if (!text) return;
  e.preventDefault();
  if (S.clip && text === S.clip.text) return pasteNodes(S.clip);
  pasteText(text);
}
function pasteText(text, parentId) {
  parentId = parentId || S.primary || S.focusId || S.map.root.id;
  const t = text.trim();
  if (/^https?:\/\/\S+$/.test(t)) {
    const nn = addChild(parentId, t.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 60), { edit: false });
    change(() => { getNode(nn.id).link = t; });
    return;
  }
  const nodes = parseOutline(text);
  if (!nodes.length) return;
  pasteNodes({ nodes, rels: [] }, parentId);
  if (nodes.length > 1 || nodes[0].children.length) toast(`${countAll(nodes)} Themen eingefügt`);
}
const countAll = arr => arr.reduce((s, n) => s + countNodes(n), 0);
