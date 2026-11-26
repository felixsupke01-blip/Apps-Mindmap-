// ===================== Zusatzfunktionen =====================

// ---------- Sicherheit: importierte Daten bereinigen ----------
const SAFE_ID = /^[\w-]{1,64}$/;
function safeColor(c) {
  if (c == null) return undefined;
  c = String(c).trim();
  if (/^#[0-9a-f]{3,8}$/i.test(c) || /^rgba?\([\d.,\s%]+\)$/i.test(c) || /^[a-z]{3,20}$/i.test(c)) return c;
  return undefined;
}
function sanitizeMap(m) {
  const idMap = new Map();
  const fixNode = n => {
    if (!n || typeof n !== 'object') return newNode('');
    const old = n.id;
    if (!SAFE_ID.test(String(n.id || '')) || idMap.has(n.id)) n.id = uid();
    idMap.set(old, n.id);
    n.text = String(n.text ?? '');
    n.children = Array.isArray(n.children) ? n.children.map(fixNode) : [];
    if (n.style) {
      if (typeof n.style !== 'object') delete n.style;
      else {
        for (const k of ['fill', 'border', 'color', 'branch', 'lineColor']) if (k in n.style) { const v = n.style[k] === 'none' ? 'none' : safeColor(n.style[k]); if (v) n.style[k] = v; else delete n.style[k]; }
        for (const k of ['size', 'bw', 'lineWidth', 'width']) if (k in n.style) { const v = Number(n.style[k]); if (isFinite(v) && v > 0) n.style[k] = clamp(v, 0.1, 2000); else delete n.style[k]; }
        for (const k of ['shape', 'font', 'align', 'bs', 'lineStyle', 'lineDash']) if (k in n.style && !/^[\w.-]{0,20}$/.test(String(n.style[k]))) delete n.style[k];
      }
    }
    if (n.image && !(typeof n.image.src === 'string' && /^data:image\/(png|jpe?g|gif|webp|svg\+xml);/i.test(n.image.src))) delete n.image;
    if (n.image) { n.image.w = clamp(+n.image.w || 160, 10, 1200); n.image.h = clamp(+n.image.h || 120, 10, 1200); }
    if (n.priority != null) { n.priority = clamp(Math.round(+n.priority) || 0, 0, 9); if (!n.priority) delete n.priority; }
    if (n.progress != null) { const v = +n.progress; if (isFinite(v)) n.progress = clamp(Math.round(v), 0, 100); else delete n.progress; }
    if (n.task && n.task !== 'todo' && n.task !== 'done') delete n.task;
    if (n.icons) n.icons = Array.isArray(n.icons) ? n.icons.map(String).filter(s => s.length <= 16).slice(0, 12) : undefined;
    if (n.tags) n.tags = Array.isArray(n.tags) ? n.tags.map(String).map(s => s.slice(0, 40)).slice(0, 20) : undefined;
    if (n.due && !/^\d{4}-\d{2}-\d{2}$/.test(n.due)) delete n.due;
    if (n.fx != null) n.fx = +n.fx || 0;
    if (n.fy != null) n.fy = +n.fy || 0;
    if (n.offset) n.offset = { x: +n.offset.x || 0, y: +n.offset.y || 0 };
    if (n.side && n.side !== 'left' && n.side !== 'right') delete n.side;
    if (n.layout && !SUBLAYOUTS[n.layout]) delete n.layout;
    if (n.boundary) n.boundary = { label: String(n.boundary.label || ''), color: safeColor(n.boundary.color), solid: !!n.boundary.solid };
    if (n.link) { n.link = String(n.link); if (n.link.startsWith('node:') && !SAFE_ID.test(n.link.slice(5))) delete n.link; }
    for (const k of Object.keys(n)) if (n[k] === undefined) delete n[k];
    return n;
  };
  m.root = fixNode(m.root || newNode('Zentrales Thema'));
  m.floats = (Array.isArray(m.floats) ? m.floats : []).map(fixNode);
  // interne Links auf neue IDs umschreiben
  const relink = n => { if (n.link?.startsWith('node:') && idMap.has(n.link.slice(5))) n.link = 'node:' + idMap.get(n.link.slice(5)); n.children.forEach(relink); };
  relink(m.root); m.floats.forEach(relink);
  m.relations = (Array.isArray(m.relations) ? m.relations : []).filter(r => r && idMap.has(r.from) && idMap.has(r.to)).map(r => ({
    id: SAFE_ID.test(String(r.id || '')) ? r.id : uid(), from: idMap.get(r.from), to: idMap.get(r.to), label: String(r.label || ''),
    c1: Array.isArray(r.c1) ? [+r.c1[0] || 0, +r.c1[1] || 0] : [60, -60], c2: Array.isArray(r.c2) ? [+r.c2[0] || 0, +r.c2[1] || 0] : [-60, -60],
    color: safeColor(r.color), width: r.width ? clamp(+r.width || 2, 0.5, 12) : undefined, dash: r.dash === false ? false : r.dash === 'dot' ? 'dot' : undefined,
    arrow: ['none', 'end', 'start', 'both'].includes(r.arrow) ? r.arrow : 'end',
  }));
  const s = defaultSettings();
  for (const k of Object.keys(s)) if (m.settings && m.settings[k] !== undefined) s[k] = m.settings[k];
  for (const k of ['taper', 'rainbow', 'shadow']) if (s[k] !== null) s[k] = !!s[k];
  if (!['none', '1.1', 'A.1', 'I.A.1', '1)'].includes(s.numbering)) s.numbering = 'none';
  if (!THEMES[s.theme]) s.theme = 'klassisch';
  if (!LAYOUTS[s.layout]) s.layout = 'mindmap';
  if (s.palette && !PALETTES[s.palette]) s.palette = null;
  if (s.font && !FONTS[s.font]) s.font = null;
  if (s.line && !LINESTYLES[s.line]) s.line = null;
  s.bg = s.bg ? safeColor(s.bg) || null : null;
  s.hGap = clamp(+s.hGap || 54, 4, 400); s.vGap = clamp(+s.vGap || 14, 0, 200); s.maxW = clamp(+s.maxW || 240, 60, 1200);
  if (!['none', 'dots', 'grid', 'lines', null].includes(s.pattern)) s.pattern = null;
  m.settings = s;
  m.title = String(m.title || m.root.text || 'Mindmap').slice(0, 200);
  if (!SAFE_ID.test(String(m.id || ''))) m.id = uid();
  m.created = +m.created || Date.now(); m.modified = +m.modified || Date.now();
  return m;
}

// ---------- Karten öffnen / anlegen ----------
function openMapObject(map, opt = {}) {
  if (S.editing) commitEdit();
  if (S.map && !opt.keepView) saveNow();
  if (S.present) stopPresentation();
  map = sanitizeMap(map);
  S.map = map;
  S.undo = []; S.redo = []; S.sel.clear(); S.primary = null; S.selRel = null; S.selBnd = null; S.focusId = null; S.filter = null;
  S.L = null;
  nodeEls.forEach(r => r.g.remove()); nodeEls.clear();
  reindex();
  if (opt.fresh) Store.save(map);
  LS.set(K.last, map.id);
  updateBreadcrumbs();
  if (S.search?.open) closeSearch();
  refresh({ animate: false });
  if (!opt.keepView) requestAnimationFrame(() => fitView(false));
  updatePanel(true);
  setTimeout(() => takeSnapshot('Beim Öffnen', true), 1500);
}
function openMapById(id) {
  if (S.map && id === S.map.id) return;
  const m = Store.load(id);
  if (!m) return toast('Mindmap nicht gefunden', 'warn');
  openMapObject(m);
}
function newMapFromTemplate(tid) {
  const t = TEMPLATES.find(x => x.id === tid) || TEMPLATES[0];
  const m = newMap(t.title || t.name);
  m.root = hydrate(t.tree());
  m.settings.layout = t.layout || 'mindmap';
  m.settings.theme = t.theme || 'klassisch';
  if (t.settings) Object.assign(m.settings, t.settings);
  if (t.floats) m.floats = t.floats().map(hydrate);
  m.title = t.id === 'blank' ? 'Neue Mindmap' : m.root.text.replace(/[^\p{L}\p{N}\s–-]/gu, '').trim() || t.name;
  openMapObject(m, { fresh: true });
  if (t.id === 'blank') setTimeout(() => { selectOnly(S.map.root.id); startEdit(S.map.root.id); }, 120);
  return m;
}

// ---------- Vorlagen ----------
const TEMPLATES = [
  { id: 'blank', name: 'Leere Mindmap', desc: 'Nur ein zentrales Thema', icon: '⚪', tree: () => N('Zentrales Thema') },
  { id: 'brain', name: 'Brainstorming', desc: 'Ideen sammeln und ordnen', icon: '💡', tree: () => N('Brainstorming: Thema', null,
    N('Ideen', { icons: ['💡'] }, N('Idee 1'), N('Idee 2'), N('Verrückte Idee', { icons: ['🚀'] })),
    N('Fragen', { icons: ['❓'] }, N('Was wissen wir schon?'), N('Was fehlt noch?')),
    N('Ressourcen', { icons: ['📚'] }, N('Personen'), N('Material'), N('Budget')),
    N('Nächste Schritte', { icons: ['✅'] }, N('Ideen bewerten', { task: 'todo' }), N('Favoriten auswählen', { task: 'todo' }))) },
  { id: 'swot', name: 'SWOT-Analyse', desc: 'Stärken, Schwächen, Chancen, Risiken', icon: '🧭', tree: () => N('SWOT-Analyse', null,
    N('Stärken', { style: { branch: '#2f9e44' }, icons: ['💪'] }, N('Was können wir besonders gut?'), N('Welche Ressourcen haben wir?')),
    N('Schwächen', { style: { branch: '#e03131' }, icons: ['⚠️'] }, N('Wo gibt es Defizite?'), N('Was sollten wir verbessern?')),
    N('Chancen', { style: { branch: '#1971c2' }, icons: ['🌱'] }, N('Welche Trends nutzen uns?'), N('Welche Lücken im Markt gibt es?')),
    N('Risiken', { style: { branch: '#f08c00' }, icons: ['⛈️'] }, N('Was macht die Konkurrenz?'), N('Welche Hindernisse drohen?'))) },
  { id: 'project', name: 'Projektplan', desc: 'Ziele, Meilensteine, Team, Risiken', icon: '📋', layout: 'right', tree: () => N('Projekt', null,
    N('Ziele', { icons: ['🎯'] }, N('Hauptziel'), N('Messbare Kriterien')),
    N('Umfang', null, N('Enthalten'), N('Nicht enthalten')),
    N('Meilensteine', { icons: ['🏁'] }, N('Kick-off', { task: 'done', due: todayISO() }), N('Konzept fertig', { task: 'todo', progress: 40 }), N('Umsetzung', { task: 'todo' }), N('Abnahme', { task: 'todo' })),
    N('Team', { icons: ['👥'] }, N('Projektleitung'), N('Entwicklung'), N('Fachbereich')),
    N('Budget', { icons: ['💰'] }, N('Personal'), N('Sachkosten')),
    N('Risiken', { icons: ['⚠️'] }, N('Zeitverzug', { priority: 2 }), N('Ressourcenmangel', { priority: 3 }))) },
  { id: 'meeting', name: 'Meeting-Protokoll', desc: 'Agenda, Entscheidungen, Aufgaben', icon: '🗓️', layout: 'right', tree: () => N(`Meeting ${fmtDate(Date.now(), false)}`, null,
    N('Teilnehmende', { icons: ['👥'] }, N('Name 1'), N('Name 2')),
    N('Agenda', null, N('1. Rückblick'), N('2. Aktueller Stand'), N('3. Offene Punkte')),
    N('Entscheidungen', { icons: ['✅'] }, N('Beschluss 1')),
    N('Aufgaben', { icons: ['📌'] }, N('Aufgabe A', { task: 'todo', assignee: 'Name 1' }), N('Aufgabe B', { task: 'todo', assignee: 'Name 2' })),
    N('Nächstes Treffen', { icons: ['📅'] })) },
  { id: 'book', name: 'Buchzusammenfassung', desc: 'Kernaussagen, Kapitel, Zitate', icon: '📖', tree: () => N('Buchtitel', null,
    N('Autor:in & Kontext'), N('Kernaussagen', { icons: ['💡'] }, N('These 1'), N('These 2'), N('These 3')),
    N('Kapitel', null, N('Kapitel 1'), N('Kapitel 2'), N('Kapitel 3')),
    N('Zitate', { icons: ['💬'] }, N('„…“')), N('Meine Gedanken', { icons: ['🧠'] }, N('Was nehme ich mit?'), N('Was sehe ich anders?'))) },
  { id: 'decision', name: 'Entscheidung', desc: 'Optionen mit Pro & Contra abwägen', icon: '⚖️', tree: () => N('Entscheidung: ?', null,
    N('Option A', null, N('Pro', { icons: ['👍'] }, N('Vorteil')), N('Contra', { icons: ['👎'] }, N('Nachteil'))),
    N('Option B', null, N('Pro', { icons: ['👍'] }, N('Vorteil')), N('Contra', { icons: ['👎'] }, N('Nachteil'))),
    N('Kriterien', { icons: ['📏'] }, N('Kosten'), N('Zeit'), N('Qualität')),
    N('Ergebnis', { icons: ['🏆'] })) },
  { id: 'week', name: 'Wochenplanung', desc: 'Sieben Tage mit Aufgaben', icon: '📅', layout: 'right', tree: () => N('Meine Woche', null,
    ...['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'].map(d => N(d, null, N('Aufgabe', { task: 'todo' }))),
    N('Wochenende', { icons: ['🌞'] }, N('Erholung')), N('Wochenziele', { icons: ['🎯'] }, N('Ziel 1', { priority: 1 }))) },
  { id: 'study', name: 'Lernplan', desc: 'Prüfungsvorbereitung strukturieren', icon: '🎓', tree: () => N('Prüfung: Fach', null,
    N('Themen', { icons: ['📚'] }, N('Thema 1', { progress: 75 }), N('Thema 2', { progress: 25 }), N('Thema 3', { progress: 0 })),
    N('Materialien', null, N('Skript'), N('Übungsblätter'), N('Altklausuren')),
    N('Zeitplan', { icons: ['⏰'] }, N('Woche 1'), N('Woche 2'), N('Wiederholung')),
    N('Prüfung', { icons: ['📝'] }, N('Termin', { due: todayISO() }), N('Hilfsmittel'))) },
  { id: 'goals', name: 'SMART-Ziele', desc: 'Ziele konkret formulieren', icon: '🎯', tree: () => N('Mein Ziel', null,
    N('Spezifisch', null, N('Was genau will ich erreichen?')), N('Messbar', null, N('Woran erkenne ich den Erfolg?')),
    N('Attraktiv', null, N('Warum ist mir das wichtig?')), N('Realistisch', null, N('Ist es machbar?')), N('Terminiert', null, N('Bis wann?'))) },
  { id: 'org', name: 'Organigramm', desc: 'Hierarchie und Abteilungen', icon: '🏢', layout: 'down', theme: 'business', settings: { line: 'elbow' }, tree: () => N('Geschäftsführung', null,
    N('Vertrieb', null, N('Innendienst'), N('Außendienst')), N('Entwicklung', null, N('Frontend'), N('Backend')),
    N('Marketing', null, N('Online'), N('Events')), N('Verwaltung', null, N('Personal'), N('Finanzen'))) },
  { id: 'timeline', name: 'Zeitstrahl', desc: 'Phasen und Ereignisse in Reihenfolge', icon: '⏳', layout: 'timeline', tree: () => N('Projektverlauf', null,
    N('Q1 · Idee', null, N('Recherche'), N('Konzept')), N('Q2 · Planung', null, N('Team aufbauen'), N('Budget')),
    N('Q3 · Umsetzung', null, N('Prototyp'), N('Tests')), N('Q4 · Start', null, N('Launch'), N('Feedback'))) },
  { id: 'fishbone', name: 'Ursache-Wirkung', desc: 'Ishikawa-Diagramm (6M)', icon: '🐟', layout: 'fishbone', tree: () => N('Problem', null,
    N('Mensch', null, N('Schulung'), N('Motivation')), N('Maschine', null, N('Wartung')), N('Material', null, N('Qualität')),
    N('Methode', null, N('Prozess unklar')), N('Messung', null, N('Falsche Kennzahl')), N('Milieu', null, N('Lärm'), N('Zeitdruck'))) },
  { id: 'travel', name: 'Reiseplanung', desc: 'Anreise, Unterkunft, Packliste', icon: '✈️', tree: () => N('Reise nach …', null,
    N('Anreise', { icons: ['🚆'] }, N('Tickets buchen', { task: 'todo' })), N('Unterkunft', { icons: ['🏨'] }, N('Hotel vergleichen', { task: 'todo' })),
    N('Aktivitäten', { icons: ['🗺️'] }, N('Sehenswürdigkeiten'), N('Restaurants')),
    N('Packliste', { icons: ['🧳'] }, N('Ausweis', { task: 'todo', priority: 1 }), N('Ladekabel', { task: 'todo' }), N('Kleidung', { task: 'todo' })),
    N('Budget', { icons: ['💶'] })) },
  { id: 'essay', name: 'Aufsatz-Gliederung', desc: 'Einleitung, Hauptteil, Schluss', icon: '✍️', layout: 'tree', tree: () => N('Thema des Aufsatzes', null,
    N('Einleitung', null, N('Hinführung'), N('Fragestellung')), N('Hauptteil', null, N('Argument 1', null, N('Beleg')), N('Argument 2', null, N('Beleg')), N('Gegenargument')),
    N('Schluss', null, N('Fazit'), N('Ausblick'))) },
  { id: 'product', name: 'Produktidee', desc: 'Problem, Zielgruppe, Lösung, Markt', icon: '🚀', tree: () => N('Produktidee', null,
    N('Problem', { icons: ['🔥'] }, N('Wer hat es?'), N('Wie dringend?')), N('Zielgruppe', { icons: ['👥'] }, N('Persona 1')),
    N('Lösung', { icons: ['💡'] }, N('Kernfunktion'), N('Alleinstellungsmerkmal')), N('Wettbewerb', null, N('Anbieter A')),
    N('Geschäftsmodell', { icons: ['💰'] }, N('Preis'), N('Vertriebswege')), N('Validierung', null, N('Interviews', { task: 'todo' }), N('Prototyp', { task: 'todo' }))) },
];

function welcomeMap() {
  const m = newMap('Willkommen bei ' + APP);
  const t = N(APP, { note: `**Willkommen!** Dies ist eine Beispiel-Mindmap.\n\n- Doppelklick auf ein Thema zum Bearbeiten\n- **Tab** = Unterthema, **Enter** = Nebenthema\n- Rechtsklick öffnet alle Optionen\n\nÜber *Datei → Neue Mindmap* startest du frisch.` },
    N('Loslegen', { icons: ['🚀'], side: 'right' }, N('Doppelklick = Bearbeiten'), N('Tab = Unterthema · Enter = Nebenthema'), N('Ziehen zum Umsortieren'), N('Rechtsklick für alle Optionen')),
    N('Gestalten', { icons: ['🎨'], side: 'right' }, N('14 Themes · 9 Layouts'), N('Formen, Farben, Schriften', { style: { shape: 'pill', fill: '#ffe3e3', border: '#e03131' } }), N('Bilder & Icons', { icons: ['🖼️', '⭐'] })),
    N('Organisieren', { icons: ['🗂️'], side: 'right' }, N('Aufgabe erledigt', { task: 'done' }), N('Priorität & Fortschritt', { priority: 1, progress: 60 }), N('Tags & Fälligkeit', { tags: ['Idee', 'Team'], due: todayISO() })),
    N('Verknüpfen', { icons: ['🔗'], side: 'left', boundary: { label: 'Rahmen' } }, N('Beziehungen (Alt+R)'), N('Notizen & Links', { note: 'Notizen unterstützen **Markdown**.', link: 'https://de.wikipedia.org/wiki/Mindmap' })),
    N('Teilen', { icons: ['📤'], side: 'left' }, N('PNG · SVG · PDF'), N('Markdown · OPML · FreeMind'), N('Präsentation (F5)')),
    N('Werkzeuge', { icons: ['🧰'], side: 'left', collapsed: true }, N('Suchen & Ersetzen'), N('Gliederungsansicht'), N('Fokus-Modus'), N('Versionsverlauf'), N('Statistik')));
  m.root = hydrate(t);
  const fl = hydrate(N('Freies Thema – Doppelklick auf leere Fläche'));
  fl.fx = 0; fl.fy = 300;
  m.floats = [fl];
  const ver = m.root.children.find(c => c.text === 'Verknüpfen'), los = m.root.children.find(c => c.text === 'Loslegen');
  m.relations = [{ id: uid(), from: ver.id, to: los.id, label: 'Beziehung', c1: [170, -190], c2: [-190, -150], arrow: 'end' }];
  m.example = true;
  return m;
}
function blankMap() { return newMap('Neue Mindmap', 'Zentrales Thema'); }
const isExample = map => !!map && (map.example === true || map.title === 'Willkommen bei ' + APP);
function updateExampleBar() {
  const bar = $('#example-bar');
  if (bar) bar.hidden = isSimple() || !isExample(S.map) || !!S.present;
}
// Beispiel schließen: Karte entfernen, letzte eigene Karte oder eine leere öffnen
async function closeExample(silent = false) {
  const ex = S.map;
  if (!isExample(ex)) return;
  if (!silent && S.undo.length && !(await confirmDialog('Beispiel schließen?', 'Deine Änderungen an der Beispiel-Mindmap gehen dabei verloren.', 'Schließen', true))) return;
  if (S.editing) commitEdit();
  scheduleSave.cancel();
  Store.remove(ex.id);
  const next = Store.index().filter(x => x.id !== ex.id && !isExample(x)).sort((a, b) => b.modified - a.modified)[0];
  S.map = null;
  const m = next && Store.load(next.id);
  if (m) openMapObject(m); else { openMapObject(blankMap(), { fresh: true }); selectOnly(S.map.root.id, { reveal: false }); }
}

// ---------- Bibliothek ----------
let libDlg = null;
function openLibrary() {
  saveNow();
  const body = h('div', { class: 'library' });
  const q = h('input', { class: 'inp', type: 'search', id: 'lib-search', placeholder: 'Mindmaps durchsuchen…' });
  let sort = 'modified';
  const sortSel = selectEl('lib-sort', { modified: 'Zuletzt geändert', title: 'Name', created: 'Erstellt', count: 'Größe', fav: 'Favoriten zuerst' }, sort, v => { sort = v; render(); });
  const grid = h('div', { class: 'lib-grid' });
  const render = () => {
    let ix = Store.index();
    const s = q.value.trim().toLowerCase();
    if (s) ix = ix.filter(m => m.title.toLowerCase().includes(s));
    const coll = new Intl.Collator('de');
    ix.sort((a, b) => sort === 'title' ? coll.compare(a.title, b.title) : sort === 'created' ? b.created - a.created : sort === 'count' ? b.count - a.count : sort === 'fav' ? (b.fav - a.fav) || (b.modified - a.modified) : b.modified - a.modified);
    grid.innerHTML = '';
    grid.appendChild(h('button', { type: 'button', class: 'lib-card new', onclick: () => { libDlg.close(); openTemplates(); }, html: `<div class="lib-thumb">${icon('fileplus', 34)}</div><div class="lib-info"><b>Neue Mindmap</b><span>Leer oder aus Vorlage</span></div>` }));
    ix.forEach(m => {
      const card = h('div', { class: 'lib-card' + (S.map.id === m.id ? ' current' : ''), tabindex: 0, role: 'button', 'aria-label': 'Öffnen: ' + m.title });
      const th = h('div', { class: 'lib-thumb' });
      th.innerHTML = m.thumb || '';
      card.append(th, h('div', { class: 'lib-info' }, h('b', {}, m.title), h('span', {}, `${m.count || '?'} Themen · ${relTime(m.modified)}`)));
      const acts = h('div', { class: 'lib-acts' },
        h('button', { type: 'button', class: 'icon-btn sm' + (m.fav ? ' fav' : ''), title: m.fav ? 'Favorit entfernen' : 'Als Favorit markieren', html: icon('star', 16), onclick: e => { e.stopPropagation(); Store.setFav(m.id, !m.fav); render(); } }),
        h('button', { type: 'button', class: 'icon-btn sm', title: 'Weitere Aktionen', html: icon('menu', 16), onclick: e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); showMenu(libItemMenu(m, render), r.left, r.bottom + 4); } }));
      card.appendChild(acts);
      const open = () => { libDlg.close(); openMapById(m.id); };
      card.addEventListener('click', open);
      card.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
      grid.appendChild(card);
    });
  };
  q.addEventListener('input', render);
  body.append(h('div', { class: 'lib-bar' }, q, sortSel,
    h('button', { class: 'btn', type: 'button', onclick: () => { libDlg.close(); openImport(); }, html: icon('upload', 16) + 'Importieren' })), grid,
    DESK ? h('p', { class: 'muted small row-inline' }, 'Deine Mindmaps werden automatisch auf diesem PC gespeichert.', h('button', { class: 'btn sm', type: 'button', onclick: () => DESK.openDataFolder(), html: icon('folder', 15) + 'Datenordner öffnen' })) :
    h('p', { class: 'muted small' }, Cloud.ready ? 'Deine Mindmaps werden in deinem Konto gespeichert und geräteübergreifend synchronisiert.' : LS.ok ? 'Mindmaps werden in diesem Browser gespeichert. Sichere wichtige Karten zusätzlich als Datei (Exportieren → ' + APP + '-Datei).' : 'Speichern ist in dieser Ansicht nicht dauerhaft möglich – exportiere deine Mindmap als Datei.'));
  render();
  libDlg = openDialog({ title: 'Meine Mindmaps', body, wide: true, cls: 'xl', icon: 'folder', onClose: () => { libDlg = null; } });
}
function refreshLibrary() { if (libDlg) { libDlg.close(); openLibrary(); } }
function libItemMenu(m, render) {
  return [
    { label: 'Öffnen', icon: 'folder', action: () => { libDlg?.close(); openMapById(m.id); } },
    { label: 'Umbenennen', icon: 'edit', action: async () => { const v = await promptDialog('Umbenennen', 'Neuer Name', m.title); if (v && v.trim()) { if (m.id === S.map.id) { change(() => { S.map.title = v.trim(); }); saveNow(); } else { const mm = Store.load(m.id); if (mm) { mm.title = v.trim(); Store.save(mm); } } render(); } } },
    { label: 'Duplizieren', icon: 'copy', action: () => { const mm = m.id === S.map.id ? clone(S.map) : Store.load(m.id); if (!mm) return; mm.id = uid(); mm.title += ' (Kopie)'; mm.created = mm.modified = Date.now(); Store.save(sanitizeMap(mm)); render(); toast('Kopie angelegt'); } },
    { label: 'Als Datei sichern', icon: 'download', action: () => { const mm = m.id === S.map.id ? S.map : Store.load(m.id); if (mm) saveFile(safeName(mm.title) + '.json', toJSON(mm), 'application/json'); } },
    { sep: true },
    { label: 'Löschen', icon: 'trash', danger: true, action: async () => {
      if (!await confirmDialog('Mindmap löschen?', `„${m.title}“ wird dauerhaft gelöscht.`, 'Löschen', true)) return;
      Store.remove(m.id);
      if (m.id === S.map.id) { const next = Store.index()[0]; if (next) openMapById(next.id); else openMapObject(welcomeMap(), { fresh: true }); }
      render(); toast('Gelöscht');
    } },
  ];
}
function openTemplates() {
  const body = h('div', { class: 'tpl-grid' });
  TEMPLATES.forEach(t => {
    const m = newMap(t.name); m.root = hydrate(t.tree()); m.settings.layout = t.layout || 'mindmap'; m.settings.theme = t.theme || 'klassisch'; if (t.settings) Object.assign(m.settings, t.settings);
    const thumb = makeThumb(m);
    body.appendChild(h('button', { type: 'button', class: 'tpl-card', onclick: () => { d.close(); newMapFromTemplate(t.id); }, html: `<div class="lib-thumb">${thumb}</div><div class="lib-info"><b>${t.icon} ${esc(t.name)}</b><span>${esc(t.desc)}</span></div>` }));
  });
  const d = openDialog({ title: 'Neue Mindmap', body, wide: true, cls: 'xl', icon: 'template' });
}

