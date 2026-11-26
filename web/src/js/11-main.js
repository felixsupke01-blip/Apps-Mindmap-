// ===================== Start =====================
const COMMANDS = {
  child: () => addChild(), sibling: () => addSibling(), float: addFloatAtCenter, parent: addParent,
  relation: startRelationMode, boundary: () => toggleBoundary(),
  note: () => { if (!S.primary) return toast('Wähle zuerst ein Thema aus'); openPanelTab('content'); setTimeout(() => $('#f-note')?.focus(), 60); },
  link: () => { if (!S.primary) return toast('Wähle zuerst ein Thema aus'); openPanelTab('content'); setTimeout(() => $('#f-link')?.focus(), 60); },
  image: insertImage, emoji: openEmojiPicker, task: toggleTask, focus: toggleFocusMode, ai: openAI,
  undo, redo, search: () => S.search.open ? closeSearch() : openSearch(),
  outline: () => togglePref('outline'), panel: () => togglePref('panel'), present: startPresentation, dark: toggleDark, fullscreen: toggleFullscreen,
  zoomin: () => zoomBy(1.25), zoomout: () => zoomBy(0.8), fit: () => fitView(), library: openLibrary, export: openExport, import: openImport, newmap: openTemplates, share: openShare,
  help: openShortcuts, zen: toggleZen,
};
const DROPDOWNS = {
  priority: prioItems, layout: layoutItems, theme: themeItems,
  zoom: () => [...[0.25, 0.5, 0.75, 1, 1.5, 2, 3].map(k => ({ label: Math.round(k * 100) + ' %', checked: Math.abs(S.view.k - k) < 0.01, action: () => zoomTo(k) })), { sep: true }, { label: 'Alles einpassen', icon: 'fit', action: () => fitView() }],
  more: () => [
    { label: 'Übergeordnetes Thema', icon: 'parent', action: addParent, disabled: !S.primary },
    { label: 'Freies Thema', icon: 'float', action: addFloatAtCenter },
    { label: 'Beziehung', icon: 'relation', action: startRelationMode, disabled: !S.primary },
    { label: 'Rahmen', icon: 'boundary', action: () => toggleBoundary(), disabled: !S.sel.size },
    { label: 'Link', icon: 'link', action: COMMANDS.link, disabled: !S.primary },
    { label: 'Bild…', icon: 'image', action: insertImage },
    { label: 'Fokus', icon: 'focus', action: toggleFocusMode },
    { label: 'Ideen-Helfer', icon: 'bulb', sub: () => ideaItems(S.primary || S.map.root.id) },
  ],
  menu: () => Object.entries(MENU_LABELS).filter(([k]) => (k !== 'ai' || aiAvailable()) && !(isSimple() && MENU_ADV.includes(k))).map(([k, l]) => ({ label: l, sub: MENUS[k] })),
};

