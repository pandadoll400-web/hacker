'use strict';
// 모든 그림은 코드로 그립니다. 좌표는 가운데가 (0,0), 대략 -32 ~ 32. 빛은 왼쪽 위에서 옵니다.
const INK = '#1a1230';
const TAU = Math.PI * 2;

// ---------- 색 ----------
const shadeCache = new Map();
function shade(hex, a) {
  const key = hex + a;
  if (shadeCache.has(key)) return shadeCache.get(key);
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map(x => x + x).join('');
  const alpha = h.slice(6), to = a > 0 ? [255, 252, 240] : [26, 14, 52], k = Math.abs(a);
  const rgb = [0, 2, 4].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + to[i / 2] * k));
  const out = '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('') + alpha;
  shadeCache.set(key, out);
  return out;
}

// ---------- 입체 붓: 도형마다 그라데이션, 색 외곽선, 광택 ----------
function mkPen(c) {
  c.lineJoin = c.lineCap = 'round';
  const lin = (color, x, y, w, h) => {
    const g = c.createLinearGradient(x, y, x + w * 0.45, y + h);
    g.addColorStop(0, shade(color, 0.34)); g.addColorStop(0.42, color); g.addColorStop(1, shade(color, -0.3));
    return g;
  };
  const rad = (color, x, y, r) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.08, x, y, r * 1.12);
    g.addColorStop(0, shade(color, 0.46)); g.addColorStop(0.5, color); g.addColorStop(1, shade(color, -0.36));
    return g;
  };
  const done = (fill, color, lw) => {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = color ? shade(color, -0.72) : INK; c.stroke(); }
  };
  const trace = pts => { for (let i = 0; i < pts.length; i += 2) i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[0], pts[1]); };
  const pen = {
    c,
    rect(x, y, w, h, fill, r = 4, lw = 2.4) { c.beginPath(); c.roundRect(x, y, w, h, r); done(fill && lin(fill, x, y, w, h), fill, lw); },
    circ(x, y, r, fill, lw = 2.4) { c.beginPath(); c.arc(x, y, r, 0, TAU); done(fill && rad(fill, x, y, r), fill, lw); },
    oval(x, y, rx, ry, fill, lw = 2.4, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); done(fill && rad(fill, x, y, Math.max(rx, ry)), fill, lw); },
    poly(pts, fill, lw = 2.4) {
      c.beginPath(); trace(pts); c.closePath();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
      done(fill && lin(fill, x0, y0, x1 - x0, y1 - y0), fill, lw);
    },
    path(f, fill, lw = 2.4, box = [-30, -30, 60, 60]) { c.beginPath(); f(c); done(fill && lin(fill, ...box), fill, lw); },
    flat(f, fill) { c.beginPath(); f(c); c.fillStyle = fill; c.fill(); },
    line(pts, color = INK, lw = 2.4) { c.beginPath(); trace(pts); c.lineWidth = lw; c.strokeStyle = color; c.stroke(); },
    tube(pts, color, w) {
      pen.line(pts, shade(color, -0.72), w + 4); pen.line(pts, shade(color, -0.12), w);
      c.save(); c.translate(-w * 0.14, -w * 0.2); pen.line(pts, shade(color, 0.35), w * 0.34); c.restore();
    },
    gloss(x, y, rx, ry, rot = -0.5, a = 0.6) { c.save(); c.globalAlpha *= a; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.restore(); },
    blush(x, y, gap, r = 3) { c.save(); c.globalAlpha *= 0.5; c.fillStyle = '#ff6f91'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * gap, y, r, r * 0.65, 0, 0, TAU); c.fill(); } c.restore(); },
    eye(x, y, r, look = 0, white = '#fff') {
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = white; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(x + look, y + r * 0.1, r * 0.58, 0, TAU); c.fillStyle = INK; c.fill();
      c.beginPath(); c.arc(x + look - r * 0.2, y - r * 0.2, r * 0.22, 0, TAU); c.fillStyle = '#fff'; c.fill();
    },
    eyes(x, y, gap = 8, r = 2.8) {
      for (const s of [-1, 1]) {
        c.beginPath(); c.ellipse(x + s * gap, y, r, r * 1.2, 0, 0, TAU); c.fillStyle = INK; c.fill();
        c.beginPath(); c.arc(x + s * gap - r * 0.3, y - r * 0.45, r * 0.36, 0, TAU); c.fillStyle = '#fff'; c.fill();
      }
    },
    smile(x, y, r = 4) { c.beginPath(); c.arc(x, y, r, 0.2, Math.PI - 0.2); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); },
    grin(x, y, w) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 1.7, x + w, y); c.closePath(); c.fillStyle = '#5c1636'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.ellipse(x, y + w * 0.62, w * 0.45, w * 0.24, 0, 0, TAU); c.fillStyle = '#ff7f9c'; c.fill(); },
    text(s, x, y, size, color = INK, font = 'Consolas, monospace') { c.fillStyle = color; c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); },
    checker(x, y, w, h, n, a = '#ff4fd8', b = '#241530') {
      const s = w / n;
      for (let j = 0; j * s < h; j++) for (let i = 0; i < n; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(x + i * s, y + j * s, s + 0.4, Math.min(s, h - j * s) + 0.4); }
    },
    clip(path, draw) { c.save(); c.beginPath(); path(c); c.clip(); draw(); c.restore(); },
    alpha(a, f) { c.save(); c.globalAlpha *= a; f(); c.restore(); },
    move(x, y, f, rot = 0, sx = 1, sy = sx) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); f(); c.restore(); },
  };
  return pen;
}