// ---------- Versionen ----------
function openVersions() {
  const body = h('div', { class: 'versions' });
  const render = () => {
    body.innerHTML = '';
    const arr = Store.snaps(S.map.id).slice().reverse();
    body.appendChild(h('div', { class: 'row-inline' }, h('button', { class: 'btn primary', type: 'button', onclick: async () => { const v = await promptDialog('Version speichern', 'Bezeichnung', 'Stand ' + fmtDate(Date.now())); if (v !== null) { takeSnapshot(v || 'Manuell gespeichert'); render(); toast('Version gespeichert'); } }, html: icon('history', 16) + 'Aktuellen Stand speichern' })));
    if (!arr.length) { body.appendChild(h('p', { class: 'muted' }, 'Noch keine Versionen. Versionen entstehen automatisch beim Öffnen einer Mindmap und mit ' + kbd('Mod+S') + '.')); return; }
    const list = h('div', { class: 'ver-list' });
    arr.forEach(v => list.appendChild(h('div', { class: 'ver-row' },
      h('div', {}, h('b', {}, v.label), h('span', { class: 'muted small' }, ` · ${fmtDate(v.date)} · ${v.count} Themen${v.auto ? ' · automatisch' : ''}`)),
      h('div', { class: 'row-inline' },
        h('button', { class: 'btn sm', type: 'button', onclick: () => { const before = snapshotState(); restoreState(v.data); pushUndoRaw(before); toast('Version wiederhergestellt – mit ' + kbd('Mod+Z') + ' rückgängig'); d.close(); } }, 'Wiederherstellen'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => { const dd = JSON.parse(v.data); openMapObject({ ...newMap(), ...dd, id: uid(), title: dd.title + ' (' + fmtDate(v.date, false) + ')', created: Date.now(), modified: Date.now() }, { fresh: true }); d.close(); } }, 'Als Kopie öffnen'),
        h('button', { class: 'icon-btn sm', type: 'button', title: 'Version löschen', html: icon('trash', 15), onclick: () => { Store.saveSnaps(S.map.id, Store.snaps(S.map.id).filter(x => x.id !== v.id)); render(); } })))));
    body.appendChild(list);
  };
  render();
  const d = openDialog({ title: 'Versionsverlauf', body, wide: true, icon: 'history' });
}