function bindUI() {
  $$('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.ic, +(el.dataset.size || 18))));
  $('#defs').innerHTML = defsSVG();
  const svg = $('#canvas'), stage = $('#stage');
  svg.addEventListener('pointerdown', onPointerDown);
  svg.addEventListener('pointermove', onPointerMove);
  svg.addEventListener('pointerup', onPointerUp);
  svg.addEventListener('pointercancel', e => { onPointerUp(e); cancelDrag(); });
  svg.addEventListener('pointerleave', hideTooltip);
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('contextmenu', onContextMenu);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('copy', e => onCopy(e, false));
  document.addEventListener('cut', e => onCopy(e, true));
  document.addEventListener('paste', onPaste);
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.menu') && !e.target.closest('[data-menu],[data-drop]')) hideMenus(); }, true);
  window.addEventListener('resize', debounce(() => { applyView(); }, 80));
  window.addEventListener('blur', () => { if (S.drag) cancelDrag(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.editing) commitEdit(); saveNow(); } });
  window.addEventListener('beforeunload', () => { if (S.editing) commitEdit(); saveNow(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (S.prefs.dark == null) applyDark(); });

  // Editor
  const ed = $('#editor');
  ed.addEventListener('input', onEditorInput);
  ed.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey) { e.preventDefault(); const mod = e.ctrlKey || e.metaKey; commitEdit(); if (mod) addSibling(); }
    else if (e.key === 'Tab') { e.preventDefault(); const id = S.editing?.id; commitEdit(); if (id && getNode(id)) { S.primary = id; S.sel = new Set([id]); if (e.shiftKey) addSibling(); else addChild(id); } }
    else if (e.key === 'Escape') { e.preventDefault(); commitEdit(); }
  });
  ed.addEventListener('blur', () => { setTimeout(() => { if (S.editing && document.activeElement !== ed) commitEdit(); }, 0); });
  ed.addEventListener('paste', e => {
    const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/'));
    if (f) { e.preventDefault(); const id = S.editing?.id; commitEdit(); if (id) { S.sel = new Set([id]); S.primary = id; } addImageFile(f); }
  });

  // Titel
  const title = $('#map-title');
  title.addEventListener('change', () => { const v = title.value.trim() || 'Mindmap'; change(() => { S.map.title = v; }); });
  title.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); title.blur(); } });

  // Menüleiste
  $$('[data-menu]').forEach(b => {
    const open = () => {
      const k = b.dataset.menu;
      hideMenus();
      b.classList.add('open');
      const r = b.getBoundingClientRect();
      showMenu(MENUS[k](), r.left, r.bottom + 4);
    };
    b.addEventListener('click', e => { e.stopPropagation(); if (b.classList.contains('open')) hideMenus(); else open(); });
    b.addEventListener('mouseenter', () => { if (menuOpen() && $('.menubtn.open') && !b.classList.contains('open')) open(); });
  });
  $$('[data-drop]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    if (b.classList.contains('open')) { hideMenus(); return; }
    hideMenus();
    const r = b.getBoundingClientRect();
    b.classList.add('open', 'menubtn');
    showMenu(DROPDOWNS[b.dataset.drop](), r.left, r.bottom + 4);
  }));
  $('#example-close').addEventListener('click', () => closeExample());
  $$('.mode-switch [data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $$('[data-cmd]').forEach(b => b.addEventListener('click', () => { const f = COMMANDS[b.dataset.cmd]; if (f) f(); }));
  $$('#panel-tabs button').forEach(b => b.addEventListener('click', () => openPanelTab(b.dataset.tab)));

  // Suche
  const sq = $('#search-q');
  sq.addEventListener('input', () => updateSearchMatches(true));
  sq.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); gotoMatch(S.search.idx + (e.shiftKey ? -1 : 1)); }
    else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
  });
  $('#search-r').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); replaceMatches(e.ctrlKey || e.metaKey); } else if (e.key === 'Escape') closeSearch(); });
  $('#search-prev').onclick = () => gotoMatch(S.search.idx - 1);
  $('#search-next').onclick = () => gotoMatch(S.search.idx + 1);
  $('#search-close').onclick = closeSearch;
  $('#search-toggle-r').onclick = () => $('#searchbar').classList.toggle('with-replace');
  $('#search-rep').onclick = () => replaceMatches(false);
  $('#search-repall').onclick = () => replaceMatches(true);
  $('#search-notes').onchange = e => { S.search.notes = e.target.checked; updateSearchMatches(true); };
  $('#search-cs').onchange = e => { S.search.cs = e.target.checked; updateSearchMatches(true); };

  // Präsentation
  $('#present-prev').onclick = presentPrev;
  $('#present-next').onclick = presentNext;
  $('#present-exit').onclick = stopPresentation;
  $('#present-all').onclick = () => fitView();

  // Gliederung
  initOutline();
  $('#ol-expand').onclick = () => setCollapseAll(false);
  $('#ol-collapse').onclick = () => setCollapseAll(true, 1);
  $('#ol-close').onclick = () => togglePref('outline');
  $('#panel-close').onclick = () => togglePref('panel');
  initMinimap();

  // Dateien auf die Fläche ziehen
  stage.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); stage.classList.add('drop-over'); } });
  stage.addEventListener('dragleave', e => { if (e.target === stage || !stage.contains(e.relatedTarget)) stage.classList.remove('drop-over'); });
  stage.addEventListener('drop', e => {
    e.preventDefault(); stage.classList.remove('drop-over');
    const files = [...e.dataTransfer.files];
    if (!files.length) return;
    const w = toWorld(e.clientX, e.clientY);
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('g.node');
    files.forEach(f => {
      if (f.type.startsWith('image/')) { if (el) { S.sel = new Set([el.dataset.id]); S.primary = el.dataset.id; } else { S.sel.clear(); S.primary = null; } addImageFile(f, w); }
      else importFile(f, el ? 'insert' : 'new');
    });
  });

  // Vorschau-Rendering für Panel bei Fokusverlust aktualisieren
  $('#panel').addEventListener('focusout', () => setTimeout(() => { if (!$('#panel').contains(document.activeElement)) updatePanel(true); }, 0));
}