// ---------- 아이템 (나머지는 art-items.js) ----------
const ITEM_ART = {
  tchair(p) {
    p.rect(-11, 11, 6, 18, '#a8622f', 3); p.rect(5, 11, 6, 18, '#a8622f', 3);
    p.rect(-31, -9, 62, 10, '#d98b4a', 5); p.circ(-29, -4, 5, '#e9a767'); p.circ(29, -4, 5, '#e9a767');
    p.rect(-13, -29, 26, 34, '#f0a860', 7); p.rect(-16, 3, 32, 11, '#e2572f', 5);
    p.line([-8, -24, 8, -24], '#c97c3c', 1.6); p.eyes(0, -14, 5.5, 2.8); p.blush(0, -8, 8, 2.6); p.line([-3.5, -5, 3.5, -5], INK, 2); p.gloss(-7, -25, 3.4, 1.4);
  },
  pot99(p) {
    p.tube([0, 2, 0, -12], '#3f9c4c', 4);
    p.oval(-13, -13, 8, 14, '#4fb85a', 2.2, -0.55); p.oval(13, -13, 8, 14, '#4fb85a', 2.2, 0.55); p.oval(0, -20, 8, 12, '#83df74', 2.2);
    p.line([0, -28, 0, -11], '#4aa550', 1.4); p.line([-18, -21, -8, -4], '#37904a', 1.4); p.line([18, -21, 8, -4], '#37904a', 1.4);
    p.poly([-19, 6, 19, 6, 14, 29, -14, 29], '#d2693c'); p.rect(-22, 0, 44, 10, '#ea8452', 4);
    p.rect(-14, 13, 28, 8, '#3b1c18', 3, 0); p.rect(-13, 14, 24, 6, '#56f09a', 2, 0); p.text('99%', 0, 17, 8, '#06331c'); p.gloss(-15, 4, 4, 1.6, 0);
  },
  blinkdoor(p) {
    p.rect(-22, -31, 44, 62, '#5b35a8', 5); p.rect(-18, -27, 36, 58, '#8c5fe0', 3); p.rect(-13, -22, 26, 19, '#6d43c2', 3, 1.8); p.rect(-13, 4, 26, 20, '#6d43c2', 3, 1.8);
    p.circ(13, 0, 4, '#ffd84a', 1.8); p.line([-9, -13, -3, -13], '#fff', 2.4); p.line([3, -13, 9, -13], '#fff', 2.4); p.grin(0, 10, 5);
    p.alpha(0.75, () => { p.flat(c => c.rect(-26, -6, 14, 4), '#22e6ff'); p.flat(c => c.rect(10, 18, 16, 4), '#ff2f9a'); p.flat(c => c.rect(12, -24, 12, 3), '#22e6ff'); });
  },
  bufsnail(p) {
    p.path(c => { c.moveTo(-30, 26); c.quadraticCurveTo(-30, 14, -16, 14); c.lineTo(12, 14); c.quadraticCurveTo(14, 0, 24, 2); c.quadraticCurveTo(33, 8, 27, 20); c.quadraticCurveTo(25, 27, 14, 27); c.closePath(); }, '#ffcf8f');
    p.tube([18, 4, 15, -8], '#ffcf8f', 2.6); p.tube([25, 4, 27, -8], '#ffcf8f', 2.6); p.eye(15, -10, 4.6, 1); p.eye(27, -10, 4.6, 1); p.smile(23, 12, 3.6); p.blush(21, 15, 5, 2);
    p.circ(-7, -3, 22, '#8a6cff'); p.circ(-7, -3, 15, '#6a4ae6', 1.6);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - 1; p.alpha((i + 2) / 9, () => p.circ(-7 + Math.cos(a) * 9.5, -3 + Math.sin(a) * 9.5, 2.8, '#ffffff', 0)); }
    p.gloss(-16, -16, 6, 3);
  },
  upfan(p) {
    p.rect(-18, -32, 36, 8, '#8d9ab5', 4); p.rect(-4, -25, 8, 18, '#73809c', 3); p.circ(0, 8, 23, '#e9f6ff');
    for (let i = 0; i < 3; i++) p.move(0, 8, () => p.oval(0, -10, 6, 10, '#3fa4f0', 1.8, 0.35), i * TAU / 3 + 0.3);
    p.c.globalAlpha = 0.5; for (let i = 0; i < 12; i++) p.line([0, 8, Math.cos(i * TAU / 12) * 21, 8 + Math.sin(i * TAU / 12) * 21], '#7fa7c8', 1); p.c.globalAlpha = 1;
    p.circ(0, 8, 8, '#ffffff', 1.8); p.eyes(0, 7, 3, 1.5); p.smile(0, 9, 2); p.gloss(-11, -5, 5, 2.4);
  },
  cactus(p) {
    p.rect(-29, -9, 19, 12, '#3f9c5e', 6); p.rect(11, -15, 19, 12, '#3f9c5e', 6); p.rect(-29, -18, 11, 18, '#4bb06c', 5); p.rect(19, -24, 11, 19, '#4bb06c', 5);
    p.rect(-12, -30, 24, 17, '#62cd84', 10); p.rect(-8, -10, 24, 18, '#56c078', 4); p.rect(-13, 11, 24, 19, '#4cb06c', 5);
    for (const [x, y] of [[-6, -26], [6, -22], [0, 2], [10, -5], [-7, 17], [4, 24]]) p.line([x, y, x + 2, y - 3], '#e9ffd9', 1.5);
    p.eyes(0, -20, 5, 2.4); p.blush(0, -16, 8, 2); p.grin(4, -4, 3.6); p.circ(5, -31, 4, '#ff6fa8', 1.6); p.circ(5, -31, 1.6, '#ffe14a', 0);
  },
  clock0(p) {
    p.tube([-12, 22, -18, 30], '#a53b2c', 4); p.tube([12, 22, 18, 30], '#a53b2c', 4); p.circ(-17, -22, 8, '#ffb03a'); p.circ(17, -22, 8, '#ffb03a'); p.rect(-3, -33, 6, 8, '#a53b2c', 2);
    p.circ(0, 0, 26, '#ef5a3c'); p.circ(0, 0, 20, '#fff6e0', 2);
    for (let i = 0; i < 12; i++) p.line([Math.cos(i * TAU / 12) * 15, Math.sin(i * TAU / 12) * 15, Math.cos(i * TAU / 12) * 17.5, Math.sin(i * TAU / 12) * 17.5], '#a08a70', i % 3 ? 1.2 : 2.2);
    p.line([0, 0, 0, -12], INK, 3); p.line([0, 0, 8, -4], INK, 3); p.circ(0, 0, 2.6, '#ef5a3c', 1.2); p.rect(-12, 5, 24, 9, '#2a1a1a', 2, 0); p.text('0 FPS', 0, 9.8, 7, '#ff5a4a'); p.gloss(-15, -15, 5, 2.4);
  },
  laglizard(p) {
    for (const [dx, a] of [[-14, 0.25], [-7, 0.5], [0, 1]]) p.alpha(a, () => p.move(dx, 0, () => {
      p.path(c => { c.moveTo(-8, 2); c.quadraticCurveTo(-26, 4, -20, 22); c.quadraticCurveTo(-18, 12, -4, 14); c.closePath(); }, '#36a052');
      p.tube([-4, 14, -8, 25], '#36a052', 4); p.tube([10, 14, 14, 25], '#36a052', 4); p.oval(2, 7, 17, 11, '#5fd06e'); p.oval(3, 11, 11, 5, '#d8f7a8', 0);
      for (const x of [-8, -1, 6]) p.poly([x - 3, -2, x, -9, x + 3, -2], '#ffb03a', 1.4);
      p.oval(16, -8, 14, 11, '#6fdc78'); p.eye(19, -12, 5, 1); p.line([22, -3, 29, -4], INK, 1.8); p.line([29, -4, 34, -8], '#ff5a7a', 2);
    }));
    p.gloss(9, -15, 4, 2);
  },
  gridtree(p) {
    p.rect(-6, 6, 12, 24, '#9a6440', 4); p.line([-2, 12, -2, 24], '#6f4429', 1.5);
    const blob = c => { for (const [x, y, r] of [[-12, -4, 15], [12, -4, 15], [0, -15, 17]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
    p.flat(c => { for (const [x, y, r] of [[-12, -4, 17], [12, -4, 17], [0, -15, 19]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }, '#7a1f66');
    p.clip(blob, () => p.checker(-28, -34, 56, 48, 7, '#ff8fe0', '#ffd9f4'));
    p.eyes(0, -8, 7, 3); p.blush(0, -2, 11, 3); p.smile(0, -4, 4); p.gloss(-9, -24, 6, 3);
  },
  mushroom(p) {
    p.alpha(0.82, () => { p.path(c => { c.moveTo(-9, 2); c.quadraticCurveTo(-13, 28, -10, 28); c.lineTo(10, 28); c.quadraticCurveTo(13, 28, 9, 2); c.closePath(); }, '#eefaff'); p.path(c => { c.moveTo(-29, 5); c.quadraticCurveTo(-27, -27, 0, -28); c.quadraticCurveTo(27, -27, 29, 5); c.quadraticCurveTo(0, 12, -29, 5); c.closePath(); }, '#86dcff', 2.4, [-29, -28, 58, 38]); });
    p.alpha(0.9, () => { p.circ(-13, -9, 5, '#ffffff', 1.2); p.circ(8, -16, 6, '#ffffff', 1.2); p.circ(17, -3, 3.6, '#ffffff', 1.2); });
    p.c.setLineDash([3, 5]); p.line([-29, 5, -20, -20, 0, -28], '#ffffff', 1.6); p.c.setLineDash([]); p.eyes(0, 15, 4.4, 2.4); p.smile(0, 18, 2.6); p.blush(0, 19, 7, 2); p.gloss(-17, -17, 5, 2.4, -0.7, 0.8);
  },
  nocat(p) {
    const body = c => { c.moveTo(-25, 20); c.quadraticCurveTo(-25, 28, -16, 28); c.lineTo(16, 28); c.quadraticCurveTo(25, 28, 25, 20); c.lineTo(25, -30); c.lineTo(11, -17); c.lineTo(-11, -17); c.lineTo(-25, -30); c.closePath(); };
    p.clip(body, () => p.checker(-26, -32, 52, 62, 6, '#ff3fd2', '#2a1236')); p.path(body, null, 2.6);
    p.poly([-21, -22, -14, -16, -21, -12], '#ffb3ee', 0); p.poly([21, -22, 14, -16, 21, -12], '#ffb3ee', 0);
    p.eye(-10, -2, 7.4, 1, '#f4ff8a'); p.eye(10, -2, 7.4, -1, '#f4ff8a'); p.poly([-3, 8, 3, 8, 0, 12], '#ffd1f2', 1.2); p.smile(-3, 12, 3); p.smile(3, 12, 3);
    for (const s of [-1, 1]) { p.line([s * 13, 9, s * 27, 6], '#fff', 1.5); p.line([s * 13, 13, s * 27, 14], '#fff', 1.5); }
  },
  wiredeer(p) {
    const w = pts => { p.line(pts, '#0a2b35', 6.4); p.line(pts, '#2fe0bd', 3); p.line(pts, '#d9fff5', 1); };
    w([-19, -4, 13, -5, 18, 11, -18, 12, -19, -4, 18, 11]); w([13, -5, -18, 12]); w([-16, 12, -19, 30]); w([-7, 12, -5, 30]); w([8, 11, 7, 30]); w([16, 11, 19, 30]); w([-19, -4, -25, -10]);
    w([13, -5, 13, -19, 28, -12, 13, -5]); w([13, -19, 7, -32]); w([10, -26, 1, -27]); w([17, -17, 23, -32]); w([20, -25, 30, -26]);
    for (const [x, y] of [[-19, -4], [13, -5], [18, 11], [-18, 12], [13, -19], [28, -12]]) p.circ(x, y, 2.8, '#ff5fae', 1.2); p.circ(19, -13, 2, '#ffffff', 1);
  },
  bluesnow(p) {
    p.tube([-15, 8, -29, -3], '#6b4b3a', 3); p.tube([15, 8, 29, -3], '#6b4b3a', 3); p.circ(0, 14, 18, '#2a66e0'); p.circ(0, -13, 15, '#4a90ff');
    p.rect(-14, -31, 28, 7, '#233a7a', 3); p.rect(-9, -38, 18, 10, '#233a7a', 3); p.rect(-9, -31, 18, 3, '#ffd23f', 1, 0);
    p.text(':(', 0, -13, 17, '#fff'); p.rect(-15, -1, 30, 6, '#ff5a6a', 3, 1.8); p.alpha(0.85, () => { for (const [y, w] of [[9, 20], [14, 14], [19, 17]]) p.rect(-10, y, w, 2.6, '#dbe9ff', 1, 0); }); p.gloss(-8, -21, 4, 2);
  },
  icecursor(p) {
    p.poly([-17, -31, -17, 21, -5, 11, 4, 30, 14, 25, 5, 8, 22, 6], '#9fe6ff', 2.8); p.poly([-13, -22, -13, 12, -5, 5, -1, -8], '#e9fbff', 0); p.poly([-1, -8, 12, 4, 2, 3], '#6cc8f0', 0);
    p.line([-9, -13, -9, 2], '#fff', 2.6); p.eyes(-4, -2, 4.6, 2.2); p.smile(-4, 2, 2.6); for (const [x, y] of [[-17, 21], [4, 30], [22, 6]]) p.poly([x - 3, y - 1, x + 3, y - 1, x, y + 7], '#d9f6ff', 1.4);
  },
  dupduck(p) {
    for (const [x, y, s, a] of [[-15, -10, 0.66, 0.42], [15, -9, 0.72, 0.7], [0, 8, 1, 1]]) p.alpha(a, () => p.move(x, y, () => {
      p.path(c => { c.moveTo(-22, 2); c.quadraticCurveTo(-25, 20, -2, 20); c.quadraticCurveTo(20, 20, 19, 5); c.quadraticCurveTo(8, -2, -8, 3); c.quadraticCurveTo(-16, 6, -22, 2); c.closePath(); }, '#ffdf3a', 2.4, [-24, 0, 46, 22]);
      p.oval(-4, 10, 10, 6, '#f6c020', 1.8, -0.2); p.circ(8, -8, 12, '#ffe65a'); p.path(c => { c.moveTo(17, -10); c.quadraticCurveTo(29, -11, 29, -5); c.quadraticCurveTo(22, -1, 16, -3); c.closePath(); }, '#ff8b2e', 2, [16, -11, 13, 10]);
      p.eyes(10, -11, 4, 2.4); p.blush(9, -5, 7, 2); p.gloss(3, -15, 4, 2);
    }, 0, s));
  },
  mirrorpeng(p) {
    const half = (s, a, b) => p.clip(c => c.rect(s < 0 ? -34 : 0, -36, 34, 72), () => { p.oval(s * 20, 6, 6, 14, a, 2, s * -0.35); p.oval(0, 0, 21, 29, a); p.oval(0, 7, 14, 20, b, 1.6); p.circ(s * 7, -13, 7, b, 0); p.eye(s * 8, -13, 5.4, -s * 0.8, s < 0 ? '#fff' : '#9fe6ff'); });
    p.oval(-9, 29, 8, 3.6, '#ffa52e', 1.8); p.oval(9, 29, 8, 3.6, '#48b4ff', 1.8); half(-1, '#2b3657', '#ffffff'); half(1, '#dbe8ff', '#2b3657');
    p.line([0, -29, 0, 28], '#ff4fa3', 1.6); p.poly([-5, -6, 5, -6, 0, 3], '#ffb02e', 1.8); p.gloss(-10, -22, 4, 2);
  },
  meltmouse(p) {
    p.path(c => { c.moveTo(0, -22); c.bezierCurveTo(2, -34, 16, -30, 18, -34); }, null, 2.6); p.oval(0, 25, 28, 7, '#9aa3b8', 2.2);
    p.path(c => { c.moveTo(-19, -4); c.quadraticCurveTo(-18, -24, 0, -24); c.quadraticCurveTo(18, -24, 19, -4); c.lineTo(18, 12); c.quadraticCurveTo(18, 22, 13, 22); c.quadraticCurveTo(10, 16, 7, 22); c.quadraticCurveTo(2, 30, -2, 22); c.quadraticCurveTo(-6, 14, -9, 22); c.quadraticCurveTo(-18, 28, -18, 12); c.closePath(); }, '#d3d9e6', 2.4, [-19, -24, 38, 48]);
    p.line([-19, -4, 19, -4], '#4a5068', 1.8); p.line([0, -24, 0, -4], '#4a5068', 1.8); p.rect(-3, -19, 6, 11, '#ff6a4a', 3, 1.6); p.eyes(0, 5, 7, 3); p.smile(0, 9, 3); p.blush(0, 10, 11, 2.4); p.gloss(-11, -15, 4, 2);
  },
  firefolder(p) {
    p.path(c => { c.moveTo(-23, 0); c.quadraticCurveTo(-30, -16, -19, -32); c.quadraticCurveTo(-16, -20, -9, -18); c.quadraticCurveTo(-8, -28, 1, -36); c.quadraticCurveTo(2, -24, 9, -18); c.quadraticCurveTo(14, -22, 18, -31); c.quadraticCurveTo(29, -14, 23, 0); c.closePath(); }, '#ff5a22', 2.4, [-26, -36, 52, 36]);
    p.flat(c => { c.moveTo(-14, 0); c.quadraticCurveTo(-18, -12, -10, -18); c.quadraticCurveTo(-4, -10, 0, -22); c.quadraticCurveTo(6, -10, 12, -16); c.quadraticCurveTo(18, -8, 14, 0); c.closePath(); }, '#ffd23f');
    p.rect(-28, -8, 24, 14, '#d99a22', 4); p.rect(-28, -1, 56, 30, '#ffc83a', 5); p.eyes(0, 11, 9, 3.2); p.grin(0, 16, 5); p.blush(0, 17, 15, 3); p.gloss(-19, 4, 5, 2, 0);
  },
  toaster(p) {
    p.rect(-19, -31, 15, 24, '#e6ac62', 6); p.rect(-16, -28, 9, 18, '#f7d092', 4, 0); p.rect(4, -27, 15, 22, '#b9793c', 6); p.rect(7, -24, 9, 16, '#d99a56', 4, 0);
    p.rect(27, -3, 7, 12, '#3c4258', 2, 1.8); p.rect(-29, -9, 58, 35, '#f2503f', 11); p.rect(-24, 22, 10, 7, '#3c4258', 3, 1.8); p.rect(14, 22, 10, 7, '#3c4258', 3, 1.8); p.rect(-23, -11, 46, 5, '#5a1a1a', 2, 0);
    p.eye(-15, 6, 5, 0.8); p.eye(15, 6, 5, -0.8); p.poly([3, -4, -8, 9, -1, 9, -4, 20, 8, 5, 1, 5], '#ffe14a', 1.8); p.gloss(-20, -2, 6, 2, -0.1);
  },
  cablesnake(p) {
    p.tube([-27, 22, -12, 27, 6, 23, 8, 10, -8, 5, -15, -6, -4, -14, 9, -14], '#f2503f', 9); p.rect(7, -26, 20, 23, '#4a5472', 6); p.rect(26, -21, 8, 4, '#ffd23f', 1, 1.6); p.rect(26, -11, 8, 4, '#ffd23f', 1, 1.6);
    p.eye(15, -18, 4.4, 1); p.eye(15, -9, 4.4, 1); p.poly([-24, 0, -32, 12, -27, 12, -32, 24, -20, 9, -25, 9], '#ffe14a', 1.6); p.poly([24, 8, 18, 17, 22, 17, 18, 26, 28, 14, 24, 14], '#ffe14a', 1.6); p.gloss(11, -22, 3, 1.4);
  },
  cube(p) {
    p.poly([0, -30, 27, -15, 0, 0, -27, -15], '#a797ff'); p.poly([-27, -15, 0, 0, 0, 31, -27, 15], '#5c46d8'); p.alpha(0.16, () => p.poly([27, -15, 27, 15, 0, 31, 0, 0], '#8f7dff', 0));
    p.c.setLineDash([5, 5]); p.line([27, -15, 27, 15, 0, 31], '#d9d1ff', 2.4); p.c.setLineDash([]); p.eye(-18, 1, 4.4, 1); p.eye(-8, 6, 4.4, 1); p.line([-17, 12, -9, 17], INK, 2);
    for (const [x, y, s] of [[12, 4, 6], [19, 12, 4], [9, 17, 5], [21, -4, 3.4]]) p.alpha(0.8, () => p.rect(x, y, s, s, '#48ffd2', 0, 0));
  },
  halfshade(p) {
    const shape = c => { c.moveTo(0, -31); c.bezierCurveTo(-22, -31, -22, -6, -15, -2); c.bezierCurveTo(-28, 4, -24, 20, -24, 30); c.lineTo(-12, 24); c.lineTo(0, 30); };
    p.path(c => { shape(c); c.closePath(); }, '#4a3d80', 2.4, [-26, -31, 26, 62]); p.move(0, 0, () => { p.c.setLineDash([4, 5]); p.path(shape, null, 2.4); p.c.setLineDash([]); p.alpha(0.18, () => p.path(shape, '#8f7dff', 0)); }, 0, -1, 1);
    p.eye(-8, -13, 5.4, 1); p.circ(8, -13, 4, '#48ffd2', 0); p.line([-10, -2, 0, 0], '#d9d1ff', 2); p.alpha(0.7, () => { p.rect(12, 2, 4, 4, '#48ffd2', 0, 0); p.rect(18, 12, 3, 3, '#ff5fae', 0, 0); });
  },
  nullstar(p) {
    const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 31, a = i * Math.PI / 5 - Math.PI / 2; pts.push(Math.cos(a) * r, Math.sin(a) * r); }
    p.poly(pts, '#3df0c4', 2.6); for (let i = 0; i < 20; i += 4) p.poly([0, 0, pts[i], pts[i + 1], pts[i + 2], pts[i + 3]], '#a8fff0', 0);
    p.rect(-17, -5, 34, 15, '#0d3a44', 4, 1.8); p.text('null', 0, 3, 12, '#48ffd2'); p.eyes(0, -11, 5, 2.4); p.tube([17, 17, 26, 26], '#ff4fa3', 3); p.poly([33, 33, 20, 29, 29, 20], '#ff4fa3', 1.8);
  },
  loopwhale(p) {
    p.path(c => { c.moveTo(16, 10); c.quadraticCurveTo(24, 0, 22, -12); c.quadraticCurveTo(28, -10, 29, -3); c.quadraticCurveTo(32, -8, 35, -5); c.quadraticCurveTo(34, 12, 18, 18); c.closePath(); }, '#6250e8', 2.4, [16, -12, 20, 30]);
    p.oval(-5, 8, 26, 20, '#8a78ff'); p.path(c => { c.moveTo(-29, 12); c.quadraticCurveTo(-6, 22, 17, 13); c.quadraticCurveTo(8, 28, -6, 28); c.quadraticCurveTo(-24, 27, -29, 12); c.closePath(); }, '#ece6ff', 1.6, [-29, 10, 46, 18]);
    p.oval(2, 22, 9, 5, '#6250e8', 2, 0.5); p.eye(-18, 4, 5, -1); p.smile(-20, 12, 4); p.blush(-15, 11, 3, 2.4); p.text('∞', 4, 5, 20, '#48ffd2');
    p.c.lineWidth = 4.6; p.c.strokeStyle = '#1c4c66'; for (const k of [0, 1]) { p.c.beginPath(); p.c.ellipse(-12, -20, 7, 5, 0, 0, TAU); p.c.ellipse(2, -20, 7, 5, 0, 0, TAU); p.c.stroke(); p.c.lineWidth = 2.2; p.c.strokeStyle = '#9ff0ff'; } p.gloss(-14, -5, 6, 2.6);
  },
};
// 가만히 있을 때의 움직임: [dx, dy, 회전, sx, sy, 투명도]
const MOTION = {
  breathe: t => { const k = Math.sin(t * 2.6) * 0.04; return [0, 0, 0, 1 + k, 1 - k, 1]; },
  hop: t => { const h = Math.abs(Math.sin(t * 3)), k = h < 0.25 ? (0.25 - h) * 0.4 : 0; return [0, -h * 9, 0, 1 + k, 1 - k, 1]; },
  hover: t => [0, -5 + Math.sin(t * 2) * 5, Math.sin(t * 1.4) * 0.06, 1, 1, 1],
  wobble: t => [0, 0, Math.sin(t * 3) * 0.12, 1, 1, 1],
  blink: t => [0, 0, 0, 1, 1, Math.sin(t * 2.2) > 0.8 ? 0.25 : 1],
  ring: t => [Math.sin(t * 40) * (Math.sin(t * 1.7) > 0.5 ? 1.6 : 0), 0, Math.sin(t * 40) * (Math.sin(t * 1.7) > 0.5 ? 0.06 : 0), 1, 1, 1],
  lag: t => { const s = Math.floor(t * 2.5) % 4; return [[0, 6, -4, 0][s], [0, -3, 2, 0][s], 0, 1, 1, 1]; },
  flip: t => [0, 0, 0, Math.cos(t * 1.6) > 0 ? 1 : -1, 1, 1],
  spin: t => [0, Math.sin(t * 2) * 3, t * 0.8, 1, 1, 1],
  melt: t => { const k = (Math.sin(t * 1.8) + 1) * 0.05; return [0, k * 22, 0, 1 + k, 1 - k, 1]; },
};
const ITEM_MOTION = {
  tchair: 'breathe', pot99: 'wobble', blinkdoor: 'blink', bufsnail: 'breathe', upfan: 'wobble', cactus: 'lag', clock0: 'ring', laglizard: 'lag',
  gridtree: 'wobble', mushroom: 'breathe', nocat: 'breathe', wiredeer: 'hop', bluesnow: 'wobble', icecursor: 'hover', dupduck: 'hop', mirrorpeng: 'flip',
  meltmouse: 'melt', firefolder: 'breathe', toaster: 'ring', cablesnake: 'wobble', cube: 'hover', halfshade: 'blink', nullstar: 'wobble', loopwhale: 'hover',
};

// ---------- 스프라이트: 형태 → 명암 → 가장자리 빛 → 외곽선 ----------
const SPR = 256, SPR_UNIT = 3.1;
function layer(w, h, draw) { const k = document.createElement('canvas'); k.width = w; k.height = h; draw(k.getContext('2d', { willReadFrequently: true }), k); return k; }
function silhouette(src, color) { return layer(src.width, src.height, c => { c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, src.width, src.height); }); }
function finish(src, outline = 5) {
  const w = src.width, h = src.height, rim = (color, dx, dy) => layer(w, h, (c) => { c.drawImage(silhouette(src, color), 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(src, dx, dy); });
  const body = layer(w, h, c => {
    c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(w * 0.2, h * 0.1, w * 0.75, h * 0.92);
    g.addColorStop(0, '#ffffff3a'); g.addColorStop(0.45, '#ffffff00'); g.addColorStop(1, '#2208503a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.55; c.drawImage(rim('#ffffff', 5, 6), 0, 0); c.globalAlpha = 0.22; c.drawImage(rim('#1a0440', -6, -7), 0, 0);
  });
  return layer(w, h, c => {
    const ink = silhouette(src, '#150d28');
    for (let i = 0; i < 20; i++) c.drawImage(ink, Math.cos(i * TAU / 20) * outline, Math.sin(i * TAU / 20) * outline);
    c.drawImage(body, 0, 0);
  });
}
const spriteCache = {};
function sprite(id, kind = 'main') {
  const key = id + '/' + kind;
  if (spriteCache[key]) return spriteCache[key];
  let out;
  if (kind === 'main') { out = finish(layer(SPR, SPR, c => { c.translate(SPR / 2, SPR / 2); c.scale(SPR_UNIT, SPR_UNIT); ITEM_ART[id](mkPen(c)); })); if (typeof ECLIPSE_BASE !== 'undefined' && ECLIPSE_BASE[id]) out = eclipseSprite(out); }
  else if (kind === 'ecl') out = eclipseSprite(sprite(id));   // 업데이트 5: 이클립스 변이 (행성 모습)
  else if (kind === 'gold') out = layer(SPR, SPR, c => {
    const m = sprite(id);
    c.drawImage(m, 0, 0); c.globalCompositeOperation = 'color'; c.fillStyle = '#ffbe0a'; c.fillRect(0, 0, SPR, SPR);
    c.globalCompositeOperation = 'overlay'; const g = c.createLinearGradient(0, 0, SPR, SPR); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd24a'); g.addColorStop(0.55, '#fffbe6'); g.addColorStop(1, '#a86400'); c.fillStyle = g; c.fillRect(0, 0, SPR, SPR);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0);
  });
  else out = silhouette(sprite(id), { cyan: '#22e6ff', pink: '#ff2f9a', dark: '#262a4e', white: '#ffffff' }[kind]);
  return (spriteCache[key] = out);
}
const urlCache = {};
function spriteURL(id, kind = 'main', size = 128) { const key = id + kind + size; return urlCache[key] || (urlCache[key] = layer(size, size, c => { c.imageSmoothingQuality = 'high'; c.drawImage(sprite(id, kind), 0, 0, size, size); }).toDataURL()); }

const glowCache = {};
function glow(c, x, y, r, color, a = 1, ry = r) {
  const g = glowCache[color] || (glowCache[color] = layer(128, 128, k => { const q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, color); q.addColorStop(0.35, color + '88'); q.addColorStop(1, color + '00'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); }));
  const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(g, x - r, y - ry, r * 2, ry * 2); c.globalAlpha = o;
}
function shadow(c, x, y, r, a = 0.5) { glow(c, x, y, r * 1.35, '#0a0420', a, r * 0.5); }

// size는 화면에 보일 칸 크기 (그림은 그 안에 약 85%). gold: true(황금) / 'ecl'(이클립스 변이 모습) / false
// 캐릭터 그림 종류: 황금이 먼저, 아니면 이클립스 변이면 행성 모습
const lookOf = it => (it.gold ? true : it.traits && it.traits.includes('eclipse') ? 'ecl' : false);
function drawItem(c, id, gold, x, y, size, t, seed = 0) {
  const m = MOTION[ITEM_MOTION[id] || 'breathe'](t + seed * 1.7), k = size / SPR, main = sprite(id, gold === 'ecl' ? 'ecl' : gold ? 'gold' : 'main');
  c.save();
  c.translate(x + m[0], y + m[1] + size * 0.36); c.scale(m[3], m[4]); c.translate(0, -size * 0.36); c.rotate(m[2]); c.scale(k, k); c.globalAlpha *= m[5];
  if (Math.sin(t * 2.3 + seed * 7) > 0.93) { const a = c.globalAlpha; c.globalAlpha = a * 0.65; c.drawImage(sprite(id, 'cyan'), -SPR / 2 - 14, -SPR / 2); c.drawImage(sprite(id, 'pink'), -SPR / 2 + 14, -SPR / 2); c.globalAlpha = a; }
  c.drawImage(main, -SPR / 2, -SPR / 2);
  c.restore();
  if (gold === true) for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3 + seed * 0.13) % 1, a = i * 2.4 + seed, s = Math.sin(f * Math.PI) * 5; star(c, x + Math.cos(a) * size * 0.32, y + Math.sin(a) * size * 0.3 - f * 10, s, '#fff7c0'); }
}
function star(c, x, y, s, color) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.3 : s, a = i * Math.PI / 4; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }

