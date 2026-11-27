'use strict';
// 추가 아이템 그림. 좌표와 붓 사용법은 art.js와 같습니다 (가운데 (0,0), 대략 -32 ~ 32).
const tri = (p, x, y, s, color, lw = 1.6) => p.poly([x - s, y + s * 0.8, x, y - s, x + s, y + s * 0.8], color, lw);
const arc = (p, x, y, r, a, b, color, lw) => { const c = p.c; c.beginPath(); c.arc(x, y, r, a, b); c.lineWidth = lw; c.strokeStyle = color; c.stroke(); };
const bits = (p, list, cols = ['#48ffd2', '#ff5fae']) => list.forEach(([x, y, s], i) => p.alpha(0.85, () => p.rect(x, y, s, s, cols[i % cols.length], 0, 0)));

Object.assign(ITEM_ART, {
  // ---------- 1 로딩 초원 ----------
  mailbox(p) {
    p.rect(-4, 8, 8, 23, '#9a6440', 3); p.oval(0, 30, 13, 4, '#6cc356', 2);
    p.path(c => { c.moveTo(-26, 12); c.lineTo(-26, -8); c.quadraticCurveTo(-26, -24, -10, -24); c.lineTo(14, -24); c.quadraticCurveTo(28, -24, 28, -8); c.lineTo(28, 12); c.closePath(); }, '#4f8cf0', 2.4, [-26, -24, 54, 36]);
    p.path(c => { c.moveTo(-26, 12); c.lineTo(-26, -8); c.quadraticCurveTo(-26, -24, -12, -24); c.quadraticCurveTo(2, -24, 2, -8); c.lineTo(2, 12); c.closePath(); }, '#75aaff', 2.2, [-26, -24, 28, 36]);
    p.eyes(-12, -7, 5.6, 2.7); p.smile(-12, -3, 3.4); p.blush(-12, -1, 9, 2.4);
    p.rect(17, -34, 4, 18, '#ff5a6a', 1.5, 2); p.rect(17, -35, 13, 9, '#ff5a6a', 2, 2);
    for (let i = 0; i < 3; i++) p.alpha(0.4 + i * 0.3, () => p.circ(9 + i * 6, 2, 2.1, '#ffffff', 0)); p.gloss(-17, -18, 5, 2);
  },
  pixfly(p) {
    const px = (x, y, w, h, col) => p.rect(x * 4, y * 4, w * 4, h * 4, col, 0.6, 2);
    for (const s of [-1, 1]) { const X = (x, w) => (s < 0 ? -x - w : x); px(X(1, 6), -6, 6, 7, '#ff8fd0'); px(X(2, 4), -7, 4, 2, '#ff8fd0'); px(X(1, 5), 1, 5, 5, '#8f7dff'); p.rect(X(3, 3) * 4, -18, 12, 10, '#fff0a0', 0.6, 0); p.rect(X(2, 2) * 4, 8, 8, 6, '#c9f6ff', 0.6, 0); }
    p.rect(-4, -20, 8, 40, '#4a3560', 1, 2.2); p.rect(-11, -33, 5, 10, '#ffe14a', 0, 1.6); p.rect(6, -33, 5, 10, '#ffe14a', 0, 1.6); p.rect(-7, -24, 14, 11, '#6b4f8a', 1, 2); p.eyes(0, -18.5, 3, 1.6);
  },
  halfbench(p) {
    p.clip(c => c.rect(-40, -40, 43, 80), () => { for (const y of [-20, -9]) p.rect(-30, y, 60, 8, '#d98b4a', 3); p.rect(-27, -24, 5, 34, '#5f6b80', 2); p.rect(-33, 5, 66, 10, '#e9a05a', 4); p.rect(-28, 14, 6, 17, '#5f6b80', 2); });
    p.c.setLineDash([4, 5]); for (const y of [-20, -9]) p.path(c => c.roundRect(4, y, 26, 8, 3), null, 2); p.path(c => c.roundRect(4, 5, 29, 10, 4), null, 2); p.path(c => c.roundRect(22, 15, 6, 16, 2), null, 2); p.c.setLineDash([]);
    p.alpha(0.2, () => { p.rect(4, -20, 26, 8, '#ffd0a0', 3, 0); p.rect(4, 5, 29, 10, '#ffd0a0', 4, 0); }); bits(p, [[5, -18, 5], [12, -8, 4], [8, 7, 5], [18, 6, 4], [24, -17, 3]], ['#e9a05a', '#48ffd2']);
    p.eyes(-13, -11, 5, 2.4); p.smile(-13, -7, 3); p.blush(-13, -6, 8, 2);
  },
  watercan(p) {
    p.move(0, 0, () => {
      arc(p, 17, 2, 12, -1.5, 1.6, '#146f66', 8); arc(p, 17, 2, 12, -1.5, 1.6, '#3fd0b8', 4);
      p.path(c => { c.moveTo(-18, -14); c.lineTo(16, -14); c.lineTo(20, 22); c.lineTo(-20, 22); c.closePath(); }, '#48d6c0', 2.4, [-20, -14, 40, 36]); p.oval(-1, -14, 17, 5, '#1f8f86', 2.2);
      p.tube([-16, 12, -27, -8], '#48d6c0', 6); p.poly([-34, -8, -22, -14, -24, -3, -30, -1], '#ffe14a', 2); p.gloss(-11, 0, 3, 8, 0.1, 0.5);
    }, Math.PI);
    p.eyes(0, -8, 7, 3); p.smile(0, -3, 4); p.blush(0, -1, 12, 2.6);
    for (const [x, y, s] of [[-9, 23, 3], [0, 28, 3.6], [9, 22, 2.8]]) p.path(c => { c.moveTo(x, y - s * 2); c.quadraticCurveTo(x + s * 1.6, y + s, x, y + s); c.quadraticCurveTo(x - s * 1.6, y + s, x, y - s * 2); }, '#8fe6ff', 1.6, [x - s, y - s, s * 2, s * 2]);
  },
  birdhouse(p) {
    p.rect(-3.5, 18, 7, 14, '#8a5a36', 2); p.rect(-20, -10, 40, 31, '#ffd08a', 4); for (const y of [-2, 8]) p.line([-18, y, 18, y], '#d9a25a', 1.4);
    p.poly([-29, -6, 0, -33, 29, -6, 23, -2, 0, -22, -23, -2], '#f0524a', 2.4); p.circ(0, 0, 10, '#4a2c1c', 2.2);
    arc(p, 0, 0, 14.5, -0.4, 3.9, '#2f7de0', 3.6); p.poly([-16, -11, -7, -10, -13, -3], '#2f7de0', 1.4);
    p.circ(0, 1, 7.6, '#ffe14a', 1.8); p.eyes(0, 0, 3, 1.5); p.poly([-2, 3, 2, 3, 0, 6], '#ff8b2e', 1); p.tube([0, 14, 0, 21], '#8a5a36', 3);
  },
  // ---------- 2 렉 사막 ----------
  tumble(p) {
    p.circ(0, 2, 25, '#b98248'); p.clip(c => c.arc(0, 2, 25, 0, TAU), () => { for (let i = 0; i < 15; i++) { const a = i * 2.4; p.c.beginPath(); p.c.ellipse(Math.cos(a) * 9, 2 + Math.sin(a) * 9, 19, 9, a, 0, TAU); p.c.lineWidth = 2; p.c.strokeStyle = ['#7a4f24', '#e8b878', '#95622e'][i % 3]; p.c.stroke(); } });
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; p.line([Math.cos(a) * 24, 2 + Math.sin(a) * 24, Math.cos(a + 0.2) * 30, 2 + Math.sin(a + 0.2) * 30], '#7a4f24', 2.2); }
    p.oval(0, 4, 15, 11, '#f0cf98', 2); p.eyes(0, 2, 6, 2.8); p.line([-3, 9, 3, 9], INK, 2); p.rect(15, -30, 5, 15, '#ffffff', 1.5, 2); p.rect(23, -30, 5, 15, '#ffffff', 1.5, 2);
  },
  nosignal(p) {
    p.rect(-8, -34, 16, 9, '#ff6a4a', 3); p.path(c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.quadraticCurveTo(9, -18, 17, -13); c.lineTo(17, 24); c.quadraticCurveTo(17, 30, 11, 30); c.lineTo(-11, 30); c.quadraticCurveTo(-17, 30, -17, 24); c.lineTo(-17, -13); c.quadraticCurveTo(-9, -18, -8, -26); c.closePath(); }, '#a8e4ff', 2.4, [-17, -26, 34, 56]);
    p.path(c => { c.moveTo(-14, 12); c.quadraticCurveTo(-6, 7, 0, 12); c.quadraticCurveTo(7, 16, 14, 11); c.lineTo(14, 25); c.quadraticCurveTo(14, 27, 11, 27); c.lineTo(-11, 27); c.quadraticCurveTo(-14, 27, -14, 25); c.closePath(); }, '#3fa4f0', 0);
    p.rect(-17, -9, 34, 17, '#fff6e0', 2, 2); for (let i = 0; i < 4; i++) p.rect(-11 + i * 6, 2 - i * 2.6, 4, 3 + i * 2.6, i ? '#c9b99a' : '#2fbf70', 1, 0); p.line([7, -7, 14, 4], '#ff3b4a', 2.4); p.line([14, -7, 7, 4], '#ff3b4a', 2.4);
    p.eyes(0, 17, 5, 2.4); p.smile(0, 20, 2.6); p.gloss(-11, -12, 2, 6, 0.4, 0.7);
  },
  scorpion(p) {
    p.tube([10, 12, 24, 8, 27, -8, 18, -20, 8, -23], '#d8483a', 7); for (const [x, y] of [[24, 8], [27, -7], [19, -19]]) p.circ(x, y, 5.4, '#f0624a', 2); p.poly([10, -29, -4, -24, 8, -17], '#ffd23f', 2);
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) p.tube([s * 8 - 4, 16, s * (15 + k * 2) - 4, 22 + k, s * (18 + k) - 4 - k * s * 5, 30], '#a53b2c', 2.4);
    p.oval(0, 14, 17, 12, '#f0624a'); p.oval(-11, 8, 13, 11, '#ff7d5a');
    for (const [x, y, r] of [[-28, 14, 0.3], [-21, 27, -0.3]]) p.move(x, y, () => { p.oval(0, 0, 8, 6, '#ff7d5a', 2.2); p.poly([-9, -1, -2, -3, -2, 3], '#4a1410', 0); }, r);
    p.eye(-16, 5, 4.6, -0.6); p.eye(-6, 5, 4.6, -0.6); p.smile(-11, 11, 3); p.rect(1, 9, 15, 9, '#2a0f10', 2, 1.4); p.text('PING', 8.5, 13.8, 5.4, '#ffb03a');
  },
  warpjar(p) {
    const jar = (a, x) => p.alpha(a, () => p.move(x, 0, () => { p.path(c => { c.moveTo(-9, -22); c.quadraticCurveTo(-25, -8, -22, 10); c.quadraticCurveTo(-19, 28, 0, 29); c.quadraticCurveTo(19, 28, 22, 10); c.quadraticCurveTo(25, -8, 9, -22); c.closePath(); }, '#d9824a', 2.4, [-24, -22, 48, 52]); p.rect(-13, -29, 26, 8, '#f0a468', 4); }));
    jar(0.3, 9); p.poly([-21, 1, -14, -5, -7, 1, 0, -5, 7, 1, 14, -5, 21, 1, 22, 7, -22, 7], '#48d8ff', 0); jar(1, -4);
    p.move(-4, 0, () => { p.poly([-21, -4, -14, -10, -7, -4, 0, -10, 7, -4, 14, -10, 21, -4, 20, 1, 14, -4, 7, 2, 0, -4, -7, 2, -14, -4, -21, 1], '#8f5cff', 1.4); p.eyes(0, 9, 7, 2.8); p.grin(0, 14, 4); p.blush(0, 14, 12, 2.4); p.gloss(-11, -14, 5, 2); p.oval(0, -26, 9, 2.6, '#3a1c5a', 1.2); });
    bits(p, [[20, -24, 5], [27, -14, 4], [24, 0, 4], [29, 8, 3]]);
  },
  pyramid(p) {
    for (const [dx, a] of [[14, 0.22], [7, 0.45]]) p.alpha(a, () => p.poly([dx, -24, 27 + dx, 25, -27 + dx, 25], '#ffd88a', 2));
    p.poly([-3, -27, 24, 27, -32, 27], '#f0c050', 2.4); p.poly([-3, -27, 24, 27, 6, 27], '#c98f34', 0); for (const [y, x0, x1] of [[-10, -11, 5], [4, -18, 12], [16, -24, 18]]) p.line([x0, y, x1, y], '#a8742a', 1.8);
    p.eye(-10, 6, 5, 0.8); p.eye(3, 6, 5, 0.8); p.smile(-4, 14, 4); p.circ(22, -19, 12, '#ffffff', 2.2); p.text('-3s', 22, -18.6, 9.6, '#d8483a'); p.gloss(-12, -8, 2, 6, 0.5, 0.5);
  },
  // ---------- 3 텍스처 없는 숲 ----------
  acorn(p) {
    const s = 6; for (const [y, a, b, col] of [[-5, -3, 3, '#d9964f'], [1, -3, 3, '#d9964f'], [7, -3, 3, '#c8823e'], [13, -2, 2, '#c8823e'], [19, -1, 1, '#b06c30']]) p.rect(a * s - 1, y, (b - a) * s + 2, s + 0.8, col, 0.5, 2);
    for (const [y, a, b, col] of [[-23, -2, 2, '#8a5a30'], [-17, -4, 4, '#8a5a30'], [-11, -4, 4, '#744822']]) p.rect(a * s - 1, y, (b - a) * s + 2, s + 0.8, col, 0.5, 2); p.rect(-3, -31, 6, 8, '#5c3818', 0.5, 2);
    for (const x of [-18, -6, 6]) p.rect(x, -16, 5, 4, '#a87444', 0, 0); p.rect(-11, 0, 6, 7, INK, 0, 0); p.rect(5, 0, 6, 7, INK, 0, 0); p.rect(-11, 0, 2.6, 2.6, '#fff', 0, 0); p.rect(5, 0, 2.6, 2.6, '#fff', 0, 0); p.rect(-4, 9, 8, 2.6, INK, 0, 0);
  },
  hedgehog(p) {
    const n = 11; for (let i = 0; i < n; i++) { const a = -Math.PI * 0.98 + i * Math.PI * 1.05 / n, gone = i === 4 || i === 5 || i === 8, x = Math.cos(a), y = Math.sin(a); const pts = [x * 18 + y * 6, 8 + y * 18 - x * 6, x * 33, 8 + y * 33, x * 18 - y * 6, 8 + y * 18 + x * 6]; if (gone) { p.c.setLineDash([3, 3]); p.line(pts, '#ff4fd8', 1.8); p.c.setLineDash([]); } else p.poly(pts, '#6b4a78', 2); }
    p.circ(-1, 8, 20, '#8a6398'); p.clip(c => c.arc(-1, 8, 20, 0, TAU), () => p.alpha(0.55, () => p.checker(-22, -12, 21, 21, 4, '#ff4fd8', '#2a1236')));
    p.oval(8, 14, 17, 13, '#ffe0c4', 2.2); p.eyes(9, 11, 6, 2.6); p.circ(23, 15, 4, INK, 0); p.smile(13, 18, 3); p.blush(9, 18, 9, 2.2); p.oval(-8, 28, 7, 4, '#f0c4a4', 2); p.oval(12, 28, 7, 4, '#f0c4a4', 2);
  },
  owl(p) {
    p.move(0, 0, () => {
      p.poly([-22, -14, -23, -32, -8, -22], '#7a5238', 2.2); p.poly([22, -14, 23, -32, 8, -22], '#7a5238', 2.2); p.oval(0, 3, 24, 27, '#a06c48'); p.oval(0, 12, 15, 15, '#f0d8b0', 1.8); for (const [x, y] of [[-6, 8], [6, 8], [0, 14], [-6, 20], [6, 20]]) arc(p, x, y, 4, 0.2, 2.9, '#a06c48', 1.8);
      p.oval(-23, 6, 6, 16, '#7a5238', 2.2, 0.2); p.oval(23, 6, 6, 16, '#7a5238', 2.2, -0.2); p.circ(-9, -8, 10, '#fff0d0', 2); p.circ(9, -8, 10, '#fff0d0', 2); p.eye(-9, -8, 7, 0, '#ffe14a'); p.eye(9, -8, 7, 0, '#ffe14a'); p.poly([-4, -3, 4, -3, 0, 5], '#ff8b2e', 1.8);
      for (const x of [-9, 9]) p.line([x - 4, 31, x, 28, x + 4, 31], '#ff8b2e', 3.4);
    }, Math.PI);
    p.rect(-30, -35, 60, 6, '#7a5238', 3);
  },
  fox(p) {
    p.path(c => { c.moveTo(-14, 18); c.quadraticCurveTo(-36, 18, -30, -8); c.quadraticCurveTo(-22, 4, -8, 10); c.closePath(); }, '#ff8b3a', 2.2, [-34, -8, 26, 28]); p.poly([-31, -8, -32, 3, -24, 0], '#ffffff', 1.4);
    p.oval(0, 18, 18, 13, '#ff8b3a'); p.alpha(0.92, () => p.oval(0, 18, 13, 9, '#1c2a4a', 1.6)); for (let k = -2; k <= 2; k++) { p.line([k * 5, 12, k * 4, 24], '#d9f2ff', 2); } p.line([-11, 18, 11, 18], '#d9f2ff', 2.4); p.circ(0, 18, 3.4, '#ff4f6a', 1.2);
    p.poly([-22, -10, -23, -33, -6, -23], '#ff8b3a', 2.2); p.poly([22, -10, 23, -33, 6, -23], '#ff8b3a', 2.2); p.poly([-18, -17, -19, -27, -11, -22], '#4a2030', 0); p.poly([18, -17, 19, -27, 11, -22], '#4a2030', 0);
    p.path(c => { c.moveTo(-25, -12); c.quadraticCurveTo(0, -34, 25, -12); c.quadraticCurveTo(16, 4, 0, 8); c.quadraticCurveTo(-16, 4, -25, -12); c.closePath(); }, '#ff9a4a', 2.4, [-25, -28, 50, 36]); p.poly([-24, -11, -6, -6, 0, 7, -14, 2], '#fff4e4', 0); p.poly([24, -11, 6, -6, 0, 7, 14, 2], '#fff4e4', 0); p.eyes(0, -10, 9, 2.8); p.oval(0, 6, 3.6, 2.8, INK, 0); p.gloss(-9, -21, 5, 2);
  },
  spirit(p) {
    
    for (const s of [-1, 1]) { p.tube([s * 9, -20, s * 17, -28, s * 15, -35], '#6b4a30', 3); p.tube([s * 16, -27, s * 26, -31], '#6b4a30', 3); p.oval(s * 27, -32, 5, 3, '#5fe08a', 1.6, s * -0.4); p.oval(s * 15, -35, 4, 3, '#5fe08a', 1.6); }
    p.path(c => { c.moveTo(-22, -6); c.quadraticCurveTo(-20, -26, 0, -26); c.quadraticCurveTo(20, -26, 22, -6); c.quadraticCurveTo(24, 16, 13, 30); c.quadraticCurveTo(8, 20, 3, 29); c.quadraticCurveTo(0, 20, -4, 29); c.quadraticCurveTo(-9, 20, -14, 30); c.quadraticCurveTo(-24, 16, -22, -6); c.closePath(); }, '#e6fff2', 2.4, [-24, -26, 48, 56]);
    p.clip(c => c.rect(-25, 4, 50, 30), () => p.alpha(0.55, () => p.checker(-24, 4, 48, 26, 8, '#ff4fd8', '#c9ffe6')));
    p.clip(c => c.ellipse(0, -7, 17, 14, 0, 0, TAU), () => { p.flat(c => c.rect(-20, -25, 40, 40), '#1c4a3a'); }); p.eye(-7, -8, 5.6, 0, '#b8ffdc'); p.eye(7, -8, 5.6, 0, '#b8ffdc'); p.smile(0, -2, 3); p.line([0, -27, 0, -33], '#5fe08a', 2.6); p.oval(0, -35, 5, 3.4, '#ffd23f', 1.6); p.gloss(-12, -20, 5, 2);
  },
  // ---------- 4 미끄럼 빙판 ----------
  sled(p) {
    for (const [dx, a] of [[10, 0.22], [5, 0.45], [0, 1]]) p.alpha(a, () => p.move(dx, 0, () => { p.path(c => { c.moveTo(26, 25); c.lineTo(-20, 25); c.quadraticCurveTo(-33, 25, -31, 11); }, null, 5); p.line([26, 25, -20, 25, -28, 22, -31, 12], '#ffd23f', 3); p.rect(-18, 11, 6, 14, '#8a5a36', 1, 2); p.rect(13, 11, 6, 14, '#8a5a36', 1, 2); p.rect(-24, 3, 50, 10, '#e8483a', 4); p.rect(14, -24, 9, 30, '#e8483a', 4); }));
    p.circ(0, -8, 13, '#ffd9b5', 0); p.rect(-16, -9, 28, 14, '#4f9fe0', 6, 2.2); p.circ(-2, -14, 12, '#ffffff', 2.4); p.eyes(-4, -14, 5, 2.4); p.smile(-4, -10, 3); p.blush(-4, -9, 8, 2); p.rect(-14, -28, 24, 8, '#2fbf90', 4, 2); p.circ(-2, -30, 4.4, '#ffffff', 1.8);
  },
  igloo(p) {
    p.path(c => { c.moveTo(-31, 24); c.quadraticCurveTo(-31, -25, 0, -25); c.quadraticCurveTo(31, -25, 31, 24); c.closePath(); }, '#e6f6ff', 2.4, [-31, -25, 62, 50]);
    p.clip(c => { c.moveTo(-31, 24); c.quadraticCurveTo(-31, -25, 0, -25); c.quadraticCurveTo(31, -25, 31, 24); }, () => { for (const y of [-11, 2, 14]) p.line([-32, y, 32, y], '#9fcbe8', 1.8); for (const [x, y] of [[-12, -18], [10, -18], [-20, -5], [0, -5], [20, -5], [-27, 8], [27, 8], [-16, 8], [16, 8]]) p.line([x, y - 6, x, y + 6], '#9fcbe8', 1.8); });
    p.path(c => { c.moveTo(-13, 25); c.quadraticCurveTo(-13, 0, 0, 0); c.quadraticCurveTo(13, 0, 13, 25); c.closePath(); }, '#24406a', 2.4, [-13, 0, 26, 25]); p.circ(-5, 13, 3.4, '#ffe14a', 0); p.circ(5, 13, 3.4, '#ffe14a', 0); p.circ(-5, 13, 1.6, INK, 0); p.circ(5, 13, 1.6, INK, 0);
    p.rect(11, -33, 20, 20, '#3a4fb0', 3, 2.2); p.rect(16, -33, 10, 7, '#dfe6ff', 1, 1.4); p.rect(14, -23, 14, 9, '#ffffff', 1, 1.4); p.line([12, -14, 30, -32], '#ff3b4a', 3.2); p.gloss(-16, -12, 6, 3, -0.7);
  },
  seal(p) {
    p.path(c => { c.moveTo(-20, 20); c.quadraticCurveTo(-24, -20, 0, -24); c.quadraticCurveTo(24, -20, 20, 20); c.closePath(); }, '#8f9fc0', 2.4, [-22, -24, 44, 44]); p.oval(0, 8, 13, 13, '#dfe6f4', 1.6); p.oval(0, -6, 11, 8, '#c4d0e6', 1.6);
    p.eyes(0, -13, 9, 3.2); p.oval(0, -9, 4, 2.8, INK, 0); p.smile(-3, -6, 3); p.smile(3, -6, 3); for (const s of [-1, 1]) { p.line([s * 8, -6, s * 18, -8], '#ffffff', 1.4); p.line([s * 8, -3, s * 18, -2], '#ffffff', 1.4); p.oval(s * 22, 11, 10, 5, '#7a8aae', 2.2, s * 0.6); }
    p.poly([-34, 16, -18, 12, 18, 12, 34, 16, 29, 31, -29, 31], '#bfeaff', 2.4); p.poly([-34, 16, -18, 12, 18, 12, 34, 16, 24, 20, -24, 20], '#f0fbff', 0); p.line([-16, 20, -11, 26, -14, 31], '#6cb4e0', 1.8); p.line([10, 20, 16, 25, 12, 31], '#6cb4e0', 1.8); p.gloss(-9, -19, 5, 2); p.text('!?', 22, -22, 13, '#ff4f6a');
  },
  mammoth(p) {
    const s = 5.4, px = (x, y, w, h, col, lw = 2) => p.rect(x * s, y * s, w * s + 0.6, h * s + 0.6, col, 0.4, lw);
    px(-5, -2, 9, 5, '#9a6238'); px(-5, 3, 2, 3, '#7a4a28'); px(-1.6, 3, 2, 3, '#7a4a28'); px(2, 3, 2, 3, '#7a4a28'); px(-4, -3, 5, 2, '#b0744a'); px(0, -5, 5, 5, '#a86c40'); px(1, -6, 3, 1.4, '#b8805a'); px(4, 0, 2, 5, '#a86c40'); px(3, 2, 1, 1, '#fff6e0'); px(3, 3, 3, 1, '#fff6e0'); px(-1, -4, 2, 3, '#86522c'); px(-5, 1, 9, 1, '#86522c', 0);
    p.rect(3 * s - 8, -3.6 * s, 5, 7, INK, 0, 0); p.rect(3 * s + 4, -3.6 * s, 5, 7, INK, 0, 0); p.rect(3 * s - 8, -3.6 * s, 2, 2.4, '#fff', 0, 0); p.rect(3 * s + 4, -3.6 * s, 2, 2.4, '#fff', 0, 0); p.text('144p', -12, 3, 9, '#ffe14a');
  },
  yeti(p) {
    
    p.path(c => { c.moveTo(-28, 18); for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; c.lineTo(Math.cos(a) * (i % 2 ? 24 : 30), -4 + Math.sin(a) * (i % 2 ? 24 : 29)); } c.lineTo(28, 18); c.lineTo(23, 24); c.lineTo(20, 31); c.lineTo(7, 29); c.lineTo(0, 24); c.lineTo(-7, 29); c.lineTo(-20, 31); c.lineTo(-23, 24); c.closePath(); }, '#f2fbff', 2.4, [-30, -33, 60, 64]);
    for (const s of [-1, 1]) { p.path(c => { c.moveTo(s * 14, -25); c.quadraticCurveTo(s * 26, -26, s * 25, -36); c.quadraticCurveTo(s * 16, -34, s * 9, -27); c.closePath(); }, '#7fb4d8', 2, [s * 16 - 8, -36, 16, 12]); p.line([s * 24, 10, s * 19, 17], '#b8d8ea', 2); p.line([s * 10, 24, s * 12, 28], '#b8d8ea', 2); }
    p.path(c => c.roundRect(-18, -17, 36, 25, 12), '#6cb4e8', 2.2, [-18, -17, 36, 25]); p.eye(-8, -8, 5.6, 0, '#e6fbff'); p.eye(8, -8, 5.6, 0, '#e6fbff'); p.rect(-9, 0, 18, 5, '#274a70', 2, 1.4); p.poly([-7, 0, -4, 0, -5.5, 4], '#fff', 0); p.poly([7, 0, 4, 0, 5.5, 4], '#fff', 0);
    p.circ(0, 18, 9.5, '#2a4a80', 2.2); p.rect(-5, 13, 3.6, 10, '#ffffff', 1, 0); p.rect(1.4, 13, 3.6, 10, '#ffffff', 1, 0); p.gloss(-13, -24, 5, 2);
  },
  // ---------- 5 과열 용암 ----------
  battery(p) {
    p.rect(-7, -35, 14, 9, '#b8c0d0', 3); p.path(c => { c.moveTo(-15, -27); c.lineTo(15, -27); c.bezierCurveTo(29, -14, 29, 16, 15, 30); c.lineTo(-15, 30); c.bezierCurveTo(-29, 16, -29, -14, -15, -27); c.closePath(); }, '#3a4258', 2.4, [-25, -27, 50, 57]);
    p.clip(c => { c.moveTo(-15, -27); c.lineTo(15, -27); c.bezierCurveTo(29, -14, 29, 16, 15, 30); c.lineTo(-15, 30); c.bezierCurveTo(-29, 16, -29, -14, -15, -27); }, () => { p.rect(-30, -27, 60, 14, '#ff8a2e', 0, 0); p.rect(-30, 18, 60, 14, '#ff5a2a', 0, 0); });
    p.eyes(0, -5, 8, 3.2); p.oval(0, 4, 4, 5, '#5c1636', 1.6); p.blush(0, 2, 14, 3); p.poly([5, 17, -4, 25, 1, 25, -3, 33, 7, 23, 2, 23], '#ffe14a', 1.4); p.text('+', 0, -20, 13, '#4a1a08'); p.gloss(-13, -13, 3, 8, 0.3, 0.5);
    for (const s of [-1, 1]) p.line([s * 27, -8, s * 33, -11], '#ff5a4a', 2.4), p.line([s * 28, 3, s * 34, 4], '#ff5a4a', 2.4);
  },
  popcorn(p) {
    for (const [x, y, r] of [[-16, -13, 8], [0, -17, 9], [16, -13, 8], [-8, -24, 7], [9, -25, 7.5], [-26, -27, 5], [26, -29, 5.4], [1, -33, 5]]) { for (const [dx, dy] of [[-0.5, 0.2], [0.5, 0.2], [0, -0.5]]) p.circ(x + dx * r, y + dy * r, r * 0.66, '#fff2c0', 1.8); p.circ(x, y, r * 0.5, '#ffd86a', 0); }
    p.poly([-24, -9, 24, -9, 18, 30, -18, 30], '#ffffff'); for (const k of [-2, 0, 2]) p.poly([k * 9.6 - 4.8, -9, k * 9.6 + 4.8, -9, k * 7.2 + 3.6, 30, k * 7.2 - 3.6, 30], '#f2503f', 0); p.poly([-24, -9, 24, -9, 18, 30, -18, 30], null, 2.4); p.oval(0, 10, 15, 11, '#fff8e8', 2); p.eyes(0, 8, 6, 2.8); p.grin(0, 12, 4); p.blush(0, 13, 11, 2.2);
  },
  gpu(p) {
    for (const [x, y, r] of [[-16, -25, 7], [-7, -31, 5], [13, -26, 8], [21, -33, 5]]) p.alpha(0.7, () => p.circ(x, y, r, '#9aa0b4', 1.4));
    p.rect(-33, -17, 5, 40, '#b8c0d0', 1, 2); p.rect(-29, -15, 62, 31, '#2c3348', 5); p.rect(-23, 15, 34, 7, '#d8a83a', 1, 1.8); for (let i = 0; i < 6; i++) p.line([-19 + i * 5, 16, -19 + i * 5, 21], '#7a5a14', 1.4); p.line([-26, -12, 30, -12], '#ff5a2a', 2.4);
    for (const x of [-13, 17]) { p.circ(x, 1, 12, '#151a28', 2); for (let i = 0; i < 6; i++) p.move(x, 1, () => p.oval(0, -5.6, 2.8, 5, '#6a7590', 1, 0.5), i * TAU / 6); p.eye(x, 1, 5.4, x < 0 ? 0.8 : -0.8); } p.line([-3, 10, 7, 10], '#ff8a5a', 2.2); p.gloss(-22, -10, 5, 1.4, 0);
  },
  kettle(p) {
    arc(p, 0, -13, 17, Math.PI * 1.08, Math.PI * 1.92, '#2a1c24', 8); arc(p, 0, -13, 17, Math.PI * 1.08, Math.PI * 1.92, '#5a4450', 4);
    p.path(c => { c.moveTo(17, 2); c.quadraticCurveTo(27, 2, 30, -12); c.lineTo(35, -10); c.quadraticCurveTo(33, 12, 17, 16); c.closePath(); }, '#ff6a4a', 2.2, [17, -12, 18, 28]); p.path(c => { c.moveTo(-23, 27); c.quadraticCurveTo(-32, -6, -10, -13); c.lineTo(10, -13); c.quadraticCurveTo(32, -6, 23, 27); c.closePath(); }, '#ff5a3f', 2.4, [-27, -13, 54, 40]); p.oval(0, -13, 12, 4.4, '#c2342a', 2); p.circ(0, -18, 4, '#3a2a30', 1.8); p.rect(-24, 22, 48, 8, '#3a2a30', 4);
    p.eye(-9, 3, 5, 0.6); p.eye(8, 3, 5, -0.6); p.line([-14, -4, -5, -1], INK, 2.4); p.line([13, -4, 4, -1], INK, 2.4); p.grin(0, 11, 5); p.gloss(-17, -2, 3, 6, 0.4); for (const [x, y, r] of [[33, -19, 5], [29, -28, 6], [-27, -22, 5], [-31, -31, 4]]) p.alpha(0.85, () => p.circ(x, y, r, '#ffffff', 1.4));
  },
  bsdevil(p) {
    
    for (const s of [-1, 1]) { p.path(c => { c.moveTo(s * 14, 4); c.quadraticCurveTo(s * 20, -12, s * 35, -12); c.lineTo(s * 31, -1); c.lineTo(s * 34, 8); c.lineTo(s * 27, 10); c.lineTo(s * 24, 18); c.closePath(); }, '#1a2f9a', 2, [s * 24 - 11, -12, 22, 30]); p.path(c => { c.moveTo(s * 8, -21); c.quadraticCurveTo(s * 10, -35, s * 23, -35); c.quadraticCurveTo(s * 18, -28, s * 20, -19); c.closePath(); }, '#ff4a4a', 2, [s * 14 - 8, -35, 16, 16]); }
    p.path(c => c.roundRect(-23, -24, 46, 36, 9), '#2a66e8', 2.4, [-23, -24, 46, 36]); p.rect(-17, -19, 34, 26, '#1440b8', 4, 1.8); p.text(':(', -5, -9, 17, '#ffffff'); p.line([8, -14, 14, -11], '#ff6a6a', 2.4); p.circ(11, -8, 2.2, '#ff6a6a', 0); p.line([-12, 2, 11, 2], '#9fc0ff', 1.8); p.line([-12, 5, 3, 5], '#9fc0ff', 1.6);
    p.rect(-12, 11, 24, 16, '#2352c8', 6, 2.2); p.rect(-11, 26, 8, 6, '#ff4a4a', 2, 1.8); p.rect(3, 26, 8, 6, '#ff4a4a', 2, 1.8); p.tube([12, 22, 22, 28, 27, 22], '#2352c8', 2.6); p.poly([23, 24, 31, 24, 28, 14], '#ff4a4a', 1.6); p.poly([-5, 15, 5, 15, 0, 23], '#ffe14a', 1.4); p.text('!', 0, 19.6, 6, INK); p.gloss(-14, -21, 6, 1.6, 0);
  },
  // ---------- 6 보이드 ----------
  noname(p) {
    p.path(c => { c.moveTo(-21, -31); c.lineTo(9, -31); c.lineTo(22, -18); c.lineTo(22, 31); c.lineTo(-21, 31); c.closePath(); }, '#e6e0ff', 2.4, [-21, -31, 43, 62]); p.poly([9, -31, 9, -18, 22, -18], '#a89aec', 2); p.rect(-15, -22, 18, 4, '#b4a8ea', 1, 0);
    p.alpha(0.5, () => { p.c.setLineDash([4, 3]); for (const y of [16, 22]) p.line([-14, y, 14, y], '#6a5cc0', 2.2); p.c.setLineDash([]); }); p.eyes(0, -5, 7, 3); p.line([-3, 4, 0, 3, 3, 4], INK, 2); p.text('???', 0, 12, 9, '#6a4ae0'); bits(p, [[18, 22, 5], [24, 15, 4], [23, 28, 3], [14, 29, 4]]); p.gloss(-14, -27, 5, 1.6, 0);
  },
  nullframe(p) {
    p.rect(-29, -27, 58, 54, '#d8a838', 6, 2.6); p.rect(-23, -21, 46, 42, '#a87820', 3, 1.8); p.rect(-19, -17, 38, 34, '#120a28', 2, 2); for (const [x, y] of [[-25, -23], [25, -23], [-25, 23], [25, 23]]) p.circ(x, y, 4, '#ffd86a', 1.6);
    p.c.setLineDash([3, 4]); p.path(c => { c.moveTo(-11, 14); c.quadraticCurveTo(-10, 3, 0, 3); c.quadraticCurveTo(10, 3, 11, 14); }, null, 0); p.c.lineWidth = 2; p.c.strokeStyle = '#8f7dff'; p.c.stroke(); p.c.beginPath(); p.c.arc(0, -5, 8, 0, TAU); p.c.stroke(); p.c.setLineDash([]); p.circ(-3.4, -6, 1.8, '#48ffd2', 0); p.circ(3.4, -6, 1.8, '#48ffd2', 0); arc(p, 0, -3, 3, 0.2, 2.9, '#48ffd2', 1.6); p.rect(-11, 24, 22, 8, '#2a1c50', 2, 1.6); p.text('NULL', 0, 28.4, 6, '#b9a8ff'); p.line([-9, -27, 0, -35, 9, -27], '#6b4f20', 2.4); p.gloss(-12, -24, 8, 1.4, 0);
  },
  crackeye(p) {
    p.circ(0, 0, 27, '#f4f0ff'); for (const [a, b] of [[-2.6, -2.2], [2.5, 2.9], [0.4, 0.8], [-0.7, -0.3]]) p.line([Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(b) * 17, Math.sin(b) * 17], '#ff6f91', 1.6);
    p.circ(0, 0, 15, '#7a4af0', 2.2); for (let i = 0; i < 14; i++) p.line([Math.cos(i * TAU / 14) * 8, Math.sin(i * TAU / 14) * 8, Math.cos(i * TAU / 14) * 13, Math.sin(i * TAU / 14) * 13], '#b79bff', 1.4); p.circ(0, 0, 8, '#150a30', 0); p.circ(-4, -5, 3.6, '#ffffff', 0); p.circ(4, 4, 1.8, '#48ffd2', 0);
    const crack = [9, -27, 5, -17, 12, -10, 6, -2, 15, 7, 10, 15, 16, 22]; p.line(crack, '#1a1230', 4.4); p.line(crack, '#48ffd2', 1.8); p.line([12, -10, 20, -12], '#1a1230', 2.6); p.poly([24, -25, 33, -28, 30, -19], '#f4f0ff', 1.8); p.poly([28, 18, 34, 22, 27, 26], '#f4f0ff', 1.8);
  },
  holedonut(p) {
    p.oval(0, 3, 32, 25, '#d99a56'); p.path(c => { c.ellipse(0, 0, 30, 22, 0, 0, TAU); }, '#8a4af0', 2.2, [-30, -22, 60, 44]);
    for (const [x, y] of [[-24, 4], [-15, 15], [-2, 18], [12, 17], [23, 7]]) p.circ(x, y + 2, 5, '#8a4af0', 0); for (const [x, y, r, col] of [[-20, -9, 0.4, '#ffe14a'], [-8, -16, -0.6, '#48ffd2'], [9, -15, 0.9, '#ff8fd0'], [21, -6, -0.3, '#ffffff'], [-22, 6, 1.2, '#ff8fd0'], [21, 6, 0.6, '#ffe14a']]) p.move(x, y, () => p.rect(-4, -1.4, 8, 2.8, col, 1.4, 1), r);
    p.oval(0, 0, 14, 10, '#05030c', 2.2); arc(p, 0, 0, 9, 0.2, 2.4, '#c58bff', 2); arc(p, 0, 0, 5.4, 2.6, 5, '#48ffd2', 1.8); arc(p, 0, 0, 11, 3.4, 5.4, '#ff5fae', 1.6); p.circ(0, 0, 2, '#ffffff', 0); p.eye(-12, 15, 3.8, 0.6); p.eye(12, 15, 3.8, -0.6); p.smile(0, 15, 4); p.gloss(-14, -14, 6, 2.2, -0.4);
  },
  jelly(p) {
    for (const [x, k] of [[-17, 1], [-8, -1], [0, 1], [8, -1], [17, 1]]) { const pts = []; for (let i = 0; i <= 6; i++) pts.push(x + Math.sin(i * 1.1) * 3.4 * k, 2 + i * 5); p.tube(pts, x % 8 ? '#8f7dff' : '#48d8ff', 2.6); }
    p.alpha(0.95, () => p.path(c => { c.moveTo(-28, 5); c.quadraticCurveTo(-28, -32, 0, -32); c.quadraticCurveTo(28, -32, 28, 5); for (let i = 0; i < 5; i++) c.quadraticCurveTo(22.4 - i * 11.2, 12, 16.8 - i * 11.2, 5); c.closePath(); }, '#6a5cf0', 2.4, [-28, -32, 56, 42]));
    p.line([-20, -8, 20, -8], '#48ffd2', 1.6); p.line([0, -27, 0, 2], '#ff5fae', 1.6); p.poly([20, -11, 24, -8, 20, -5], '#48ffd2', 0); p.poly([-3, -26, 0, -30, 3, -26], '#ff5fae', 0); p.circ(0, -8, 5, '#ffffff', 1.8); p.text('0', 0, -7.6, 8, '#3a2a90'); p.eyes(0, -1, 12, 3); p.smile(0, 0, 3); p.blush(0, 3, 18, 2.6); p.text('(0,0)', -2, -20, 7.4, '#e6fffa'); p.gloss(-15, -20, 5, 2.4, -0.7, 0.7);
  },
  // ---------- 7 서버 코어 ----------
  ramcard(p) {
    p.rect(-33, -16, 66, 28, '#1f9a5c', 3); p.rect(-28, 11, 25, 8, '#ffd23f', 1, 1.8); p.rect(2, 11, 26, 8, '#ffd23f', 1, 1.8); for (let i = 0; i < 4; i++) p.line([-24 + i * 6, 12, -24 + i * 6, 18], '#8a6410', 1.4), p.line([7 + i * 6, 12, 7 + i * 6, 18], '#8a6410', 1.4);
    for (const x of [-28, -11, 6]) p.rect(x, -11, 14, 17, '#1a2030', 2, 1.6); p.rect(23, -8, 7, 11, '#1a2030', 1, 1.4); p.eyes(-12, -4, 8.6, 2.6, 0); p.circ(-21, -3, 2.6, '#48ffd2', 0); p.circ(-4, -3, 2.6, '#48ffd2', 0); arc(p, -12.4, 1, 3.4, 0.3, 2.8, '#48ffd2', 1.8); p.text('?', 13, -2, 12, '#ff8fd0'); p.text('?', 20, -25, 15, '#ffe14a'); p.text('?', 29, -29, 10, '#ffffff'); p.gloss(-24, -13, 5, 1.2, 0);
  },
  lanball(p) {
    p.tube([17, 16, 28, 22, 24, 31], '#48a8ff', 4); p.circ(0, 0, 25, '#2f8fe8'); p.clip(c => c.arc(0, 0, 25, 0, TAU), () => { for (let i = 0; i < 9; i++) { p.move(0, 0, () => { p.c.beginPath(); p.c.ellipse(0, 0, 27, 6 + (i % 4) * 5, 0, 0, TAU); p.c.lineWidth = 4.6; p.c.strokeStyle = '#123a70'; p.c.stroke(); p.c.lineWidth = 2.6; p.c.strokeStyle = ['#6cc4ff', '#3fa0f8', '#9fdcff'][i % 3]; p.c.stroke(); }, i * 0.71); } });
    p.rect(17, 24, 14, 11, '#e6f2ff', 2, 1.8); for (let i = 0; i < 4; i++) p.line([20 + i * 2.8, 30, 20 + i * 2.8, 34], '#d8a020', 1.2); p.oval(0, 0, 16, 11, '#d6f0ff', 2); p.eye(-6, -1, 4.8, 1); p.eye(6, -1, 4.8, -1); p.line([-4, 6, -1.4, 4.6, 1.4, 6, 4, 4.6], INK, 1.8); p.gloss(-13, -16, 6, 3);
  },
  thermal(p) {
    p.move(0, 2, () => { p.poly([-18, 22, 18, 22, 15, -14, -15, -14], '#c9d2e0'); p.rect(-20, 20, 40, 8, '#aab4c8', 3); p.path(c => { c.moveTo(-15, 3); c.quadraticCurveTo(-5, -4, 4, 3); c.lineTo(16, 3); c.lineTo(17.4, 17); c.lineTo(-17.4, 17); c.closePath(); }, '#2f5fd8', 0); p.poly([-15, -14, 15, -14, 6, -21, -6, -21], '#aab4c8', 2); p.rect(-5, -29, 10, 9, '#3a4258', 2, 2); p.eyes(0, 9, 7, 2.8, 0); p.circ(-7, 9, 3, '#ffffff', 0); p.circ(7, 9, 3, '#ffffff', 0); p.circ(-6.4, 9.4, 1.7, INK, 0); p.circ(7.6, 9.4, 1.7, INK, 0); p.line([-3, 14, 3, 14], '#ffffff', 1.8); p.line([-13, -9, -6, -2], '#8f9ab0', 1.8); p.line([12, -10, 6, -3], '#8f9ab0', 1.8); p.gloss(-10, -8, 3, 4, 0.2); }, 0.14);
    p.path(c => { c.moveTo(2, -29); c.bezierCurveTo(12, -40, 20, -28, 12, -25); c.bezierCurveTo(24, -24, 24, -12, 15, -15); c.quadraticCurveTo(4, -18, 2, -29); c.closePath(); }, '#eef2f8', 2, [2, -36, 22, 22]);
  },
  router(p) {
    for (const [x, r] of [[-20, -0.3], [0, 0], [20, 0.3]]) p.move(x, 2, () => { p.rect(-2.6, -32, 5.2, 34, '#39406a', 2.6, 2); p.circ(0, -32, 3.4, '#5c6698', 1.6); }, r);
    p.path(c => { c.moveTo(-30, 26); c.lineTo(-33, 8); c.quadraticCurveTo(-32, -2, -22, -2); c.lineTo(22, -2); c.quadraticCurveTo(32, -2, 33, 8); c.lineTo(30, 26); c.closePath(); }, '#eef2ff', 2.4, [-33, -2, 66, 28]); p.rect(-26, 12, 52, 9, '#1a2040', 4, 1.6); ['#48ffd2', '#48ffd2', '#ff5a6a', '#ffe14a', '#2a3466'].forEach((col, i) => p.circ(-18 + i * 9, 16.5, 2.4, col, 0)); p.eye(-10, 4, 4.6, 0.6); p.line([6, 4, 14, 4], INK, 2.6); p.smile(0, 5, 3); p.blush(0, 7, 17, 2.4); p.rect(-24, 25, 10, 5, '#39406a', 2, 1.6); p.rect(14, 25, 10, 5, '#39406a', 2, 1.6); p.gloss(-22, 3, 2.4, 4, 0.2);
  },
  hdd(p) {
    p.rect(-25, -32, 50, 64, '#8b95ac', 6); for (const [x, y] of [[-20, -27], [20, -27], [-20, 27], [20, 27]]) { p.circ(x, y, 2.6, '#5a6478', 1.2); } p.circ(0, -6, 20, '#d8deea', 2.2); arc(p, 0, -6, 15, 2.6, 4.4, '#ffffff', 3); arc(p, 0, -6, 11, -0.4, 1, '#a8b2c6', 2); p.circ(0, -6, 6, '#9aa4b8', 1.8); p.tube([17, 23, 8, 5], '#3a4258', 4); p.circ(17, 23, 5.4, '#3a4258', 2); p.poly([4, 5, 9, 2, 9, 9], '#ff5a6a', 1.2);
    p.eyes(0, -7, 9, 3); p.smile(0, -3, 3); p.rect(-20, 16, 24, 13, '#fff6e0', 2, 1.6); p.text('딸깍', -8, 22.6, 8, '#5a4020', '"Malgun Gothic", sans-serif'); p.gloss(-18, -27, 5, 1.4, 0);
  },
  cpu(p) {
    for (let i = -2; i <= 2; i++) for (const [x, y, w, h] of [[i * 9 - 2, -33, 4, 10], [i * 9 - 2, 23, 4, 10], [-33, i * 9 - 2, 10, 4], [23, i * 9 - 2, 10, 4]]) p.rect(x, y, w, h, '#ffd23f', 1, 1.4);
    p.rect(-26, -26, 52, 52, '#1f7a5c', 6); p.rect(-19, -19, 38, 38, '#d6dcea', 5, 2); p.line([-14, -14, -14, -9], '#8f9ab0', 1.8); p.circ(14, 14, 2, '#8f9ab0', 0); p.eye(-7, -4, 5.6, 0.4, '#c9fff0'); p.eye(7, -4, 5.6, 0.4, '#c9fff0'); p.smile(0, 5, 5); p.blush(0, 5, 13, 2.6);
    p.alpha(0.95, () => { for (const [x, y, r] of [[15, -21, 2.4]]) p.circ(x, y, r, '#ffffff', 1.2); p.oval(25, -30, 9, 6, '#ffffff', 1.4); }); p.text('나?', 25, -29.6, 6.4, INK, '"Malgun Gothic", sans-serif'); p.gloss(-12, -15, 5, 1.6, 0);
  },
  fwbrick(p) {
    p.path(c => { c.moveTo(-24, -8); c.quadraticCurveTo(-29, -22, -17, -35); c.quadraticCurveTo(-15, -23, -7, -22); c.quadraticCurveTo(-5, -32, 4, -37); c.quadraticCurveTo(4, -26, 12, -22); c.quadraticCurveTo(17, -26, 19, -32); c.quadraticCurveTo(29, -20, 24, -8); c.closePath(); }, '#ff7a22', 2.2, [-26, -37, 52, 30]); p.flat(c => { c.moveTo(-14, -8); c.quadraticCurveTo(-16, -18, -9, -22); c.quadraticCurveTo(-3, -14, 1, -25); c.quadraticCurveTo(6, -14, 13, -18); c.quadraticCurveTo(17, -12, 13, -8); c.closePath(); }, '#ffe14a');
    p.rect(-30, -11, 60, 33, '#c8482f', 4, 2.6); p.line([-30, 0, -20, 0], '#7a2418', 2); p.line([20, 11, 30, 11], '#7a2418', 2); p.line([-20, 0, -20, 10], '#7a2418', 2); p.line([21, 0, 21, 11], '#7a2418', 2); p.eye(-9, 1, 6, 0.8); p.eye(9, 1, 6, 0.8); p.grin(0, 10, 5); p.tube([-14, 22, -20, 31], '#7a2418', 4); p.tube([13, 22, 20, 28], '#7a2418', 4); p.oval(-22, 32, 6, 3, '#ffd23f', 1.6); p.oval(23, 30, 6, 3, '#ffd23f', 1.6, -0.4); p.gloss(-22, -7, 6, 1.6, 0); for (const y of [-4, 4, 12]) p.line([-33, y, -38, y], '#ffffff', 2);
  },
  rootkey(p) {
    p.rect(-4.5, 2, 9, 30, '#ffcf33', 3); p.rect(4, 17, 10, 6, '#ffcf33', 1, 2); p.rect(4, 25, 13, 6, '#ffcf33', 1, 2); p.path(c => { c.moveTo(0, -34); c.lineTo(20, -24); c.lineTo(20, -8); c.quadraticCurveTo(14, 7, 0, 9); c.quadraticCurveTo(-14, 7, -20, -8); c.lineTo(-20, -24); c.closePath(); }, '#ffd84a', 2.6, [-20, -34, 40, 43]);
    p.path(c => { c.moveTo(0, -27); c.lineTo(14, -20); c.lineTo(14, -9); c.quadraticCurveTo(10, 1, 0, 3); c.quadraticCurveTo(-10, 1, -14, -9); c.lineTo(-14, -20); c.closePath(); }, '#123a48', 1.8, [-14, -27, 28, 30]); p.text('#', 0, -18, 12, '#48ffd2'); p.circ(-5, -8, 2.4, '#48ffd2', 0); p.circ(5, -8, 2.4, '#48ffd2', 0); arc(p, 0, -5.6, 3.4, 0.2, 2.9, '#48ffd2', 1.8); p.gloss(-14, -25, 4, 1.8); star(p.c, 25, -27, 6, '#ffffff'); star(p.c, -25, 12, 4.6, '#48ffd2');
  },
  exadmin(p) {
    
    p.alpha(0.95, () => p.path(c => { c.moveTo(-21, -8); c.quadraticCurveTo(-21, -31, 0, -31); c.quadraticCurveTo(21, -31, 21, -8); c.lineTo(25, 24); c.quadraticCurveTo(20, 33, 15, 25); c.quadraticCurveTo(10, 18, 6, 27); c.quadraticCurveTo(1, 35, -4, 27); c.quadraticCurveTo(-9, 18, -14, 26); c.quadraticCurveTo(-21, 34, -25, 24); c.closePath(); }, '#cfd9f4', 2.4, [-25, -31, 50, 64]));
    p.path(c => c.roundRect(-16, -24, 32, 23, 9), '#141a38', 2, [-16, -24, 32, 23]); for (const s of [-1, 1]) { p.line([s * 7 - 3, -18, s * 7 + 3, -12], '#ff5a6a', 2.6); p.line([s * 7 + 3, -18, s * 7 - 3, -12], '#ff5a6a', 2.6); } arc(p, 0, -3, 3.6, Math.PI + 0.3, TAU - 0.3, '#ff5a6a', 1.8);
    p.circ(-21, -13, 5, '#8a5a78', 2); p.circ(21, -13, 5, '#8a5a78', 2); p.tube([0, -31, 3, -37], '#7a84a8', 2.4); p.circ(4, -38, 3.6, '#6a4a5a', 1.6); p.rect(-13, 4, 26, 13, '#e8485a', 3, 1.8); p.text('BAN', 0, 11, 9.6, '#ffffff'); p.c.beginPath(); p.c.ellipse(0, -34, 16, 4, -0.1, 0, TAU); p.c.lineWidth = 3; p.c.strokeStyle = '#ffd84a'; p.c.stroke(); p.gloss(-12, -27, 5, 1.6); bits(p, [[22, 12, 5], [27, 3, 4], [-29, 14, 4], [-26, 4, 3]], ['#ff5a4a', '#48ffd2']);
  },

  // ---------- 퓨즈 머신: 일반 ----------
  f_pencil(p) {
    p.move(0, 0, () => { p.rect(-9, -20, 18, 36, '#ffcf33', 2); p.rect(-3, -20, 6, 36, '#ffe47a', 0, 0); p.poly([-9, 16, 9, 16, 0, 33], '#ffe0b8'); p.poly([-3.4, 26, 3.4, 26, 0, 33], '#2a2440', 0); p.rect(-10, -26, 20, 7, '#b8c0d0', 1, 2); p.rect(-9, -35, 18, 10, '#ff8fb0', 4); p.eyes(0, -8, 4.6, 2.4); p.smile(0, -3, 2.8); p.blush(0, -2, 6.4, 1.8); p.gloss(-5, 4, 1.4, 7, 0, 0.5); }, 0.42);
    p.c.lineWidth = 2.4; p.c.strokeStyle = '#48ffd2'; p.c.beginPath(); p.c.moveTo(-29, 26); p.c.bezierCurveTo(-22, 18, -20, 34, -13, 28); p.c.stroke();
  },
  f_eraser(p) {
    p.move(0, 2, () => { p.rect(-27, -15, 54, 31, '#ffffff', 7); p.rect(-12, -17, 41, 35, '#3f8cf0', 5); p.rect(-12, -17, 8, 35, '#1f5cc0', 2, 0); p.rect(-4, -17, 6, 35, '#ffffff', 0, 0); p.eyes(13, -3, 6.6, 2.8); p.smile(13, 2, 3.6); p.blush(13, 4, 10, 2.2); p.gloss(8, -13, 8, 1.6, 0); p.poly([-28, 2, -20, 9, -22, 16, -27, 12], '#e6e0ee', 0); }, -0.3);
    for (const [x, y, r] of [[-25, 25, 3], [-17, 29, 2.4], [-30, 18, 2]]) p.circ(x, y, r, '#d8dcea', 1.2); bits(p, [[-32, 4, 4], [-30, -4, 3]]);
  },
  f_balloon(p) {
    p.c.lineWidth = 2; p.c.strokeStyle = '#8a3050'; p.c.beginPath(); p.c.moveTo(0, 20); p.c.bezierCurveTo(8, 24, -7, 28, 1, 35); p.c.stroke(); p.path(c => { c.moveTo(0, 18); c.bezierCurveTo(-32, 6, -30, -34, 0, -34); c.bezierCurveTo(30, -34, 32, 6, 0, 18); c.closePath(); }, '#ff4f78', 2.4, [-26, -34, 52, 52]); p.poly([-5, 22, 5, 22, 0, 15], '#e0305c', 1.8);
    p.eyes(0, -10, 8, 3.2); p.grin(0, -4, 4); p.blush(0, -3, 15, 3); p.gloss(-12, -22, 5, 8, 0.5, 0.6); bits(p, [[24, -32, 5], [30, -24, 4], [-31, -30, 4]]);
  },
  // ---------- 고급 ----------
  f_sock(p) {
    p.path(c => { c.moveTo(-13, -31); c.lineTo(12, -31); c.lineTo(12, 4); c.quadraticCurveTo(13, 10, 21, 13); c.quadraticCurveTo(31, 18, 27, 26); c.quadraticCurveTo(24, 31, 14, 31); c.lineTo(-3, 31); c.quadraticCurveTo(-15, 30, -14, 16); c.closePath(); }, '#6fe08a', 2.4, [-14, -31, 42, 62]);
    p.clip(c => { c.moveTo(-13, -31); c.lineTo(12, -31); c.lineTo(12, 4); c.quadraticCurveTo(13, 10, 21, 13); c.quadraticCurveTo(31, 18, 27, 26); c.quadraticCurveTo(24, 31, 14, 31); c.lineTo(-3, 31); c.quadraticCurveTo(-15, 30, -14, 16); c.closePath(); }, () => { p.rect(-20, -20, 40, 5, '#ffffff', 0, 0); p.rect(-20, -12, 40, 4, '#ff6fa8', 0, 0); p.circ(29, 26, 12, '#ff6fa8', 0); p.circ(-14, 31, 12, '#ff6fa8', 0); }); p.rect(-16, -34, 31, 9, '#ffffff', 4, 2.2); for (let i = 0; i < 5; i++) p.line([-11 + i * 5.4, -32, -11 + i * 5.4, -27], '#b8c8c0', 1.4);
    p.eyes(-1, 1, 6, 2.8); p.smile(-1, 6, 3.2); p.blush(-1, 8, 10, 2.2); p.c.setLineDash([2, 3]); p.line([-11, 13, 8, 17], '#2a8a4a', 1.6); p.c.setLineDash([]); p.line([22, -10, 25, -15], '#ffffff', 2); p.line([26, -6, 31, -8], '#ffffff', 2);
  },
  f_brush(p) {
    p.move(0, 0, () => { p.path(c => { c.moveTo(-6, 33); c.quadraticCurveTo(-8, 8, -4, -4); c.lineTo(-7, -30); c.quadraticCurveTo(0, -36, 7, -30); c.lineTo(5, -4); c.quadraticCurveTo(9, 8, 6, 33); c.quadraticCurveTo(0, 37, -6, 33); c.closePath(); }, '#2fc8e0', 2.4, [-8, -34, 16, 70]); for (let i = 0; i < 4; i++) p.rect(5, -30 + i * 6, 13, 5, ['#ffffff', '#8fe6ff'][i % 2], 1, 1.8); p.path(c => { c.moveTo(16, -32); c.quadraticCurveTo(25, -32, 22, -25); c.quadraticCurveTo(28, -18, 20, -13); c.quadraticCurveTo(17, -8, 16, -8); c.closePath(); }, '#ff8fd0', 1.8, [16, -32, 12, 24]); p.eyes(0, 8, 3.4, 2.2); p.smile(0, 12, 2.4); p.blush(0, 13, 5, 1.6); p.gloss(-3, 24, 1.2, 5, 0, 0.6); }, -0.34);
    for (const [x, y, r] of [[25, 8, 4], [20, 19, 3], [30, 18, 2.4]]) p.alpha(0.85, () => { p.circ(x, y, r, '#dff8ff', 1.4); p.gloss(x - 1, y - 1, 1, 0.8); });
  },
  f_yoyo(p) {
    p.c.lineWidth = 2.4; p.c.strokeStyle = '#ffffff'; p.c.beginPath(); p.c.moveTo(4, -10); p.c.bezierCurveTo(10, -24, -8, -26, -14, -33); p.c.stroke(); p.circ(-17, -33, 4, null, 2.4); p.circ(0, 7, 25, '#ff8a2e'); p.circ(0, 7, 19, '#ffd23f', 2); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; p.circ(Math.cos(a) * 22, 7 + Math.sin(a) * 22, 1.8, '#fff3c0', 0); }
    p.circ(0, 7, 13, '#4f9ff0', 2); p.eyes(0, 5, 5, 2.6); p.grin(0, 9, 3.6); p.gloss(-13, -7, 6, 3); arc(p, 0, 7, 30, -0.5, 0.4, '#ffffff', 2.2); arc(p, 0, 7, 30, 2.6, 3.5, '#ffffff', 2.2);
  },
  // ---------- 희귀 ----------
  f_umbrella(p) {
    p.tube([0, -22, 0, 24, 3, 30, 9, 30, 12, 25], '#8a5a36', 4); p.path(c => { c.moveTo(-33, 4); c.quadraticCurveTo(-30, -30, 0, -31); c.quadraticCurveTo(30, -30, 33, 4); c.quadraticCurveTo(27, -4, 20, 4); c.quadraticCurveTo(10, -5, 0, 4); c.quadraticCurveTo(-10, -5, -20, 4); c.quadraticCurveTo(-27, -4, -33, 4); c.closePath(); }, '#3f8cf0', 2.4, [-33, -31, 66, 36]);
    p.path(c => { c.moveTo(-20, 4); c.quadraticCurveTo(-18, -24, 0, -31); c.quadraticCurveTo(18, -24, 20, 4); c.quadraticCurveTo(10, -5, 0, 4); c.quadraticCurveTo(-10, -5, -20, 4); c.closePath(); }, '#9fd0ff', 1.8, [-20, -31, 40, 36]); p.line([0, -30, 0, 3], '#2a66c0', 1.6); p.circ(0, -33, 3, '#ffd23f', 1.6); p.eyes(0, -11, 8, 3); p.smile(0, -6, 4); p.blush(0, -4, 13, 2.4); p.gloss(-22, -14, 3, 7, 0.6); for (const [x, y] of [[-24, 16], [-14, 25], [22, 14], [27, 24]]) p.line([x, y, x - 2, y + 6], '#48ffd2', 2.4);
  },
  f_bulb(p) {
    for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; p.line([Math.cos(a) * 28, -8 + Math.sin(a) * 26, Math.cos(a) * 34, -8 + Math.sin(a) * 29], '#ffe14a', 2.6); }
    p.path(c => { c.moveTo(-9, 16); c.quadraticCurveTo(-10, 8, -17, 2); c.bezierCurveTo(-30, -14, -18, -32, 0, -32); c.bezierCurveTo(18, -32, 30, -14, 17, 2); c.quadraticCurveTo(10, 8, 9, 16); c.closePath(); }, '#fff0a0', 2.4, [-22, -32, 44, 48]); p.line([-5, 14, -8, 0, -3, 3, 0, -2, 3, 3, 8, 0, 5, 14], '#ff9a2e', 2); p.rect(-10, 15, 20, 5, '#b8c0d0', 2, 2); p.rect(-9, 20, 18, 5, '#98a2b8', 2, 2); p.rect(-7, 25, 14, 5, '#b8c0d0', 2, 2); p.circ(0, 31, 3, '#39406a', 1.6); p.eyes(0, -13, 8, 3.2); p.grin(0, -7, 4); p.blush(0, -6, 14, 2.6); p.gloss(-11, -23, 4, 6, 0.6, 0.8);
  },
  f_boomer(p) {
    const shape = c => { c.moveTo(-30, 20); c.quadraticCurveTo(-22, -28, 0, -30); c.quadraticCurveTo(22, -28, 30, 20); c.quadraticCurveTo(27, 29, 18, 24); c.quadraticCurveTo(12, -2, 0, -4); c.quadraticCurveTo(-12, -2, -18, 24); c.quadraticCurveTo(-27, 29, -30, 20); c.closePath(); };
    p.path(shape, '#ff8a3a', 2.6, [-30, -30, 60, 58]); p.clip(shape, () => { for (const s of [-1, 1]) { p.move(s * 24, 14, () => { p.rect(-12, -3, 24, 5, '#ffffff', 0, 0); p.rect(-12, 4, 24, 4, '#2f7de0', 0, 0); }, s * 0.25); } p.poly([-6, -32, 6, -32, 0, -22], '#2f7de0', 0); }); p.path(shape, null, 2.2); p.eyes(0, -15, 8, 2.8); p.smile(0, -11, 3.6); p.blush(0, -9, 14, 2.4); p.gloss(-15, -18, 2, 7, 0.6);
    arc(p, 0, 4, 34, -0.1, 0.7, '#48ffd2', 2.4); arc(p, 0, 4, 34, 2.5, 3.2, '#48ffd2', 2.4); p.poly([-3, 18, 5, 14, 4, 23], '#48ffd2', 1.4); arc(p, 0, 22, 8, -2.6, 0.6, '#48ffd2', 2.2);
  },
  // ---------- 영웅 ----------
  f_pingpong(p) {
    p.move(-7, 4, () => { p.rect(-5, 14, 10, 21, '#c98a4c', 4); p.oval(0, -4, 20, 22, '#e83a4a'); p.rect(-9, 13, 18, 6, '#e0a868', 2, 2); p.gloss(-9, -14, 4, 7, 0.6, 0.4); }, -0.35); p.circ(12, 2, 18, '#ffa63a'); p.eyes(12, 0, 7, 3); p.grin(12, 5, 4); p.blush(12, 6, 12, 2.4); p.gloss(4, -8, 5, 2.8); for (const [x, y] of [[-24, -31], [-15, -35]]) p.line([x, y, x + 5, y + 5], '#ffffff', 2); star(p.c, 27, -24, 6, '#ffe14a'); star(p.c, 20, -32, 4, '#ffffff');
  },
  f_rope(p) {
    p.tube([-25, 4, -31, -20, -14, -33, 12, -33, 31, -21, 25, 4], '#ff5fae', 4); for (const [x, y] of [[-29, -16], [-13, -32], [10, -33], [29, -18]]) p.circ(x, y, 3, '#ffffff', 1.4); for (const s of [-1, 1]) { p.move(s * 24, 14, () => { p.rect(-5, -12, 10, 25, '#8f5cff', 4); p.rect(-6, -14, 12, 5, '#ffe14a', 2, 1.8); for (const y of [-4, 1, 6]) p.line([-4, y, 4, y], '#5a30c0', 1.6); }, s * 0.2); }
    p.circ(0, 4, 17, '#c58bff'); p.eyes(0, 1, 7, 3); p.grin(0, 6, 4); p.blush(0, 7, 11, 2.4); p.line([-6, 20, -8, 28], '#7a48c8', 4); p.line([6, 20, 8, 28], '#7a48c8', 4); p.oval(-9, 30, 5, 3, '#ffffff', 1.8); p.oval(9, 30, 5, 3, '#ffffff', 1.8); p.gloss(-7, -6, 5, 2.4); p.line([-12, 35, 12, 35], '#ffffff88', 2);
  },
  f_racket(p) {
    p.move(0, 0, () => {
      p.rect(-3, 8, 6, 14, '#c8d0e0', 1, 2); p.rect(-5, 18, 10, 19, '#8a3ad0', 3); for (const y of [22, 27, 32]) p.line([-4, y + 2, 4, y - 1], '#c58bff', 1.6); p.poly([-8, 4, 8, 4, 3, 13, -3, 13], '#8a3ad0', 2); p.oval(0, -14, 20, 23, '#f5f0ff', 2.6); p.clip(c => c.ellipse(0, -14, 16, 19, 0, 0, TAU), () => { p.flat(c => c.rect(-20, -40, 40, 50), '#2c1a52'); for (let i = -5; i <= 5; i++) { p.line([i * 4, -38, i * 4, 10], '#d8c8ff', 1.1); p.line([-20, -14 + i * 4.4, 20, -14 + i * 4.4], '#d8c8ff', 1.1); } });
      p.c.beginPath(); p.c.ellipse(0, -14, 18, 21, 0, 0, TAU); p.c.lineWidth = 4; p.c.strokeStyle = '#c58bff'; p.c.stroke(); p.eye(-6.4, -15, 5.4, 0.6); p.eye(6.4, -15, 5.4, 0.6); p.grin(0, -7, 4); p.gloss(-11, -29, 4, 1.8);
    }, 0.36); star(p.c, -23, -22, 6, '#ffe14a'); star(p.c, -27, 6, 4, '#48ffd2'); bits(p, [[-22, 22, 5], [-29, 16, 4], [-17, 30, 3]]);
  },
  // ---------- 비밀 ----------
  f_tape(p) {
    p.path(c => { c.moveTo(16, 14); c.lineTo(33, 18); c.lineTo(31, 22); c.lineTo(34, 25); c.lineTo(30, 28); c.lineTo(32, 32); c.lineTo(6, 28); c.closePath(); }, '#fff0b0', 2.2, [6, 14, 28, 18]);
    p.circ(-2, -1, 28, '#f2b84a'); p.circ(-2, -1, 24, '#ffd77a', 1.6); arc(p, -2, -1, 21, 3.4, 5, '#fff6d0', 3); p.circ(-2, -1, 13, '#fff8e8', 2.4); p.circ(-2, -1, 11, '#5a3a90', 1.6); p.eye(-6.4, -3, 4.4, 0.6, '#fff'); p.eye(2.6, -3, 4.4, 0.6, '#fff'); arc(p, -2, 2, 3.4, 0.2, 2.9, '#ffe14a', 2); p.gloss(-17, -17, 6, 3); for (let i = 0; i < 3; i++) p.line([18 + i * 4, 18 + i, 17 + i * 4, 26 + i], '#e0a840', 1.4); star(p.c, 25, -24, 7, '#ffffff'); star(p.c, -30, 20, 5, '#ff5a4a');
  },
  f_paper(p) {
    p.move(0, 0, () => { p.path(c => { c.moveTo(-22, -27); c.quadraticCurveTo(-6, -33, 12, -28); c.lineTo(24, -16); c.quadraticCurveTo(20, 4, 24, 26); c.quadraticCurveTo(4, 33, -20, 28); c.quadraticCurveTo(-25, 2, -22, -27); c.closePath(); }, '#ffffff', 2.4, [-24, -32, 48, 64]); p.poly([12, -28, 12, -16, 24, -16], '#bcd6f2', 2); for (const y of [-19, 18, 23]) p.line([-16, y, y < 0 ? 5 : 16, y], '#a8c4e8', 1.8); p.line([-14, -29, -14, 28], '#ff9aa8', 1.4); p.eye(-6, -4, 5.8, 0.6, '#e6f6ff'); p.eye(10, -4, 5.8, -0.6, '#e6f6ff'); p.grin(2, 5, 5); p.blush(2, 6, 14, 2.8); p.gloss(-17, -22, 4, 1.8); }, 0.1);
    for (const s of [-1, 1]) p.path(c => { c.moveTo(s * 23, 2); c.quadraticCurveTo(s * 33, -14, s * 35, -4); c.lineTo(s * 30, 0); c.lineTo(s * 34, 5); c.quadraticCurveTo(s * 28, 10, s * 23, 8); c.closePath(); }, '#d6ecff', 1.8, [s * 29 - 6, -14, 12, 24]); star(p.c, -27, -26, 6, '#ffe14a'); star(p.c, 28, 27, 5, '#ff5a4a');
  },
  f_shuttle(p) {
    
    p.move(0, 0, () => {
      for (const k of [-3, 3, -2, 2, -1, 1, 0]) p.move(0, 12, () => { p.path(c => { c.moveTo(-2, 0); c.quadraticCurveTo(-8, -26, -5, -43); c.quadraticCurveTo(0, -48, 5, -43); c.quadraticCurveTo(8, -26, 2, 0); c.closePath(); }, k % 2 ? '#e8f0ff' : '#ffffff', 2, [-7, -46, 14, 46]); p.line([0, -2, 0, -38], '#b8c8e4', 1.4); for (const y of [-30, -22]) { p.line([0, y, -3.6, y - 4], '#c8d6ee', 1.2); p.line([0, y, 3.6, y - 4], '#c8d6ee', 1.2); } }, k * 0.2);
      p.c.beginPath(); p.c.moveTo(-14, -9); p.c.quadraticCurveTo(0, -3, 14, -9); p.c.lineWidth = 3; p.c.strokeStyle = '#ff5a4a'; p.c.stroke(); p.c.beginPath(); p.c.moveTo(-10, 0); p.c.quadraticCurveTo(0, 5, 10, 0); p.c.lineWidth = 2.4; p.c.strokeStyle = '#ffd23f'; p.c.stroke();
      p.path(c => { c.moveTo(-14, 8); c.lineTo(14, 8); c.quadraticCurveTo(17, 32, 0, 33); c.quadraticCurveTo(-17, 32, -14, 8); c.closePath(); }, '#fff2d8', 2.4, [-15, 8, 30, 25]); p.rect(-15, 5, 30, 6, '#ff5a4a', 3, 2); p.eye(-6, 17, 5, 0.5); p.eye(6, 17, 5, -0.5); p.grin(0, 23, 4); p.blush(0, 24, 11, 2.2); p.gloss(-8, 13, 3, 1.4);
      p.poly([-9, -33, -11, -42, -5, -38, 0, -45, 5, -38, 11, -42, 9, -33], '#ffcf33', 1.8);
    }, 0.12, 0.86); star(p.c, -27, -18, 7, '#ffe14a'); star(p.c, 28, -10, 6, '#ffffff'); star(p.c, 24, 22, 5, '#ff5a4a'); star(p.c, -25, 22, 4, '#48ffd2');
  },
});