// ---------- Statistik ----------
function openStats() {
  const s = mapStats();
  const max = Math.max(...s.levels);
  const tc = Object.entries(tagCounts()).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const body = h('div', { class: 'stats' },
    h('div', { class: 'mini-stats big' }, ...[[s.nodes, 'Themen'], [s.depth, 'Ebenen'], [s.words, 'Wörter'], [s.rels, 'Beziehungen'], [s.notes, 'Notizen'], [s.images, 'Bilder'], [s.links, 'Links'], [s.floats, 'Freie Themen']].map(([v, l]) => h('div', {}, h('b', {}, String(v)), h('span', {}, l)))),
    s.tasks ? h('div', { class: 'stat-block' }, h('h4', {}, `Aufgaben: ${s.tasksDone} von ${s.tasks} erledigt (${Math.round(s.tasksDone / s.tasks * 100)} %)`), h('div', { class: 'bar' }, h('i', { style: { width: (s.tasksDone / s.tasks * 100) + '%' } }))) : null,
    h('div', { class: 'stat-block' }, h('h4', {}, 'Themen pro Ebene'), ...s.levels.map((c, i) => h('div', { class: 'lvl-row' }, h('span', {}, i === 0 ? 'Zentrum' : 'Ebene ' + i), h('div', { class: 'bar' }, h('i', { style: { width: (c / max * 100) + '%' } })), h('b', {}, String(c))))),
    tc.length ? h('div', { class: 'stat-block' }, h('h4', {}, 'Häufigste Tags'), h('div', { class: 'filter-chips' }, ...tc.map(([t, c]) => h('span', { class: 'tag-chip', style: { '--tc': tagColor(t) } }, `${t} · ${c}`)))) : null,
    h('p', { class: 'muted small' }, `Erstellt am ${fmtDate(S.map.created)} · zuletzt geändert ${relTime(S.map.modified)} · ${s.chars.toLocaleString('de')} Zeichen`));
  openDialog({ title: 'Statistik', body, wide: true, icon: 'stats' });
}

