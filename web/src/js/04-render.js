// ===================== SVG-Rendering =====================
const ICON_PATHS = {
  note: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  attach: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48',
};
const P = v => r1(v);
const pt = p => `${P(p[0])} ${P(p[1])}`;

function cloudPath(w, h) {
  const cx = w / 2, cy = h / 2, rx = w / 2 - 4, ry = h / 2 - 4;
  const n = Math.max(8, Math.round((Math.PI * (rx + ry)) / 38));
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([cx + Math.cos(a) * rx * 0.92, cy + Math.sin(a) * ry * 0.86]); }
  let d = `M${pt(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const am = Math.atan2(my - cy, mx - cx);
    const bulge = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.55;
    d += `Q${pt([mx + Math.cos(am) * bulge, my + Math.sin(am) * bulge])} ${pt(b)}`;
  }
  return d + 'Z';
}

function shapeSVG(rs, w, h, fillAttr, extra = '') {
  const stroke = rs.bw > 0 && rs.border !== 'none' ? ` stroke="${rs.border}" stroke-width="${rs.bw}"${rs.bs === 'dashed' ? ` stroke-dasharray="${rs.bw * 4} ${rs.bw * 2.5}"` : rs.bs === 'dotted' ? ` stroke-dasharray="0.1 ${rs.bw * 2.4}" stroke-linecap="round"` : ''}` : '';
  const f = ` fill="${fillAttr}"${stroke}${extra}`;
  const i = rs.bw / 2;
  switch (rs.shape) {
    case 'rect': return `<rect class="shp" x="${i}" y="${i}" width="${P(w - rs.bw)}" height="${P(h - rs.bw)}" rx="2"${f}/>`;
    case 'pill': return `<rect class="shp" x="${i}" y="${i}" width="${P(w - rs.bw)}" height="${P(h - rs.bw)}" rx="${P((h - rs.bw) / 2)}"${f}/>`;
    case 'ellipse': case 'circle': return `<ellipse class="shp" cx="${P(w / 2)}" cy="${P(h / 2)}" rx="${P(w / 2 - i)}" ry="${P(h / 2 - i)}"${f}/>`;
    case 'diamond': return `<path class="shp" d="M${P(w / 2)} ${i}L${P(w - i)} ${P(h / 2)}L${P(w / 2)} ${P(h - i)}L${i} ${P(h / 2)}Z"${f} stroke-linejoin="round"/>`;
    case 'hexagon': { const k = h * 0.32; return `<path class="shp" d="M${P(k)} ${i}H${P(w - k)}L${P(w - i)} ${P(h / 2)}L${P(w - k)} ${P(h - i)}H${P(k)}L${i} ${P(h / 2)}Z"${f} stroke-linejoin="round"/>`; }
    case 'octagon': { const k = Math.min(w, h) * 0.28; return `<path class="shp" d="M${P(k)} ${i}H${P(w - k)}L${P(w - i)} ${P(k)}V${P(h - k)}L${P(w - k)} ${P(h - i)}H${P(k)}L${i} ${P(h - k)}V${P(k)}Z"${f} stroke-linejoin="round"/>`; }
    case 'parallelogram': { const k = h * 0.4; return `<path class="shp" d="M${P(k)} ${i}H${P(w - i)}L${P(w - k)} ${P(h - i)}H${i}Z"${f} stroke-linejoin="round"/>`; }
    case 'note': { const k = Math.min(14, h * 0.35); return `<path class="shp" d="M${i} ${i}H${P(w - k)}L${P(w - i)} ${P(k)}V${P(h - i)}H${i}Z"${f} stroke-linejoin="round"/><path d="M${P(w - k)} ${i}V${P(k)}H${P(w - i)}" fill="${fillAttr === 'none' ? 'none' : darken(rs.fill, 0.08)}"${stroke}/>`; }
    case 'cloud': return `<path class="shp" d="${cloudPath(w, h)}"${f} stroke-linejoin="round"/>`;
    case 'underline': case 'none': return fillAttr !== 'none' ? `<rect class="shp" width="${w}" height="${h}" rx="4"${f}/>` : '';
    default: return `<rect class="shp" x="${i}" y="${i}" width="${P(w - rs.bw)}" height="${P(h - rs.bw)}" rx="${P(Math.min(9, (h - rs.bw) / 2))}"${f}/>`;
  }
}

function markerSVG(mk, n, rs) {
  const s = mk.s, x = mk.x, y = mk.y, c = s / 2;
  switch (mk.t) {
    case 'task': {
      const done = n.task === 'done';
      const col = rs.fill !== 'none' && luminance(rs.fill) < 0.35 ? '#ffffff' : '#2f9e44';
      return `<g class="mk" data-act="task" transform="translate(${P(x)},${P(y)})"><rect x="1" y="1" width="${P(s - 2)}" height="${P(s - 2)}" rx="${P(s * 0.22)}" fill="${done ? col : 'none'}" stroke="${done ? col : rs.text}" stroke-opacity="${done ? 1 : 0.6}" stroke-width="1.6"/>${done ? `<path d="M${P(s * 0.26)} ${P(s * 0.52)}l${P(s * 0.17)} ${P(s * 0.17)}l${P(s * 0.32)} -${P(s * 0.36)}" fill="none" stroke="${col === '#ffffff' ? rs.fill : '#fff'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`;
    }
    case 'prio': {
      const col = PRIO_COLORS[(n.priority - 1) % PRIO_COLORS.length];
      return `<g class="mk" data-act="prio" transform="translate(${P(x)},${P(y)})"><circle cx="${P(c)}" cy="${P(c)}" r="${P(c - 0.5)}" fill="${col}"/><text x="${P(c)}" y="${P(c + s * 0.22)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="${P(s * 0.62)}" fill="#fff">${n.priority}</text></g>`;
    }
    case 'prog': {
      const p = clamp(n.progress, 0, 100), r = c - 1;
      const col = p >= 100 ? '#2f9e44' : '#1c7ed6';
      let pie = '';
      if (p >= 100) pie = `<circle cx="${P(c)}" cy="${P(c)}" r="${P(r)}" fill="${col}"/><path d="M${P(s * 0.28)} ${P(s * 0.52)}l${P(s * 0.15)} ${P(s * 0.15)}l${P(s * 0.3)} -${P(s * 0.32)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      else if (p > 0) {
        const a = (p / 100) * Math.PI * 2 - Math.PI / 2;
        const ex = c + Math.cos(a) * (r - 1.5), ey = c + Math.sin(a) * (r - 1.5);
        pie = `<path d="M${P(c)} ${P(c)}V${P(c - r + 1.5)}A${P(r - 1.5)} ${P(r - 1.5)} 0 ${p > 50 ? 1 : 0} 1 ${P(ex)} ${P(ey)}Z" fill="${col}"/>`;
      }
      return `<g class="mk" data-act="prog" transform="translate(${P(x)},${P(y)})"><circle cx="${P(c)}" cy="${P(c)}" r="${P(r)}" fill="#fff" stroke="${col}" stroke-width="1.5"/>${pie}</g>`;
    }
    case 'icon':
      return `<text class="mk" data-act="icon" x="${P(x + c)}" y="${P(y + s * 0.84)}" text-anchor="middle" font-size="${P(s * 0.92)}" font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${esc(mk.v)}</text>`;
  }
  return '';
}

function nodeInner(it, opt = {}) {
  const n = it.node, rs = it.rs, m = it.m, w = it.w, h = it.h;
  let s = '';
  if (!opt.export) s += `<rect class="hit" x="-3" y="-3" width="${w + 6}" height="${h + 6}" fill="transparent"/>`;
  let fillAttr = rs.fill;
  if (rs.gradient && rs.fill !== 'none') {
    const gid = 'gr-' + n.id;
    s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(rs.fill, 0.28)}"/><stop offset="1" stop-color="${darken(rs.fill, 0.06)}"/></linearGradient></defs>`;
    fillAttr = `url(#${gid})`;
  }
  const T = theme();
  const filt = rs.shadow && rs.fill !== 'none' ? ' filter="url(#gw-shadow)"' : T.sketch ? ' filter="url(#gw-sketch)"' : '';
  s += shapeSVG(rs, w, h, fillAttr, filt);
  if (rs.shape === 'underline') s += `<path class="uline" d="M0 ${P(h - rs.lineWidth / 2)}H${w}" stroke="${rs.lineColor}" stroke-width="${rs.lineWidth}" stroke-linecap="round"${rs.lineDash ? ` stroke-dasharray="${dashArr(rs.lineDash, rs.lineWidth)}"` : ''}/>`;
  if (!opt.export) s += `<rect class="selbox" x="-4" y="-4" width="${w + 8}" height="${h + 8}" rx="${rs.shape === 'pill' || rs.shape === 'circle' ? (h + 8) / 2 : 10}"/>`;
  // Bild
  if (m.img) {
    const cid = 'ci-' + n.id;
    s += `<defs><clipPath id="${cid}"><rect x="${P(m.img.x)}" y="${P(m.img.y)}" width="${P(m.img.w)}" height="${P(m.img.h)}" rx="6"/></clipPath></defs><image href="${esc(n.image.src)}" x="${P(m.img.x)}" y="${P(m.img.y)}" width="${P(m.img.w)}" height="${P(m.img.h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${cid})"/>`;
  }
  // Marker
  for (const mk of m.markers) s += markerSVG(mk, n, rs);
  // Text
  if (m.hasText) {
    const deco = [rs.underline && 'underline', rs.strike && 'line-through'].filter(Boolean).join(' ');
    const done = n.task === 'done';
    s += `<text class="lbl" xml:space="preserve" font-family="${esc(rs.font)}" font-size="${rs.size}" font-weight="${rs.weight}"${rs.italic ? ' font-style="italic"' : ''} fill="${rs.text}"${deco ? ` text-decoration="${deco}"` : ''}${done ? ' opacity="0.62"' : ''}>`;
    let remainingPrefix = m.prefixLen;
    m.lines.forEach((line, i) => {
      const y = m.textY + i * m.lineH + m.base;
      if (remainingPrefix > 0 && i === 0) {
        const pre = line.slice(0, remainingPrefix), rest = line.slice(remainingPrefix);
        s += `<tspan x="${P(m.lx[i])}" y="${P(y)}"><tspan opacity="0.55">${esc(pre)}</tspan>${esc(rest)}</tspan>`;
      } else s += `<tspan x="${P(m.lx[i])}" y="${P(y)}">${esc(line) || ' '}</tspan>`;
    });
    s += '</text>';
    if (!n.text && !m.prefixLen && !opt.export) s += `<text x="${P(m.textX)}" y="${P(m.textY + m.base)}" font-family="${esc(rs.font)}" font-size="${rs.size}" fill="${rs.text}" opacity=".35" class="ph">…</text>`;
  }
  // Indikatoren
  for (const d of m.inds) {
    const g = `<g class="ind" data-act="${d.t}" transform="translate(${P(d.x)},${P(d.y)}) scale(${P(d.s / 24)})"><rect width="24" height="24" fill="transparent"/><path d="${ICON_PATHS[d.t]}" fill="none" stroke="${rs.text}" stroke-opacity=".75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const url = d.t === 'link' ? externalUrl(n.link) : null;
    s += url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="ext-link">${g}</a>` : g;
  }
  // Tags / Fälligkeit
  for (const p of m.pills) {
    s += `<g class="pill" data-act="${p.t}" data-v="${esc(p.text)}"><rect x="${P(p.x)}" y="${P(p.y)}" width="${p.w}" height="${p.h}" rx="${P(p.h / 2)}" fill="${alpha(p.color, T.dark ? 0.3 : 0.14)}"/><text x="${P(p.x + p.w / 2)}" y="${P(p.y + p.h * 0.7)}" text-anchor="middle" font-family="${esc(rs.font)}" font-size="${m.tfs}" font-weight="600" fill="${T.dark ? lighten(p.color, 0.45) : darken(p.color, 0.15)}">${esc(p.text)}</text></g>`;
  }
  // Ein-/Ausklappen
  if (n.children.length && it.dir && !opt.thumb) {
    const tp = togglePos(it);
    if (tp) {
      if (n.collapsed) {
        const cnt = countNodes(n) - 1, label = cnt > 99 ? '99+' : String(cnt);
        const tw = Math.max(18, label.length * 7 + 10);
        s += `<g class="tgl collapsed" data-act="toggle" transform="translate(${P(tp[0])},${P(tp[1])})"><rect x="${-tw / 2}" y="-9" width="${tw}" height="18" rx="9" fill="${setting('bg')}" stroke="${rs.lineColor}" stroke-width="1.5"/><text y="4" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="${rs.lineColor}">${label}</text></g>`;
      } else if (!opt.export) {
        s += `<g class="tgl" data-act="toggle" transform="translate(${P(tp[0])},${P(tp[1])})"><circle r="8" fill="${setting('bg')}" stroke="${rs.lineColor}" stroke-width="1.5"/><path d="M-4 0H4" stroke="${rs.lineColor}" stroke-width="1.8" stroke-linecap="round"/></g>`;
      }
    }
  }
  return s;
}