// 등급 오라 (물건 뒤)
function drawAura(c, rarity, x, y, t) {
  const col = RARITY[rarity].color, n = RARITY[rarity].order;
  if (n === 0) return;
  glow(c, x, y + 6, 40 + n * 5, col, 0.28 + Math.sin(t * 3) * 0.06);
  if (n >= 3) {
    const g = c.createLinearGradient(0, y - 130, 0, y + 24); g.addColorStop(0, col + '00'); g.addColorStop(1, col + '88'); c.fillStyle = g;
    const w = 20 + Math.sin(t * 4) * 3; c.beginPath(); c.moveTo(x - w * 1.3, y - 130); c.lineTo(x + w * 1.3, y - 130); c.lineTo(x + w, y + 24); c.lineTo(x - w, y + 24); c.fill();
  }
  if (n >= 2) { c.save(); c.translate(x, y + 25); c.scale(1, 0.4); c.rotate(t * 0.9); c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([14, 9]); c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.stroke(); c.restore(); }
  if (n >= 3) for (let i = 0; i < 5; i++) { const f = (t * 0.6 + i / 5) % 1; star(c, x + Math.sin(i * 2.6 + t) * 26, y + 22 - f * 90, Math.sin(f * Math.PI) * 5, '#ffffff'); }
  if (n === 4) for (let i = 0; i < 8; i++) { const a = t * 1.1 + i * TAU / 8; glow(c, x + Math.cos(a) * 44, y + 4 + Math.sin(a) * 22, 12, ['#ff5a4a', '#ffd23f', '#48ffd2', '#8f7dff'][i % 4], 0.8); }
  if (n === 5) for (let i = 0; i < 4; i++) { const s = Math.floor(t * 8 + i * 13) * 12.9; c.globalAlpha = 0.6; c.fillStyle = i % 2 ? '#22e6ff' : '#ff2f9a'; c.fillRect(x - 38 + (Math.sin(s) * 0.5 + 0.5) * 50, y - 36 + (Math.sin(s * 1.7) * 0.5 + 0.5) * 60, 26, 4); c.globalAlpha = 1; }
}