// ---------- Suche ----------
S.search = { open: false, q: '', matches: [], matchSet: new Set(), idx: -1, current: null, notes: true, cs: false };
function openSearch(replace = false, q) {
  const bar = $('#searchbar');
  S.search.open = true;
  bar.hidden = false;
  bar.classList.toggle('with-replace', replace || bar.classList.contains('with-replace'));
  const inp = $('#search-q');
  if (q != null) inp.value = q;
  inp.focus(); inp.select();
  updateSearchMatches(true);
}
function closeSearch() {
  S.search.open = false; S.search.matchSet = new Set(); S.search.current = null;
  $('#searchbar').hidden = true;
  drawAll();
  $('#stage').focus({ preventScroll: true });
}
function updateSearchMatches(jump) {
  const q = $('#search-q').value.trim();
  S.search.q = q;
  const res = [];
  if (q) {
    const tagQ = q.startsWith('#') ? q.slice(1).toLowerCase() : null;
    const norm = s => S.search.cs ? s : s.toLowerCase();
    const nq = norm(q);
    const visit = n => {
      let hit = false;
      if (tagQ) hit = (n.tags || []).some(t => t.toLowerCase().includes(tagQ));
      if (!hit) hit = norm(n.text).includes(nq) || (S.search.notes && n.note && norm(n.note).includes(nq)) || (n.tags || []).some(t => norm(t).includes(nq));
      if (hit) res.push(n.id);
      n.children.forEach(visit);
    };
    visit(S.focusId ? getNode(S.focusId) : S.map.root);
    if (!S.focusId) S.map.floats.forEach(visit);
  }
  S.search.matches = res;
  S.search.matchSet = new Set(res);
  if (jump) S.search.idx = res.length ? 0 : -1;
  else S.search.idx = Math.min(S.search.idx, res.length - 1);
  $('#search-count').textContent = q ? (res.length ? `${S.search.idx + 1}/${res.length}` : 'Keine Treffer') : '';
  if (jump && res.length) gotoMatch(0); else { S.search.current = res[S.search.idx] || null; drawAll(); }
}
function gotoMatch(i) {
  const m = S.search.matches;
  if (!m.length) return;
  S.search.idx = (i + m.length) % m.length;
  const id = m[S.search.idx];
  S.search.current = id;
  revealNode(id);
  $('#search-count').textContent = `${S.search.idx + 1}/${m.length}`;
  S.sel = new Set([id]); S.primary = id;
  drawAll(); updatePanel();
  centerOn(id);
}
function replaceMatches(all) {
  const q = $('#search-q').value, r = $('#search-r').value;
  if (!q) return;
  const ids = all ? S.search.matches : [S.search.matches[S.search.idx]].filter(Boolean);
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), S.search.cs ? 'g' : 'gi');
  let cnt = 0;
  change(() => ids.forEach(id => { const n = getNode(id); const t = n.text.replace(rx, () => { cnt++; return r; }); n.text = t; }));
  toast(cnt ? `${cnt} Ersetzung${cnt > 1 ? 'en' : ''}` : 'Nichts ersetzt (Treffer evtl. nur in Notizen/Tags)');
  updateSearchMatches(false);
}