function togglePos(it) {
  const w = it.w, h = it.h, u = it.rs.shape === 'underline';
  const cy = u ? h - it.rs.lineWidth / 2 : h / 2;
  switch (it.dir) {
    case 'right': return [w + 10, cy];
    case 'left': return [-10, cy];
    case 'down': return [w / 2, h + 10];
    case 'up': return [w / 2, -10];
    case 'tree': return [Math.min(36, Math.max(20, w * 0.2)) / 2, h + 10];
    case 'radial': {
      if (!it.parent) return null;
      const a = it.angle ?? 0;
      const e = boxEdge({ x: 0, y: 0, w, h }, w / 2 + Math.cos(a) * 1000, h / 2 + Math.sin(a) * 1000, 10);
      return e;
    }
  }
  return null;
}

function externalUrl(link) {
  if (!link || link.startsWith('node:')) return null;
  let url = link.trim();
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
  return /^(https?|mailto|tel):/i.test(url) ? url : null;
}
const dashArr = (d, w) => d === 'dot' ? `0.1 ${P(w * 2.6)}` : `${P(w * 4)} ${P(w * 3)}`;

// ---------- Verbindungen ----------
function roundedPolyline(pts, rad) {
  let d = `M${pt(pts[0])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(rad, l1 / 2, l2 / 2);
    if (r < 0.5) { d += `L${pt(b)}`; continue; }
    const p1 = [b[0] + (a[0] - b[0]) * r / l1, b[1] + (a[1] - b[1]) * r / l1];
    const p2 = [b[0] + (c[0] - b[0]) * r / l2, b[1] + (c[1] - b[1]) * r / l2];
    d += `L${pt(p1)}Q${pt(b)} ${pt(p2)}`;
  }
  return d + `L${pt(pts[pts.length - 1])}`;
}
function ctrlPts(s, e, axis) {
  if (axis === 'h') { const dx = (e[0] - s[0]) * 0.5; return [[s[0] + dx, s[1]], [e[0] - dx, e[1]]]; }
  if (axis === 'v') { const dy = (e[1] - s[1]) * 0.5; return [[s[0], s[1] + dy], [e[0], e[1] - dy]]; }
  return [[s[0] + (e[0] - s[0]) / 3, s[1] + (e[1] - s[1]) / 3], [s[0] + (e[0] - s[0]) * 2 / 3, s[1] + (e[1] - s[1]) * 2 / 3]];
}
function linkPath(s, e, axis, style) {
  if (style === 'straight') return `M${pt(s)}L${pt(e)}`;
  if ((style === 'elbow' || style === 'round') && axis) {
    const rad = style === 'round' ? 14 : 0;
    if (axis === 'h') { const mx = (s[0] + e[0]) / 2; return roundedPolyline([s, [mx, s[1]], [mx, e[1]], e], rad); }
    const my = (s[1] + e[1]) / 2; return roundedPolyline([s, [s[0], my], [e[0], my], e], rad);
  }
  const [c1, c2] = ctrlPts(s, e, axis);
  return `M${pt(s)}C${pt(c1)} ${pt(c2)} ${pt(e)}`;
}
function taperPath(s, c1, c2, e, w0, w1) {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const n0 = nrm(s, c1[0] === s[0] && c1[1] === s[1] ? e : c1), n1 = nrm(c2[0] === e[0] && c2[1] === e[1] ? s : c2, e);
  const off = (p, n, w) => [p[0] + n[0] * w, p[1] + n[1] * w];
  const a0 = w0 / 2, a1 = w1 / 2, am0 = w0 * 0.42, am1 = w1 * 0.6;
  return `M${pt(off(s, n0, a0))}C${pt(off(c1, n0, am0))} ${pt(off(c2, n1, am1))} ${pt(off(e, n1, a1))}L${pt(off(e, n1, -a1))}C${pt(off(c2, n1, -am1))} ${pt(off(c1, n0, -am0))} ${pt(off(s, n0, -a0))}Z`;
}

function connGeom(c) {
  const p = c.parent;
  if (!p) return null;
  switch (c.cdir) {
    case 'right': return { s: anchorPt(p, 'right'), e: anchorPt(c, 'left'), axis: 'h' };
    case 'left': return { s: anchorPt(p, 'left'), e: anchorPt(c, 'right'), axis: 'h' };
    case 'down': return { s: anchorPt(p, 'bottom'), e: anchorPt(c, 'top'), axis: 'v' };
    case 'up': return { s: anchorPt(p, 'top'), e: anchorPt(c, 'bottom'), axis: 'v' };
    case 'tree': {
      const ind = Math.min(36, Math.max(20, p.w * 0.2));
      return { s: [p.x + ind / 2, p.y + p.h], e: anchorPt(c, 'left'), tree: true };
    }
    case 'radial': {
      const cc = [c.x + c.w / 2, c.y + c.h / 2], pc = [p.x + p.w / 2, p.y + p.h / 2];
      return { s: boxEdge(p, cc[0], cc[1]), e: boxEdge(c, pc[0], pc[1]), axis: null, radial: true };
    }
    case 'tl-up': case 'tl-down': {
      const ay = p.y + p.h / 2, x = c.x + Math.min(c.w / 2, 40);
      return { s: [x, ay], e: [x, c.cdir === 'tl-up' ? c.y + c.h : c.y], axis: 'v', dot: true };
    }
    case 'fish': return { s: [c.bone.x1, c.bone.y1], e: [c.bone.x0, c.bone.y0], axis: null, straight: true };
    case 'fishrib': return { s: [c.rib.x, c.rib.y], e: [c.x + c.w, c.rib.y], axis: null, straight: true };
  }
  return null;
}

function connectorsSVG(L, opt = {}) {
  let s = '';
  const taper = setting('taper');
  const T = theme();
  const sketch = T.sketch ? ' filter="url(#gw-sketch)"' : '';
  const root = L.root;
  if (root.axisLen && root.children.length) {
    const y = root.y + root.h / 2, x0 = root.x + root.w, x1 = root.x + root.axisLen;
    const col = T.mono, w = (T.lineW[0] || 3) * 1.4;
    s += `<path d="M${P(x0)} ${P(y)}H${P(x1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${sketch}/><path d="M${P(x1 + 2)} ${P(y)}l-${P(w * 4)} -${P(w * 2.4)}v${P(w * 4.8)}Z" fill="${col}"/>`;
  }
  if (root.spine && root.children.length) {
    const { x0, x1, y } = root.spine, col = T.mono, w = (T.lineW[0] || 3) * 1.4;
    s += `<path d="M${P(x0)} ${P(y)}H${P(x1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${sketch}/><path d="M${P(x0)} ${P(y)}l-14 -12v24Z" fill="${col}"/>`;
  }
  for (const c of L.items.values()) {
    const g = connGeom(c);
    if (!g) continue;
    const rs = c.rs, col = rs.lineColor, w = rs.lineWidth;
    const hidden = opt.hiddenIds && opt.hiddenIds.has(c.id) ? ' opacity="0"' : '';
    const cls = ` class="cn" data-c="${c.id}"`;
    const dash = rs.lineDash ? ` stroke-dasharray="${dashArr(rs.lineDash, w)}" stroke-linecap="round"` : '';
    let style = rs.lineStyle;
    if (g.straight) style = 'straight';
    if (g.tree) {
      const [sx, sy] = g.s, [ex, ey] = g.e;
      let d;
      if (style === 'straight') d = `M${P(sx)} ${P(sy)}L${P(ex)} ${P(ey)}`;
      else if (style === 'curve') d = `M${P(sx)} ${P(sy)}C${P(sx)} ${P(ey)} ${P(sx)} ${P(ey)} ${P(ex)} ${P(ey)}`;
      else d = roundedPolyline([[sx, sy], [sx, ey], [ex, ey]], style === 'round' || style === 'curve' ? 10 : 0);
      s += `<path${cls} d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash}${hidden}${sketch}/>`;
      continue;
    }
    if (g.radial && style !== 'straight') {
      // radial: sanfte Kurve, die vom Zentrum weg zeigt
      const p = c.parent;
      const a = Math.atan2(c.y + c.h / 2 - (p.y + p.h / 2), c.x + c.w / 2 - (p.x + p.w / 2));
      const pa = p.parent ? Math.atan2(p.y + p.h / 2 - (root.y + root.h / 2), p.x + p.w / 2 - (root.x + root.w / 2)) : a;
      const dist = Math.hypot(g.e[0] - g.s[0], g.e[1] - g.s[1]);
      const c1 = [g.s[0] + Math.cos(pa) * dist * 0.4, g.s[1] + Math.sin(pa) * dist * 0.4];
      const c2 = [g.e[0] - Math.cos(a) * dist * 0.3, g.e[1] - Math.sin(a) * dist * 0.3];
      if (taper && c.parent.kind === 'root') s += `<path${cls} d="${taperPath(g.s, c1, c2, g.e, Math.max(6, w * 3), w * 0.9)}" fill="${col}"${hidden}${sketch}/>`;
      else s += `<path${cls} d="M${pt(g.s)}C${pt(c1)} ${pt(c2)} ${pt(g.e)}" fill="none" stroke="${col}" stroke-width="${w}"${dash}${hidden}${sketch}/>`;
      continue;
    }
    if (taper && c.parent.kind === 'root' && (style === 'curve' || style === 'straight') && !g.straight && !rs.lineDash) {
      const [c1, c2] = style === 'straight' ? ctrlPts(g.s, g.e, null) : ctrlPts(g.s, g.e, g.axis);
      s += `<path${cls} d="${taperPath(g.s, c1, c2, g.e, Math.max(6, w * 3), w * 0.9)}" fill="${col}"${hidden}${sketch}/>`;
    } else {
      s += `<path${cls} d="${linkPath(g.s, g.e, g.axis, style)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"${dash}${hidden}${sketch}/>`;
    }
    if (g.dot) s += `<circle cx="${P(g.s[0])}" cy="${P(g.s[1])}" r="${P(w * 1.6 + 2)}" fill="${col}" stroke="${setting('bg')}" stroke-width="2"${hidden}/>`;
  }
  return s;
}

