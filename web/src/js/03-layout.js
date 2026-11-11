// ===================== Stil-Auflösung, Messung, Layout-Engine =====================
const fontStr = rs => `${rs.italic ? 'italic ' : ''}${rs.weight} ${rs.size}px ${rs.font}`;

function paletteColors(map) { return (PALETTES[setting('palette', map)] || PALETTES.lebhaft).c; }

function resolveStyle(node, kind, branch, depth, map) {
  const T = theme(map), lv = T[kind] || T.sub, st = node.style || {};
  const bg = setting('bg', map);
  const lineBase = T.lineDark ? darken(branch, T.lineDark) : branch;
  let fill = st.fill ?? lv.fill;
  if (fill === 'branch') fill = branch;
  else if (fill === 'soft') fill = mix(branch, bg, T.dark ? 0.78 : 0.84);
  let border = st.border ?? lv.border;
  if (border === 'branch') border = lineBase;
  else if (border === 'darker') border = fill === 'none' ? lineBase : darken(fill, 0.25);
  let text = st.color ?? lv.text;
  if (text === 'auto') text = fill === 'none' ? T.ink : contrastText(fill, T.dark && luminance(fill) > 0.42 ? '#10161d' : (luminance(T.ink) < 0.3 ? T.ink : '#1b232c'), '#ffffff');
  else if (text === 'ink') text = T.ink;
  else if (text === 'branch') text = T.dark ? lighten(branch, 0.15) : darken(branch, 0.12);
  const shape = st.shape ?? lv.shape;
  const lw = T.lineW[clamp(depth, 1, 3) - 1] ?? 1.5;
  return {
    shape, fill, border, text,
    bw: border === 'none' ? 0 : (st.bw ?? lv.bw ?? 1.5),
    bs: st.bs || 'solid',
    size: st.size ?? lv.size,
    weight: st.bold === true ? 700 : st.bold === false ? 400 : lv.weight,
    italic: !!st.italic, underline: !!st.underline, strike: !!st.strike,
    font: fontCss(st.font || map.settings.font || T.font),
    align: st.align || ((shape === 'underline' || shape === 'none') && kind === 'sub' ? 'left' : 'center'),
    lineColor: st.lineColor ?? lineBase,
    lineWidth: st.lineWidth ?? lw,
    lineStyle: st.lineStyle ?? setting('line', map),
    lineDash: st.lineDash || null,
    maxW: st.width ?? (kind === 'root' ? map.settings.maxW * 1.25 : map.settings.maxW),
    shadow: st.shadow ?? setting('shadow', map),
    gradient: !!st.gradient,
    branch,
  };
}

const tagColor = t => hashColor(t.toLowerCase(), TAG_COLORS);

