// ===================== Menüs =====================
const COLOR_NAMES = ['Rot', 'Orange', 'Bernstein', 'Gelb', 'Grün', 'Hellgrün', 'Petrol', 'Türkis', 'Blau', 'Indigo', 'Violett', 'Lila', 'Himbeere', 'Pink', 'Grau', 'Dunkelgrau', 'Schwarz', 'Weiß'];
const colorItems = (fn, cur) => [{ label: 'Standard (Theme)', icon: 'reset', action: () => fn(null) }, { sep: true }, ...SWATCHES.slice(0, 18).map((c, i) => ({ label: COLOR_NAMES[i] || c, swatch: c, checked: cur === c, action: () => fn(c) }))];
const prioItems = () => [{ label: 'Keine', kbd: 'Alt+0', action: () => setPriority(0) }, ...[1, 2, 3, 4, 5, 6].map(p => ({ label: 'Priorität ' + p, swatch: PRIO_COLORS[p - 1], kbd: 'Alt+' + p, action: () => setPriority(p) }))];
const progItems = () => [{ label: 'Aus', action: () => setProp('progress', undefined) }, ...[0, 25, 50, 75, 100].map(v => ({ label: v + ' %', action: () => setProp('progress', v) }))];
const layoutItems = () => Object.entries(LAYOUTS).map(([k, v]) => ({ label: v.name, checked: S.map.settings.layout === k, action: () => setLayout(k) }));
const themeItems = () => Object.entries(THEMES).map(([k, v]) => ({ label: v.name, swatch: v.root.fill !== 'none' ? v.root.fill : v.bg, checked: S.map.settings.theme === k, action: () => setTheme(k) }));
const lineItems = () => Object.entries(LINESTYLES).map(([k, v]) => ({ label: v, checked: setting('line') === k, action: () => setMapSetting('line', k) }));
const paletteItems = () => Object.entries(PALETTES).map(([k, v]) => ({ label: v.name, swatch: v.c[0], checked: setting('palette') === k, action: () => setMapSetting('palette', k) }));
const patternItems = () => Object.entries({ none: 'Keins', dots: 'Punkte', grid: 'Raster', lines: 'Linien' }).map(([k, v]) => ({ label: v, checked: setting('pattern') === k, action: () => setMapSetting('pattern', k) }));
const levelItems = () => [1, 2, 3, 4].map(l => ({ label: 'Bis Ebene ' + l, action: () => setCollapseAll(true, l) }));
const sortItems = id => [['az', 'A → Z'], ['za', 'Z → A'], ['prio', 'Nach Priorität'], ['due', 'Nach Fälligkeit'], ['prog', 'Nach Fortschritt'], ['done', 'Erledigte nach unten'], ['size', 'Nach Größe des Zweigs']].map(([k, l]) => ({ label: l, action: () => sortChildren(id, k) }));
const ideaItems = id => [
  { label: 'KI: Ideen vorschlagen', icon: 'sparkles', hidden: !aiAvailable(), action: () => aiIdeas(id, 'ideas') },
  { label: 'KI: Zweig ausarbeiten', icon: 'sparkles', hidden: !aiAvailable(), action: () => aiIdeas(id, 'expand') },
  { label: 'KI: Kritische Fragen', icon: 'sparkles', hidden: !aiAvailable(), action: () => aiIdeas(id, 'questions') },
  { label: 'KI: Nächste Schritte', icon: 'sparkles', hidden: !aiAvailable(), action: () => aiIdeas(id, 'tasks') },
  aiAvailable() ? { sep: true } : null,
  ...Object.entries(IDEA_SETS).map(([k, v]) => ({ label: v.name, icon: 'bulb', action: () => applyIdeaSet(k, id) })),
];
function doCopy(cut) { try { if (!document.execCommand(cut ? 'cut' : 'copy')) throw 0; } catch { const d = serializeSelection(); if (d) { S.clip = d; copyText(d.text); if (cut) deleteSelection(); } } }
function doPaste() { if (S.clip) pasteNodes(S.clip); else toast('Zum Einfügen ' + kbd('Mod+V') + ' drücken'); }