// ---------- Beziehungen ----------
function visibleItem(id, L) {
  if (L.items.has(id)) return L.items.get(id);
  for (const a of ancestors(id)) if (L.items.has(a.id)) return L.items.get(a.id);
  return null;
}
const center = it => [it.x + it.w / 2, it.y + it.h / 2];
function relGeom(r, L) {
  const a = visibleItem(r.from, L), b = visibleItem(r.to, L);
  if (!a || !b || a === b) return null;
  const ac = center(a), bc = center(b);
  const c1 = [ac[0] + r.c1[0], ac[1] + r.c1[1]], c2 = [bc[0] + r.c2[0], bc[1] + r.c2[1]];
  const s = boxEdge(a, c1[0], c1[1], 5), e = boxEdge(b, c2[0], c2[1], 5);
  return { s, c1, c2, e, a, b };
}
function bez(g, t) {
  const u = 1 - t;
  return [0, 1].map(k => u * u * u * g.s[k] + 3 * u * u * t * g.c1[k] + 3 * u * t * t * g.c2[k] + t * t * t * g.e[k]);
}
function arrowHead(tip, from, size, col) {
  let dx = tip[0] - from[0], dy = tip[1] - from[1];
  const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  const bx = tip[0] - dx * size, by = tip[1] - dy * size;
  return `<path d="M${pt(tip)}L${P(bx - dy * size * 0.55)} ${P(by + dx * size * 0.55)}L${P(bx + dy * size * 0.55)} ${P(by - dx * size * 0.55)}Z" fill="${col}"/>`;
}
function relationsSVG(L, opt = {}) {
  let s = '';
  const T = theme();
  for (const r of S.map.relations) {
    const g = relGeom(r, L);
    if (!g) continue;
    const col = r.color || T.rel, w = r.width || 2;
    const d = `M${pt(g.s)}C${pt(g.c1)} ${pt(g.c2)} ${pt(g.e)}`;
    const dash = r.dash === false ? '' : ` stroke-dasharray="${r.dash === 'dot' ? `0.1 ${w * 2.6}" stroke-linecap="round` : `${w * 3.5} ${w * 2.5}`}"`;
    const sel = !opt.export && S.selRel === r.id;
    s += `<g class="rel${sel ? ' sel' : ''}" data-rel="${r.id}">`;
    if (!opt.export) s += `<path class="rel-hit" d="${d}" fill="none" stroke="transparent" stroke-width="14"/>`;
    if (sel) s += `<path d="${d}" fill="none" stroke="${T.sel}" stroke-opacity=".25" stroke-width="${w + 7}" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash}/>`;
    const arrow = r.arrow || 'end', as = 7 + w * 2;
    if (arrow === 'end' || arrow === 'both') s += arrowHead(g.e, g.c2[0] === g.e[0] && g.c2[1] === g.e[1] ? g.s : bez(g, 0.92), as, col);
    if (arrow === 'start' || arrow === 'both') s += arrowHead(g.s, bez(g, 0.08), as, col);
    if (r.label) {
      const m = bez(g, 0.5), fsz = 12.5, font = `600 ${fsz}px ${fontCss(S.map.settings.font || T.font)}`;
      const lines = wrapText(r.label, font, 180), tw = Math.max(...lines.map(l => textWidth(l, font))) + 14, th = lines.length * 16 + 6;
      s += `<g class="rel-label" data-rel="${r.id}" data-act="rel-label"><rect x="${P(m[0] - tw / 2)}" y="${P(m[1] - th / 2)}" width="${P(tw)}" height="${P(th)}" rx="6" fill="${setting('bg')}" stroke="${col}" stroke-width="1"/>`;
      s += `<text font-family="${esc(fontCss(S.map.settings.font || T.font))}" font-size="${fsz}" font-weight="600" fill="${col}" text-anchor="middle">`;
      lines.forEach((l, i) => { s += `<tspan x="${P(m[0])}" y="${P(m[1] - th / 2 + 15 + i * 16)}">${esc(l)}</tspan>`; });
      s += '</text></g>';
    }
    if (sel) {
      s += `<path d="M${pt(g.s)}L${pt(g.c1)}M${pt(g.e)}L${pt(g.c2)}" stroke="${T.sel}" stroke-width="1" stroke-dasharray="3 3" fill="none"/>`;
      s += `<circle class="rel-h" data-h="c1" data-rel="${r.id}" cx="${P(g.c1[0])}" cy="${P(g.c1[1])}" r="6.5" fill="#fff" stroke="${T.sel}" stroke-width="2"/>`;
      s += `<circle class="rel-h" data-h="c2" data-rel="${r.id}" cx="${P(g.c2[0])}" cy="${P(g.c2[1])}" r="6.5" fill="#fff" stroke="${T.sel}" stroke-width="2"/>`;
    }
    s += '</g>';
  }
  return s;
}

