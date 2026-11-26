// ===================== Datenmodell, Themes, Zustand, Verlauf, Speicher =====================
const APP = 'Gedankenwerk';

const FONTS = {
  sans: { name: 'Standard', css: '"Segoe UI", "Helvetica Neue", Helvetica, Arial, "Noto Sans", sans-serif' },
  rounded: { name: 'Rund', css: '"Nunito", "Varela Round", "Arial Rounded MT Bold", "Segoe UI", "Helvetica Neue", Arial, sans-serif' },
  serif: { name: 'Serif', css: 'Georgia, "Iowan Old Style", "Times New Roman", "Noto Serif", serif' },
  mono: { name: 'Monospace', css: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace' },
  hand: { name: 'Handschrift', css: '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", "Comic Neue", cursive' },
  narrow: { name: 'Schmal', css: '"Arial Narrow", "Roboto Condensed", "Helvetica Neue", Arial, sans-serif' },
  system: { name: 'System', css: 'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, sans-serif' },
};
const fontCss = k => (FONTS[k] || FONTS.sans).css;

const PALETTES = {
  lebhaft: { name: 'Lebhaft', c: ['#e8590c', '#1971c2', '#2f9e44', '#9c36b5', '#f08c00', '#0c8599', '#c2255c', '#5c940d', '#4263eb', '#e03131'] },
  pastell: { name: 'Pastell', c: ['#f4a6a6', '#f7c59f', '#efdf8a', '#a8d8a8', '#9ad3e0', '#a7c0f2', '#c3b1f0', '#f2b5d4'] },
  ozean: { name: 'Ozean', c: ['#0b7285', '#1864ab', '#087f5b', '#364fc7', '#0c8599', '#1971c2', '#2b8a3e', '#5f3dc4'] },
  wald: { name: 'Wald', c: ['#2b9348', '#55a630', '#007f5f', '#80b918', '#386641', '#6a994e', '#a7c957', '#1b4332'] },
  erde: { name: 'Erde', c: ['#a0522d', '#6b8e23', '#b8860b', '#8b4513', '#556b2f', '#cd853f', '#708090', '#996515'] },
  neon: { name: 'Neon', c: ['#ff4d8d', '#36e2ff', '#b4ff39', '#ffd23f', '#b56bff', '#ff8a3d', '#3dffb0', '#ff5c5c'] },
  sonne: { name: 'Sonnenuntergang', c: ['#ff6b35', '#f7931e', '#e0a400', '#ee4266', '#c44569', '#e84a5f', '#ff847c', '#b5446e'] },
  bonbon: { name: 'Bonbon', c: ['#ff70a6', '#ff9770', '#ffc94d', '#9fd356', '#55c1ff', '#b28dff', '#3dd6a5', '#ff8fd8'] },
  business: { name: 'Business', c: ['#1c4e80', '#0091d5', '#7e909a', '#488a99', '#ea6a47', '#20283e', '#dbae58', '#6ab187'] },
  mono: { name: 'Graustufen', c: ['#495057', '#343a40', '#6c757d', '#212529', '#868e96', '#5c636a'] },
  terminal: { name: 'Terminal', c: ['#39ff7a', '#2ee6d6', '#ffd166', '#a3ff6b', '#7ab8ff'] },
};

// fill: 'branch' | 'soft' | 'none' | Farbe   text: 'auto' | 'ink' | 'branch' | Farbe   border: 'branch' | 'none' | 'darker' | Farbe
const THEMES = {
  klassisch: {
    name: 'Klassisch', bg: '#f7f9fa', pattern: 'dots', pc: '#d3dbe2', font: 'sans', line: 'curve', taper: true, palette: 'lebhaft', ink: '#24313d',
    root: { shape: 'rounded', fill: '#1e2a36', text: '#ffffff', border: 'none', size: 22, weight: 700 },
    main: { shape: 'rounded', fill: 'soft', text: 'auto', border: 'branch', bw: 2, size: 16, weight: 600 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 14, weight: 400 },
    float: { shape: 'rounded', fill: '#fff4cc', text: 'auto', border: '#e0b84a', bw: 1.5, size: 15, weight: 500 },
    lineW: [3, 2, 1.5], mono: '#7b8794', rel: '#5f6b77', sel: '#0f7b6c',
  },
  modern: {
    name: 'Modern', bg: '#ffffff', pattern: 'none', pc: '#e5e7eb', font: 'system', line: 'curve', taper: false, palette: 'lebhaft', ink: '#1f2328',
    root: { shape: 'pill', fill: '#111418', text: '#ffffff', border: 'none', size: 21, weight: 700 },
    main: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 17, weight: 650 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 14, weight: 400 },
    float: { shape: 'pill', fill: '#eef1f4', text: 'auto', border: 'none', size: 15, weight: 500 },
    lineW: [2.6, 1.8, 1.3], mono: '#8b949e', rel: '#6e7781', sel: '#2563eb',
  },
  business: {
    name: 'Business', bg: '#f4f6f9', pattern: 'grid', pc: '#e2e7ee', font: 'sans', line: 'elbow', taper: false, palette: 'business', ink: '#1f2a37',
    root: { shape: 'rect', fill: '#1c4e80', text: '#ffffff', border: 'none', size: 20, weight: 700 },
    main: { shape: 'rect', fill: 'branch', text: 'auto', border: 'none', size: 15, weight: 600 },
    sub: { shape: 'rect', fill: '#ffffff', text: 'ink', border: 'branch', bw: 1, size: 13.5, weight: 400 },
    float: { shape: 'rect', fill: '#fffbe6', text: 'auto', border: '#c9a227', bw: 1, size: 14, weight: 500 },
    lineW: [1.8, 1.4, 1.2], mono: '#7e909a', rel: '#ea6a47', sel: '#0091d5', shadow: true,
  },
  pastell: {
    name: 'Pastell', bg: '#fffaf5', pattern: 'dots', pc: '#f0e2d4', font: 'rounded', line: 'curve', taper: true, palette: 'pastell', lineDark: 0.18, ink: '#3d3a4b',
    root: { shape: 'pill', fill: '#3d405b', text: '#ffffff', border: 'none', size: 22, weight: 700 },
    main: { shape: 'pill', fill: 'branch', text: '#2d2a36', border: 'none', size: 16, weight: 650 },
    sub: { shape: 'rounded', fill: 'soft', text: 'ink', border: 'none', size: 14, weight: 450 },
    float: { shape: 'rounded', fill: '#fdf0c4', text: 'auto', border: 'none', size: 15, weight: 500 },
    lineW: [3, 2, 1.5], mono: '#9a8f97', rel: '#8d6e97', sel: '#7c5cbf',
  },
  nacht: {
    name: 'Nacht', bg: '#0f1720', pattern: 'dots', pc: '#1f2d3b', font: 'sans', line: 'curve', taper: true, palette: 'neon', ink: '#dce6f0', dark: true,
    root: { shape: 'rounded', fill: '#f1f5f9', text: '#0f1720', border: 'none', size: 22, weight: 700 },
    main: { shape: 'rounded', fill: '#16212d', text: 'branch', border: 'branch', bw: 2, size: 16, weight: 600 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 14, weight: 400 },
    float: { shape: 'rounded', fill: '#233243', text: '#f8e7a1', border: '#f8e7a1', bw: 1.2, size: 15, weight: 500 },
    lineW: [3, 2, 1.5], mono: '#64748b', rel: '#94a3b8', sel: '#36e2ff',
  },
  ozean: {
    name: 'Ozean', bg: '#f1f7fa', pattern: 'dots', pc: '#d3e4ec', font: 'sans', line: 'curve', taper: true, palette: 'ozean', ink: '#12313f',
    root: { shape: 'ellipse', fill: '#0b4f6c', text: '#ffffff', border: 'none', size: 21, weight: 700 },
    main: { shape: 'rounded', fill: 'soft', text: 'auto', border: 'branch', bw: 1.8, size: 16, weight: 600 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 14, weight: 400 },
    float: { shape: 'rounded', fill: '#e3f6f5', text: 'auto', border: '#3aa7a1', bw: 1.2, size: 15, weight: 500 },
    lineW: [3, 2, 1.5], mono: '#6b8a99', rel: '#0b7285', sel: '#e8590c',
  },
  natur: {
    name: 'Natur', bg: '#f5f8f0', pattern: 'dots', pc: '#dde6cf', font: 'rounded', line: 'curve', taper: true, palette: 'wald', ink: '#1f3324',
    root: { shape: 'hexagon', fill: '#2d6a4f', text: '#ffffff', border: 'none', size: 21, weight: 700 },
    main: { shape: 'rounded', fill: 'soft', text: 'auto', border: 'branch', bw: 1.8, size: 16, weight: 650 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 14, weight: 400 },
    float: { shape: 'rounded', fill: '#fff8dc', text: 'auto', border: '#bc9a3b', bw: 1.2, size: 15, weight: 500 },
    lineW: [3.2, 2, 1.5], mono: '#7c8b6f', rel: '#8b5e34', sel: '#d9480f',
  },
  skizze: {
    name: 'Skizze', bg: '#fdfbf3', pattern: 'lines', pc: '#e7e1ce', font: 'hand', line: 'curve', taper: false, palette: 'lebhaft', ink: '#2b2b2b', sketch: true,
    root: { shape: 'ellipse', fill: '#ffffff', text: '#222222', border: '#222222', bw: 2.2, size: 24, weight: 700 },
    main: { shape: 'rounded', fill: 'none', text: 'branch', border: 'branch', bw: 2, size: 18, weight: 700 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 15, weight: 400 },
    float: { shape: 'note', fill: '#fff59d', text: '#3a3200', border: '#c9b400', bw: 1.2, size: 16, weight: 500 },
    lineW: [2.6, 2, 1.6], mono: '#555555', rel: '#555555', sel: '#e03131',
  },
  kontrast: {
    name: 'Hoher Kontrast', bg: '#ffffff', pattern: 'none', pc: '#cccccc', font: 'sans', line: 'curve', taper: false, palette: 'mono', rainbow: false, ink: '#000000',
    root: { shape: 'rect', fill: '#000000', text: '#ffffff', border: 'none', size: 23, weight: 800 },
    main: { shape: 'rect', fill: '#ffffff', text: '#000000', border: '#000000', bw: 2.5, size: 17, weight: 700 },
    sub: { shape: 'underline', fill: 'none', text: '#000000', border: 'none', size: 15, weight: 500 },
    float: { shape: 'rect', fill: '#ffe066', text: '#000000', border: '#000000', bw: 2, size: 16, weight: 600 },
    lineW: [3, 2.5, 2], mono: '#000000', rel: '#000000', sel: '#d9480f',
  },
  terminal: {
    name: 'Terminal', bg: '#0a0f0a', pattern: 'grid', pc: '#132213', font: 'mono', line: 'elbow', taper: false, palette: 'terminal', ink: '#b8ffcf', dark: true,
    root: { shape: 'rect', fill: '#0a0f0a', text: '#39ff7a', border: '#39ff7a', bw: 2, size: 19, weight: 700 },
    main: { shape: 'rect', fill: '#0d170d', text: 'branch', border: 'branch', bw: 1.4, size: 14.5, weight: 600 },
    sub: { shape: 'none', fill: 'none', text: 'ink', border: 'none', size: 13, weight: 400 },
    float: { shape: 'rect', fill: '#14210f', text: '#ffd166', border: '#ffd166', bw: 1, size: 14, weight: 500 },
    lineW: [1.6, 1.3, 1.1], mono: '#2f7a46', rel: '#ffd166', sel: '#ffd166',
  },
  blaupause: {
    name: 'Blaupause', bg: '#1d4f91', pattern: 'grid', pc: '#2a61a6', font: 'narrow', line: 'straight', taper: false, palette: 'mono', rainbow: false, ink: '#e8f1ff', dark: true,
    root: { shape: 'rect', fill: '#1d4f91', text: '#ffffff', border: '#ffffff', bw: 2.2, size: 21, weight: 700 },
    main: { shape: 'rect', fill: '#21589f', text: '#ffffff', border: '#cfe0ff', bw: 1.4, size: 16, weight: 600 },
    sub: { shape: 'underline', fill: 'none', text: '#e8f1ff', border: 'none', size: 14, weight: 400 },
    float: { shape: 'rect', fill: '#2a61a6', text: '#fff3bf', border: '#fff3bf', bw: 1, size: 14, weight: 500 },
    lineW: [1.8, 1.4, 1.2], mono: '#cfe0ff', rel: '#fff3bf', sel: '#ffd43b',
  },
  sonne: {
    name: 'Sonnenuntergang', bg: '#fff7f0', pattern: 'dots', pc: '#f6dccb', font: 'sans', line: 'curve', taper: true, palette: 'sonne', ink: '#3b1f2b',
    root: { shape: 'pill', fill: '#c44569', text: '#ffffff', border: 'none', size: 22, weight: 700 },
    main: { shape: 'pill', fill: 'branch', text: 'auto', border: 'none', size: 16, weight: 650 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 14, weight: 400 },
    float: { shape: 'pill', fill: '#ffe8d6', text: 'auto', border: '#ff9f68', bw: 1.2, size: 15, weight: 500 },
    lineW: [3, 2, 1.5], mono: '#9c7a83', rel: '#c44569', sel: '#5f3dc4',
  },
  bonbon: {
    name: 'Bonbon', bg: '#fff6fb', pattern: 'dots', pc: '#f6d7ea', font: 'rounded', line: 'curve', taper: true, palette: 'bonbon', ink: '#3a2340',
    root: { shape: 'circle', fill: '#ff70a6', text: '#ffffff', border: 'none', size: 21, weight: 800 },
    main: { shape: 'pill', fill: 'branch', text: 'auto', border: 'none', size: 16, weight: 700 },
    sub: { shape: 'pill', fill: 'soft', text: 'ink', border: 'none', size: 14, weight: 500 },
    float: { shape: 'pill', fill: '#e9ff70', text: '#3a2340', border: 'none', size: 15, weight: 600 },
    lineW: [3.2, 2.2, 1.6], mono: '#c08bb0', rel: '#b28dff', sel: '#3a86ff',
  },
  erde: {
    name: 'Erde', bg: '#faf6ef', pattern: 'dots', pc: '#eadfcc', font: 'serif', line: 'curve', taper: true, palette: 'erde', ink: '#3b2f25',
    root: { shape: 'rounded', fill: '#5c3d2e', text: '#fff8ee', border: 'none', size: 23, weight: 700 },
    main: { shape: 'rounded', fill: 'soft', text: 'auto', border: 'branch', bw: 1.6, size: 17, weight: 600 },
    sub: { shape: 'underline', fill: 'none', text: 'ink', border: 'none', size: 15, weight: 400 },
    float: { shape: 'note', fill: '#fff1c1', text: 'auto', border: '#b8860b', bw: 1, size: 15, weight: 500 },
    lineW: [3, 2, 1.5], mono: '#8d7b68', rel: '#8b4513', sel: '#1971c2',
  },
};