function initCaps() {
  updateAIVisibility();
  if (DESK) $$('[data-menu="ai"]').forEach(b => { b.hidden = true; });
  if (!S.caps.inArtifact) return;
  /*<claude*/
  const c = window.claude;
  c.use('downloads').then(d => { S.caps.downloads = d || null; }).catch(() => { });
  c.use('sample').then(async s => {
    S.caps.sample = s || null;
    if (s) { try { const lim = await s.limits(); S.caps.sampleImages = !!lim?.images; } catch { } }
    updateAIVisibility();
  }).catch(() => { });
  Promise.all([c.use('db'), c.use('user')]).then(([db, user]) => { if (db && user) Cloud.init(db, user); }).catch(() => { });
  /*claude>*/
}

function init() {
  loadPrefs();
  bindUI();
  applyDark();
  let m = null;
  const last = LS.get(K.last);
  if (last) m = Store.load(last);
  if (!m) { const ix = Store.index(); if (ix.length) m = Store.load(ix[0].id); }
  const first = !m;
  if (!m) { m = isSimple() ? blankMap() : welcomeMap(); S.autoWelcome = m.id; }
  else if (isSimple() && isExample(m)) { const other = Store.index().find(x => x.id !== m.id && !isExample(x)); m = other ? Store.load(other.id) : m; }
  openMapObject(m, { fresh: first });
  applyLayoutPrefs();
  setTimeout(() => fitView(false), 30); // nach dem Ein-/Ausblenden der Seitenleisten zentrieren
  if (first) { if (isSimple() && S.map) selectOnly(S.map.root.id, { reveal: false }); setTimeout(() => toast(isSimple() ? 'Tippe einfach los, um das zentrale Thema zu benennen – Tab fügt ein Unterthema hinzu.' : 'Willkommen! Doppelklicke ein Thema zum Bearbeiten – Tab fügt ein Unterthema hinzu.', 'info', 6500), 600); }
  setStatusSaved(true);
  if (document.fonts?.ready) document.fonts.ready.then(() => { clearMeasureCache(); nodeEls.forEach(r => { r.key = null; }); refresh({ animate: false }); });
  checkShareHash();
  initCaps();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

// Test-Schnittstelle (nur mit ?gwtest in der Adresse)
if (/[?&]gwtest/.test(location.search)) window.__gw = { S, IDX, setLayout, setTheme, change, getNode, refresh, selectOnly, addChild, moveNodes, duplicate, setFocus, toggleBoundary, createRelation, startPresentation, stopPresentation, presentNext, openSearch, closeSearch, newMapFromTemplate, TEMPLATES, THEMES, LAYOUTS, openLibrary, openExport, openImport, openAI, openStats, openVersions, openShortcuts, openTemplates, openGuide, togglePref, toMarkdown, toOPML, toFreeMind, toMermaid, toCSV, toHTMLDoc, toJSON, buildExportSVG, makePDF, rasterize, parseOutline, parseOPML, parseFreeMind, sanitizeMap, openMapObject, welcomeMap, fitView, undo, redo, countNodes, allNodes, exportAs, setMapSetting, setCollapseAll, applyIdeaSet, sortChildren, setFilter, mapStats };