// ---------- Rahmen ----------
function boundariesSVG(L, opt = {}) {
  let s = '';
  const T = theme();
  for (const it of L.items.values()) {
    const b = it.node.boundary;
    if (!b) continue;
    const r = boundaryRect(it, L.items);
    if (!r) continue;
    const col = b.color || it.rs.lineColor;
    const sel = !opt.export && S.selBnd === it.id;
    s += `<g class="bnd${sel ? ' sel' : ''}" data-bnd="${it.id}"><rect class="bnd-r" x="${P(r.x)}" y="${P(r.y)}" width="${P(r.w)}" height="${P(r.h)}" rx="14" fill="${alpha(col, T.dark ? 0.12 : 0.07)}" stroke="${col}" stroke-width="${sel ? 2.5 : 1.5}" stroke-dasharray="${b.solid ? 'none' : '7 5'}"/>`;
    if (!opt.export) s += `<rect class="bnd-hit" x="${P(r.x)}" y="${P(r.y)}" width="${P(r.w)}" height="${P(r.h)}" rx="14" fill="none" stroke="transparent" stroke-width="10"/>`;
    if (b.label) {
      const font = `700 12px ${fontCss(S.map.settings.font || T.font)}`;
      const tw = Math.min(r.w - 16, textWidth(b.label, font) + 16);
      s += `<g class="bnd-label" data-act="bnd-label"><rect x="${P(r.x + 10)}" y="${P(r.y + 7)}" width="${P(tw)}" height="20" rx="6" fill="${col}"/><text x="${P(r.x + 18)}" y="${P(r.y + 21)}" font-family="${esc(fontCss(S.map.settings.font || T.font))}" font-size="12" font-weight="700" fill="${contrastText(col)}">${esc(b.label)}</text></g>`;
    }
    s += '</g>';
  }
  return s;
}