const LAYOUTS = {
  mindmap: { name: 'Mindmap', desc: 'Äste nach links und rechts' },
  right: { name: 'Logik rechts', desc: 'Alle Äste nach rechts' },
  left: { name: 'Logik links', desc: 'Alle Äste nach links' },
  down: { name: 'Organigramm', desc: 'Hierarchie nach unten' },
  up: { name: 'Organigramm hoch', desc: 'Hierarchie nach oben' },
  tree: { name: 'Baum / Gliederung', desc: 'Eingerückte Liste' },
  radial: { name: 'Radial', desc: 'Kreisförmig um das Zentrum' },
  timeline: { name: 'Zeitstrahl', desc: 'Hauptthemen auf einer Zeitachse' },
  fishbone: { name: 'Fischgräte', desc: 'Ursache-Wirkungs-Diagramm' },
};
const SUBLAYOUTS = { '': 'Wie übergeordnet', right: 'Rechts', left: 'Links', down: 'Unten', up: 'Oben', tree: 'Baum' };

const SHAPES = {
  rounded: 'Abgerundet', rect: 'Rechteck', pill: 'Kapsel', ellipse: 'Ellipse', circle: 'Kreis', diamond: 'Raute',
  hexagon: 'Sechseck', octagon: 'Achteck', parallelogram: 'Parallelogramm', note: 'Notizzettel', cloud: 'Wolke',
  underline: 'Unterstrichen', none: 'Nur Text',
};
const LINESTYLES = { curve: 'Kurve', straight: 'Gerade', elbow: 'Winkel', round: 'Abgerundeter Winkel' };
const PRIO_COLORS = ['#e03131', '#f76707', '#f59f00', '#37b24d', '#1c7ed6', '#7048e8', '#868e96', '#495057', '#212529'];
const TAG_COLORS = ['#1971c2', '#2f9e44', '#e8590c', '#9c36b5', '#0c8599', '#c2255c', '#5c940d', '#4263eb', '#d9480f', '#495057'];