function measure(it, map) {
  const n = it.node, rs = it.rs, fs = rs.size;
  const font = fontStr(rs);
  const lineH = Math.round(fs * 1.32);
  const editingThis = S.editing && S.editing.id === n.id;
  const prefix = it.num && !editingThis ? it.num + ' ' : '';
  const raw = prefix + (n.text || '');
  const lines = wrapText(raw || ' ', font, rs.maxW);
  const lw = lines.map(l => textWidth(l, font));
  let textW = Math.max(fs * 0.5, ...lw);
  if (!n.text && !prefix) textW = Math.max(textW, n.image ? 0 : fs * 2.4);
  const hasText = !!raw.trim() || !n.image;
  const textH = hasText ? lines.length * lineH : 0;
  if (!hasText) textW = 0;
  const ms = Math.round(fs * 1.12), mGap = Math.max(3, Math.round(fs * 0.25));
  const markers = [];
  if (n.task) markers.push({ t: 'task' });
  if (n.priority) markers.push({ t: 'prio' });
  if (n.progress != null) markers.push({ t: 'prog' });
  (n.icons || []).forEach(v => markers.push({ t: 'icon', v }));
  const markersW = markers.length ? markers.length * ms + (markers.length - 1) * mGap + (hasText ? mGap * 1.4 : 0) : 0;
  const inds = [];
  if (n.note) inds.push({ t: 'note' });
  if (n.link) inds.push({ t: 'link' });
  if (n.attach) inds.push({ t: 'attach' });
  const is = Math.round(fs * 0.95);
  const indW = inds.length ? inds.length * is + (inds.length - 1) * 4 + mGap * 1.4 : 0;
  const rowW = markersW + textW + indW;
  const rowH = Math.max(textH, markers.length || inds.length ? ms : 0, hasText ? lineH : 0);
  const tfs = Math.max(9, Math.round(fs * 0.68)), th = Math.round(tfs * 1.6);
  const tfont = `600 ${tfs}px ${rs.font}`;
  const pills = (n.tags || []).map(t => ({ t: 'tag', text: t, color: tagColor(t) }));
  if (n.due) {
    const od = !n.task || n.task !== 'done' ? n.due < todayISO() : false;
    pills.push({ t: 'due', text: '⏱ ' + fmtDue(n.due), color: od ? '#e03131' : n.due === todayISO() ? '#f08c00' : '#5c6b7a' });
  }
  if (n.assignee) pills.push({ t: 'who', text: '👤 ' + n.assignee, color: '#6741d9' });
  pills.forEach(p => { p.w = Math.round(textWidth(p.text, tfont) + tfs * 1.2); p.h = th; });
  const pillsW = pills.length ? sum(pills.map(p => p.w)) + (pills.length - 1) * 4 : 0;
  const img = n.image ? { w: n.image.w, h: n.image.h } : null;
  const gap = Math.round(fs * 0.45);
  const cw = Math.max(rowW, pillsW, img ? img.w : 0, 4);
  const ch = (img ? img.h + (rowH ? gap : 0) : 0) + rowH + (pills.length ? gap * 0.8 + th : 0);
  let W, H, padX = fs * 0.8, padY = fs * 0.5;
  const shape = rs.shape;
  switch (shape) {
    case 'underline': case 'none': padX = fs * 0.25; padY = fs * 0.32; W = cw + padX * 2; H = ch + padY * 2 + (shape === 'underline' ? 1 : 0); break;
    case 'pill': padX = fs * 0.8 + Math.min(ch + padY * 2, 44) * 0.22; W = cw + padX * 2; H = ch + padY * 2; break;
    case 'ellipse': W = cw * 1.22 + fs * 1.8; H = ch * 1.25 + fs * 1.1; break;
    case 'cloud': W = cw * 1.28 + fs * 2.6; H = ch * 1.35 + fs * 1.9; break;
    case 'circle': { const d = Math.sqrt(cw * cw + ch * ch) + fs * 1.1; W = H = d; break; }
    case 'diamond': W = cw * 1.75 + fs * 1.4; H = ch * 1.9 + fs * 0.9; break;
    case 'hexagon': H = ch + padY * 2.2; W = cw + H * 0.75 + fs * 0.8; break;
    case 'octagon': W = cw + fs * 2.2; H = ch + fs * 1.4; break;
    case 'parallelogram': H = ch + padY * 2; W = cw + padX * 2 + H * 0.45; break;
    case 'note': W = cw + padX * 2 + fs * 0.5; H = ch + padY * 2 + fs * 0.2; break;
    default: W = cw + padX * 2; H = ch + padY * 2;
  }
  if (it.kind === 'root') { W = Math.max(W, fs * 4); H = Math.max(H, fs * 2.3); }
  W = Math.ceil(Math.max(W, fs * 1.6)); H = Math.ceil(Math.max(H, lineH * 0.9));
  const ox = (W - cw) / 2, oy = (H - ch) / 2;
  let y = oy;
  if (img) { img.x = ox + (cw - img.w) / 2; img.y = y; y += img.h + (rowH ? gap : 0); }
  const al = rs.align;
  const rowX = al === 'left' ? ox : al === 'right' ? ox + cw - rowW : ox + (cw - rowW) / 2;
  const firstLineH = hasText ? lineH : ms;
  markers.forEach((mk, i) => { mk.x = rowX + i * (ms + mGap); mk.y = y + (Math.min(firstLineH, rowH) - ms) / 2 + (rowH > firstLineH && lines.length === 1 ? (rowH - firstLineH) / 2 : 0); mk.s = ms; });
  const textX = rowX + markersW, textY = y + (rowH - textH) / 2;
  const lx = lw.map(w => al === 'left' ? textX : al === 'right' ? textX + textW - w : textX + (textW - w) / 2);
  inds.forEach((d, i) => { d.x = textX + textW + mGap * 1.4 + i * (is + 4); d.y = y + (Math.min(firstLineH, rowH) - is) / 2; d.s = is; });
  y += rowH;
  if (pills.length) {
    y += gap * 0.8;
    let px = al === 'left' ? ox : ox + (cw - pillsW) / 2;
    pills.forEach(p => { p.x = px; p.y = y; px += p.w + 4; });
  }
  return { w: W, h: H, lines, lw, lx, lineH, font, tfont, tfs, textX, textY, textW, textH, hasText, markers, inds, pills, img, base: (lineH - fs) / 2 + fs * 0.8, prefixLen: prefix.length };
}