// ---------- 플레이어 (어드민 로봇) ----------
function drawPlayerArt(p, o) {
  const { t, dir, face, moving, walk, stunned, carrying, boost } = o;
  const s = moving ? Math.sin(walk) : 0, bob = moving ? Math.abs(Math.cos(walk)) * 3 : Math.sin(t * 2.4) * 1.1;
  const c = p.c;
  c.save();
  if (dir === 'side' && face < 0) c.scale(-1, 1);
  if (dir === 'side' && moving) c.rotate(0.07);
  // 다리
  const leg = (x, k) => { p.rect(x - 5, 16 - Math.max(0, k) * 5, 10, 12, '#39406a', 4, 2.2); p.rect(x - 7, 24 - Math.max(0, k) * 6, 14, 8, '#ff4fa3', 4, 2.2); };
  if (dir === 'side') { leg(-2 - s * 7, -s); leg(2 + s * 7, s); } else { leg(-8, s); leg(8, -s); }
  c.translate(0, -bob);
  // 팔
  const arm = (x, k) => carrying ? (p.tube([x, 4, x * 1.2, -20], '#39406a', 7), p.circ(x * 1.2, -24, 5.4, '#f3f5ff', 2)) : (p.tube([x, 4, x * 1.15, 14 + k * 4], '#39406a', 7), p.circ(x * 1.15, 17 + k * 4, 5.2, '#f3f5ff', 2));
  if (dir === 'side') arm(4, s); else { arm(-17, -s); arm(17, s); }
  // 몸
  if (dir === 'up') { p.rect(-15, -2, 30, 23, '#39406a', 10); p.rect(-10, 1, 20, 16, '#ff4fa3', 5, 2); p.rect(-6, 5, 5, 8, '#ffd1e6', 2, 0); p.rect(1, 5, 5, 8, '#ffd1e6', 2, 0); }
  else { p.rect(-15, -2, 30, 23, '#39406a', 10); p.circ(dir === 'side' ? 6 : 0, 10, 6, '#1a2040', 1.8); p.text('>_', dir === 'side' ? 6 : 0, 10.5, 7, '#48ffd2'); }
  // 안테나
  p.tube([0, -30, 0, -39], '#39406a', 2.6); glow(c, 0, -42, 12, boost ? '#ffe14a' : '#ff4fa3', 0.5 + Math.sin(t * 5) * 0.2); p.circ(0, -42, 4.4, boost ? '#ffe14a' : '#ff4fa3', 1.8);
  // 머리
  p.circ(-20, -17, 5, '#ff4fa3', 2); p.circ(20, -17, 5, '#ff4fa3', 2);
  p.path(k => k.roundRect(-21, -33, 42, 34, 15), '#f5f7ff', 2.6, [-21, -33, 42, 34]);
  if (dir !== 'up') {
    const x = dir === 'side' ? 5 : 0;
    p.path(k => k.roundRect(-15 + x, -27, 30 + (dir === 'side' ? 0 : 0), 22, 9), '#141a38', 2, [-15, -27, 30, 22]);
    const e = '#48ffd2', blink = Math.sin(t * 1.3) > 0.985;
    if (stunned) { for (const q of [-1, 1]) { p.line([x + q * 7 - 3, -20, x + q * 7 + 3, -14], '#ff6a8a', 2.4); p.line([x + q * 7 + 3, -20, x + q * 7 - 3, -14], '#ff6a8a', 2.4); } }
    else for (const q of [-1, 1]) { glow(c, x + q * 6.5, -18, 8, e, 0.5); p.flat(k => k.roundRect(x + q * 6.5 - 2.6, blink ? -17 : -22, 5.2, blink ? 2 : 9, 2.4), e); }
    if (!stunned) { c.beginPath(); c.arc(x, -12, 3, 0.2, Math.PI - 0.2); c.lineWidth = 1.8; c.strokeStyle = e; c.stroke(); }
    p.gloss(-7 + x, -23, 5, 1.8, -0.2, 0.28);
  } else { p.rect(-10, -24, 20, 14, '#cfd6ee', 5, 1.8); for (const y of [-21, -17, -13]) p.line([-6, y, 6, y], '#8992b8', 1.8); }
  p.gloss(-13, -30, 5, 1.6, -0.3, 0.8);
  if (stunned) for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; star(c, Math.cos(a) * 24, -40 + Math.sin(a) * 6, 5, '#ffe14a'); }
  c.restore();
}