function defsSVG() {
  return `<filter id="gw-shadow" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#0b1520" flood-opacity=".2"/></filter>` +
    `<filter id="gw-sketch" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>`;
}

// ---------- Live-DOM ----------
const nodeEls = new Map();
let animRAF = 0;

function nodeKey(it) {
  const n = it.node;
  const lite = { ...n, children: n.children.length, image: n.image ? [n.image.w, n.image.h, n.image.src.length, n.image.src.slice(-24)] : 0, fx: 0, fy: 0, offset: 0 };
  return JSON.stringify([lite, it.rs, it.num, it.dir, it.angle, n.collapsed ? countNodes(n) : 0, S.editing?.id === n.id, theme().name, setting('bg')]);
}

function refresh(opt = {}) {
  const old = S.L;
  S.L = computeLayout(S.map, { expandAll: !!S.present });
  cancelAnimationFrame(animRAF);
  const L = S.L;
  const canAnim = opt.animate && old && S.prefs.anim && !reducedMotion() && L.layout !== 'fishbone' && old.layout !== 'fishbone' && L.items.size < 600;
  if (canAnim) {
    const from = new Map();
    let moved = false;
    for (const it of L.items.values()) {
      it.tx = it.x; it.ty = it.y;
      const o = old.items.get(it.id);
      if (o) { from.set(it.id, [o.x, o.y]); if (Math.abs(o.x - it.x) > 0.5 || Math.abs(o.y - it.y) > 0.5) moved = true; }
      else {
        let p = it.parent, op = null;
        while (p && !(op = old.items.get(p.id))) p = p.parent;
        from.set(it.id, op ? [op.x + op.w / 2 - it.w / 2, op.y + op.h / 2 - it.h / 2] : [it.x, it.y]);
        moved = true;
      }
    }
    if (moved) {
      const t0 = performance.now(), dur = 230;
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        for (const it of L.items.values()) { const f = from.get(it.id); it.x = lerp(f[0], it.tx, e); it.y = lerp(f[1], it.ty, e); }
        drawAll();
        if (t < 1) animRAF = requestAnimationFrame(step);
        else { for (const it of L.items.values()) { it.x = it.tx; it.y = it.ty; } drawAll(); }
      };
      step(t0);
    } else drawAll();
  } else drawAll();
  afterRender(opt);
}