// ---------- Gliederung ----------
function renderOutline() {
  const list = $('#outline-list');
  if (!list || !S.prefs.outline || !S.map) return;
  const ae = document.activeElement;
  if (S.outlineTyping && list.contains(ae)) return;
  let focusId = null, caret = 0;
  if (list.contains(ae) && ae.classList.contains('ol-text')) { focusId = ae.closest('.ol-row').dataset.id; caret = caretOffset(ae); }
  const frag = document.createDocumentFragment();
  const visit = (n, d) => {
    const row = h('div', { class: 'ol-row' + (S.sel.has(n.id) ? ' sel' : '') + (n.task === 'done' ? ' done' : ''), 'data-id': n.id, style: { paddingLeft: (8 + d * 16) + 'px' } });
    const tg = h('button', { type: 'button', class: 'ol-tg' + (n.children.length ? '' : ' leaf'), tabindex: -1, 'aria-label': n.collapsed ? 'Ausklappen' : 'Einklappen', html: n.children.length ? icon('chev', 12) : '' });
    if (n.children.length && !n.collapsed) tg.classList.add('open');
    tg.addEventListener('click', () => { if (n.children.length && !isRoot(n.id)) toggleCollapse(n.id); });
    const txt = h('span', { class: 'ol-text', spellcheck: 'true' });
    try { txt.contentEditable = 'plaintext-only'; } catch { txt.contentEditable = 'true'; }
    if (txt.contentEditable !== 'plaintext-only') txt.contentEditable = 'true';
    txt.textContent = n.text;
    const meta = [];
    if (n.task) meta.push(n.task === 'done' ? '☑' : '☐');
    if (n.priority) meta.push('P' + n.priority);
    if (n.icons?.length) meta.push(n.icons.join(''));
    row.append(tg, h('i', { class: 'ol-dot', style: { background: S.L?.items.get(n.id)?.rs.lineColor || 'currentColor' } }), txt);
    if (meta.length) row.append(h('span', { class: 'ol-meta' }, meta.join(' ')));
    frag.appendChild(row);
    if (!n.collapsed) n.children.forEach(c => visit(c, d + 1));
  };
  visit(S.map.root, 0);
  if (S.map.floats.length) { frag.appendChild(h('div', { class: 'ol-sep' }, 'Freie Themen')); S.map.floats.forEach(f => visit(f, 0)); }
  list.innerHTML = '';
  list.appendChild(frag);
  if (focusId) { const el = list.querySelector(`.ol-row[data-id="${focusId}"] .ol-text`); if (el) { el.focus({ preventScroll: true }); setCaret(el, caret); } }
}
function caretOffset(el) { const s = getSelection(); if (!s.rangeCount) return 0; const r = s.getRangeAt(0).cloneRange(); r.selectNodeContents(el); r.setEnd(s.getRangeAt(0).endContainer, s.getRangeAt(0).endOffset); return r.toString().length; }
function setCaret(el, pos) {
  const s = getSelection(), r = document.createRange();
  const t = el.firstChild;
  if (!t) { r.setStart(el, 0); } else r.setStart(t, Math.min(pos, t.length));
  r.collapse(true); s.removeAllRanges(); s.addRange(r);
}
function outlineHighlight() { if (!S.prefs.outline) return; $$('#outline-list .ol-row').forEach(r => r.classList.toggle('sel', S.sel.has(r.dataset.id))); }
function focusOutlineRow(id, end = true) {
  renderOutline();
  const el = $(`#outline-list .ol-row[data-id="${id}"] .ol-text`);
  if (el) { el.focus(); setCaret(el, end ? el.textContent.length : 0); el.scrollIntoView({ block: 'nearest' }); }
}
function initOutline() {
  const list = $('#outline-list');
  list.addEventListener('input', e => {
    const t = e.target; if (!t.classList?.contains('ol-text')) return;
    const id = t.closest('.ol-row').dataset.id, n = getNode(id); if (!n) return;
    S.outlineTyping = true;
    change(() => { n.text = t.textContent.replace(/\n/g, ' '); }, { merge: 'ol-' + id, animate: false });
    S.outlineTyping = false;
  });
  list.addEventListener('focusin', e => {
    const t = e.target; if (!t.classList?.contains('ol-text')) return;
    const id = t.closest('.ol-row').dataset.id;
    if (S.primary !== id) { S.sel = new Set([id]); S.primary = id; S.selRel = null; S.selBnd = null; drawAll(); updatePanel(); outlineHighlight(); ensureVisible(id); }
  });
  list.addEventListener('keydown', e => {
    const t = e.target; if (!t.classList?.contains('ol-text')) return;
    const id = t.closest('.ol-row').dataset.id, n = getNode(id);
    if (!n) return;
    const rows = $$('#outline-list .ol-row');
    const i = rows.findIndex(r => r.dataset.id === id);
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isRoot(id)) { const nn = addChild(id, '', { edit: false, index: 0 }); focusOutlineRow(nn.id); return; }
      const sibs = siblingsOf(id), k = sibs.findIndex(x => x.id === id);
      let nn;
      change(() => { nn = newNode(''); if (getParent(id) === S.map.root) nn.side = n.side; if (isFloatRoot(id)) { nn.fx = n.fx; nn.fy = (n.fy || 0) + 60; } sibs.splice(k + 1, 0, nn); });
      S.sel = new Set([nn.id]); S.primary = nn.id;
      focusOutlineRow(nn.id);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      S.primary = id; S.sel = new Set([id]);
      if (e.shiftKey) outdent(); else indent();
      focusOutlineRow(id);
    } else if (e.key === 'Backspace' && !t.textContent && !n.children.length && !isRoot(id)) {
      e.preventDefault();
      const prev = rows[i - 1]?.dataset.id;
      change(() => removeNodeIds([id]));
      if (prev) { S.sel = new Set([prev]); S.primary = prev; focusOutlineRow(prev); }
    } else if (e.key === 'ArrowUp' && !e.altKey && rows[i - 1]) { e.preventDefault(); focusOutlineRow(rows[i - 1].dataset.id); }
    else if (e.key === 'ArrowDown' && !e.altKey && rows[i + 1]) { e.preventDefault(); focusOutlineRow(rows[i + 1].dataset.id); }
    else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); S.primary = id; S.sel = new Set([id]); moveSibling(e.key === 'ArrowUp' ? -1 : 1); focusOutlineRow(id); }
    else if (e.key === 'Escape') { e.preventDefault(); t.blur(); }
  });
  list.addEventListener('paste', e => {
    if (!e.target.classList?.contains('ol-text')) return;
    const text = e.clipboardData.getData('text/plain');
    if (text.includes('\n')) { e.preventDefault(); const id = e.target.closest('.ol-row').dataset.id; pasteText(text, id); }
  });
}

// ---------- Minikarte ----------
function drawMinimap() {
  const c = $('#minimap');
  if (!c || !S.prefs.minimap || !S.L || $('#minimap-wrap').hidden) return;
  const dpr = devicePixelRatio || 1, W = 190, H = 120;
  if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const b = S.L.bounds, pad = 8;
  const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const s = Math.min((W - pad * 2) / bw, (H - pad * 2) / bh);
  const ox = pad + (W - pad * 2 - bw * s) / 2 - b.x0 * s, oy = pad + (H - pad * 2 - bh * s) / 2 - b.y0 * s;
  S.mini = { s, ox, oy };
  ctx.fillStyle = setting('bg');
  ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1;
  for (const it of S.L.items.values()) {
    if (!it.parent) continue;
    ctx.strokeStyle = alpha(it.rs.lineColor, 0.6);
    ctx.beginPath(); ctx.moveTo(ox + (it.parent.x + it.parent.w / 2) * s, oy + (it.parent.y + it.parent.h / 2) * s); ctx.lineTo(ox + (it.x + it.w / 2) * s, oy + (it.y + it.h / 2) * s); ctx.stroke();
  }
  for (const it of S.L.items.values()) {
    ctx.fillStyle = it.rs.fill !== 'none' ? it.rs.fill : it.rs.lineColor;
    const hh = it.rs.fill !== 'none' ? it.h * s : Math.max(1, 3 * s);
    ctx.fillRect(ox + it.x * s, oy + (it.rs.fill !== 'none' ? it.y : it.y + it.h - 3) * s, Math.max(1.5, it.w * s), Math.max(1, hh));
  }
  const r = stageRect(), v = S.view;
  const vx = (-v.x / v.k) * s + ox, vy = (-v.y / v.k) * s + oy, vw = (r.width / v.k) * s, vh = (r.height / v.k) * s;
  ctx.strokeStyle = theme().sel; ctx.lineWidth = 1.5;
  ctx.fillStyle = alpha(theme().sel, 0.08);
  ctx.fillRect(vx, vy, vw, vh); ctx.strokeRect(vx, vy, vw, vh);
}
function initMinimap() {
  const c = $('#minimap');
  let drag = false;
  const go = e => {
    if (!S.mini) return;
    const rr = c.getBoundingClientRect();
    const wx = (e.clientX - rr.left - S.mini.ox) / S.mini.s, wy = (e.clientY - rr.top - S.mini.oy) / S.mini.s;
    const r = stageRect();
    S.view.x = r.width / 2 - wx * S.view.k; S.view.y = r.height / 2 - wy * S.view.k;
    applyView();
  };
  c.addEventListener('pointerdown', e => { drag = true; c.setPointerCapture(e.pointerId); go(e); });
  c.addEventListener('pointermove', e => { if (drag) go(e); });
  c.addEventListener('pointerup', () => { drag = false; });
}

