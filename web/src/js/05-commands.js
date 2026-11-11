// ===================== Befehle (Knoten-Operationen) =====================
function pushUndoRaw(before) {
  if (before === snapshotState()) return false;
  S.undo.push(before); if (S.undo.length > 150) S.undo.shift();
  S.redo.length = 0; _lastMerge = null;
  return true;
}

function selectOnly(id, opt = {}) {
  S.sel.clear();
  if (id) S.sel.add(id);
  S.primary = id || null;
  S.selRel = null; S.selBnd = null;
  onSelectionChanged(opt);
}
function toggleSel(id) {
  S.selRel = null; S.selBnd = null;
  if (S.sel.has(id)) { S.sel.delete(id); if (S.primary === id) S.primary = [...S.sel].pop() || null; }
  else { S.sel.add(id); S.primary = id; }
  onSelectionChanged();
}
function clearSelection() { S.sel.clear(); S.primary = null; S.selRel = null; S.selBnd = null; onSelectionChanged(); }
function selectAll() { S.sel = new Set(S.L.items.keys()); S.primary = S.primary || S.map.root.id; S.selRel = null; S.selBnd = null; onSelectionChanged(); }
function selectRelation(rid) { S.sel.clear(); S.primary = null; S.selBnd = null; S.selRel = rid; onSelectionChanged(); }
function selectBoundary(id) { S.sel.clear(); S.primary = null; S.selRel = null; S.selBnd = id; onSelectionChanged(); }
function onSelectionChanged(opt = {}) {
  drawAll();
  updatePanel();
  updateToolbarState();
  if (opt.reveal !== false && S.primary) ensureVisible(S.primary);
  outlineHighlight();
}

// Knoten sichtbar machen (Vorfahren aufklappen, Fokus verlassen)
function revealNode(id) {
  const anc = ancestors(id);
  let changed = false;
  for (const a of anc) if (a.collapsed) { a.collapsed = false; changed = true; }
  if (S.focusId && id !== S.focusId && !anc.some(a => a.id === S.focusId)) { S.focusId = null; changed = true; updateBreadcrumbs(); }
  if (changed) { scheduleSave(); refresh({ animate: true }); }
}

function sideForNewRootChild() {
  const L = S.L;
  let r = 0, l = 0;
  for (const c of S.map.root.children) {
    const it = L?.items.get(c.id);
    const side = c.side || it?.side || 'right';
    const cnt = countNodes(c);
    if (side === 'left') l += cnt; else r += cnt;
  }
  return r <= l ? 'right' : 'left';
}

function addChild(parentId = S.primary, text = '', opt = {}) {
  if (S.editing) commitEdit();
  parentId = parentId || (S.focusId || S.map.root.id);
  const p = getNode(parentId);
  if (!p) return;
  let nn;
  change(() => {
    p.collapsed = false;
    nn = newNode(text);
    if (p === S.map.root && S.map.settings.layout === 'mindmap') nn.side = sideForNewRootChild();
    if (opt.index != null) p.children.splice(opt.index, 0, nn); else p.children.push(nn);
  });
  selectOnly(nn.id);
  if (opt.edit !== false) startEdit(nn.id, { isNew: true });
  return nn;
}

function addSibling(before = false) {
  if (S.editing) commitEdit();
  const id = S.primary;
  if (!id) return addChild(S.map.root.id);
  if (isRoot(id) || id === S.focusId) return addChild(id);
  if (isFloatRoot(id)) {
    const f = getNode(id), it = S.L.items.get(id);
    return addFloat(f.fx || 0, (f.fy || 0) + (before ? -1 : 1) * ((it?.h || 40) + 40));
  }
  const p = getParent(id);
  const i = p.children.findIndex(n => n.id === id);
  let nn;
  change(() => {
    nn = newNode('');
    if (p === S.map.root) nn.side = getNode(id).side || S.L.items.get(id)?.side;
    p.children.splice(before ? i : i + 1, 0, nn);
  });
  selectOnly(nn.id);
  startEdit(nn.id, { isNew: true });
}

function addParent() {
  const id = S.primary;
  if (!id || isRoot(id)) return;
  if (S.editing) commitEdit();
  let nn;
  change(() => {
    const sibs = siblingsOf(id), i = sibs.findIndex(n => n.id === id), n = sibs[i];
    nn = newNode('');
    if (isFloatRoot(id)) { nn.fx = n.fx; nn.fy = n.fy; delete n.fx; delete n.fy; }
    if (n.side) nn.side = n.side;
    nn.children = [n];
    sibs.splice(i, 1, nn);
  });
  selectOnly(nn.id);
  startEdit(nn.id, { isNew: true });
}