function nodeMenuItems(id) {
  const n = getNode(id), root = isRoot(id), float = isFloatRoot(id), multi = S.sel.size > 1;
  return [
    { label: 'Bearbeiten', icon: 'edit', kbd: 'F2', action: () => startEdit(id), hidden: multi },
    { label: 'Unterthema', icon: 'child', kbd: 'Tab', action: () => addChild(id) },
    { label: 'Nebenthema', icon: 'sibling', kbd: 'Enter', action: () => addSibling(), hidden: multi },
    { label: 'Übergeordnetes Thema', icon: 'parent', kbd: 'Mod+Enter', action: addParent, disabled: root, hidden: multi },
    { sep: true },
    { label: 'Hinzufügen', icon: 'fileplus', sub: () => [
      { label: 'Notiz', icon: 'note', kbd: 'Alt+N', action: () => { openPanelTab('content'); setTimeout(() => $('#f-note')?.focus(), 60); } },
      { label: 'Link', icon: 'link', kbd: 'Alt+L', action: () => { openPanelTab('content'); setTimeout(() => $('#f-link')?.focus(), 60); } },
      { label: 'Bild…', icon: 'image', kbd: 'Alt+I', action: insertImage },
      { label: 'Icons & Sticker…', icon: 'smile', kbd: 'Alt+E', action: openEmojiPicker },
      { label: n.task ? 'Aufgabe entfernen' : 'Als Aufgabe', icon: 'task', kbd: 'Alt+T', action: toggleTask },
      { label: 'Fälligkeit & Tags…', icon: 'calendar', action: () => openPanelTab('content') },
      { sep: true },
      { label: 'Beziehung zeichnen', icon: 'relation', kbd: 'Alt+R', action: startRelationMode },
      { label: n.boundary ? 'Rahmen entfernen' : 'Rahmen', icon: 'boundary', kbd: 'Alt+B', action: () => toggleBoundary() },
    ] },
    { label: 'Priorität', icon: 'flag', sub: prioItems },
    { label: 'Fortschritt', icon: 'stats', sub: progItems },
    { label: 'Astfarbe', icon: 'palette', sub: () => colorItems(c => setStyle('branch', c), n.style?.branch) },
    { label: 'Form', icon: 'layout', sub: () => [...Object.entries(SHAPES).map(([k, v]) => ({ label: v, checked: n.style?.shape === k, action: () => setStyle('shape', k) })), { sep: true }, { label: 'Standard (Theme)', action: () => setStyle('shape', null) }] },
    { label: 'Unterthemen anordnen', icon: 'branch', sub: () => Object.entries(SUBLAYOUTS).map(([k, v]) => ({ label: v, checked: (n.layout || '') === k, action: () => setProp('layout', k || undefined) })) },
    { sep: true },
    n.children.length && !root ? { label: n.collapsed ? 'Ausklappen' : 'Einklappen', icon: n.collapsed ? 'expand' : 'collapse', kbd: 'Mod+/', action: () => toggleCollapse(id) } : null,
    n.children.length ? { label: 'Alles darunter ausklappen', icon: 'expand', action: () => setCollapseAll(false, null, id) } : null,
    n.children.length ? { label: 'Alles darunter einklappen', icon: 'collapse', action: () => change(() => walkTree(n, (x, d) => { if (d > 0 && x.children.length) x.collapsed = true; })) } : null,
    { label: S.focusId === id ? 'Fokus beenden' : 'Fokus auf diesen Zweig', icon: 'focus', kbd: 'Mod+Shift+F', action: () => setFocus(S.focusId === id ? null : id) },
    n.children.length > 1 ? { label: 'Unterthemen sortieren', icon: 'sort', sub: () => sortItems(id) } : null,
    { label: 'Ideen-Helfer', icon: 'bulb', sub: () => ideaItems(id) },
    { sep: true },
    { label: 'Ausschneiden', icon: 'x', kbd: 'Mod+X', action: () => doCopy(true), disabled: root },
    { label: 'Kopieren', icon: 'copy', kbd: 'Mod+C', action: () => doCopy(false) },
    { label: 'Einfügen', icon: 'fileplus', kbd: 'Mod+V', action: doPaste, disabled: !S.clip },
    { label: 'Duplizieren', icon: 'copy', kbd: 'Mod+D', action: duplicate, disabled: root },
    !root && !float ? { label: 'Als freies Thema lösen', icon: 'float', action: () => detachToFloat(id) } : null,
    { label: 'Stil', icon: 'brush', sub: () => [{ label: 'Stil kopieren', action: copyStyle }, { label: 'Stil einfügen', action: pasteStyle, disabled: !S.styleClip }, { label: 'Stil zurücksetzen', action: resetStyle }] },
    { sep: true },
    { label: 'Löschen', icon: 'trash', kbd: 'Entf', danger: true, action: () => deleteSelection(), disabled: root },
    n.children.length && !root ? { label: 'Nur Thema löschen (Kinder behalten)', icon: 'trash', kbd: 'Shift+Entf', danger: true, action: () => deleteSelection(true) } : null,
  ];
}
function canvasMenuItems(w) {
  return [
    { label: 'Freies Thema hier', icon: 'float', action: () => addFloat(w[0], w[1]) },
    { label: 'Einfügen', icon: 'fileplus', kbd: 'Mod+V', action: doPaste, disabled: !S.clip },
    { sep: true },
    { label: 'Alles einpassen', icon: 'fit', kbd: 'Mod+0', action: () => fitView() },
    { label: 'Zum Zentrum', icon: 'focus', kbd: 'Pos1', action: () => centerOn(S.focusId || S.map.root.id) },
    { label: 'Zoom 100 %', icon: 'zin', kbd: 'Mod+1', action: () => zoomTo(1) },
    { sep: true },
    { label: 'Alle ausklappen', icon: 'expand', action: () => setCollapseAll(false) },
    { label: 'Alle einklappen', icon: 'collapse', action: () => setCollapseAll(true, 1) },
    { label: 'Ebenen anzeigen', icon: 'outline', sub: levelItems },
    { sep: true },
    { label: 'Layout', icon: 'layout', sub: layoutItems },
    { label: 'Theme', icon: 'palette', sub: themeItems },
    { label: 'Hintergrundmuster', icon: 'template', sub: patternItems },
    { sep: true },
    { label: 'Alles auswählen', icon: 'check', kbd: 'Mod+A', action: selectAll },
    { label: 'Exportieren…', icon: 'download', kbd: 'Mod+E', action: openExport },
  ];
}
function relationMenuItems(rid) {
  const r = S.map.relations.find(x => x.id === rid);
  return [
    { label: 'Beschriftung bearbeiten', icon: 'edit', action: () => editRelationLabel(rid) },
    { label: 'Pfeile', icon: 'arrowRight', sub: () => Object.entries({ none: 'Keine', end: 'Am Ende', start: 'Am Anfang', both: 'Beide Seiten' }).map(([k, v]) => ({ label: v, checked: (r.arrow || 'end') === k, action: () => change(() => { r.arrow = k; }) })) },
    { label: 'Farbe', icon: 'palette', sub: () => colorItems(c => change(() => { if (c) r.color = c; else delete r.color; }), r.color) },
    { label: 'Format-Seitenleiste', icon: 'panel', action: () => openPanelTab('style') },
    { sep: true },
    { label: 'Löschen', icon: 'trash', danger: true, kbd: 'Entf', action: () => deleteSelection() },
  ];
}
function boundaryMenuItems(id) {
  return [
    { label: 'Beschriftung bearbeiten', icon: 'edit', action: () => editBoundaryLabel(id) },
    { label: 'Farbe', icon: 'palette', sub: () => colorItems(c => change(() => { const b = getNode(id).boundary; if (c) b.color = c; else delete b.color; }), getNode(id).boundary?.color) },
    { sep: true },
    { label: 'Rahmen entfernen', icon: 'trash', danger: true, action: () => deleteSelection() },
  ];
}