// ---------- Präsentation ----------
function startPresentation() {
  if (S.editing) commitEdit();
  const order = [];
  const visit = n => { order.push(n.id); n.children.forEach(visit); };
  visit(S.focusId ? getNode(S.focusId) : S.map.root);
  if (order.length < 2) return toast('Füge zuerst ein paar Themen hinzu');
  S.present = { order, i: 0, hidden: new Set(), cur: null, view: { ...S.view } };
  S.sel.clear(); S.primary = null; S.selRel = null; S.selBnd = null;
  document.body.classList.add('presenting');
  try { document.documentElement.requestFullscreen?.().catch(() => { }); } catch { }
  setTimeout(() => { refresh({ animate: false }); presentGo(0); }, 80);
}
function presentGo(i) {
  const P = S.present; if (!P) return;
  P.i = clamp(i, 0, P.order.length - 1);
  P.cur = P.order[P.i];
  P.hidden = S.prefs.presentReveal ? new Set(P.order.slice(P.i + 1)) : new Set();
  drawAll();
  const it = S.L.items.get(P.cur);
  if (it) {
    const box = { x0: it.x, y0: it.y, x1: it.x + it.w, y1: it.y + it.h };
    const add = t => { box.x0 = Math.min(box.x0, t.x); box.y0 = Math.min(box.y0, t.y); box.x1 = Math.max(box.x1, t.x + t.w); box.y1 = Math.max(box.y1, t.y + t.h); };
    if (it.parent) add(it.parent);
    it.children.forEach(add);
    if (P.i === 0) S.L.root.children.forEach(add);
    fitBox(box, true, 1.6, 90);
  }
  const n = getNode(P.cur);
  $('#present-count').textContent = `${P.i + 1} / ${P.order.length}`;
  $('#present-title').textContent = ancestors(P.cur).reverse().map(a => a.text).concat(n.text).slice(-3).join(' › ');
  const note = $('#present-note');
  note.innerHTML = n.note ? md(n.note) : '';
  note.hidden = !n.note;
}
function presentNext() { if (S.present) presentGo(S.present.i + 1); }
function presentPrev() { if (S.present) presentGo(S.present.i - 1); }
function stopPresentation() {
  if (!S.present) return;
  const v = S.present.view;
  S.present = null;
  document.body.classList.remove('presenting');
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch { }
  refresh({ animate: false });
  setTimeout(() => animateView(v), 60);
}
function presentKey(e) {
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); presentNext(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); presentPrev(); }
  else if (k === 'Home') { e.preventDefault(); presentGo(0); }
  else if (k === 'End') { e.preventDefault(); presentGo(S.present.order.length - 1); }
  else if (k === 'o' || k === 'O') { e.preventDefault(); fitView(); }
  else if (k === 'Escape') { e.preventDefault(); stopPresentation(); }
}

// ---------- Ideen-Helfer (offline) ----------
const IDEA_SETS = {
  w: { name: 'W-Fragen (5W1H)', items: ['Wer?', 'Was?', 'Wann?', 'Wo?', 'Warum?', 'Wie?'], icon: '❓' },
  scamper: { name: 'SCAMPER-Methode', items: ['Ersetzen – was lässt sich austauschen?', 'Kombinieren – was lässt sich verbinden?', 'Anpassen – was lässt sich übernehmen?', 'Verändern – was vergrößern oder verkleinern?', 'Anders nutzen – wofür noch?', 'Weglassen – was ist überflüssig?', 'Umkehren – was in anderer Reihenfolge?'] },
  procon: { name: 'Pro & Contra', items: [['Pro', '👍'], ['Contra', '👎']] },
  swot: { name: 'SWOT', items: [['Stärken', '💪'], ['Schwächen', '⚠️'], ['Chancen', '🌱'], ['Risiken', '⛈️']] },
  hats: { name: 'Sechs Denkhüte', items: [['Fakten', '⚪'], ['Gefühle', '🔴'], ['Risiken', '⚫'], ['Chancen', '🟡'], ['Neue Ideen', '🟢'], ['Vorgehen', '🔵']] },
  m6: { name: 'Ursachen (6M)', items: ['Mensch', 'Maschine', 'Material', 'Methode', 'Messung', 'Milieu'] },
  time: { name: 'Zeithorizont', items: [['Kurzfristig', '⏱'], ['Mittelfristig', '📆'], ['Langfristig', '🔭']] },
  next: { name: 'Nächste Schritte', items: [['Heute', '🔥'], ['Diese Woche', '📅'], ['Später', '🗂️']] },
};
function applyIdeaSet(key, parentId = S.primary) {
  const set = IDEA_SETS[key];
  const p = getNode(parentId || S.map.root.id);
  if (!p) return;
  change(() => {
    p.collapsed = false;
    set.items.forEach(x => {
      const [text, ic] = Array.isArray(x) ? x : [x, set.icon];
      const n = newNode(text);
      if (ic) n.icons = [ic];
      if (p === S.map.root && S.map.settings.layout === 'mindmap') n.side = sideForNewRootChild();
      p.children.push(n);
    });
  });
  toast(`${set.name}: ${set.items.length} Themen hinzugefügt`);
}