// ---------- Nummerierung ----------
function roman(n) { const r = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, c] of r) while (n >= v) { s += c; n -= v; } return s; }
function numLabel(path, mode) {
  if (!path.length || mode === 'none') return '';
  if (mode === '1.1') return path.join('.');
  if (mode === 'A.1') return path.map((v, i) => i === 0 ? String.fromCharCode(64 + ((v - 1) % 26) + 1) : v).join('.');
  if (mode === 'I.A.1') return path.map((v, i) => i === 0 ? roman(v) : i === 1 ? String.fromCharCode(64 + ((v - 1) % 26) + 1) : v).join('.');
  if (mode === '1)') return path[path.length - 1] + ')';
  return '';
}

// ---------- Layout ----------
function computeLayout(map = S.map, opt = {}) {
  const items = new Map();
  const T = theme(map), pal = paletteColors(map), rainbow = setting('rainbow', map);
  const focusNode = !opt.thumb && S.focusId && map === S.map ? getNode(S.focusId) : null;
  const rootNode = focusNode || map.root;
  const numMode = map.settings.numbering || 'none';
  const expandAll = !!opt.expandAll;

  function build(node, parent, depth, branch, kind, path) {
    const it = { id: node.id, node, parent, depth, kind, children: [], float: kind === 'float' || !!parent?.float };
    const st = node.style || {};
    if (parent && parent.kind === 'root' && !focusNode) {
      const i = path[path.length - 1] - 1;
      branch = st.branch || (rainbow ? pal[i % pal.length] : T.mono);
    } else if (parent && parent.kind === 'root' && focusNode) {
      branch = st.branch || branch;
    } else if (st.branch) branch = st.branch;
    it.branch = branch;
    it.num = kind !== 'root' && kind !== 'float' && !it.float ? numLabel(path, numMode) : '';
    it.rs = resolveStyle(node, kind, branch, depth, map);
    it.m = measure(it, map);
    it.w = it.m.w; it.h = it.m.h;
    items.set(node.id, it);
    if (node.children.length && (!node.collapsed || expandAll)) {
      node.children.forEach((c, i) => it.children.push(build(c, it, depth + 1, branch, kind === 'root' ? 'main' : 'sub', [...path, i + 1])));
    }
    return it;
  }

  let rootBranch = T.mono;
  if (focusNode) {
    // Farbe des fokussierten Astes beibehalten
    const anc = ancestors(focusNode.id).reverse();
    const chain = [...anc, focusNode];
    if (chain.length > 1) {
      const idx = map.root.children.indexOf(chain[1]);
      rootBranch = chain[1].style?.branch || (rainbow ? pal[idx % pal.length] : T.mono);
      for (const n of chain.slice(2)) if (n.style?.branch) rootBranch = n.style.branch;
    }
  }
  const root = build(rootNode, null, 0, rootBranch, 'root', []);
  const layout = map.settings.layout || 'mindmap';
  const G = { h: map.settings.hGap ?? 54, v: map.settings.vGap ?? 14 };

  if (layout === 'radial') layoutRadial(root, G);
  else if (layout === 'timeline') { layoutTimeline(root, G); absolutize(root, -root.w / 2, -root.h / 2); }
  else if (layout === 'fishbone') layoutFishbone(root, G);
  else {
    if (layout === 'mindmap') layoutMindmapRoot(root, G);
    else arrange(root, layout, G);
    absolutize(root, -root.w / 2, -root.h / 2);
  }

  const floats = [];
  if (!focusNode) {
    map.floats.forEach((f, i) => {
      const br = f.style?.branch || (rainbow ? pal[(i + 3) % pal.length] : T.mono);
      const it = build(f, null, 0, br, 'float', []);
      it.float = true;
      arrange(it, f.layout || 'right', G);
      absolutize(it, (f.fx || 0) - it.w / 2, (f.fy || 0) - it.h / 2);
      floats.push(it);
    });
  }

  // Grenzen
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const it of items.values()) {
    b.x0 = Math.min(b.x0, it.x); b.y0 = Math.min(b.y0, it.y);
    b.x1 = Math.max(b.x1, it.x + it.w); b.y1 = Math.max(b.y1, it.y + it.h);
  }
  for (const it of items.values()) if (it.node.boundary) {
    const bb = boundaryRect(it, items);
    if (bb) { b.x0 = Math.min(b.x0, bb.x); b.y0 = Math.min(b.y0, bb.y); b.x1 = Math.max(b.x1, bb.x + bb.w); b.y1 = Math.max(b.y1, bb.y + bb.h); }
  }
  if (root.axisLen) b.x1 = Math.max(b.x1, root.x + root.axisLen + 30);
  if (root.spine) b.x0 = Math.min(b.x0, root.spine.x0 - 10);
  if (!isFinite(b.x0)) Object.assign(b, { x0: -100, y0: -50, x1: 100, y1: 50 });
  return { items, root, floats, bounds: b, layout };
}