function defaultSettings(theme = 'klassisch', layout = 'mindmap') {
  return { layout, theme, line: null, taper: null, rainbow: null, palette: null, hGap: 54, vGap: 14, bg: null, pattern: null, font: null, numbering: 'none', shadow: null, maxW: 240 };
}
function newNode(text = '') { return { id: uid(), text, children: [] }; }
function newMap(title = 'Neue Mindmap', rootText) {
  const now = Date.now();
  return { id: uid(), title, root: newNode(rootText ?? title), floats: [], relations: [], settings: defaultSettings(), created: now, modified: now };
}
// Kompakte Baumdefinition -> Knoten mit IDs
const N = (text, o, ...kids) => ({ text, ...(o || {}), children: kids });
function hydrate(t) {
  const n = { ...t, id: uid(), children: (t.children || []).map(hydrate) };
  if (n.children.length === 0) n.children = [];
  return n;
}

// ===================== Zustand =====================
const S = {
  map: null, sel: new Set(), primary: null, selRel: null, selBnd: null,
  view: { x: 0, y: 0, k: 1 }, focusId: null, editing: null, L: null,
  clip: null, styleClip: null, mode: null, relFrom: null,
  undo: [], redo: [], savedState: '', filter: null,
  present: null, hover: null,
  caps: { inArtifact: /*<claude*/(typeof window.claude === 'object' && !!window.claude && typeof window.claude.use === 'function') || /*claude>*/false, downloads: null, sample: null, db: null, user: null },
  prefs: { mode: 'simple', dark: null, wheel: 'pan', minimap: true, anim: true, outline: false, panel: true, status: true, recentEmoji: [], recentColors: [], grid: true, presentReveal: true },
};
const isSimple = () => S.prefs.mode !== 'advanced';
const IDX = new Map(); // id -> { node, parent, float }