/*<claude*/
// ---------- KI-Assistent ----------
const AI = { ctl: null };
function aiAvailable() { return !!S.caps.sample; }
function mapOutlineForAI(maxNodes = 300) {
  let c = 0;
  const visit = (n, d) => { if (c++ > maxNodes) return ''; return '  '.repeat(d) + '- ' + n.text.replace(/\n/g, ' ') + (n.note ? ` (Notiz: ${n.note.slice(0, 120).replace(/\n/g, ' ')})` : '') + '\n' + n.children.map(x => visit(x, d + 1)).join(''); };
  return visit(S.map.root, 0);
}
function nodePathText(id) { return [...ancestors(id).reverse(), getNode(id)].map(n => n.text).join(' › '); }
function aiTreeToNodes(arr, depth = 0) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(x => x && (typeof x === 'string' || x.text)).slice(0, 30).map(x => {
    const n = newNode(typeof x === 'string' ? x : String(x.text).slice(0, 300));
    if (x.icon && typeof x.icon === 'string' && x.icon.length <= 8) n.icons = [x.icon];
    if (x.note) n.note = String(x.note).slice(0, 2000);
    if (depth < 4 && Array.isArray(x.children)) n.children = aiTreeToNodes(x.children, depth + 1);
    return n;
  });
}
function aiProgress(title) {
  const el = h('div', { class: 'ai-progress', role: 'status' }, h('span', { class: 'spinner' }), h('span', { class: 'ai-t' }, title + ' – Claude denkt nach…'), h('button', { class: 'btn sm', type: 'button', onclick: () => AI.ctl?.abort() }, 'Stopp'));
  $('#stage').appendChild(el);
  return { el, set: t => { el.querySelector('.ai-t').textContent = t; }, done: () => el.remove() };
}
function aiErrorText(e) {
  return ({ not_granted: 'Die KI-Nutzung wurde nicht erlaubt.', sampling_disabled: 'Claude ist für dieses Konto nicht verfügbar.', rate_limited: 'Gerade zu viele Anfragen – bitte später erneut versuchen.', session_expired: 'Bitte melde dich erneut an.', refused: 'Claude hat diese Anfrage abgelehnt. Formuliere sie anders.', invalid_json: 'Die Antwort war unvollständig. Bitte noch einmal versuchen.', prompt_too_large: 'Die Mindmap ist zu groß für diese Anfrage.', image_rejected: 'Das Bild konnte nicht verwendet werden.', cancelled: 'Abgebrochen.' })[e?.code] || 'Die KI-Anfrage ist fehlgeschlagen. Bitte erneut versuchen.';
}
async function aiRun(title, prompt, opt = {}) {
  if (!aiAvailable()) { toast('Der KI-Assistent ist nur in der veröffentlichten Version auf claude.ai verfügbar.', 'warn', 5000); return null; }
  AI.ctl?.abort();
  AI.ctl = new AbortController();
  const pr = aiProgress(title);
  try {
    const fn = opt.json === false ? S.caps.sample : S.caps.sample.json;
    const o = { signal: AI.ctl.signal, cache: false, onText: () => pr.set(title + ' – schreibt…') };
    if (opt.images) o.images = opt.images;
    const res = await fn(prompt, o);
    return res;
  } catch (e) {
    if (e?.code !== 'cancelled') toast(aiErrorText(e), 'warn', 5000);
    if (e?.code === 'not_granted' || e?.code === 'sampling_disabled') { S.caps.sample = null; updateAIVisibility(); }
    return null;
  } finally { pr.done(); }
}
const AI_JSON_SHAPE = 'Antworte NUR mit JSON. Format: ein Array von Objekten {"text": string, "icon"?: ein passendes Emoji, "children"?: [...]} – kurze Stichworte (max. 6 Wörter), Sprache wie die Mindmap (Standard Deutsch).';
async function aiIdeas(id = S.primary, mode = 'ideas') {
  id = id || S.map.root.id;
  const n = getNode(id);
  const existing = n.children.map(c => c.text).join('; ') || '(keine)';
  const tasks = {
    ideas: 'Schlage 6 bis 8 neue, unterschiedliche Unterthemen (Ideen) für das markierte Thema vor. Keine Dopplungen mit vorhandenen Unterthemen. Ohne children.',
    expand: 'Arbeite das markierte Thema aus: 4 bis 6 Unterthemen, jeweils mit 2 bis 4 eigenen children. Keine Dopplungen mit vorhandenen Unterthemen.',
    questions: 'Formuliere 5 bis 7 kritische, weiterführende Fragen zum markierten Thema (als kurze Fragen mit Fragezeichen). Ohne children.',
    tasks: 'Leite 4 bis 8 konkrete, umsetzbare nächste Schritte (Aufgaben) für das markierte Thema ab. Ohne children.',
    examples: 'Nenne 5 bis 7 konkrete Beispiele zum markierten Thema. Ohne children.',
  };
  const prompt = `Du hilfst beim Erweitern einer Mindmap.\nTitel der Mindmap: ${S.map.title}\nPfad zum markierten Thema: ${nodePathText(id)}\nVorhandene Unterthemen: ${existing}\nNotiz zum Thema: ${n.note || '(keine)'}\n\nAufgabe: ${tasks[mode]}\n${AI_JSON_SHAPE}\nBeispiel: [{"text":"Zielgruppe definieren","icon":"🎯"}]`;
  const res = await aiRun({ ideas: 'Ideen', expand: 'Ausarbeiten', questions: 'Fragen', tasks: 'Aufgaben', examples: 'Beispiele' }[mode], prompt);
  if (!res) return;
  const nodes = aiTreeToNodes(Array.isArray(res) ? res : res.items || res.children);
  if (!nodes.length) return toast('Keine Vorschläge erhalten', 'warn');
  if (mode === 'tasks') nodes.forEach(x => { x.task = 'todo'; });
  if (mode === 'questions') nodes.forEach(x => { x.icons = x.icons || ['❓']; });
  change(() => {
    n.collapsed = false;
    nodes.forEach(x => { if (n === S.map.root && S.map.settings.layout === 'mindmap') x.side = sideForNewRootChild(); n.children.push(x); });
  });
  S.sel = new Set(nodes.map(x => x.id)); S.primary = nodes[0].id; onSelectionChanged({ reveal: false });
  toast(`${countAll(nodes)} Vorschläge hinzugefügt – mit ${kbd('Mod+Z')} rückgängig`);
}
async function aiNewMap(kind, input, image) {
  const base = `Erstelle eine gut strukturierte Mindmap. ${'Antworte NUR mit JSON im Format {"title": string, "children": [{"text": string, "icon"?: Emoji, "note"?: string, "children"?: [...]}]}. 4 bis 7 Hauptäste, je 2 bis 5 Unterpunkte, maximal 3 Ebenen. Kurze Stichworte, Sprache wie die Eingabe (Standard Deutsch).'}`;
  const prompt = kind === 'topic' ? `${base}\n\nThema: ${input}` : kind === 'text' ? `${base}\n\nFasse diesen Text als Mindmap zusammen:\n"""\n${input.slice(0, 60000)}\n"""` : `${base}\n\nWandle den Inhalt des Bildes (z. B. Whiteboard, Notizen, Folie) in eine Mindmap um.${input ? ' Hinweis: ' + input : ''}`;
  const res = await aiRun('Mindmap erstellen', prompt, { images: image ? [image] : undefined });
  if (!res || !res.title) { if (res) toast('Unerwartete Antwort – bitte erneut versuchen', 'warn'); return; }
  const m = newMap(String(res.title).slice(0, 120));
  m.root.text = m.title;
  m.root.children = aiTreeToNodes(res.children);
  m.settings.theme = S.map.settings.theme;
  openMapObject(m, { fresh: true });
  toast('Neue Mindmap erstellt ✨');
}
async function aiSummarize() {
  const prompt = `Fasse die folgende Mindmap als gut lesbaren Fließtext auf Deutsch zusammen (Sprache wie die Mindmap). Gliedere mit kurzen Absätzen und hebe die wichtigsten Erkenntnisse hervor. Maximal 250 Wörter. Nutze einfaches Markdown.\n\nMindmap „${S.map.title}“:\n${mapOutlineForAI()}`;
  const res = await aiRun('Zusammenfassung', prompt, { json: false });
  if (!res) return;
  const text = res.text;
  openDialog({ title: 'Zusammenfassung', icon: 'sparkles', wide: true, body: h('div', { class: 'md ai-out', html: md(text) }), actions: [
    { label: 'Kopieren', action: () => { copyText(text); return false; } },
    { label: 'Als Notiz ans Zentrum', primary: true, action: () => { change(() => { S.map.root.note = text; }); toast('Als Notiz gespeichert'); } }] });
}
async function aiTranslate(lang) {
  const list = allNodes().slice(0, 400).map(n => ({ id: n.id, t: n.text }));
  const prompt = `Übersetze die Texte ins ${lang}. Behalte Emojis, Zahlen und Eigennamen bei. Antworte NUR mit einem JSON-Objekt, das jede id auf den übersetzten Text abbildet, z. B. {"abc": "Hello"}.\n\n${JSON.stringify(list)}`;
  const res = await aiRun('Übersetzen', prompt);
  if (!res || typeof res !== 'object') return;
  let cnt = 0;
  change(() => { for (const [id, t] of Object.entries(res)) { const n = getNode(id); if (n && typeof t === 'string') { n.text = t; cnt++; } } if (res[S.map.root.id]) S.map.title = String(res[S.map.root.id]).slice(0, 120); });
  toast(`${cnt} Texte übersetzt – mit ${kbd('Mod+Z')} rückgängig`);
}
async function aiImprove() {
  const id = S.primary || S.map.root.id;
  const sub = []; walkTree(getNode(id), n => { if (sub.length < 200) sub.push({ id: n.id, t: n.text }); });
  const prompt = `Verbessere die Stichworte dieser Mindmap-Themen: prägnant, einheitlich, max. 6 Wörter, korrekte Rechtschreibung, gleiche Sprache. Bedeutung beibehalten. Antworte NUR mit einem JSON-Objekt id → neuer Text.\n\n${JSON.stringify(sub)}`;
  const res = await aiRun('Texte verbessern', prompt);
  if (!res || typeof res !== 'object') return;
  let cnt = 0;
  change(() => { for (const [k, t] of Object.entries(res)) { const n = getNode(k); if (n && typeof t === 'string' && t.trim() && n.text !== t) { n.text = t.trim(); cnt++; } } });
  toast(`${cnt} Texte überarbeitet – mit ${kbd('Mod+Z')} rückgängig`);
}
function openAI() {
  if (!aiAvailable()) {
    openDialog({ title: 'KI-Assistent', icon: 'sparkles', body: h('div', {}, h('p', {}, 'Der KI-Assistent nutzt Claude und steht zur Verfügung, wenn diese Seite auf claude.ai geöffnet ist und du die Nutzung erlaubst.'), h('p', { class: 'muted' }, 'Ohne KI helfen dir die Ideen-Helfer (W-Fragen, SCAMPER, SWOT, Denkhüte …) im Kontextmenü eines Themas.')), actions: [{ label: 'OK', primary: true }] });
    return;
  }
  const body = h('div', { class: 'ai-grid' });
  const sel = S.primary ? getNode(S.primary) : null;
  const card = (ic, t, d, fn, dis) => body.appendChild(h('button', { type: 'button', class: 'ai-card', disabled: !!dis, onclick: () => { dlg.close(); fn(); }, html: `<span class="ai-ic">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span>` }));
  card('💡', 'Ideen vorschlagen', sel ? `Neue Unterthemen für „${sel.text.slice(0, 30)}“` : 'Neue Hauptäste für das Zentrum', () => aiIdeas(S.primary, 'ideas'));
  card('🌳', 'Zweig ausarbeiten', 'Zwei Ebenen tief erweitern', () => aiIdeas(S.primary, 'expand'));
  card('❓', 'Kritische Fragen', 'Blinde Flecken aufdecken', () => aiIdeas(S.primary, 'questions'));
  card('✅', 'Nächste Schritte', 'Aufgaben ableiten', () => aiIdeas(S.primary, 'tasks'));
  card('🧪', 'Beispiele finden', 'Konkrete Beispiele ergänzen', () => aiIdeas(S.primary, 'examples'));
  card('✏️', 'Texte verbessern', 'Stichworte kürzen & vereinheitlichen', aiImprove);
  card('📝', 'Zusammenfassen', 'Die Mindmap als Fließtext', aiSummarize);
  card('🌐', 'Übersetzen', 'Gesamte Mindmap übersetzen', async () => { const v = await promptDialog('Übersetzen', 'Zielsprache', 'Englisch'); if (v) aiTranslate(v); });
  card('🎯', 'Mindmap aus Thema', 'Komplette Karte zu einem Stichwort', async () => { const v = await promptDialog('Mindmap aus Thema', 'Worum soll es gehen?', '', { ok: 'Erstellen' }); if (v && v.trim()) aiNewMap('topic', v.trim()); });
  card('📄', 'Mindmap aus Text', 'Notizen oder Artikel strukturieren', async () => { const v = await promptDialog('Mindmap aus Text', 'Text einfügen', '', { multiline: true, ok: 'Erstellen' }); if (v && v.trim()) aiNewMap('text', v.trim()); });
  card('📷', 'Mindmap aus Bild', 'Foto vom Whiteboard oder Notizzettel', async () => { const f = (await pickFile('image/png,image/jpeg,image/webp,image/gif'))[0]; if (f) aiNewMap('image', '', f); }, !S.caps.sampleImages);
  const dlg = openDialog({ title: 'KI-Assistent', icon: 'sparkles', body, wide: true });
}
function updateAIVisibility() { $$('.ai-only').forEach(el => { el.hidden = !aiAvailable(); }); }