function absolutize(it, x, y) {
  it.x = x; it.y = y;
  for (const c of it.children) if (c.rx !== undefined) absolutize(c, x + c.rx, y + c.ry);
}
const inheritDir = d => d;
const BPAD = 12;
function boundaryPad(it) { return it.node.boundary ? { p: BPAD, top: BPAD + (it.node.boundary.label ? 22 : 0) } : null; }

// Ordnet die Kinder von "it" in Richtung "dir" an. Liefert die Box relativ zur linken oberen Ecke.
function arrange(it, dir, G) {
  it.dir = dir;
  let bb = { x0: 0, y0: 0, x1: it.w, y1: it.h };
  const kids = it.children;
  if (kids.length) {
    // Organigramm: ab der zweiten Ebene als kompakte Liste
    const boxes = kids.map(c => arrange(c, c.node.layout || (dir === 'down' && it.depth >= 1 ? 'tree' : inheritDir(dir)), G));
    const n = kids.length;
    if (dir === 'right' || dir === 'left') {
      const total = sum(boxes.map(b => b.y1 - b.y0)) + G.v * (n - 1);
      let y = it.h / 2 - total / 2;
      kids.forEach((c, i) => {
        const b = boxes[i];
        c.cdir = dir;
        c.rx = dir === 'right' ? it.w + G.h - b.x0 : -G.h - b.x1;
        c.ry = y - b.y0;
        y += b.y1 - b.y0 + G.v;
      });
    } else if (dir === 'down' || dir === 'up') {
      const hg = Math.max(14, G.v * 1.4), vg = Math.max(30, G.h * 0.75);
      const total = sum(boxes.map(b => b.x1 - b.x0)) + hg * (n - 1);
      let x = it.w / 2 - total / 2;
      kids.forEach((c, i) => {
        const b = boxes[i];
        c.cdir = dir;
        c.rx = x - b.x0;
        c.ry = dir === 'down' ? it.h + vg - b.y0 : -vg - b.y1;
        x += b.x1 - b.x0 + hg;
      });
    } else if (dir === 'tree') {
      let y = it.h + Math.max(8, G.v * 0.8);
      const ind = Math.min(36, Math.max(20, it.w * 0.2));
      kids.forEach((c, i) => {
        const b = boxes[i];
        c.cdir = 'tree';
        c.rx = ind - Math.min(0, b.x0);
        c.ry = y - b.y0;
        y += b.y1 - b.y0 + Math.max(6, G.v * 0.7);
      });
    }
    kids.forEach((c, i) => {
      const b = boxes[i];
      if (c.node.offset) { c.rx += c.node.offset.x || 0; c.ry += c.node.offset.y || 0; }
      bb.x0 = Math.min(bb.x0, c.rx + b.x0); bb.y0 = Math.min(bb.y0, c.ry + b.y0);
      bb.x1 = Math.max(bb.x1, c.rx + b.x1); bb.y1 = Math.max(bb.y1, c.ry + b.y1);
    });
  }
  const bp = boundaryPad(it);
  if (bp) bb = { x0: bb.x0 - bp.p, y0: bb.y0 - bp.top, x1: bb.x1 + bp.p, y1: bb.y1 + bp.p };
  return bb;
}