function drawAll() {
  const L = S.L;
  if (!L) return;
  const T = theme();
  const svg = $('#canvas');
  svg.style.setProperty('--sel', T.sel);
  svg.style.setProperty('--map-ink', T.ink);
  const hidden = S.present ? S.present.hidden : null;
  // Knoten
  const layer = $('#L-nodes');
  const seen = new Set();
  const match = S.search?.matchSet, cur = S.search?.current;
  const filt = S.filter ? filterSet() : null;
  for (const it of L.items.values()) {
    seen.add(it.id);
    let rec = nodeEls.get(it.id);
    if (!rec) {
      const g = document.createElementNS(SVGNS, 'g');
      g.dataset.id = it.id;
      layer.appendChild(g);
      rec = { g, key: null };
      nodeEls.set(it.id, rec);
    }
    const key = nodeKey(it);
    if (rec.key !== key) { rec.g.innerHTML = nodeInner(it); rec.key = key; }
    rec.g.setAttribute('transform', `translate(${P(it.x)},${P(it.y)})`);
    let cls = 'node';
    if (S.sel.has(it.id)) cls += ' sel';
    if (S.primary === it.id) cls += ' primary';
    if (match && match.has(it.id)) cls += ' match';
    if (cur === it.id) cls += ' match-cur';
    if (filt && !filt.has(it.id)) cls += ' dim';
    if (S.editing?.id === it.id) cls += ' editing';
    if (hidden && hidden.has(it.id)) cls += ' hidden';
    if (S.present && S.present.cur === it.id) cls += ' pcur';
    if (S.drag?.ids?.has(it.id)) cls += ' dragging';
    if (S.drag?.target?.id === it.id) cls += ' drop-' + S.drag.target.mode;
    if (it.node.task === 'done') cls += ' done';
    if (rec.g.getAttribute('class') !== cls) rec.g.setAttribute('class', cls);
  }
  for (const [id, rec] of nodeEls) if (!seen.has(id)) { rec.g.remove(); nodeEls.delete(id); }
  $('#L-conn').innerHTML = connectorsSVG(L, { hiddenIds: hidden });
  $('#L-rel').innerHTML = S.present ? '' : relationsSVG(L);
  $('#L-bnd').innerHTML = boundariesSVG(L);
  if (hidden) $('#L-rel').innerHTML = '';
  drawOverlay();
  applyView(false);
  if (S.editing) positionEditor();
}