function theme(map = S.map) { return THEMES[map.settings.theme] || THEMES.klassisch; }
function setting(key, map = S.map) {
  const v = map.settings[key];
  if (v !== null && v !== undefined) return v;
  const T = theme(map);
  return { line: T.line, taper: T.taper, rainbow: T.rainbow !== false, palette: T.palette, bg: T.bg, pattern: T.pattern, font: T.font, shadow: !!T.shadow }[key];
}

function reindex() {
  IDX.clear();
  const walk = (n, p, f) => { IDX.set(n.id, { node: n, parent: p, float: f }); n.children.forEach(c => walk(c, n, f)); };
  walk(S.map.root, null, false);
  S.map.floats.forEach(f => walk(f, null, true));
}
const getNode = id => IDX.get(id)?.node;
const getParent = id => IDX.get(id)?.parent;
const isRoot = id => id === S.map.root.id;
const isFloatRoot = id => S.map.floats.some(f => f.id === id);
function ancestors(id) { const out = []; let p = getParent(id); while (p) { out.push(p); p = getParent(p.id); } return out; }
function isDescendant(id, ofId) { return ancestors(id).some(a => a.id === ofId); }
function walkTree(n, fn, depth = 0, parent = null) { if (fn(n, depth, parent) === false) return; n.children.forEach(c => walkTree(c, fn, depth + 1, n)); }
function allNodes(map = S.map) { const out = []; walkTree(map.root, n => { out.push(n); }); map.floats.forEach(f => walkTree(f, n => { out.push(n); })); return out; }
function countNodes(n) { let c = 0; walkTree(n, () => { c++; }); return c; }
function siblingsOf(id) { const p = getParent(id); if (p) return p.children; return isFloatRoot(id) ? S.map.floats : null; }
function selectedNodes() { return [...S.sel].map(getNode).filter(Boolean); }
// oberste Auswahl (keine Nachfahren anderer ausgewählter)
function topSelected() { const ids = [...S.sel].filter(id => getNode(id)); return ids.filter(id => !ids.some(o => o !== id && isDescendant(id, o))); }