Object.assign(ITEM_MOTION, {
  mailbox: 'wobble', pixfly: 'hover', halfbench: 'blink', watercan: 'wobble', birdhouse: 'ring', tumble: 'lag', nosignal: 'breathe', scorpion: 'lag', warpjar: 'blink', pyramid: 'lag',
  acorn: 'hop', hedgehog: 'breathe', owl: 'wobble', fox: 'breathe', spirit: 'hover', sled: 'lag', igloo: 'breathe', seal: 'wobble', mammoth: 'hop', yeti: 'breathe',
  battery: 'breathe', popcorn: 'hop', gpu: 'ring', kettle: 'ring', bsdevil: 'hover', noname: 'blink', nullframe: 'hover', crackeye: 'hover', holedonut: 'spin', jelly: 'hover',
  ramcard: 'wobble', lanball: 'hop', thermal: 'melt', router: 'breathe', hdd: 'ring', cpu: 'breathe', fwbrick: 'hop', rootkey: 'hover', exadmin: 'hover',
  f_pencil: 'wobble', f_eraser: 'hop', f_balloon: 'hover', f_sock: 'hop', f_brush: 'wobble', f_yoyo: 'hover', f_umbrella: 'hover', f_bulb: 'breathe', f_boomer: 'spin', f_pingpong: 'hop', f_rope: 'hop', f_racket: 'wobble', f_tape: 'hover', f_paper: 'hover', f_shuttle: 'hover',
});