// Overlay: "+"-Knopf am primär ausgewählten Thema, Drop-Hinweise, Auswahlrahmen
function drawOverlay() {
  const L = S.L, ov = $('#L-over');
  let s = '';
  const T = theme();
  if (S.primary && !S.drag && !S.editing && !S.present && S.sel.size === 1) {
    const it = L.items.get(S.primary);
    if (it && !it.node.children.length) {
      let p;
      const d = it.dir || 'right';
      const u = it.rs.shape === 'underline' ? it.h - it.rs.lineWidth / 2 : it.h / 2;
      const off = it.node.children.length ? 30 : 14;
      if (d === 'left') p = [it.x - off, it.y + u];
      else if (d === 'down') p = [it.x + it.w / 2, it.y + it.h + off];
      else if (d === 'up') p = [it.x + it.w / 2, it.y - off];
      else if (d === 'tree') p = [it.x + 14, it.y + it.h + off];
      else if (d === 'mindmap' || d === 'radial' || d === 'timeline' || d === 'fishbone') p = [it.x + it.w + 14, it.y + it.h / 2];
      else p = [it.x + it.w + off, it.y + u];
      if (d === 'tree' && it.node.children.length) p = [it.x + 34, it.y + it.h + 10];
      s += `<g class="addbtn" data-act="add" transform="translate(${P(p[0])},${P(p[1])})"><title>Unterthema hinzufügen (Tab)</title><circle r="9" fill="${T.sel}"/><path d="M-4 0H4M0 -4V4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`;
    }
  }
  if (S.drag && S.drag.target) {
    const t = L.items.get(S.drag.target.id);
    if (t) {
      const mode = S.drag.target.mode;
      if (mode === 'child') s += `<rect x="${P(t.x - 6)}" y="${P(t.y - 6)}" width="${P(t.w + 12)}" height="${P(t.h + 12)}" rx="10" fill="${alpha(T.sel, 0.12)}" stroke="${T.sel}" stroke-width="2" stroke-dasharray="6 4"/>`;
      else {
        const vert = ['down', 'up'].includes(t.cdir);
        if (vert) { const x = mode === 'before' ? t.x - 8 : t.x + t.w + 8; s += `<path d="M${P(x)} ${P(t.y - 4)}V${P(t.y + t.h + 4)}" stroke="${T.sel}" stroke-width="4" stroke-linecap="round"/>`; }
        else { const y = mode === 'before' ? t.y - 6 : t.y + t.h + 6; s += `<path d="M${P(t.x - 4)} ${P(y)}H${P(t.x + t.w + 4)}" stroke="${T.sel}" stroke-width="4" stroke-linecap="round"/>`; }
      }
    }
  }
  if (S.box) {
    const b = S.box;
    s += `<rect x="${P(Math.min(b.x0, b.x1))}" y="${P(Math.min(b.y0, b.y1))}" width="${P(Math.abs(b.x1 - b.x0))}" height="${P(Math.abs(b.y1 - b.y0))}" fill="${alpha(T.sel, 0.1)}" stroke="${T.sel}" stroke-width="${P(1 / S.view.k)}" stroke-dasharray="${P(4 / S.view.k)}"/>`;
  }
  if (S.mode === 'relation' && S.relFrom && S.mouseW) {
    const a = L.items.get(S.relFrom);
    if (a) { const c = center(a); s += `<path d="M${pt(c)}L${pt(S.mouseW)}" stroke="${T.rel}" stroke-width="2" stroke-dasharray="6 4" fill="none"/><circle cx="${P(S.mouseW[0])}" cy="${P(S.mouseW[1])}" r="4" fill="${T.rel}"/>`; }
  }
  ov.innerHTML = s;
}