// ===================== Verlauf (Undo/Redo) =====================
let _changeDepth = 0, _lastMerge = null, _lastMergeT = 0;
function snapshotState() {
  const m = S.map;
  return JSON.stringify({ title: m.title, root: m.root, floats: m.floats, relations: m.relations, settings: m.settings });
}
// Jede Änderung läuft hierüber: Undo-Eintrag + Neu-Layout + Speichern
function change(fn, opts = {}) {
  if (_changeDepth > 0) return fn();
  const before = snapshotState();
  _changeDepth++;
  let r;
  try { r = fn(); } finally { _changeDepth--; }
  const after = snapshotState();
  if (after === before) { if (opts.always) afterChange(opts); return r; }
  const now = Date.now();
  if (!(opts.merge && opts.merge === _lastMerge && now - _lastMergeT < 2000)) {
    S.undo.push(before);
    if (S.undo.length > 150) S.undo.shift();
  }
  _lastMerge = opts.merge || null; _lastMergeT = now;
  S.redo.length = 0;
  afterChange(opts);
  return r;
}
function afterChange(opts = {}) {
  S.map.modified = Date.now();
  reindex();
  cleanupSelection();
  refresh({ animate: opts.animate !== false });
  scheduleSave();
}
function restoreState(json) {
  const d = JSON.parse(json);
  Object.assign(S.map, d);
  reindex();
  cleanupSelection();
  S.map.modified = Date.now();
  refresh({ animate: true });
  scheduleSave();
}
function undo() {
  if (S.editing) commitEdit();
  if (!S.undo.length) return toast('Nichts zum Rückgängigmachen');
  S.redo.push(snapshotState());
  restoreState(S.undo.pop());
  _lastMerge = null;
}
function redo() {
  if (S.editing) commitEdit();
  if (!S.redo.length) return toast('Nichts zum Wiederholen');
  S.undo.push(snapshotState());
  restoreState(S.redo.pop());
  _lastMerge = null;
}
function cleanupSelection() {
  for (const id of [...S.sel]) if (!getNode(id)) S.sel.delete(id);
  if (S.primary && !S.sel.has(S.primary)) S.primary = [...S.sel].pop() || null;
  if (S.selRel && !S.map.relations.some(r => r.id === S.selRel)) S.selRel = null;
  if (S.selBnd && !getNode(S.selBnd)?.boundary) S.selBnd = null;
  if (S.focusId && !getNode(S.focusId)) S.focusId = null;
}