function addFloat(x, y, text = '') {
  if (S.editing) commitEdit();
  if (S.focusId) { S.focusId = null; updateBreadcrumbs(); }
  let nn;
  change(() => { nn = newNode(text); nn.fx = Math.round(x); nn.fy = Math.round(y); S.map.floats.push(nn); });
  selectOnly(nn.id);
  startEdit(nn.id, { isNew: true });
  return nn;
}

function removeNodeIds(ids) {
  const gone = new Set();
  for (const id of ids) { const n = getNode(id); if (n) walkTree(n, x => { gone.add(x.id); }); }
  for (const id of ids) {
    const sibs = siblingsOf(id);
    if (!sibs) continue;
    const i = sibs.findIndex(n => n.id === id);
    if (i >= 0) sibs.splice(i, 1);
  }
  S.map.relations = S.map.relations.filter(r => !gone.has(r.from) && !gone.has(r.to));
  return gone;
}

function deleteSelection(keepChildren = false) {
  if (S.editing) return;
  if (S.selRel) { const rid = S.selRel; change(() => { S.map.relations = S.map.relations.filter(r => r.id !== rid); }); S.selRel = null; return; }
  if (S.selBnd) { const id = S.selBnd; change(() => { delete getNode(id).boundary; }); S.selBnd = null; updatePanel(); return; }
  let ids = topSelected().filter(id => !isRoot(id));
  if (!ids.length) { if (S.sel.has(S.map.root.id)) toast('Das zentrale Thema kann nicht gelöscht werden'); return; }
  if (S.focusId && ids.includes(S.focusId)) { S.focusId = null; updateBreadcrumbs(); }
  // Nachfolger für die Auswahl bestimmen
  const first = ids[0];
  const sibs = siblingsOf(first) || [];
  const i = sibs.findIndex(n => n.id === first);
  let next = sibs.find((n, j) => j > i && !ids.includes(n.id)) || [...sibs].reverse().find((n, j) => sibs.length - 1 - j < i && !ids.includes(n.id)) || getParent(first);
  change(() => {
    if (keepChildren) {
      for (const id of ids) {
        const n = getNode(id), s = siblingsOf(id), k = s.findIndex(x => x.id === id);
        const float = isFloatRoot(id);
        if (float) n.children.forEach((c, j) => { c.fx = (n.fx || 0) + 60; c.fy = (n.fy || 0) + j * 50; });
        s.splice(k, 1, ...n.children.map(c => { if (getParent(id) === S.map.root) c.side = n.side; return c; }));
        S.map.relations = S.map.relations.filter(r => r.from !== id && r.to !== id);
      }
    } else removeNodeIds(ids);
  });
  selectOnly(next ? next.id : null);
}

function moveSibling(delta) {
  const ids = topSelected();
  if (!ids.length) return;
  const id = S.primary && ids.includes(S.primary) ? S.primary : ids[0];
  if (isRoot(id) || isFloatRoot(id)) return;
  change(() => {
    const p = getParent(id), sibs = p.children;
    let i = sibs.findIndex(n => n.id === id);
    if (p === S.map.root && S.map.settings.layout === 'mindmap') {
      // Innerhalb derselben Seite verschieben
      const side = S.L.items.get(id)?.side;
      const same = sibs.map((n, k) => [n, k]).filter(([n]) => (S.L.items.get(n.id)?.side || n.side) === side);
      const pos = same.findIndex(([n]) => n.id === id), tgt = same[pos + delta];
      if (!tgt) return;
      const n = sibs[i];
      n.side = side;
      sibs.splice(i, 1); sibs.splice(tgt[1], 0, n);
      return;
    }
    const j = i + delta;
    if (j < 0 || j >= sibs.length) return;
    [sibs[i], sibs[j]] = [sibs[j], sibs[i]];
  });
}

function indent() { // wird Kind des vorherigen Geschwisters
  const id = S.primary;
  if (!id || isRoot(id) || isFloatRoot(id)) return;
  const p = getParent(id), i = p.children.findIndex(n => n.id === id);
  if (i <= 0) return toast('Kein vorheriges Geschwister vorhanden');
  change(() => { const n = p.children.splice(i, 1)[0]; const prev = p.children[i - 1]; prev.collapsed = false; delete n.side; prev.children.push(n); });
}
function outdent() { // wird Geschwister des Elternteils
  const id = S.primary;
  if (!id) return;
  const p = getParent(id);
  if (!p || p === S.map.root || p.id === S.focusId) return;
  const gp = getParent(p.id);
  change(() => {
    const n = p.children.splice(p.children.findIndex(x => x.id === id), 1)[0];
    if (gp) { gp.children.splice(gp.children.findIndex(x => x.id === p.id) + 1, 0, n); if (gp === S.map.root) n.side = p.side; }
    else { const fi = S.map.floats.findIndex(f => f.id === p.id); n.fx = (p.fx || 0); n.fy = (p.fy || 0) + 80; S.map.floats.splice(fi + 1, 0, n); }
  });
}