// ---------- 주인 7종 ----------
// mood: sleep | alert | chase | rage | walk
function ownerFace(p, x, y, gap, r, mood, t) {
  if (mood === 'sleep') { for (const s of [-1, 1]) { p.c.beginPath(); p.c.arc(x + s * gap, y - 1, r * 0.85, 0.25, Math.PI - 0.25); p.c.lineWidth = 2.2; p.c.strokeStyle = INK; p.c.stroke(); } return; }
  const R0 = mood === 'alert' ? r * 1.35 : r, angry = mood === 'chase' || mood === 'rage';
  for (const s of [-1, 1]) {
    if (mood === 'rage') glow(p.c, x + s * gap, y, r * 2.6, '#ff2a3c', 0.8);
    p.eye(x + s * gap, y, R0, mood === 'alert' ? 0 : s * -0.6, mood === 'rage' ? '#ffb0a0' : '#fff');
    if (angry) p.line([x + s * (gap - r * 1.3), y - r * 0.6, x + s * (gap + r * 1.2), y - r * 1.7], INK, 3);
  }
}
function mouth(p, x, y, mood) {
  if (mood === 'sleep') { p.oval(x, y, 2.6, 3.2, '#5c1636', 1.2); return; }
  if (mood === 'alert') { p.oval(x, y + 1, 4, 5.5, '#5c1636', 1.6); return; }
  if (mood === 'walk') { p.line([x - 4, y, x + 4, y], INK, 2); return; }
  p.rect(x - 8, y - 3, 16, 7, '#5c1636', 3, 1.8); p.flat(c => { c.rect(x - 7, y - 2.4, 14, 2.6); }, '#fff');
}
const OWNER_ART = [
  { // 로딩 할배
    blanket: '#4f78d8', pillow: '#fdf6e6', frame: '#9a6b42',
    body(p, s, mood) { p.rect(-13 - s * 2, 18 - Math.max(0, s) * 5, 11, 16, '#3a3f66', 4); p.rect(2 + s * 2, 18 - Math.max(0, -s) * 5, 11, 16, '#3a3f66', 4); p.tube([-17, 2, -25, 12 + s * 6], '#4f78d8', 8); p.tube([17, 2, 25, 12 - s * 6], '#4f78d8', 8); p.circ(-26, 15 + s * 6, 5, '#ffd9b5', 2); p.circ(26, 15 - s * 6, 5, '#ffd9b5', 2); p.rect(-19, -6, 38, 30, '#4f78d8', 12); p.line([0, -4, 0, 22], '#2f4f9a', 2); },
    head(p, mood, t) {
      p.circ(0, -22, 21, '#ffd9b5'); p.circ(-21, -20, 5, '#ffc99a', 2); p.circ(21, -20, 5, '#ffc99a', 2);
      p.path(c => { c.moveTo(-18, -17); c.quadraticCurveTo(-22, 6, 0, 12); c.quadraticCurveTo(22, 6, 18, -17); c.quadraticCurveTo(0, -6, -18, -17); c.closePath(); }, '#ffffff', 2.2, [-20, -18, 40, 30]);
      p.oval(-6, -11, 8, 4, '#ffffff', 1.6, 0.25); p.oval(6, -11, 8, 4, '#ffffff', 1.6, -0.25); p.circ(0, -15, 4.4, '#ffb58a', 1.6); ownerFace(p, 0, -24, 8, 4.6, mood, t); mouth(p, 0, -4, mood);
      p.line([-14, -31, -5, -30], '#fff', 4); p.line([14, -31, 5, -30], '#fff', 4);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + Math.floor(t * 8) * TAU / 8; p.alpha((i + 1) / 8, () => p.circ(Math.cos(a) * 9, -53 + Math.sin(a) * 9, 2.6, '#ffffff', 1)); }
    },
  },
  { // 렉 낙타
    blanket: '#d8783a', pillow: '#fff0c8', frame: '#7a5230',
    body(p, s) { for (const [x, k] of [[-15, s], [-5, -s], [8, s], [17, -s]]) p.rect(x - 4, 14 - Math.max(0, k) * 5, 8, 20, '#c08442', 3, 2.2); p.circ(-10, -6, 11, '#c98f4c'); p.circ(10, -6, 11, '#c98f4c'); p.oval(0, 8, 26, 16, '#e0aa62'); p.rect(-12, -6, 24, 14, '#d8483a', 5, 2); p.line([-12, 2, 12, 2], '#ffd23f', 2.4); },
    head(p, mood, t) { p.rect(-8, -24, 16, 28, '#e0aa62', 7); p.circ(-14, -40, 5, '#c98f4c', 2); p.circ(14, -40, 5, '#c98f4c', 2); p.rect(-15, -46, 30, 24, '#e8b670', 11); p.oval(0, -22, 18, 11, '#f4cf94'); p.circ(-5, -24, 1.8, INK, 0); p.circ(5, -24, 1.8, INK, 0); ownerFace(p, 0, -36, 8, 5, mood, t); mouth(p, 0, -17, mood); p.oval(0, -48, 9, 5, '#9a6432', 2); },
  },
  { // 체크무늬 곰
    blanket: '#7a3fb0', pillow: '#ffe3f8', frame: '#4c3324',
    body(p, s) { p.oval(-11, 28 - Math.max(0, s) * 5, 10, 8, '#ff3fd2'); p.oval(11, 28 - Math.max(0, -s) * 5, 10, 8, '#3a1a44'); p.tube([-21, 2, -29, 12 + s * 6], '#3a1a44', 11); p.tube([21, 2, 29, 12 - s * 6], '#ff3fd2', 11); const b = c => c.roundRect(-25, -10, 50, 40, 18); p.clip(b, () => p.checker(-25, -10, 50, 40, 5, '#ff3fd2', '#3a1a44')); p.path(b, null, 2.6); p.oval(0, 13, 14, 12, '#ffe3f8', 2); },
    head(p, mood, t) { p.circ(-20, -41, 9, '#ff3fd2'); p.circ(20, -41, 9, '#3a1a44'); p.circ(-20, -41, 4, '#ffb3ee', 0); p.circ(20, -41, 4, '#ff8fe0', 0); const h = c => c.roundRect(-26, -46, 52, 44, 21); p.clip(h, () => p.checker(-26, -46, 52, 44, 6, '#ff3fd2', '#3a1a44')); p.path(h, null, 2.6); p.oval(0, -17, 17, 13, '#ffe3f8', 2); ownerFace(p, 0, -28, 10, 5.4, mood, t); p.oval(0, -21, 5.4, 3.8, INK, 0); mouth(p, 0, -12, mood); p.gloss(-14, -39, 6, 2.4); },
  },
  { // 미끄럼 경비
    blanket: '#3f8fd8', pillow: '#ffffff', frame: '#5f7fa8',
    body(p, s, mood) { p.rect(-13, 16 - Math.max(0, s) * 4, 10, 14, '#22356e', 4); p.rect(3, 16 - Math.max(0, -s) * 4, 10, 14, '#22356e', 4); p.rect(-19, 28 - Math.max(0, s) * 4, 20, 5, '#dff3ff', 2, 2); p.rect(0, 28 - Math.max(0, -s) * 4, 20, 5, '#dff3ff', 2, 2); p.tube([-17, 2, -27, 8 + s * 8], '#2d4f9a', 8); p.tube([17, 2, 27, 8 - s * 8], '#2d4f9a', 8); p.circ(-28, 11 + s * 8, 5, '#ffd9b5', 2); p.circ(28, 11 - s * 8, 5, '#ffd9b5', 2); p.rect(-18, -6, 36, 27, '#2d4f9a', 9); p.rect(-18, 13, 36, 5, '#1a2650', 0, 1.6); p.rect(-4, 12, 8, 7, '#ffd23f', 2, 1.6); p.poly([8, 0, 14, -3, 14, 4, 11, 8, 8, 4], '#ffd23f', 1.4); },
    head(p, mood, t) { p.circ(0, -22, 19, '#ffd9b5'); p.circ(-19, -20, 4.6, '#ffc99a', 2); p.circ(19, -20, 4.6, '#ffc99a', 2); ownerFace(p, 0, -21, 7.5, 4.8, mood, t); p.oval(0, -14, 3.4, 2.8, '#ffb58a', 1.4); p.path(c => { c.moveTo(-9, -9); c.quadraticCurveTo(0, -14, 9, -9); c.quadraticCurveTo(0, -5, -9, -9); c.closePath(); }, '#5a3a28', 1.6, [-9, -14, 18, 8]); mouth(p, 0, -5, mood); p.rect(-23, -35, 46, 8, '#1a2650', 4); p.path(c => { c.moveTo(-19, -33); c.quadraticCurveTo(-22, -52, 0, -51); c.quadraticCurveTo(22, -52, 19, -33); c.closePath(); }, '#2d4f9a', 2.4, [-20, -52, 40, 20]); p.circ(0, -41, 5, '#ffd23f', 1.6); },
  },
  { // 과열 팬 로봇
    blanket: '#b0402f', pillow: '#5a5f70', frame: '#33262c',
    body(p, s, mood, t) { p.rect(-15, 18 - Math.max(0, s) * 5, 12, 16, '#555f74', 4); p.rect(3, 18 - Math.max(0, -s) * 5, 12, 16, '#555f74', 4); p.tube([-22, 0, -31, 12 + s * 6], '#6d778c', 8); p.tube([22, 0, 31, 12 - s * 6], '#6d778c', 8); p.rect(-24, -10, 48, 34, '#8b95a8', 10); p.circ(0, 7, 15, '#2a1a22', 2.2); if (mood !== 'sleep') glow(p.c, 0, 7, 20, '#ff6a2a', 0.7); for (let i = 0; i < 5; i++) p.move(0, 7, () => p.oval(0, -7.5, 3.8, 6.5, '#ff8a3a', 1.4, 0.4), i * TAU / 5 + (mood === 'sleep' ? 0 : t * 16)); p.circ(0, 7, 3.6, '#ffd23f', 1.4); for (const [x, y] of [[-20, -6], [20, -6], [-20, 20], [20, 20]]) p.circ(x, y, 1.8, '#4a5266', 0); },
    head(p, mood, t) { const hot = mood !== 'sleep' && mood !== 'walk'; p.rect(-5, -14, 10, 7, '#555f74', 2, 2); p.rect(-28, -34, 7, 14, '#6d778c', 3, 2); p.rect(21, -34, 7, 14, '#6d778c', 3, 2); p.path(c => c.roundRect(-22, -44, 44, 32, 9), hot ? '#ff6a4a' : '#a5aec0', 2.4, [-22, -44, 44, 32]); p.rect(-17, -38, 34, 20, '#1c1420', 6, 2); ownerFace(p, 0, -30, 8.5, 4.8, mood, t); if (mood === 'sleep') for (const s of [-1, 1]) p.line([s * 8.5 - 4, -29, s * 8.5 + 4, -29], '#ff8a3a', 2.4); p.line([-7, -21.5, 7, -21.5], hot ? '#ffd23f' : '#ff8a3a', 2.4); p.tube([0, -44, 0, -52], '#6d778c', 3); p.circ(0, -55, 4.4, hot ? '#ff2a3c' : '#7a2a2a', 1.8); if (hot) glow(p.c, 0, -55, 16, '#ff2a3c', 0.6); },
  },
  { // 널 감시자
    blanket: '#3b2a78', pillow: '#8f7dff', frame: '#1c1438',
    body(p, s, mood, t) { p.alpha(0.92, () => p.path(c => { c.moveTo(-20, -10); c.quadraticCurveTo(-31, 18, -26, 34); for (let i = 0; i < 4; i++) { const x = -26 + i * 13; c.quadraticCurveTo(x + 3.2, 24 + Math.sin(t * 6 + i) * 4, x + 6.5, 30); c.quadraticCurveTo(x + 10, 36 + Math.sin(t * 6 + i) * 3, x + 13, 32); } c.quadraticCurveTo(31, 18, 20, -10); c.closePath(); }, '#46338c', 2.4, [-28, -10, 56, 46])); p.rect(-14, 4, 28, 13, '#1c1438', 4, 1.8); p.text('null', 0, 11, 11, '#b9a8ff'); },
    head(p, mood, t) {
      p.path(c => { c.moveTo(-25, -8); c.quadraticCurveTo(-30, -50, 0, -56); c.quadraticCurveTo(30, -50, 25, -8); c.quadraticCurveTo(0, 2, -25, -8); c.closePath(); }, '#5a44ae', 2.4, [-28, -56, 56, 56]); p.oval(0, -25, 19, 18, '#150c2c', 2);
      if (mood === 'sleep') { p.c.beginPath(); p.c.arc(0, -28, 11, 0.3, Math.PI - 0.3); p.c.lineWidth = 3; p.c.strokeStyle = '#cfc2ff'; p.c.stroke(); return; }
      glow(p.c, 0, -25, 30, mood === 'rage' ? '#ff2a3c' : '#ff4fa3', 0.6); p.oval(0, -25, 14, mood === 'alert' ? 14 : 10, mood === 'rage' ? '#ffd0c8' : '#f6f1ff', 2); p.circ(Math.sin(t * 5) * 4, -25, 5.6, '#ff4fa3', 1.6); p.circ(Math.sin(t * 5) * 4, -25, 2.6, INK, 0); p.circ(Math.sin(t * 5) * 4 - 2, -27, 1.4, '#ffffff', 0);
    },
  },
  { // 방화벽 골렘
    blanket: '#e0542a', pillow: '#ffd9a0', frame: '#2a3a4c',
    body(p, s, mood, t) {
      p.rect(-19, 16 - Math.max(0, s) * 6, 15, 18, '#8a3426', 4); p.rect(4, 16 - Math.max(0, -s) * 6, 15, 18, '#8a3426', 4);
      for (const q of [-1, 1]) { p.tube([q * 24, 0, q * 33, 12 - q * s * 7], '#8a3426', 11); p.rect(q * 34 - 9, 9 - q * s * 7, 18, 16, '#c8482f', 5); }
      p.rect(-27, -12, 54, 36, '#c8482f', 7); p.clip(c => c.roundRect(-27, -12, 54, 36, 7), () => { for (const y of [-1, 11]) p.line([-28, y, 28, y], '#6b2016', 2); for (const [x, y] of [[-12, -12], [12, -12], [0, -1], [-22, -1], [22, -1], [-12, 11], [12, 11]]) p.line([x, y, x, y + 12], '#6b2016', 2); });
      if (mood !== 'sleep') glow(p.c, 0, 7, 22, '#ffb02e', 0.8); p.poly([-9, -1, 0, -6, 9, -1, 8, 10, 0, 17, -8, 10], '#ffd23f', 2); p.rect(-4, 4, 8, 7, '#6b2016', 2, 0); p.c.beginPath(); p.c.arc(0, 4, 3, Math.PI, TAU); p.c.lineWidth = 2; p.c.strokeStyle = '#6b2016'; p.c.stroke();
    },
    head(p, mood, t) {
      const awake = mood !== 'sleep', hot = awake && mood !== 'walk', n = hot ? 1.25 : awake ? 1 : 0.45;
      for (const [x, h, k] of [[-13, 18, 0], [0, 27, 1], [13, 18, 2]]) { const f = h * n + Math.sin(t * 11 + k * 2) * (awake ? 3 : 0.8); p.path(c => { c.moveTo(x - 9, -42); c.quadraticCurveTo(x - 8, -44 - f * 0.5, x + Math.sin(t * 8 + k) * 2, -44 - f); c.quadraticCurveTo(x + 9, -44 - f * 0.5, x + 9, -42); c.closePath(); }, hot ? '#5fd0ff' : '#ff7a22', 2.2, [x - 9, -44 - f, 18, f]); p.oval(x, -44, 4, f * 0.3, hot ? '#e6fbff' : '#ffe14a', 0); }
      p.path(c => c.roundRect(-25, -44, 50, 38, 8), '#d8563a', 2.6, [-25, -44, 50, 38]); p.line([-24, -34, -12, -34], '#7a2418', 2); p.line([12, -34, 24, -34], '#7a2418', 2); p.line([-12, -43, -12, -35], '#7a2418', 2); p.line([12, -43, 12, -35], '#7a2418', 2); p.line([-24, -14, -15, -14], '#7a2418', 2); p.line([15, -14, 24, -14], '#7a2418', 2);
      p.rect(-18, -33, 36, 15, '#2a0f10', 5, 2); ownerFace(p, 0, -25.5, 9, 5, mood, t); if (mood === 'sleep') for (const q of [-1, 1]) p.line([q * 9 - 4, -25, q * 9 + 4, -25], '#ffb02e', 2.4); mouth(p, 0, -11.5, mood); p.gloss(-16, -40, 6, 1.8, 0);
    },
  },
];
function drawBed(p, i, occupied, t) {
  const a = OWNER_ART[i];
  shadow(p.c, 0, 52, 70, 0.6);
  p.rect(-52, -50, 104, 32, a.frame, 12, 3); p.rect(-48, -34, 96, 86, shade(a.frame, -0.2), 10, 3); p.rect(-43, -34, 86, 80, '#fbf4ff', 9, 2); p.rect(-31, -36, 62, 28, a.pillow, 12, 2.4); p.gloss(-18, -30, 9, 3, -0.2, 0.6);
  for (const x of [-48, 40]) { p.rect(x, 44, 9, 12, a.frame, 3, 2.4); }
  if (!occupied) { p.rect(-46, 12, 92, 38, a.blanket, 10, 2.6); p.rect(-46, 8, 92, 11, '#ffffff', 6, 2.2); }
}
function drawBlanket(p, i, t) {
  const a = OWNER_ART[i], b = Math.sin(t * 1.8) * 2.4;
  p.path(c => { c.moveTo(-47, 4); c.quadraticCurveTo(0, -12 - b, 47, 4); c.lineTo(47, 44); c.quadraticCurveTo(0, 56, -47, 44); c.closePath(); }, a.blanket, 2.8, [-47, -10, 94, 62]);
  p.path(c => { c.moveTo(-47, 2); c.quadraticCurveTo(0, -15 - b, 47, 2); c.lineTo(47, 13); c.quadraticCurveTo(0, -3 - b, -47, 13); c.closePath(); }, '#ffffff', 2.2, [-47, -14, 94, 28]);
  p.alpha(0.35, () => { for (const x of [-26, 0, 26]) for (const y of [20, 36]) p.circ(x, y, 4.6, shade(a.blanket, 0.6), 0); });
}