// ===================== Speicher =====================
const DESK = (typeof window.gwDesktop === 'object' && window.gwDesktop) || null;
const LS = {
  ok: DESK ? true : (() => { try { localStorage.setItem('__gw', '1'); localStorage.removeItem('__gw'); return true; } catch { return false; } })(),
  mem: new Map(),
  get(k) {
    if (DESK) { try { return DESK.storage.get(k); } catch { return this.mem.get(k) ?? null; } }
    try { return this.ok ? localStorage.getItem(k) : (this.mem.get(k) ?? null); } catch { return this.mem.get(k) ?? null; }
  },
  set(k, v) {
    if (DESK) { try { if (DESK.storage.set(k, v)) return true; } catch { } this.mem.set(k, v); return false; }
    try { if (this.ok) localStorage.setItem(k, v); else this.mem.set(k, v); return true; }
    catch (e) { this.mem.set(k, v); return false; }
  },
  del(k) {
    if (DESK) { try { DESK.storage.del(k); } catch { } this.mem.delete(k); return; }
    try { if (this.ok) localStorage.removeItem(k); this.mem.delete(k); } catch { }
  },
  json(k, d) { try { const v = this.get(k); return v ? JSON.parse(v) : d; } catch { return d; } },
};
const K = { index: 'gw.index', map: id => 'gw.map.' + id, snaps: id => 'gw.snaps.' + id, prefs: 'gw.prefs', last: 'gw.last', del: 'gw.deleted' };

const Store = {
  index() { return LS.json(K.index, []); },
  writeIndex(ix) { LS.set(K.index, JSON.stringify(ix)); },
  load(id) { return LS.json(K.map(id), null); },
  meta(map) {
    return { id: map.id, title: map.title, created: map.created, modified: map.modified, fav: !!map.fav, count: countNodes(map.root) + map.floats.reduce((s, f) => s + countNodes(f), 0), thumb: makeThumb(map), theme: map.settings.theme };
  },
  save(map, { cloud = true } = {}) {
    const json = JSON.stringify(map);
    const ok = LS.set(K.map(map.id), json);
    const ix = this.index().filter(m => m.id !== map.id);
    ix.unshift(this.meta(map));
    this.writeIndex(ix);
    LS.set(K.last, map.id);
    if (cloud) Cloud.queueSave(map, json);
    return ok;
  },
  remove(id) {
    LS.del(K.map(id)); LS.del(K.snaps(id));
    this.writeIndex(this.index().filter(m => m.id !== id));
    const del = LS.json(K.del, []); del.push(id); LS.set(K.del, JSON.stringify(del.slice(-200)));
    Cloud.remove(id);
  },
  setFav(id, fav) {
    const ix = this.index(); const m = ix.find(x => x.id === id); if (m) { m.fav = fav; this.writeIndex(ix); }
    const map = id === S.map?.id ? S.map : this.load(id);
    if (map) { map.fav = fav; if (id === S.map?.id) scheduleSave(); else this.save(map); }
  },
  snaps(id) { return LS.json(K.snaps(id), []); },
  saveSnaps(id, arr) {
    while (arr.length) {
      if (LS.set(K.snaps(id), JSON.stringify(arr))) return true;
      arr.shift();
    }
    LS.del(K.snaps(id));
    return false;
  },
};