function toggleCollapse(id, val) {
  const n = getNode(id);
  if (!n || !n.children.length) return;
  if (isRoot(id) || id === S.focusId) { if (val !== false) toast('Das Zentrum lässt sich nicht einklappen – nutze „Alle einklappen“'); return; }
  change(() => { n.collapsed = val ?? !n.collapsed; });
  if (n.collapsed && S.primary && isDescendant(S.primary, id)) selectOnly(id);
}
function toggleCollapseSel() { const ids = topSelected(); if (!ids.length) return; const v = !getNode(ids[0]).collapsed; change(() => ids.forEach(id => { const n = getNode(id); if (n.children.length && !isRoot(id)) n.collapsed = v; })); }
function setCollapseAll(collapsed, level = null, under = null) {
  change(() => {
    const visit = (n, d) => {
      if (n.children.length && n !== S.map.root) n.collapsed = level != null ? d >= level : collapsed;
      n.children.forEach(c => visit(c, d + 1));
    };
    const roots = under ? [getNode(under)] : [S.map.root, ...S.map.floats];
    roots.forEach(r => { if (under) { r.collapsed = false; r.children.forEach(c => visit(c, 1)); } else visit(r, 0); });
  });
  if (S.primary && !S.L.items.has(S.primary)) selectOnly(null);
}

function sortChildren(id, mode = 'az') {
  const n = getNode(id || S.primary || S.map.root.id);
  if (!n || n.children.length < 2) return toast('Keine Unterthemen zum Sortieren');
  const coll = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
  const fns = {
    az: (a, b) => coll.compare(a.text, b.text),
    za: (a, b) => coll.compare(b.text, a.text),
    prio: (a, b) => (a.priority || 99) - (b.priority || 99),
    prog: (a, b) => (b.progress ?? -1) - (a.progress ?? -1),
    due: (a, b) => (a.due || '9999').localeCompare(b.due || '9999'),
    done: (a, b) => (a.task === 'done') - (b.task === 'done'),
    size: (a, b) => countNodes(b) - countNodes(a),
  };
  change(() => { n.children.sort(fns[mode] || fns.az); });
  toast('Unterthemen sortiert');
}

function cloneWithNewIds(n, idMap = new Map()) {
  const c = clone(n);
  const fix = x => { const old = x.id; x.id = uid(); idMap.set(old, x.id); x.children.forEach(fix); };
  fix(c);
  return c;
}

function duplicate() {
  const ids = topSelected().filter(id => !isRoot(id));
  if (!ids.length) return;
  const created = [];
  change(() => {
    for (const id of ids) {
      const sibs = siblingsOf(id), i = sibs.findIndex(n => n.id === id);
      const idMap = new Map();
      const c = cloneWithNewIds(sibs[i], idMap);
      if (isFloatRoot(id)) { c.fy = (c.fy || 0) + 70; c.fx = (c.fx || 0) + 30; }
      sibs.splice(i + 1, 0, c);
      // interne Beziehungen mitkopieren
      for (const r of [...S.map.relations]) if (idMap.has(r.from) && idMap.has(r.to)) S.map.relations.push({ ...clone(r), id: uid(), from: idMap.get(r.from), to: idMap.get(r.to) });
      created.push(c.id);
    }
  });
  S.sel = new Set(created); S.primary = created[created.length - 1]; onSelectionChanged();
  toast(created.length > 1 ? `${created.length} Themen dupliziert` : 'Thema dupliziert');
}

// Drag & Drop: Knoten an neue Stelle verschieben
function moveNodes(ids, targetId, mode, side) {
  const target = getNode(targetId);
  if (!target) return;
  ids = ids.filter(id => id !== targetId && !isDescendant(targetId, id) && !isRoot(id));
  if (!ids.length) return;
  change(() => {
    const moving = ids.map(id => getNode(id));
    for (const id of ids) {
      const sibs = siblingsOf(id); const i = sibs.findIndex(n => n.id === id);
      sibs.splice(i, 1);
    }
    for (const n of moving) { delete n.fx; delete n.fy; delete n.offset; }
    if (mode === 'child') {
      target.collapsed = false;
      for (const n of moving) {
        if (target === S.map.root) n.side = side || n.side; else delete n.side;
        target.children.push(n);
      }
    } else {
      reindex();
      const sibs = siblingsOf(targetId);
      const tp = getParent(targetId);
      let i = sibs.findIndex(n => n.id === targetId);
      if (mode === 'after') i++;
      for (const n of moving) {
        if (!tp) { n.fx = (target.fx || 0); n.fy = (target.fy || 0) + 60; }
        if (tp === S.map.root) n.side = target.side || S.L.items.get(targetId)?.side; else delete n.side;
        sibs.splice(i++, 0, n);
      }
    }
  });
}