function leafCount(it) { return it.children.length ? sum(it.children.map(leafCount)) : 1; }

function layoutMindmapRoot(root, G) {
  root.dir = 'mindmap';
  const kids = root.children;
  const right = [], left = [];
  let wr = 0, wl = 0;
  // Explizite Seiten respektieren, Rest nach Blattanzahl ausgleichen
  kids.forEach(c => { if (c.node.side === 'left') wl += leafCount(c) + 1; else if (c.node.side === 'right') wr += leafCount(c) + 1; });
  kids.forEach(c => {
    let side = c.node.side;
    if (side !== 'left' && side !== 'right') {
      side = wr <= wl ? 'right' : 'left';
      if (side === 'right') wr += leafCount(c) + 1; else wl += leafCount(c) + 1;
    }
    c.side = side;
    (side === 'right' ? right : left).push(c);
  });
  const place = (group, dir) => {
    const boxes = group.map(c => arrange(c, c.node.layout || dir, G));
    const total = sum(boxes.map(b => b.y1 - b.y0)) + G.v * 1.4 * Math.max(0, group.length - 1);
    let y = root.h / 2 - total / 2;
    const hg = G.h * 1.25;
    group.forEach((c, i) => {
      const b = boxes[i];
      c.cdir = dir;
      c.rx = dir === 'right' ? root.w + hg - b.x0 : -hg - b.x1;
      c.ry = y - b.y0;
      if (c.node.offset) { c.rx += c.node.offset.x || 0; c.ry += c.node.offset.y || 0; }
      y += b.y1 - b.y0 + G.v * 1.4;
    });
  };
  place(right, 'right');
  place(left, 'left');
}

function layoutRadial(root, G) {
  root.dir = 'radial';
  const byDepth = [];
  const visit = (it) => { (byDepth[it.depth] ||= []).push(it); it.children.forEach(visit); };
  visit(root);
  const size = it => Math.hypot(it.w, it.h) / 2;
  const maxS = byDepth.map(a => Math.max(...a.map(size)));
  const radius = [0];
  for (let d = 1; d < byDepth.length; d++) {
    let r = radius[d - 1] + maxS[d - 1] + maxS[d] + G.h * 0.9;
    const need = sum(byDepth[d].map(it => Math.max(it.w, it.h) * 0.85 + G.v)) / (2 * Math.PI);
    radius[d] = Math.max(r, need);
  }
  const place = (it, a0, a1) => {
    const a = (a0 + a1) / 2, r = radius[it.depth];
    const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
    it.x = cx - it.w / 2; it.y = cy - it.h / 2; it.angle = a;
    if (it.node.offset && it.depth) { it.x += it.node.offset.x || 0; it.y += it.node.offset.y || 0; }
    it.dir = 'radial';
    const total = leafCount(it);
    let s = a0;
    it.children.forEach(c => { const span = (a1 - a0) * leafCount(c) / total; c.cdir = 'radial'; place(c, s, s + span); s += span; });
  };
  place(root, -Math.PI / 2, Math.PI * 1.5);
  root.x = -root.w / 2; root.y = -root.h / 2;
}

function layoutTimeline(root, G) {
  root.dir = 'timeline';
  const kids = root.children;
  const axisY = root.h / 2;
  let curTop = root.w + 40, curBot = root.w + 40, last = root.w - 30;
  const vg = Math.max(34, G.h * 0.6);
  kids.forEach((c, i) => {
    const up = i % 2 === 1;
    const b = arrange(c, c.node.layout || 'tree', G);
    let x = Math.max(up ? curTop : curBot, last + 70);
    c.rx = x - b.x0;
    c.ry = up ? axisY - vg - b.y1 : axisY + vg - b.y0;
    if (c.node.offset) { c.rx += c.node.offset.x || 0; c.ry += c.node.offset.y || 0; }
    c.cdir = up ? 'tl-up' : 'tl-down';
    c.side = up ? 'up' : 'down';
    if (up) curTop = x + (b.x1 - b.x0) + 28; else curBot = x + (b.x1 - b.x0) + 28;
    last = c.rx + Math.min(c.w, 60);
  });
  root.axisLen = Math.max(curTop, curBot, root.w + 120) + 10;
}