// Cloud-Sync über die Artefakt-Datenbank (nur wenn verfügbar)
const Cloud = {
  ready: false, col: null, pending: new Map(), busy: new Set(), timer: null, indexDirty: false, warned: new Set(),
  async init(db, user) {
    try {
      const id = await user.id();
      if (!id) return;
      this.col = db.collection('data/users/' + id);
      this.ready = true;
      await this.sync();
      setStatusCloud(true);
    } catch (e) { console.warn('Cloud nicht verfügbar', e); this.ready = false; setStatusCloud(false); }
  },
  docId: id => 'm-' + id,
  async sync() {
    const snap = await this.col.doc('index').get();
    const cloudIx = snap.exists ? (snap.data().maps || []) : [];
    const localIx = Store.index();
    const deleted = new Set(LS.json(K.del, []));
    let changedCurrent = false, dropped = false;
    for (const cm of cloudIx) {
      if (deleted.has(cm.id)) continue;
      const lm = localIx.find(x => x.id === cm.id);
      if (!lm || cm.modified > lm.modified + 500) {
        const d = await this.col.doc(this.docId(cm.id)).get();
        if (!d.exists) continue;
        try {
          const map = sanitizeMap(JSON.parse(d.data().json));
          Store.save(map, { cloud: false });
          if (S.map && map.id === S.map.id && S.undo.length === 0) changedCurrent = map;
        } catch { }
      }
    }
    const fresh = S.autoWelcome && S.map && S.map.id === S.autoWelcome && S.undo.length === 0;
    if (fresh && cloudIx.some(c => !deleted.has(c.id))) {
      LS.del(K.map(S.autoWelcome)); LS.del(K.snaps(S.autoWelcome));
      Store.writeIndex(Store.index().filter(m => m.id !== S.autoWelcome));
      S.autoWelcome = null;
      const latest = Store.index().sort((a, b) => b.modified - a.modified)[0];
      if (latest) { changedCurrent = Store.load(latest.id); dropped = true; }
    }
    for (const lm of Store.index()) {
      const cm = cloudIx.find(x => x.id === lm.id);
      if (!cm || lm.modified > cm.modified + 500) {
        const map = Store.load(lm.id);
        if (map) this.queueSave(map, JSON.stringify(map), true);
      }
    }
    if (cloudIx.some(c => deleted.has(c.id))) { for (const id of deleted) this.col.doc(this.docId(id)).delete().catch(() => { }); }
    this.indexDirty = true; this.kick();
    if (changedCurrent) {
      if (dropped) { S.map = null; openMapObject(changedCurrent); toast('Deine Mindmaps wurden aus der Cloud geladen'); }
      else { openMapObject(changedCurrent, { keepView: true }); toast('Neuere Version aus der Cloud geladen'); }
    }
    if (typeof refreshLibrary === 'function') refreshLibrary();
  },
  queueSave(map, json, immediate) {
    if (!this.ready) return;
    if (json.length > 120000 && new TextEncoder().encode(json).length > 250000) {
      if (!this.warned.has(map.id)) { this.warned.add(map.id); toast('Mindmap ist für den Cloud-Speicher zu groß (Bilder?). Sie wird nur lokal gespeichert.', 'warn', 6000); }
      return;
    }
    this.pending.set(map.id, { json, meta: { id: map.id, title: map.title, created: map.created, modified: map.modified, fav: !!map.fav } });
    this.indexDirty = true;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.kick(), immediate ? 50 : 1800);
  },
  async kick() {
    if (!this.ready) return;
    for (const [id, p] of [...this.pending]) {
      if (this.busy.has(id)) continue;
      this.pending.delete(id);
      this.busy.add(id);
      try { await this.col.doc(this.docId(id)).set({ json: p.json, ...p.meta }); this.fails = 0; }
      catch (e) { this.onError(e, () => this.pending.set(id, p)); }
      this.busy.delete(id);
    }
    if (this.indexDirty && !this.busy.has('index')) {
      this.indexDirty = false; this.busy.add('index');
      const maps = Store.index().map(({ id, title, created, modified, fav }) => ({ id, title, created, modified, fav: !!fav }));
      try { await this.col.doc('index').set({ maps }); } catch (e) { this.onError(e, () => { this.indexDirty = true; }); }
      this.busy.delete('index');
    }
    if (this.ready && (this.pending.size || this.indexDirty)) { clearTimeout(this.timer); this.timer = setTimeout(() => this.kick(), Math.min(60000, 2500 * Math.pow(2, this.fails || 0))); }
    else setStatusSaved();
  },
  onError(e, retry) {
    const code = e?.code;
    if (code === 'quota_exceeded') { toast('Cloud-Speicher ist voll – lösche alte Mindmaps. Lokal wird weiter gespeichert.', 'warn', 6000); return; }
    if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(code)) {
      this.ready = false; this.pending.clear();
      toast('Cloud-Speichern ist in dieser Ansicht nicht möglich – deine Mindmaps bleiben in diesem Browser.', 'warn', 6000);
      setStatusSaved(true); return;
    }
    this.fails = (this.fails || 0) + 1;
    if (this.fails > 8) { this.ready = false; toast('Cloud-Speicher nicht erreichbar – es wird lokal gespeichert.', 'warn', 5000); setStatusSaved(true); return; }
    retry();
  },
  remove(id) {
    if (!this.ready) return;
    this.col.doc(this.docId(id)).delete().catch(() => { });
    this.indexDirty = true; this.kick();
  },
};