const MENUS = {
  file: () => [
    { label: 'Neue Mindmap…', icon: 'fileplus', action: openTemplates },
    { label: 'Meine Mindmaps', icon: 'folder', kbd: 'Mod+O', action: openLibrary },
    { label: 'Zuletzt geöffnet', icon: 'history', sub: () => { const ix = Store.index().sort((a, b) => b.modified - a.modified).slice(0, 8); return ix.length ? ix.map(m => ({ label: m.title, checked: m.id === S.map.id, action: () => openMapById(m.id) })) : [{ label: 'Keine', disabled: true }]; } },
    { sep: true },
    { label: 'Importieren…', icon: 'upload', action: openImport },
    { label: 'Exportieren…', icon: 'download', kbd: 'Mod+E', action: openExport },
    { label: 'Teilen…', icon: 'share', action: openShare },
    { sep: true },
    { label: 'Version speichern', icon: 'history', kbd: 'Mod+S', action: () => { saveNow(); takeSnapshot('Manuell gespeichert'); toast('Version gespeichert'); } },
    { label: 'Versionsverlauf…', icon: 'history', action: openVersions },
    { label: 'Mindmap duplizieren', icon: 'copy', action: () => { const m = clone(S.map); m.id = uid(); m.title += ' (Kopie)'; m.created = m.modified = Date.now(); openMapObject(m, { fresh: true }); toast('Kopie geöffnet'); } },
    { label: 'Umbenennen…', icon: 'edit', action: async () => { const v = await promptDialog('Mindmap umbenennen', 'Titel', S.map.title); if (v && v.trim()) change(() => { S.map.title = v.trim(); }); } },
    { sep: true },
    { label: 'Statistik…', icon: 'stats', action: openStats },
    DESK ? { label: 'Datenordner öffnen', icon: 'folder', action: () => DESK.openDataFolder() } : null,
    !S.caps.inArtifact ? { label: 'Drucken…', icon: 'print', action: printMap } : null,
    { label: 'Mindmap löschen…', icon: 'trash', danger: true, action: async () => {
      if (!await confirmDialog('Mindmap löschen?', `„${S.map.title}“ wird dauerhaft gelöscht.`, 'Löschen', true)) return;
      const id = S.map.id; Store.remove(id);
      const next = Store.index()[0];
      if (next) openMapObject(Store.load(next.id)); else openMapObject(welcomeMap(), { fresh: true });
      toast('Gelöscht');
    } },
  ],
  edit: () => [
    { label: 'Rückgängig', icon: 'undo', kbd: 'Mod+Z', action: undo, disabled: !S.undo.length },
    { label: 'Wiederholen', icon: 'redo', kbd: 'Mod+Y', action: redo, disabled: !S.redo.length },
    { sep: true },
    { label: 'Ausschneiden', icon: 'x', kbd: 'Mod+X', action: () => doCopy(true), disabled: !S.sel.size },
    { label: 'Kopieren', icon: 'copy', kbd: 'Mod+C', action: () => doCopy(false), disabled: !S.sel.size },
    { label: 'Einfügen', icon: 'fileplus', kbd: 'Mod+V', action: doPaste },
    { label: 'Duplizieren', icon: 'copy', kbd: 'Mod+D', action: duplicate, disabled: !S.sel.size },
    { label: 'Löschen', icon: 'trash', kbd: 'Entf', action: () => deleteSelection(), disabled: !S.sel.size && !S.selRel && !S.selBnd },
    { sep: true },
    { label: 'Alles auswählen', icon: 'check', kbd: 'Mod+A', action: selectAll },
    { label: 'Geschwister auswählen', icon: 'sibling', action: () => { const s = S.primary && siblingsOf(S.primary); if (s) { S.sel = new Set(s.map(n => n.id)); onSelectionChanged({ reveal: false }); } }, disabled: !S.primary },
    { label: 'Ganzen Zweig auswählen', icon: 'branch', action: () => { const n = getNode(S.primary); if (n) { walkTree(n, x => { if (S.L.items.has(x.id)) S.sel.add(x.id); }); onSelectionChanged({ reveal: false }); } }, disabled: !S.primary },
    { sep: true },
    { label: 'Suchen', icon: 'search', kbd: 'Mod+F', action: () => openSearch() },
    { label: 'Ersetzen', icon: 'search', kbd: 'Mod+H', action: () => openSearch(true) },
    { sep: true },
    { label: 'Eine Ebene höher', icon: 'arrowLeft', kbd: 'Alt+←', action: outdent, disabled: !S.primary },
    { label: 'Eine Ebene tiefer', icon: 'arrowRight', kbd: 'Alt+→', action: indent, disabled: !S.primary },
    { label: 'Nach oben', icon: 'expand', kbd: 'Alt+↑', action: () => moveSibling(-1), disabled: !S.primary },
    { label: 'Nach unten', icon: 'collapse', kbd: 'Alt+↓', action: () => moveSibling(1), disabled: !S.primary },
    { label: 'Unterthemen sortieren', icon: 'sort', sub: () => sortItems(S.primary || S.map.root.id) },
    { sep: true },
    { label: 'Stil kopieren', icon: 'copy', action: copyStyle, disabled: !S.primary },
    { label: 'Stil einfügen', icon: 'brush', action: pasteStyle, disabled: !S.styleClip || !S.sel.size },
    { label: 'Stil zurücksetzen', icon: 'reset', action: resetStyle, disabled: !S.sel.size },
  ],
  insert: () => [
    { label: 'Unterthema', icon: 'child', kbd: 'Tab', action: () => addChild() },
    { label: 'Nebenthema', icon: 'sibling', kbd: 'Enter', action: () => addSibling() },
    { label: 'Nebenthema davor', icon: 'sibling', kbd: 'Shift+Enter', action: () => addSibling(true), disabled: !S.primary },
    { label: 'Übergeordnetes Thema', icon: 'parent', kbd: 'Mod+Enter', action: addParent, disabled: !S.primary },
    { label: 'Freies Thema', icon: 'float', action: addFloatAtCenter },
    { sep: true },
    { label: 'Beziehung', icon: 'relation', kbd: 'Alt+R', action: startRelationMode, disabled: !S.primary },
    { label: 'Rahmen', icon: 'boundary', kbd: 'Alt+B', action: () => toggleBoundary(), disabled: !S.sel.size },
    { sep: true },
    { label: 'Notiz', icon: 'note', kbd: 'Alt+N', action: () => { openPanelTab('content'); setTimeout(() => $('#f-note')?.focus(), 60); }, disabled: !S.primary },
    { label: 'Link', icon: 'link', kbd: 'Alt+L', action: () => { openPanelTab('content'); setTimeout(() => $('#f-link')?.focus(), 60); }, disabled: !S.primary },
    { label: 'Bild…', icon: 'image', kbd: 'Alt+I', action: insertImage },
    { label: 'Icons & Sticker…', icon: 'smile', kbd: 'Alt+E', action: openEmojiPicker, disabled: !S.sel.size },
    { label: 'Aufgabe', icon: 'task', kbd: 'Alt+T', action: toggleTask, disabled: !S.sel.size },
    { label: 'Priorität', icon: 'flag', sub: prioItems, disabled: !S.sel.size },
    { label: 'Fortschritt', icon: 'stats', sub: progItems, disabled: !S.sel.size },
    { sep: true },
    { label: 'Ideen-Helfer', icon: 'bulb', sub: () => ideaItems(S.primary || S.map.root.id) },
    { label: 'Text als Themen einfügen…', icon: 'outline', action: async () => { const v = await promptDialog('Text als Themen einfügen', 'Eine Zeile pro Thema, Einrückung (Tab/Leerzeichen) = Unterthema', '', { multiline: true, ok: 'Einfügen' }); if (v && v.trim()) pasteText(v); } },
  ],
  format: () => [
    { label: 'Layout', icon: 'layout', sub: layoutItems },
    { label: 'Theme', icon: 'palette', sub: themeItems },
    { label: 'Linienform', icon: 'branch', sub: lineItems },
    { label: 'Farbpalette', icon: 'palette', sub: paletteItems },
    { label: 'Hintergrundmuster', icon: 'template', sub: patternItems },
    { label: 'Schriftart', icon: 'type', sub: () => Object.entries(FONTS).map(([k, v]) => ({ label: v.name, checked: setting('font') === k, action: () => setMapSetting('font', k) })) },
    { label: 'Nummerierung', icon: 'outline', sub: () => Object.entries({ none: 'Aus', '1.1': '1, 1.1, 1.1.1', 'A.1': 'A, A.1, A.1.1', 'I.A.1': 'I, I.A, I.A.1' }).map(([k, v]) => ({ label: v, checked: (S.map.settings.numbering || 'none') === k, action: () => setMapSetting('numbering', k) })) },
    { sep: true },
    { label: 'Verjüngte Hauptäste', checked: setting('taper'), action: () => setMapSetting('taper', !setting('taper')) },
    { label: 'Regenbogen-Äste', checked: setting('rainbow'), action: () => setMapSetting('rainbow', !setting('rainbow')) },
    { label: 'Schatten', checked: setting('shadow'), action: () => setMapSetting('shadow', !setting('shadow')) },
    { sep: true },
    { label: 'Fett', kbd: 'Mod+B', icon: 'type', action: () => toggleStyleFlag('bold'), disabled: !S.sel.size },
    { label: 'Kursiv', kbd: 'Mod+I', icon: 'type', action: () => toggleStyleFlag('italic'), disabled: !S.sel.size },
    { label: 'Astfarbe', icon: 'palette', sub: () => colorItems(c => setStyle('branch', c)), disabled: !S.sel.size },
    { sep: true },
    { label: 'Thema gestalten…', icon: 'panel', action: () => openPanelTab('style') },
    { label: 'Karte gestalten…', icon: 'panel', action: () => openPanelTab('map') },
  ],
  view: () => [
    { label: 'Vergrößern', icon: 'zin', kbd: 'Mod++', action: () => zoomBy(1.25) },
    { label: 'Verkleinern', icon: 'zout', kbd: 'Mod+-', action: () => zoomBy(0.8) },
    { label: 'Zoom 100 %', icon: 'zin', kbd: 'Mod+1', action: () => zoomTo(1) },
    { label: 'Alles einpassen', icon: 'fit', kbd: 'Mod+0', action: () => fitView() },
    { label: 'Auswahl zentrieren', icon: 'focus', action: () => S.primary && centerOn(S.primary), disabled: !S.primary },
    { sep: true },
    { label: 'Alle ausklappen', icon: 'expand', action: () => setCollapseAll(false) },
    { label: 'Alle einklappen', icon: 'collapse', action: () => setCollapseAll(true, 1) },
    { label: 'Ebenen anzeigen', icon: 'outline', sub: levelItems },
    { label: S.focusId ? 'Fokus beenden' : 'Fokus auf Zweig', icon: 'focus', kbd: 'Mod+Shift+F', action: toggleFocusMode },
    { sep: true },
    { label: 'Gliederung', checked: S.prefs.outline, action: () => togglePref('outline') },
    { label: 'Format-Seitenleiste', checked: S.prefs.panel, action: () => togglePref('panel') },
    { label: 'Minikarte', checked: S.prefs.minimap, action: () => { togglePref('minimap'); } },
    { label: 'Statusleiste', checked: S.prefs.status !== false, action: () => { S.prefs.status = S.prefs.status === false; savePrefs(); applyLayoutPrefs(); } },
    { label: 'Hintergrundmuster', checked: S.prefs.grid !== false, action: () => { S.prefs.grid = S.prefs.grid === false; savePrefs(); applyView(); } },
    { sep: true },
    { label: 'Präsentation', icon: 'play', kbd: 'F5', action: startPresentation },
    { label: 'Präsentation: Schritt für Schritt aufdecken', checked: S.prefs.presentReveal, action: () => { S.prefs.presentReveal = !S.prefs.presentReveal; savePrefs(); } },
    { label: 'Zen-Modus (nur Karte)', icon: 'zen', action: toggleZen },
    { label: 'Vollbild', icon: 'maximize', action: toggleFullscreen },
    { sep: true },
    { label: 'Dunkles Design', checked: document.documentElement.dataset.theme === 'dark', action: toggleDark },
    { label: 'Animationen', checked: S.prefs.anim, action: () => { S.prefs.anim = !S.prefs.anim; savePrefs(); } },
    { label: 'Mausrad zoomt (statt verschieben)', checked: S.prefs.wheel === 'zoom', action: () => { S.prefs.wheel = S.prefs.wheel === 'zoom' ? 'pan' : 'zoom'; savePrefs(); } },
  ],
  ai: () => aiAvailable() ? [
    { label: 'KI-Assistent…', icon: 'sparkles', kbd: 'Alt+G', action: openAI },
    { sep: true },
    { label: 'Ideen vorschlagen', icon: 'bulb', action: () => aiIdeas(S.primary, 'ideas') },
    { label: 'Zweig ausarbeiten', icon: 'branch', action: () => aiIdeas(S.primary, 'expand') },
    { label: 'Kritische Fragen', icon: 'help', action: () => aiIdeas(S.primary, 'questions') },
    { label: 'Nächste Schritte', icon: 'task', action: () => aiIdeas(S.primary, 'tasks') },
    { label: 'Texte verbessern', icon: 'edit', action: aiImprove },
    { label: 'Zusammenfassen', icon: 'note', action: aiSummarize },
  ] : [{ label: 'KI-Assistent…', icon: 'sparkles', action: openAI }],
  help: () => [
    { label: 'Kurzanleitung', icon: 'book', action: openGuide },
    { label: 'Tastenkürzel', icon: 'keyboard', kbd: '?', action: openShortcuts },
    { label: 'Beispiel-Mindmap öffnen', icon: 'bulb', action: () => openMapObject(welcomeMap(), { fresh: true }) },
    { sep: true },
    { label: 'Über ' + APP, icon: 'help', action: openAbout },
  ],
};
const MENU_LABELS = { file: 'Datei', edit: 'Bearbeiten', insert: 'Einfügen', format: 'Format', view: 'Ansicht', ai: 'KI', help: 'Hilfe' };

function addFloatAtCenter() {
  const r = stageRect();
  const w = toWorld(r.left + r.width / 2 + (Math.random() - 0.5) * 80, r.top + r.height * 0.7);
  addFloat(w[0], w[1]);
}
function toggleDark() { const dark = document.documentElement.dataset.theme !== 'dark'; S.prefs.dark = dark; savePrefs(); applyDark(); }