/*claude>*/
/*<site
// Website-Version: kein KI-Assistent
function aiAvailable() { return false; }
function openAI() { }
function aiIdeas() { }
function aiImprove() { }
function aiSummarize() { }
function updateAIVisibility() { $$('.ai-only').forEach(el => { el.hidden = true; }); }
site>*/
// ---------- Hilfe ----------
const SHORTCUTS = [
  ['Themen', [['Tab', 'Unterthema einfügen'], ['Enter', 'Nebenthema einfügen'], ['Umschalt+Enter', 'Nebenthema davor'], ['Mod+Enter', 'Übergeordnetes Thema'], ['F2 / Leertaste / Tippen', 'Bearbeiten'], ['Umschalt+Enter (beim Tippen)', 'Zeilenumbruch'], ['Entf', 'Löschen'], ['Umschalt+Entf', 'Nur Thema löschen, Kinder behalten'], ['Mod+D', 'Duplizieren'], ['Doppelklick auf Fläche', 'Freies Thema']]],
  ['Navigation', [['Pfeiltasten', 'Zwischen Themen wechseln'], ['Umschalt+Pfeile', 'Auswahl erweitern'], ['Alt+↑ / Alt+↓', 'Thema verschieben'], ['Alt+← / Alt+→', 'Ebene höher / tiefer'], ['Mod+/', 'Ein-/Ausklappen'], ['Pos1', 'Zum Zentrum'], ['Mod+Umschalt+F', 'Fokus auf Zweig'], ['Esc', 'Auswahl aufheben / Modus beenden']]],
  ['Inhalte', [['Alt+N', 'Notiz'], ['Alt+L / Mod+K', 'Link'], ['Alt+I', 'Bild'], ['Alt+E', 'Icons & Sticker'], ['Alt+T', 'Aufgabe umschalten'], ['Alt+1 … 6', 'Priorität (Alt+0 entfernt)'], ['Alt+P', 'Fortschritt +25 %'], ['Alt+R', 'Beziehung zeichnen'], ['Alt+B', 'Rahmen']/*<claude*/, ['Alt+G', 'KI-Assistent']/*claude>*/]],
  ['Bearbeiten', [['Mod+Z', 'Rückgängig'], ['Mod+Y / Mod+Umschalt+Z', 'Wiederholen'], ['Mod+C / X / V', 'Kopieren, Ausschneiden, Einfügen'], ['Mod+A', 'Alles auswählen'], ['Mod+F', 'Suchen'], ['Mod+H', 'Ersetzen'], ['Mod+B / I / U', 'Fett, Kursiv, Unterstrichen']]],
  ['Ansicht & Datei', [['Mod+0', 'Alles einpassen'], ['Mod+1', 'Zoom 100 %'], ['Mod+Plus / Minus', 'Zoomen'], ['Mod+Mausrad', 'Zoomen'], ['Mausrad', 'Verschieben'], ['Umschalt+Ziehen', 'Mehrfachauswahl'], ['F5', 'Präsentation'], ['Mod+S', 'Version speichern'], ['Mod+O', 'Bibliothek'], ['Mod+E', 'Exportieren'], ['?', 'Diese Hilfe']]],
  ['Ziehen & Ablegen', [['Thema auf Thema', 'Als Unterthema einhängen'], ['Oberer/unterer Rand', 'Davor/danach einsortieren'], ['Alt+Ziehen', 'Frei verschieben'], ['Umschalt+Ziehen', 'Als freies Thema lösen'], ['Datei auf Fläche', 'Bild oder Mindmap importieren']]],
];
function openShortcuts() {
  const body = h('div', { class: 'kbd-grid' });
  SHORTCUTS.forEach(([t, rows]) => body.appendChild(h('div', { class: 'kbd-sec' }, h('h4', {}, t), ...rows.map(([k, d]) => h('div', { class: 'kbd-row' }, h('span', {}, d), h('kbd', {}, kbd(k)))))));
  openDialog({ title: 'Tastenkürzel', body, wide: true, cls: 'xl', icon: 'keyboard' });
}
function openGuide() {
  const steps = [
    ['🧠', 'Zentrum festlegen', 'Doppelklicke auf das zentrale Thema und gib dein Thema ein.'],
    ['⌨️', 'Schnell erweitern', 'Tab fügt ein Unterthema ein, Enter ein Nebenthema. Einfach lostippen ersetzt den Text.'],
    ['🖱️', 'Umordnen', 'Ziehe Themen auf andere Themen oder an deren Rand. Alt+Ziehen verschiebt frei.'],
    ['🎨', 'Gestalten', 'Rechts in der Seitenleiste wählst du Layout, Theme, Farben, Formen und mehr.'],
    ['📎', 'Anreichern', 'Notizen, Links, Bilder, Icons, Aufgaben, Prioritäten, Tags und Fälligkeiten.'],
    ['🔗', 'Verbinden', 'Beziehungen (Alt+R) verknüpfen beliebige Themen, Rahmen (Alt+B) gruppieren Zweige.'],
    ['🔍', 'Überblick behalten', 'Suche, Filter, Gliederung, Fokus-Modus und Minikarte helfen bei großen Karten.'],
    ['📤', 'Teilen', 'Exportiere als Bild, PDF, Markdown, OPML, FreeMind – oder präsentiere mit F5.'],
  ];
  const body = h('div', { class: 'guide' }, ...steps.map(([e, t, d]) => h('div', { class: 'g-step' }, h('span', { class: 'g-ic' }, e), h('div', {}, h('b', {}, t), h('p', {}, d)))));
  openDialog({ title: 'Kurzanleitung', body, wide: true, icon: 'help', actions: [{ label: 'Tastenkürzel ansehen', action: () => { setTimeout(openShortcuts, 50); } }, { label: 'Los geht’s', primary: true }] });
}
function openAbout() {
  if (DESK) {
    openDialog({ title: 'Über ' + APP, icon: 'bulb', body: h('div', {}, h('p', {}, `${APP} ${DESK.version} – Mindmaps erstellen auf deinem PC: 9 Layouts, 14 Themes, Notizen, Aufgaben, Beziehungen, Rahmen, Präsentation, Gliederung, Versionen und viele Export-Formate.`), h('p', { class: 'muted small' }, 'Deine Mindmaps liegen in: ' + DESK.dataDir)), actions: [{ label: 'Datenordner öffnen', action: () => { DESK.openDataFolder(); } }, { label: 'OK', primary: true }] });
    return;
  }
  openDialog({ title: 'Über ' + APP, icon: 'bulb', body: h('div', {}, h('p', {}, `${APP} ist ein Mindmap-Werkzeug im Browser: 9 Layouts, 14 Themes, Notizen, Aufgaben, Beziehungen, Rahmen, Präsentation, Gliederung, Versionen und zahlreiche Import- und Exportformate.`), h('p', { class: 'muted small' }, (/*<claude*/S.caps.inArtifact ? 'Läuft auf claude.ai' : /*claude>*/'Läuft lokal im Browser') + ' · Daten: ' + (Cloud.ready ? 'Cloud-Speicher deines Kontos' : LS.ok ? 'Browser-Speicher' : 'nur im Arbeitsspeicher'))), actions: [{ label: 'OK', primary: true }] });
}