function detachToFloat(id, x, y) {
  if (isRoot(id) || isFloatRoot(id)) return;
  change(() => {
    const sibs = siblingsOf(id), i = sibs.findIndex(n => n.id === id);
    const n = sibs.splice(i, 1)[0];
    delete n.side; delete n.offset;
    const it = S.L.items.get(id);
    n.fx = Math.round(x ?? (it ? it.x + it.w / 2 + 40 : 0)); n.fy = Math.round(y ?? (it ? it.y + it.h / 2 + 40 : 0));
    S.map.floats.push(n);
  });
  toast('Als freies Thema gelöst');
}
function attachFloatToPrimary(id) {
  // freies Thema an ausgewähltes Thema hängen
}

// ---------- Eigenschaften setzen ----------
function targets() { return [...S.sel].map(getNode).filter(Boolean); }
function setProp(key, value, opt = {}) {
  const ns = opt.nodes || targets();
  if (!ns.length) return;
  change(() => ns.forEach(n => { if (value === undefined || value === null || value === '') delete n[key]; else n[key] = typeof value === 'function' ? value(n[key], n) : value; if (n[key] === undefined || n[key] === null) delete n[key]; }), { merge: opt.merge });
}
function setStyle(key, value, opt = {}) {
  const ns = opt.nodes || targets();
  if (!ns.length) return;
  change(() => ns.forEach(n => {
    n.style = n.style || {};
    if (value === undefined || value === null || value === '') delete n.style[key]; else n.style[key] = value;
    if (!Object.keys(n.style).length) delete n.style;
  }), { merge: opt.merge });
  if (opt.recent && value) pushRecentColor(value);
}
function toggleStyleFlag(key) {
  const ns = targets(); if (!ns.length) return;
  const on = !ns.every(n => n.style?.[key] || (key === 'bold' && S.L.items.get(n.id)?.rs.weight >= 600 && n.style?.bold !== false));
  setStyle(key, key === 'bold' ? on : (on || undefined));
}
function resetStyle() { change(() => targets().forEach(n => { delete n.style; delete n.offset; })); toast('Stil zurückgesetzt'); }
function copyStyle() { const n = getNode(S.primary); if (!n) return; S.styleClip = clone(n.style || {}); toast('Stil kopiert – mit „Stil einfügen“ übertragen'); }
function pasteStyle() { if (!S.styleClip) return toast('Zuerst einen Stil kopieren'); change(() => targets().forEach(n => { n.style = clone(S.styleClip); if (!Object.keys(n.style).length) delete n.style; })); }
function pushRecentColor(c) { const r = S.prefs.recentColors; const i = r.indexOf(c); if (i >= 0) r.splice(i, 1); r.unshift(c); r.length = Math.min(r.length, 10); savePrefs(); }

function toggleTask() {
  const ns = targets(); if (!ns.length) return;
  change(() => ns.forEach(n => { n.task = !n.task ? 'todo' : n.task === 'todo' ? 'done' : undefined; if (!n.task) delete n.task; }));
}
function cycleTaskState(id) {
  const n = getNode(id);
  change(() => { n.task = n.task === 'done' ? 'todo' : 'done'; if (n.task === 'done' && n.progress != null) n.progress = 100; });
  if (n.task === 'done') celebrate(id);
}
function setPriority(p) { setProp('priority', p || undefined); }
function cycleProgress(ids) {
  const ns = ids ? ids.map(getNode) : targets(); if (!ns.length) return;
  change(() => ns.forEach(n => { const v = n.progress == null ? 0 : n.progress >= 100 ? null : Math.min(100, Math.floor(n.progress / 25) * 25 + 25); if (v == null) delete n.progress; else n.progress = v; }));
}
function toggleIcon(icon) {
  const ns = targets(); if (!ns.length) return toast('Wähle zuerst ein Thema aus');
  const has = ns.every(n => (n.icons || []).includes(icon));
  change(() => ns.forEach(n => {
    n.icons = (n.icons || []).filter(i => i !== icon);
    if (!has) n.icons.push(icon);
    if (!n.icons.length) delete n.icons;
  }));
  const r = S.prefs.recentEmoji; const i = r.indexOf(icon); if (i >= 0) r.splice(i, 1); r.unshift(icon); r.length = Math.min(r.length, 16); savePrefs();
}
function toggleBoundary(id) {
  const ids = id ? [id] : topSelected();
  if (!ids.length) return toast('Wähle zuerst ein Thema aus');
  const on = !ids.every(i => getNode(i).boundary);
  change(() => ids.forEach(i => { const n = getNode(i); if (on) n.boundary = n.boundary || { label: '' }; else delete n.boundary; }));
  if (on && ids.length === 1) selectBoundary(ids[0]);
}