const scheduleSave = debounce(() => saveNow(), 500);
function saveNow() {
  if (!S.map) return;
  const ok = Store.save(S.map);
  if (!ok) toast('Lokaler Speicher ist voll – exportiere die Mindmap als Datei, um nichts zu verlieren.', 'warn', 7000);
  setStatusSaved(ok);
}
function savePrefs() { LS.set(K.prefs, JSON.stringify(S.prefs)); }
function loadPrefs() {
  const saved = LS.json(K.prefs, null);
  if (saved) Object.assign(S.prefs, saved);
  else if (innerWidth < 980) { S.prefs.panel = false; S.prefs.minimap = innerWidth > 640; }
}

// Versionen (Schnappschüsse)
function takeSnapshot(label = 'Manuell gespeichert', auto = false) {
  const arr = Store.snaps(S.map.id);
  const data = snapshotState();
  if (auto && arr.length && arr[arr.length - 1].data === data) return false;
  arr.push({ id: uid(), date: Date.now(), label, auto, data, count: countNodes(S.map.root) });
  while (arr.length > 25) arr.shift();
  Store.saveSnaps(S.map.id, arr);
  return true;
}

// Mini-Vorschau (SVG) für die Bibliothek
function makeThumb(map) {
  try {
    const L = computeLayout(map, { thumb: true });
    const b = L.bounds;
    const pad = 20;
    const cw = b.x1 - b.x0 + pad * 2, chh = b.y1 - b.y0 + pad * 2;
    const W = Math.max(cw, 700, chh * 1.6), H = Math.max(chh, 440, cw / 1.9);
    b.x0 -= (W - cw) / 2; b.y0 -= (H - chh) / 2;
    const T = theme(map);
    let s = `<svg xmlns="${SVGNS}" viewBox="${r1(b.x0 - pad)} ${r1(b.y0 - pad)} ${r1(W)} ${r1(H)}" preserveAspectRatio="xMidYMid meet"><rect x="${r1(b.x0 - pad)}" y="${r1(b.y0 - pad)}" width="${r1(W)}" height="${r1(H)}" fill="${setting('bg', map)}"/>`;
    let n = 0;
    for (const it of L.items.values()) {
      if (n++ > 220) break;
      if (it.parent) s += `<path d="M${r1(it.parent.x + it.parent.w / 2)} ${r1(it.parent.y + it.parent.h / 2)}L${r1(it.x + it.w / 2)} ${r1(it.y + it.h / 2)}" stroke="${it.rs.lineColor}" stroke-width="${Math.max(2, W / 260)}"/>`;
    }
    n = 0;
    for (const it of L.items.values()) {
      if (n++ > 220) break;
      const f = it.rs.fill === 'none' ? it.rs.lineColor : it.rs.fill;
      s += `<rect x="${r1(it.x)}" y="${r1(it.y + (it.rs.fill === 'none' ? it.h - 4 : 0))}" width="${r1(it.w)}" height="${r1(it.rs.fill === 'none' ? 4 : it.h)}" rx="4" fill="${f}"/>`;
    }
    return s + '</svg>';
  } catch (e) { return ''; }
}