function applyView(updateMini = true) {
  const v = S.view;
  $('#vp').setAttribute('transform', `translate(${P(v.x)},${P(v.y)}) scale(${v.k})`);
  const stage = $('#stage');
  const pat = setting('pattern'), bg = setting('bg');
  const T = theme();
  stage.style.backgroundColor = bg;
  const g = 24 * v.k, pc = S.map.settings.patternColor || T.pc;
  let img = 'none';
  if (S.prefs.grid !== false && g > 5) {
    if (pat === 'dots') img = `radial-gradient(circle, ${pc} ${Math.max(0.8, 1.3 * v.k)}px, transparent ${Math.max(0.9, 1.4 * v.k)}px)`;
    else if (pat === 'grid') img = `linear-gradient(${pc} 1px, transparent 1px), linear-gradient(90deg, ${pc} 1px, transparent 1px)`;
    else if (pat === 'lines') img = `linear-gradient(${pc} 1px, transparent 1px)`;
  }
  stage.style.backgroundImage = img;
  stage.style.backgroundSize = `${g}px ${g}px`;
  stage.style.backgroundPosition = `${v.x}px ${v.y}px`;
  stage.classList.toggle('dark-map', !!T.dark || luminance(bg) < 0.3);
  const z = $('#zoom-val');
  if (z) z.textContent = Math.round(v.k * 100) + '%';
  if (updateMini) drawMinimap();
  if (S.editing) positionEditor();
}

// ---------- Export-SVG ----------
function buildExportSVG(opt = {}) {
  const pad = opt.pad ?? 40;
  const L = computeLayout(S.map, { expandAll: !!opt.expandAll });
  const b = L.bounds;
  const x0 = b.x0 - pad, y0 = b.y0 - pad, W = b.x1 - b.x0 + pad * 2, H = b.y1 - b.y0 + pad * 2;
  const bg = opt.transparent ? null : setting('bg');
  let s = `<svg xmlns="${SVGNS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.ceil(W)}" height="${Math.ceil(H)}" viewBox="${P(x0)} ${P(y0)} ${P(W)} ${P(H)}">`;
  s += `<defs>${defsSVG()}</defs>`;
  if (bg) s += `<rect x="${P(x0)}" y="${P(y0)}" width="${P(W)}" height="${P(H)}" fill="${bg}"/>`;
  s += boundariesSVG(L, { export: true });
  s += connectorsSVG(L, { export: true });
  s += relationsSVG(L, { export: true });
  for (const it of L.items.values()) s += `<g transform="translate(${P(it.x)},${P(it.y)})">${nodeInner(it, { export: true })}</g>`;
  s += '</svg>';
  return { svg: s, w: W, h: H };
}