// ---------- Beziehungen ----------
function startRelationMode() {
  if (!S.primary) return toast('Wähle zuerst das Start-Thema aus');
  S.mode = 'relation'; S.relFrom = S.primary;
  $('#stage').classList.add('mode-relation');
  showHint('Klicke auf das Ziel-Thema für die Beziehung · Esc bricht ab');
}
function cancelMode() {
  S.mode = null; S.relFrom = null; S.mouseW = null;
  $('#stage').classList.remove('mode-relation');
  hideHint(); drawOverlay();
}
function createRelation(from, to) {
  cancelMode();
  if (!from || !to || from === to) return;
  const a = S.L.items.get(from), b = S.L.items.get(to);
  if (!a || !b) return;
  const ac = center(a), bc = center(b);
  const dx = bc[0] - ac[0], dy = bc[1] - ac[1], len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(90, len * 0.3);
  const px = -dy / len * bend, py = dx / len * bend;
  const r = { id: uid(), from, to, label: '', c1: [Math.round(dx * 0.3 + px), Math.round(dy * 0.3 + py)], c2: [Math.round(-dx * 0.3 + px), Math.round(-dy * 0.3 + py)], arrow: 'end' };
  change(() => S.map.relations.push(r));
  selectRelation(r.id);
}

// ---------- Fokus (Zweig isolieren) ----------
function setFocus(id) {
  if (S.editing) commitEdit();
  if (id && isRoot(id)) id = null;
  S.focusId = id || null;
  updateBreadcrumbs();
  refresh({ animate: false });
  fitView(true);
  if (id) toast('Fokus-Modus: nur dieser Zweig wird angezeigt');
}
function toggleFocusMode() { if (S.focusId) setFocus(null); else if (S.primary) setFocus(S.primary); else toast('Wähle zuerst ein Thema aus'); }

// ---------- Kopieren / Einfügen ----------
function serializeSelection() {
  const ids = topSelected();
  if (!ids.length) return null;
  const nodes = ids.map(id => clone(getNode(id)));
  const all = new Set(); nodes.forEach(n => walkTree(n, x => { all.add(x.id); }));
  const rels = S.map.relations.filter(r => all.has(r.from) && all.has(r.to)).map(clone);
  return { nodes, rels, text: nodes.map(n => toIndentedText(n)).join('\n') };
}
function pasteNodes(data, parentId) {
  parentId = parentId || S.primary || S.map.root.id;
  const p = getNode(parentId) || S.map.root;
  const created = [];
  change(() => {
    const idMap = new Map();
    for (const n of data.nodes) {
      const c = cloneWithNewIds(n, idMap);
      delete c.fx; delete c.fy; delete c.offset;
      if (p === S.map.root && S.map.settings.layout === 'mindmap') c.side = sideForNewRootChild(); else delete c.side;
      p.collapsed = false;
      p.children.push(c);
      created.push(c.id);
    }
    for (const r of data.rels || []) if (idMap.has(r.from) && idMap.has(r.to)) S.map.relations.push({ ...r, id: uid(), from: idMap.get(r.from), to: idMap.get(r.to) });
  });
  if (created.length) { S.sel = new Set(created); S.primary = created[0]; onSelectionChanged(); }
}

// Konfetti bei erledigten Aufgaben
function celebrate(id) {
  if (reducedMotion() || !S.prefs.anim) return;
  const it = S.L.items.get(id); if (!it) return;
  const [sx, sy] = worldToScreen(it.x + it.w / 2, it.y + it.h / 2);
  const stage = $('#stage'), r = stage.getBoundingClientRect();
  const cols = paletteColors(S.map);
  for (let i = 0; i < 18; i++) {
    const d = h('i', { class: 'confetti', style: { left: (sx - r.left) + 'px', top: (sy - r.top) + 'px', background: cols[i % cols.length] } });
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 60;
    d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v + 30}px) rotate(${Math.random() * 400}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => d.remove();
    stage.appendChild(d);
  }
}