function layoutFishbone(root, G) {
  root.dir = 'fishbone';
  root.x = -root.w / 2; root.y = -root.h / 2;
  const spineY = 0;
  let curTop = root.x - 40, curBot = root.x - 100;
  let leftMost = root.x - 60;
  root.children.forEach((c, i) => {
    const top = i % 2 === 0;
    c.dir = top ? 'down' : 'up';
    c.cdir = 'fish';
    const kids = c.children;
    const boxes = kids.map(k => arrange(k, k.node.layout || 'left', G));
    const gap = Math.max(6, G.v * 0.6);
    const totalH = sum(boxes.map(b => b.y1 - b.y0)) + gap * Math.max(0, kids.length - 1);
    const boneLen = Math.max(70, totalH + 40);
    const slant = boneLen * 0.55;
    const blockW = Math.max(0, ...boxes.map(b => b.x1 - b.x0));
    const sx = top ? curTop : curBot;
    const cx = sx - slant;
    c.x = cx - c.w / 2;
    c.y = top ? spineY - boneLen - c.h : spineY + boneLen;
    if (c.node.offset) { c.x += c.node.offset.x || 0; c.y += c.node.offset.y || 0; }
    const by0 = top ? c.y + c.h : c.y; // Ansatz am Knoten
    c.bone = { x0: c.x + c.w / 2, y0: by0, x1: sx, y1: spineY };
    const boneX = yy => c.bone.x0 + (c.bone.x1 - c.bone.x0) * (yy - c.bone.y0) / (c.bone.y1 - c.bone.y0);
    let cursor = top ? by0 + 16 : spineY + 16;
    kids.forEach((k, j) => {
      const b = boxes[j];
      const ky = cursor - b.y0;
      const kcy = ky + (k.rs.shape === 'underline' ? k.h : k.h / 2);
      const bx = boneX(kcy);
      k.cdir = 'fishrib';
      k.rib = { x: bx, y: kcy };
      absolutize(k, bx - 10 - k.w, ky);
      cursor += b.y1 - b.y0 + gap;
    });
    const left = Math.min(c.x, cx - blockW - 20);
    leftMost = Math.min(leftMost, left);
    if (top) curTop = left - 36; else curBot = left - 36;
  });
  root.spine = { x0: leftMost - 20, x1: root.x, y: spineY };
}

// Rahmen (Boundary) um einen Teilbaum
function boundaryRect(it, items) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const visit = (t) => {
    x0 = Math.min(x0, t.x); y0 = Math.min(y0, t.y); x1 = Math.max(x1, t.x + t.w); y1 = Math.max(y1, t.y + t.h);
    t.children.forEach(c => { if (items.has(c.id)) visit(c); });
  };
  visit(it);
  if (!isFinite(x0)) return null;
  const top = BPAD + (it.node.boundary.label ? 22 : 0);
  return { x: x0 - BPAD, y: y0 - top, w: x1 - x0 + BPAD * 2, h: y1 - y0 + BPAD + top };
}

// Verbindungspunkte
function anchorPt(it, side) {
  const u = it.rs.shape === 'underline';
  const uy = it.y + it.h - it.rs.lineWidth / 2;
  switch (side) {
    case 'right': return [it.x + it.w, u ? uy : it.y + it.h / 2];
    case 'left': return [it.x, u ? uy : it.y + it.h / 2];
    case 'bottom': return [it.x + it.w / 2, it.y + it.h];
    case 'top': return [it.x + it.w / 2, it.y];
  }
}
// Schnittpunkt Strahl (vom Mittelpunkt Richtung tx,ty) mit dem Knotenrechteck
function boxEdge(it, tx, ty, pad = 0) {
  const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
  const dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return [cx, cy];
  const hw = it.w / 2 + pad, hh = it.h / 2 + pad;
  const s = Math.min(Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : Infinity, Math.abs(dy) > 1e-6 ? hh / Math.abs(dy) : Infinity);
  return [cx + dx * s, cy + dy * s];
}
