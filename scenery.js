'use strict';
// 지형 바닥은 한 번만 그려 두고(캐시) 계속 재사용합니다.
const BASE_PAD = 310;                                 // 우리 아래 여백 (조이스틱과 버튼 자리)
const BAKE = 1.5, EDGE = 22;                         // EDGE: 아래 지형 위로 겹치는 물결 경계
const groundCache = {};

function blot(c, x, y, r, color, a, ry = r) { glow(c, x, y, r, color, a, ry); }
function strokeCurve(c, pts, color, w) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length - 2; i += 2) c.quadraticCurveTo(pts[i], pts[i + 1], (pts[i] + pts[i + 2]) / 2, (pts[i + 1] + pts[i + 3]) / 2); c.lineWidth = w; c.strokeStyle = color; c.stroke(); }
function vgrad(c, h, ...stops) { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function rock(p, x, y, r, color, rnd) {
  shadow(p.c, x, y + r * 0.6, r * 1.1, 0.55);
  const pts = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, k = r * (0.8 + rnd() * 0.3); pts.push(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.75); }
  p.poly(pts, color, 2); p.gloss(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.14, -0.4, 0.45);
}
function blades(c, rnd, n, w, h, cols, len) {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, l = len * (0.5 + rnd()); c.strokeStyle = cols[Math.floor(rnd() * cols.length)]; c.lineWidth = 1 + rnd() * 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rnd() * 4 - 2, y - l * 0.6, x + rnd() * 8 - 4, y - l); c.stroke(); }
}
const GROUND = {
  none(c, p, rnd, w, h) {
    c.fillStyle = vgrad(c, h, '#86d56a', '#6cc356', '#5fb74e'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 80, i % 2 ? '#b9f07f' : '#3f9442', 0.2);
    const path = []; for (let y = -30; y <= h + 60; y += 70) path.push(w / 2 + Math.sin(y / 105) * 52, y);
    c.lineCap = 'round'; strokeCurve(c, path, '#4f9a3e', 92); strokeCurve(c, path, '#c79a5e', 80); strokeCurve(c, path, '#dcb478', 66); c.save(); c.setLineDash([2, 26]); strokeCurve(c, path, '#b98a50', 10); c.setLineDash([1, 41]); c.translate(18, 7); strokeCurve(c, path, '#f0d19c', 7); c.restore();
    blades(c, rnd, 900, w, h, ['#4fa544', '#93e06c', '#3f8f3c', '#b8f088'], 10);
    for (let i = 0; i < 30; i++) { const x = rnd() * w, y = rnd() * h, col = ['#ffffff', '#ffd84a', '#ff8fc0', '#a8c8ff'][i % 4]; if (Math.abs(x - w / 2 - Math.sin(y / 105) * 52) < 46) continue; for (let k = 0; k < 5; k++) p.circ(x + Math.cos(k * TAU / 5) * 4, y + Math.sin(k * TAU / 5) * 4, 2.9, col, 0.8); p.circ(x, y, 2.3, '#ffb52e', 0.8); }
    // 로딩 원 모양 징검돌
    for (const [x, y] of [[110, 430], [488, 90]]) for (let k = 0; k < 8; k++) c.globalAlpha = 0.3 + k * 0.09, p.oval(x + Math.cos(k * TAU / 8) * 42, y + Math.sin(k * TAU / 8) * 36, 11, 8, '#e6ecd8', 1.8); c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) rock(p, i % 2 ? 22 + rnd() * 30 : w - 22 - rnd() * 30, rnd() * h, 9 + rnd() * 9, '#a8b0a4', rnd);
  },
  sand(c, p, rnd, w, h, feats) {
    c.fillStyle = vgrad(c, h, '#f7df9f', '#eccb84', '#e2b668'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) blot(c, rnd() * w, rnd() * h, 60 + rnd() * 90, i % 2 ? '#fff3c8' : '#c48a44', 0.22);
    for (let k = 0; k < 22; k++) { const y = k * 31 + rnd() * 12, pts = []; for (let x = -20; x <= w + 60; x += 46) pts.push(x, y + Math.sin(x / 70 + k * 1.7) * 9 + rnd() * 4); strokeCurve(c, pts, '#c28e4a66', 5); c.save(); c.translate(0, -3); strokeCurve(c, pts, '#fff4cfaa', 2); c.restore(); }
    for (let i = 0; i < 500; i++) { c.fillStyle = rnd() > 0.5 ? '#b9854466' : '#fff6d888'; c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
    for (const f of feats) {
      const g = c.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r); g.addColorStop(0, '#8a5a28'); g.addColorStop(0.7, '#b07a3a'); g.addColorStop(1, '#d9a85a'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill();
      for (let k = 4; k > 0; k--) { c.beginPath(); c.arc(f.x, f.y, f.r * k / 4.4, k, k + 4.4); c.lineWidth = 2.4; c.strokeStyle = k % 2 ? '#6b431b66' : '#f5d59a66'; c.stroke(); }
      p.text('LAG', f.x, f.y, 17, '#5a3512aa');
    }
    // 렉 걸린 바위: 잔상
    for (const [x, y, r] of [[60, 120, 17], [520, 330, 20], [88, 540, 15]]) for (const [k, a] of [[2, 0.25], [1, 0.5], [0, 1]]) { c.globalAlpha = a; rock(p, x - k * 13, y, r, '#c9955a', seeded(9)); } c.globalAlpha = 1;
    for (const [x, y] of [[545, 90], [40, 340], [540, 560]]) { shadow(c, x, y + 22, 20); p.rect(x - 15, y - 5, 12, 7, '#4fa860', 4, 2); p.rect(x + 4, y - 11, 12, 7, '#4fa860', 4, 2); p.rect(x - 7, y - 26, 14, 48, '#5cbc70', 7, 2.4); p.circ(x + 3, y - 27, 4, '#ff6fa8', 1.4); }
  },
  trees(c, p, rnd, w, h) {
    c.fillStyle = vgrad(c, h, '#2d7a54', '#266a4b', '#1f5a42'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 90, i % 2 ? '#62c486' : '#0e3327', 0.24);
    for (let k = 0; k < 9; k++) { const x = rnd() * (w - 100), y = rnd() * (h - 100); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const d = Math.hypot(i - 2.5, j - 2.5); if (rnd() * 3.4 < d - 0.6) continue; c.globalAlpha = 0.34; c.fillStyle = (i + j) % 2 ? '#ff3fd2' : '#140a1e'; c.fillRect(x + i * 14, y + j * 14, 14, 14); } } c.globalAlpha = 1;
    for (let i = 0; i < 420; i++) { c.fillStyle = ['#3f9a62', '#1c4f39', '#7a9a4a', '#4a7a3f'][i % 4]; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 4, 1.9, rnd() * 3, 0, TAU); c.fill(); } c.globalAlpha = 1;
    blades(c, rnd, 500, w, h, ['#3f9a62', '#1d5a40', '#66c48a'], 11);
    for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * h; blot(c, x, y - 4, 24, '#7dffd8', 0.35); p.rect(x - 2, y - 4, 4, 9, '#e9fff6', 2, 1.4); p.path(k => { k.arc(x, y - 4, 7, Math.PI, 0); k.closePath(); }, i % 3 ? '#4ff0c0' : '#ff7fe0', 1.6, [x - 7, y - 11, 14, 8]); }
    for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * 5, y - 18 + Math.abs(k) * 2, x + k * 9, y - 12 + Math.abs(k) * 3); c.lineWidth = 3; c.strokeStyle = k % 2 ? '#3f9f66' : '#2c7f52'; c.stroke(); } }
  },
  ice(c, p, rnd, w, h) {
    c.fillStyle = vgrad(c, h, '#d4f3ff', '#abe0f7', '#8ccdef'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 100, i % 2 ? '#ffffff' : '#4f9fd8', 0.26);
    c.save(); c.rotate(-0.42); for (let i = 0; i < 26; i++) { const x = rnd() * 900 - 300, y = rnd() * 1000; c.fillStyle = '#ffffff'; c.globalAlpha = 0.1 + rnd() * 0.16; c.fillRect(x, y, 60 + rnd() * 160, 4 + rnd() * 16); } c.restore(); c.globalAlpha = 1;
    for (let i = 0; i < 15; i++) { let x = rnd() * w, y = rnd() * h, a = rnd() * TAU; const pts = [x, y]; for (let k = 0; k < 6; k++) { a += rnd() * 1.2 - 0.6; x += Math.cos(a) * 24; y += Math.sin(a) * 24; pts.push(x, y); if (rnd() > 0.5) p.line([x, y, x + Math.cos(a + 1) * 16, y + Math.sin(a + 1) * 16], '#ffffffaa', 1.4); } c.save(); c.translate(1.4, 1.8); p.line(pts, '#4a8fc066', 2.6); c.restore(); p.line(pts, '#ffffffdd', 2); }
    for (const s of [0, 1]) for (let y = -10; y < h + 30; y += 34) { const x = s ? w + 4 - rnd() * 10 : rnd() * 10 - 4, r = 24 + rnd() * 18; blot(c, x, y + 8, r * 1.4, '#3f7fb0', 0.3); p.circ(x, y, r, '#f7fcff', 0); }
    for (const [x, y, k] of [[66, 150, 1], [540, 250, 1.2], [58, 500, 1.1], [535, 570, 0.9]]) { shadow(c, x, y + 18, 26); for (const [dx, hh, a] of [[-13, 28, -0.35], [13, 32, 0.32], [0, 48, 0]]) p.move(x + dx, y + 16, () => p.poly([-8, 0, -9, -hh * 0.7, 0, -hh, 9, -hh * 0.7, 8, 0], '#7fd4ff', 2), a, k); p.line([x - 3, y + 6, x - 2, y - 20], '#ffffffcc', 2.4); }
  },
  lava(c, p, rnd, w, h) {
    c.fillStyle = vgrad(c, h, '#ff8a3a', '#f05a2a', '#d8402a'); c.fillRect(0, 0, w, h);
    const S0 = 62, ox = [], cols = Math.ceil(w / S0) + 2, rows = Math.ceil(h / S0) + 2;
    for (let j = 0; j <= rows; j++) { ox[j] = []; for (let i = 0; i <= cols; i++) ox[j][i] = [(i - 1) * S0 + rnd() * 30 - 15 + (j % 2) * 18, (j - 1) * S0 + rnd() * 30 - 15]; }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const q = [ox[j][i], ox[j][i + 1], ox[j + 1][i + 1], ox[j + 1][i]], cx = q.reduce((a, b) => a + b[0], 0) / 4, cy = q.reduce((a, b) => a + b[1], 0) / 4, k = 0.89 + rnd() * 0.06, col = ['#4a2a34', '#54303a', '#42252f', '#5c343c'][Math.floor(rnd() * 4)];
      p.poly(q.flatMap(v => [cx + (v[0] - cx) * k, cy + (v[1] - cy) * k]), col, 2.4);
    }
    for (let i = 0; i < 26; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 80, i % 2 ? '#1a0a14' : '#ff6a2a', 0.22);
    for (let i = 0; i < 8; i++) rock(p, i % 2 ? 24 + rnd() * 26 : w - 24 - rnd() * 26, 30 + rnd() * (h - 60), 10 + rnd() * 9, '#6b4148', rnd);
    for (const [x, y] of [[44, 220], [556, 420], [60, 590]]) { shadow(c, x, y + 12, 24); p.rect(x - 22, y - 16, 44, 28, '#5f6678', 5, 2.4); for (let k = -2; k <= 2; k++) p.line([x + k * 8, y - 11, x + k * 8, y + 7], '#262a36', 3.4); p.circ(x + 17, y - 11, 2, '#ff3b3b', 0); blot(c, x, y - 2, 34, '#ff6a2a', 0.25); }
  },
  void(c, p, rnd, w, h) {
    c.fillStyle = vgrad(c, h, '#0b0720', '#150d33', '#1b1140'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) blot(c, rnd() * w, rnd() * h, 60 + rnd() * 140, ['#5a2fd0', '#b02f9a', '#1f6fd0'][i % 3], 0.2);
    for (let i = 0; i < 260; i++) { c.globalAlpha = 0.3 + rnd() * 0.7; c.fillStyle = ['#ffffff', '#b9a8ff', '#9ff0ff'][i % 3]; const s = rnd() > 0.94 ? 2.6 : 1.3; c.fillRect(rnd() * w, rnd() * h, s, s); } c.globalAlpha = 1;
  },
};
GROUND.core = (c, p, rnd, w, h) => {
  c.fillStyle = vgrad(c, h, '#0f3c50', '#12495c', '#175a6b'); c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 60) for (let x = 0; x < w; x += 60) { p.rect(x + 2, y + 2, 56, 56, ['#1a5a70', '#174f66', '#1e6478', '#154a60'][Math.floor(rnd() * 4)], 5, 0); for (const [dx, dy] of [[8, 8], [52, 8], [8, 52], [52, 52]]) { c.fillStyle = '#0a2c3c'; c.beginPath(); c.arc(x + dx, y + dy, 1.8, 0, TAU); c.fill(); } }
  for (let i = 0; i < 10; i++) { const x = Math.floor(rnd() * 10) * 60 + 2, y = Math.floor(rnd() * 11) * 60 + 2; c.fillStyle = '#08222e'; c.beginPath(); c.roundRect(x + 5, y + 5, 46, 46, 5); c.fill(); for (let k = 0; k < 6; k++) { c.fillStyle = '#2a7a8c'; c.fillRect(x + 10, y + 10 + k * 6.4, 36, 3); } }
  for (let i = 0; i < 22; i++) blot(c, rnd() * w, rnd() * h, 60 + rnd() * 90, i % 3 ? '#48ffd2' : '#04141f', 0.13);
  // 바닥 회로
  for (let i = 0; i < 13; i++) { let x = Math.floor(rnd() * 10) * 60 + 30, y = Math.floor(rnd() * 11) * 60; const pts = [x, y]; for (let k = 0; k < 4; k++) { if (k % 2) x += (rnd() > 0.5 ? 1 : -1) * 60; else y += 60; pts.push(x, y); } p.line(pts, '#08222e', 8); p.line(pts, ['#48ffd2', '#ff5fae', '#ffd23f'][i % 3], 2.6); p.circ(pts[0], pts[1], 5, '#eafffa', 2); blot(c, x, y, 18, '#48ffd2', 0.5); p.circ(x, y, 5, '#48ffd2', 2); }
  // 양옆 서버 랙
  for (const s of [0, 1]) for (let y = 16; y < h - 60; y += 104) { const x = s ? w - 30 : -8; shadow(c, x + 19, y + 88, 30); p.rect(x, y, 38, 88, '#2c3a5a', 5, 2.6); for (let k = 0; k < 6; k++) { p.rect(x + 5, y + 7 + k * 13, 28, 9, '#121a30', 2, 1.4); p.circ(x + 10, y + 11.5 + k * 13, 2, ['#48ffd2', '#ff5fae', '#ffd23f'][Math.floor(rnd() * 3)], 0); p.line([x + 16, y + 11.5 + k * 13, x + 28, y + 11.5 + k * 13], '#4f6a94', 2); } }
  // 가운데 원형 코어 문양 (침대 주변)
  for (const [r, col, lw] of [[150, '#08222e', 12], [150, '#48ffd2', 3], [112, '#08222e', 8], [112, '#ff5fae', 2]]) { c.beginPath(); c.arc(w / 2, 220, r, 0, TAU); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12; p.line([w / 2 + Math.cos(a) * 124, 220 + Math.sin(a) * 124, w / 2 + Math.cos(a) * 140, 220 + Math.sin(a) * 140], '#48ffd2', 4); }
};
// 버그 우주: 짙은 우주 + 성운 + 별 + 떠 있는 깨진 행성 조각 + 픽셀 오류 줄
GROUND.space = (c, p, rnd, w, h) => {
  c.fillStyle = vgrad(c, h, '#070a24', '#10164a', '#1a1f5c'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) blot(c, rnd() * w, rnd() * h, 70 + rnd() * 150, ['#6a3fd0', '#1f8fd0', '#d03f9a', '#2fd0a0'][i % 4], 0.18);
  for (let i = 0; i < 320; i++) { c.globalAlpha = 0.3 + rnd() * 0.7; c.fillStyle = ['#ffffff', '#c9d0ff', '#fff3b0', '#9ff0ff'][i % 4]; const s = rnd() > 0.95 ? 2.8 : 1.3; c.fillRect(rnd() * w, rnd() * h, s, s); } c.globalAlpha = 1;
  for (let i = 0; i < 12; i++) star(c, rnd() * w, rnd() * h, 3 + rnd() * 3, '#ffffff');
  // 떠 있는 깨진 행성 조각
  for (const [x, y, r, col] of [[70, 110, 26, '#ff6a8a'], [530, 300, 32, '#5fb4ff'], [80, 520, 22, '#ffb02e'], [540, 590, 18, '#8dff6a']]) {
    shadow(c, x, y + r + 8, r * 0.8, 0.4); p.circ(x, y, r, col, 2.4);
    p.clip(q => q.arc(x, y, r - 1, 0, TAU), () => { p.checker(x, y - r, r, r, 3, '#ff3fd2', '#140a1e'); p.flat(q => q.ellipse(x - r * 0.3, y + r * 0.4, r * 0.4, r * 0.2, 0, 0, TAU), '#00000033'); });
    p.line([x - r * 0.2, y - r, x + r * 0.1, y - r * 0.2, x - r * 0.3, y + r * 0.5], '#140a1e', 2);
  }
  // 픽셀 오류 줄
  for (let i = 0; i < 9; i++) { const y = rnd() * h, x = rnd() * (w - 140); c.globalAlpha = 0.35; c.fillStyle = ['#ff3fd2', '#48ffd2', '#ffe14a'][i % 3]; c.fillRect(x, y, 60 + rnd() * 90, 3); c.fillRect(x + 20, y + 5, 30 + rnd() * 40, 2); } c.globalAlpha = 1;
  // 가운데 원형 착륙장 (침대 주변)
  for (const [r, col, lw] of [[150, '#070a24', 12], [150, '#9f8cff', 3], [114, '#070a24', 8], [114, '#48ffd2', 2]]) { c.beginPath(); c.arc(w / 2, 220, r, 0, TAU); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; p.circ(w / 2 + Math.cos(a) * 132, 220 + Math.sin(a) * 132, 3.4, k % 2 ? '#ffe14a' : '#48ffd2', 1.4); }
};
// 천상 서버: 하늘색 위로 구름 바닥 + 금빛 계단 조각 + 픽셀로 깨진 후광 + 기둥
GROUND.heaven = (c, p, rnd, w, h) => {
  c.fillStyle = vgrad(c, h, '#bfe4ff', '#e6f0ff', '#f6ecff'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) blot(c, rnd() * w, rnd() * h, 60 + rnd() * 120, ['#ffffff', '#fff3d0', '#e8d8ff'][i % 3], 0.5);
  // 구름 덩어리
  for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h, s = 0.7 + rnd() * 0.8; for (const [dx, dy, r] of [[-22, 4, 16], [-6, -6, 20], [14, -4, 18], [28, 6, 14], [2, 8, 16]]) { c.globalAlpha = 0.85; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  // 금빛 계단 조각
  for (let i = 0; i < 5; i++) { const x = 40 + rnd() * (w - 140), y = 60 + rnd() * (h - 140); for (let k = 0; k < 4; k++) p.rect(x + k * 16, y - k * 10, 26, 10, k % 2 ? '#ffe9a0' : '#ffd84a', 2, 2); }
  // 양옆 기둥
  for (const s of [0, 1]) for (let y = 30; y < h - 80; y += 150) { const x = s ? w - 34 : 4; shadow(c, x + 15, y + 110, 24, 0.4); p.rect(x, y, 30, 110, '#ffffff', 4, 2.4); for (let k = 0; k < 3; k++) p.line([x + 8 + k * 7, y + 10, x + 8 + k * 7, y + 100], '#d8dcf0', 2); p.rect(x - 4, y - 6, 38, 10, '#ffe9a0', 3, 2); }
  // 픽셀 오류 조각
  for (let i = 0; i < 10; i++) { const x = rnd() * (w - 60), y = rnd() * h; c.globalAlpha = 0.4; c.fillStyle = ['#ff3fd2', '#48ffd2', '#9f8cff'][i % 3]; c.fillRect(x, y, 8, 8); c.fillRect(x + 10, y + 4, 6, 6); } c.globalAlpha = 1;
  // 가운데 금빛 후광 원 (침대 주변)
  for (const [r, col, lw] of [[150, '#c8a23a', 10], [150, '#fff3b0', 3], [114, '#c8a23a', 6], [114, '#ffffff', 2]]) { c.beginPath(); c.arc(w / 2, 220, r, 0, TAU); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10; star(c, w / 2 + Math.cos(a) * 132, 220 + Math.sin(a) * 132, 4, k % 2 ? '#ffe14a' : '#ffffff'); }
};
// 레이저: 켜짐 / 경고 / 꺼짐
function drawLaser(c, p, f, t) {
  const st = laserState(f), y = f.y, a = Math.max(26, f.x0 + 8), b = Math.min(WORLD.w - 26, f.x1 - 8);
  if (st === 'on') {
    const k = 1 + Math.sin(t * 40) * 0.18;
    c.globalAlpha = 0.3; c.fillStyle = '#ff2a5c'; c.fillRect(a, y - 13 * k, b - a, 26 * k); c.globalAlpha = 0.6; c.fillRect(a, y - 6.5 * k, b - a, 13 * k); c.globalAlpha = 1; c.fillStyle = '#ffe6ee'; c.fillRect(a, y - 2.4, b - a, 4.8);
    for (let i = 0; i < 5; i++) { const x = a + (b - a) * ((t * 0.8 + i / 5) % 1); c.fillStyle = '#ffffff'; c.fillRect(x, y - 9 + Math.sin(t * 20 + i) * 6, 5, 3); }
  } else {
    c.save(); c.setLineDash([10, 10]); c.lineWidth = st === 'warn' ? 4 : 2; c.globalAlpha = st === 'warn' ? (Math.floor(t * 10) % 2 ? 0.95 : 0.3) : 0.28; c.strokeStyle = st === 'warn' ? '#ffd23f' : '#ff5a7a'; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); c.restore();
  }
  for (const x of [a, b]) { if (st !== 'off') glow(c, x, y, 24, st === 'on' ? '#ff2a5c' : '#ffd23f', 0.8); baked('laser' + st, x - 18, y - 22, 36, 44, q => { q.c.translate(x, y); shadow(q.c, 0, 14, 14); q.rect(-10, -14, 20, 28, '#39406a', 5, 2.6); q.circ(0, 0, 6.5, { on: '#ff2a5c', warn: '#ffd23f', off: '#5a3a4c' }[st], 2); }); }
}
function ground(i) {
  if (groundCache[i]) return groundCache[i];
  const z = ZONES[i], w = WORLD.w, h = WORLD.zoneH, rnd = seeded(500 + i);
  return (groundCache[i] = layer(w * BAKE, (h + EDGE) * BAKE, c => {
    c.scale(BAKE, BAKE);
    const wave = new Path2D(), edge = new Path2D();
    wave.moveTo(0, 0); wave.lineTo(w, 0); wave.lineTo(w, h);
    for (let x = w; x >= 0; x -= 10) { const y = h + 6 + Math.sin(x / 23 + i * 2) * 5 + Math.sin(x / 9 + i) * 3; wave.lineTo(x, y); x === w ? edge.moveTo(x, y) : edge.lineTo(x, y); }
    wave.lineTo(0, 0); wave.closePath();
    c.save(); c.shadowColor = '#0a0420cc'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = z.color; c.fill(wave); c.restore();
    c.save(); c.clip(wave);
    const p = mkPen(c);
    GROUND[z.terrain](c, p, rnd, w, h + EDGE, FEATURES[i].map(f => ({ x: f.x, y: f.y - zoneTop(i), r: f.r })));
    const g = c.createLinearGradient(0, 0, 0, 46); g.addColorStop(0, '#0a042066'); g.addColorStop(1, '#0a042000'); if (i < ZONES.length - 1) { c.fillStyle = g; c.fillRect(0, 0, w, 46); }
    c.restore();
    c.lineWidth = 4; c.strokeStyle = shade(z.color, -0.45); c.stroke(edge); c.save(); c.translate(0, -4); c.lineWidth = 2; c.strokeStyle = shade(z.color, 0.4); c.stroke(edge); c.restore();
  }));
}
// 일반 지형: 어드민 광장
function baseGround() {
  if (groundCache.base) return groundCache.base;
  const w = WORLD.w, h = WORLD.baseH + BASE_PAD, rnd = seeded(77);
  return (groundCache.base = layer(w * BAKE, h * BAKE, c => {
    c.scale(BAKE, BAKE);
    const p = mkPen(c);
    c.fillStyle = '#2a3466'; c.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 46, r++) for (let x = -(r % 2) * 34; x < w; x += 68) { const col = ['#6673b4', '#5f6cab', '#6d7bbd', '#5965a3'][Math.floor(rnd() * 4)]; p.rect(x + 2, y + 2, 64, 42, col, 7, 0); c.globalAlpha = 0.35; c.fillStyle = '#fff'; c.fillRect(x + 8, y + 4, 48, 1.6); c.globalAlpha = 1; }
    for (let i = 0; i < 16; i++) blot(c, rnd() * w, rnd() * h, 60 + rnd() * 70, i % 2 ? '#9fb0ff' : '#141a40', 0.16);
    for (const pts of [[0, 96, 60, 96], [112, 130, 150, 150, 150, 200], [600, 180, 560, 180, 540, 200], [300, 0, 300, 70, 270, 100, 270, 205]]) { p.line(pts, '#0e1a3a', 7); p.line(pts, '#2fd8c0', 3); p.line(pts, '#d8fff6', 1); }
    for (const [x, y] of [[150, 200], [540, 200], [270, 205]]) { blot(c, x, y, 22, '#48ffd2', 0.5); p.circ(x, y, 5, '#48ffd2', 2); }
    // 우리 마당
    const q = { x: PEN.x, y: PEN.y - WORLD.baseTop, w: PEN.w, h: PEN.h };
    c.save(); c.shadowColor = '#0a042099'; c.shadowBlur = 14; c.fillStyle = '#5fb74e'; c.beginPath(); c.roundRect(q.x - 6, q.y - 6, q.w + 12, q.h + 12, 20); c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(q.x, q.y, q.w, q.h, 16); c.clip(); c.translate(q.x, q.y); c.fillStyle = vgrad(c, q.h, '#8fdc6c', '#62b84e'); c.fillRect(0, 0, q.w, q.h);
    for (let i = 0; i < 16; i++) blot(c, rnd() * q.w, rnd() * q.h, 40 + rnd() * 40, i % 2 ? '#c2f58a' : '#3f9442', 0.22);
    blades(c, rnd, 420, q.w, q.h, ['#4fa544', '#93e06c', '#3f8f3c'], 9);
    for (let k = 0; k < BALANCE.penSlots; k++) { const x = q.w * (k + 0.5) / BALANCE.penSlots; c.globalAlpha = 0.5; c.setLineDash([7, 7]); c.lineWidth = 2.4; c.strokeStyle = '#e9ffd0'; c.beginPath(); c.ellipse(x, 106, 38, 18, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; if (k) p.line([x - q.w / 10, 14, x - q.w / 10, q.h - 10], '#3f8f3c66', 3); }
    c.restore();
    // 화분
    for (const [x, y] of [[26, 205], [574, 212]]) { shadow(c, x, y + 12, 20); p.circ(x - 8, y - 10, 11, '#4fb85a'); p.circ(x + 8, y - 10, 11, '#4fb85a'); p.circ(x, y - 18, 12, '#74d66f'); p.poly([x - 13, y - 4, x + 13, y - 4, x + 9, y + 14, x - 9, y + 14], '#d2693c', 2.2); }
  }));
}
// 앞쪽 울타리 (물건보다 앞에 그림)
function drawFence(c, p, y, back, skin) {
  if (skin && typeof skinFence === 'function') { skinFence(c, p, y, back, skin); return; }   // 크리스마스 우리 스킨
  for (const k of back ? [-2, 10] : [0, 13]) p.rect(PEN.x - 6, y + k, PEN.w + 12, 7, '#c98a4c', 3, 2);
  for (let x = PEN.x - 4; x <= PEN.x + PEN.w + 4; x += 41.2) { p.rect(x - 5, y - 10, 10, 36, '#e0a262', 4, 2.2); p.poly([x - 5, y - 8, x, y - 16, x + 5, y - 8], '#f0b878', 2); }
}

// 나무 스프라이트
let treeCache;
function treeSprite(k) {
  treeCache = treeCache || [0, 1, 2].map(v => finish(layer(240, 300, c => {
    c.translate(120, 250); c.scale(2.2, 2.2); const p = mkPen(c), leaf = ['#2f9a66', '#37ac72', '#288a5e'][v];
    p.path(q => { q.moveTo(-9, 12); q.quadraticCurveTo(-5, -10, -6, -34); q.lineTo(6, -34); q.quadraticCurveTo(5, -10, 10, 12); q.quadraticCurveTo(0, 7, -9, 12); q.closePath(); }, '#7a5238', 2.4, [-9, -34, 19, 46]); p.line([-1, -20, -2, 4], '#553624', 1.8);
    for (const [x, y, r] of [[-19, -44, 18], [19, -44, 18], [-11, -64, 19], [12, -64, 19], [0, -80, 17], [0, -52, 21]]) p.circ(x, y, r, leaf, 2);
    p.clip(q => { for (const [x, y, r] of [[-19, -44, 16], [12, -64, 17], [0, -80, 15]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } }, () => p.alpha(0.5, () => p.checker(-40, -100, 80, 80, 8, '#ff4fd8', '#143a2a')));
    for (const [x, y] of [[-14, -72], [8, -86], [20, -52]]) p.gloss(x, y, 6, 2.8, -0.5, 0.4);
  }), 4));
  return treeCache[k % 3];
}
// 보이드 발판
let tileCache;
function tileSprite(hot) {
  tileCache = tileCache || [['#4a3a9a', '#8f7dff'], ['#3f3188', '#7a6cf0'], ['#c02f7a', '#ff8fc4']].map(([a, b]) => layer(TILE_W * 2, (TILE_H + 14) * 2, c => {
    c.scale(2, 2); const p = mkPen(c), w = TILE_W - 6, h = TILE_H - 8;
    p.rect(3, 14, w, h, shade(a, -0.5), 9, 2); p.rect(3, 4, w, h, a, 9, 2.4); c.lineWidth = 2; c.strokeStyle = b; c.globalAlpha = 0.8; c.beginPath(); c.roundRect(9, 10, w - 12, h - 12, 5); c.stroke(); c.globalAlpha = 0.25; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(9, 8, w - 12, 7, 4); c.fill(); c.globalAlpha = 0.5; p.text(a === '#c02f7a' ? '!' : '{ }', TILE_W / 2, TILE_H / 2 + 2, 15, b);
  }));
  return tileCache[hot];
}
function drawLava(c, f, t) {
  const g = c.createRadialGradient(f.x, f.y, f.r * 0.1, f.x, f.y, f.r); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.35, '#ffb52e'); g.addColorStop(0.75, '#ff5a22'); g.addColorStop(1, '#a82018');
  glow(c, f.x, f.y, f.r * 1.8, '#ff5a22', 0.4 + Math.sin(t * 2 + f.x) * 0.08);
  c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i * TAU / 28, r = f.r * (1 + Math.sin(a * 5 + t * 1.5 + f.y) * 0.035); c.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); }
  c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#2e141c'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#ffcf6a'; c.stroke();
  for (let k = 0; k < 4; k++) { const q = (t * 0.5 + k * 0.27 + f.x * 0.01) % 1, a = k * 2.4 + f.y, x = f.x + Math.cos(a) * f.r * 0.5, y = f.y + Math.sin(a) * f.r * 0.5; c.globalAlpha = 1 - q; c.beginPath(); c.arc(x, y, 2 + q * 8, 0, TAU); c.lineWidth = 2; c.strokeStyle = '#fff3a0'; c.stroke(); } c.globalAlpha = 1;
}
// 지형별 떠다니는 입자 (화면에 보이는 지형만)
function drawAmbient(c, i, t) {
  const top = zoneTop(i), w = WORLD.w, h = WORLD.zoneH, kind = ZONES[i].terrain;
  for (let k = 0; k < 22; k++) {
    const a = (Math.sin(k * 127.1 + i * 31) * 43758.5) % 1, b = (Math.sin(k * 269.5 + i * 17) * 21345.7) % 1, rx = Math.abs(a), ry = Math.abs(b);
    const loop = (v, m) => ((v % m) + m) % m;
    if (kind === 'none') { if (k > 8) break; const x = loop(rx * w + t * 14 + Math.sin(t + k) * 30, w), y = top + loop(ry * h + Math.sin(t * 1.3 + k) * 26, h), f = Math.abs(Math.sin(t * 9 + k)); c.fillStyle = ['#fff', '#ffd84a', '#ff9fcf'][k % 3]; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 4 * f, y, 4.4 * f + 0.6, 5, s * 0.5, 0, TAU); c.fill(); } c.fillStyle = INK; c.fillRect(x - 0.8, y - 4, 1.6, 8); }
    if (kind === 'sand') { c.globalAlpha = 0.35; c.fillStyle = '#fff6d8'; c.fillRect(loop(rx * w + t * (90 + k * 6), w + 60) - 60, top + ry * h, 34, 2); }
    if (kind === 'trees') { const x = rx * w + Math.sin(t * 0.7 + k * 2) * 26, y = top + ry * h + Math.cos(t * 0.9 + k) * 22; glow(c, x, y, 13, k % 4 ? '#b8ff8a' : '#ff8fe0', 0.35 + Math.sin(t * 3 + k * 2) * 0.3); }
    if (kind === 'ice') { c.globalAlpha = 0.85; c.fillStyle = '#fff'; c.beginPath(); c.arc(loop(rx * w + Math.sin(t + k) * 24, w), top + loop(ry * h + t * (26 + k), h), 1.6 + (k % 3), 0, TAU); c.fill(); }
    if (kind === 'lava') { const f = loop(ry * h + t * (40 + k * 2), h); glow(c, loop(rx * w + Math.sin(t * 1.6 + k) * 22, w), top + h - f, 7, '#ffb04a', (1 - f / h) * 0.9); }
    if (kind === 'void') { const s = 3 + (k % 4) * 2; c.globalAlpha = 0.5; c.fillStyle = k % 3 ? '#8f7dff' : '#48ffd2'; c.fillRect(rx * w, top + h - loop(ry * h + t * (16 + k * 2), h), s, s); }
    if (kind === 'core') { const up = loop(ry * h + t * (60 + k * 5), h); c.globalAlpha = 0.75; c.font = '700 12px Consolas, monospace'; c.fillStyle = k % 4 ? '#7dffe8' : '#ff8fc4'; c.fillText((k + Math.floor(t * 2)) % 2 ? '1' : '0', 44 + rx * (w - 88), top + h - up); }
    if (kind === 'space') { if (k < 3) { const f = loop(t * 0.35 + rx * 3, 3); if (f < 0.6) { const x = rx * w + f * 260, y = top + ry * h * 0.8 + f * 140; c.globalAlpha = 1 - f / 0.6; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 36, y - 20); c.stroke(); } } else { c.globalAlpha = 0.3 + Math.abs(Math.sin(t * 2 + k * 1.7)) * 0.7; star(c, rx * w, top + ry * h, 2 + (k % 3), k % 4 ? '#ffffff' : '#9ff0ff'); } }
    if (kind === 'hell') { const up = loop(ry * h + t * (34 + k * 3), h), x = loop(rx * w + Math.sin(t * 1.4 + k) * 20, w); glow(c, x, top + h - up, 6 + (k % 3) * 2, k % 3 ? '#ff5a2a' : '#ffb03a', (1 - up / h) * 0.85); }
    if (kind === 'heaven') { if (k < 4) { const x = 40 + rx * (w - 80); c.globalAlpha = 0.18 + Math.abs(Math.sin(t * 0.8 + k)) * 0.12; c.fillStyle = '#fff6c0'; c.beginPath(); c.moveTo(x - 10, top); c.lineTo(x + 10, top); c.lineTo(x + 40, top + h); c.lineTo(x - 40, top + h); c.fill(); } else { const y = top + loop(ry * h + t * (18 + k), h), x = loop(rx * w + Math.sin(t * 1.2 + k) * 30, w); c.globalAlpha = 0.85; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 2.4, 6, Math.sin(t * 2 + k) * 0.8, 0, TAU); c.fill(); } }
    c.globalAlpha = 1;
  }
}

// 악마 서버: 검붉은 현무암 바닥 + 갈라진 틈의 붉은 빛 + 해골 기둥 + 깨진 픽셀 + 가운데 마법진 (지옥불 웅덩이는 render의 drawLava)
GROUND.hell = (c, p, rnd, w, h, feats = []) => {
  c.fillStyle = vgrad(c, h, '#2a0610', '#3a0a14', '#1a0408'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) blot(c, rnd() * w, rnd() * h, 60 + rnd() * 130, ['#8a0a1a', '#3a0a2a', '#ff3a1a'][i % 3], i % 3 === 2 ? 0.12 : 0.28);
  // 현무암 판
  for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h, r = 18 + rnd() * 26, n = 6, pts = []; for (let k = 0; k < n; k++) { const a = k * TAU / n + rnd() * 0.4, rr = r * (0.75 + rnd() * 0.35); pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); } p.poly(pts, ['#2a0a12', '#33101a', '#24060e'][i % 3], 2); }
  // 갈라진 틈 (붉게 빛남)
  c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { let x = rnd() * w, y = rnd() * h; const pts = [x, y]; for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 70; y += 10 + rnd() * 30; pts.push(x, y); } for (const [lw, col, a] of [[9, '#ff2a1a', 0.25], [3.4, '#ff6a3a', 0.9], [1.4, '#ffd27a', 0.9]]) { c.globalAlpha = a; c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (let k = 0; k < pts.length; k += 2) k ? c.lineTo(pts[k], pts[k + 1]) : c.moveTo(pts[0], pts[1]); c.stroke(); } }
  c.globalAlpha = 1;
  // 웅덩이 둘레 그을림
  for (const f of feats) { blot(c, f.x, f.y, f.r + 30, '#000000', 0.45); blot(c, f.x, f.y, f.r + 14, '#ff3a1a', 0.35); }
  // 양옆 해골 기둥
  for (const s of [0, 1]) for (let y = 40; y < h - 90; y += 170) { const x = s ? w - 36 : 6; shadow(c, x + 15, y + 100, 22, 0.5); p.rect(x, y, 30, 100, '#3a1a1e', 4, 2.4); p.circ(x + 15, y - 4, 13, '#e8dcc8', 2.2); p.oval(x + 10, y - 5, 3, 3.6, '#2a0a12', 0); p.oval(x + 20, y - 5, 3, 3.6, '#2a0a12', 0); p.rect(x + 9, y + 3, 12, 5, '#e8dcc8', 1, 1.6); glow(c, x + 15, y - 5, 16, '#ff3a1a', 0.25); }
  // 깨진 픽셀
  for (let i = 0; i < 10; i++) { const x = rnd() * (w - 60), y = rnd() * h; c.globalAlpha = 0.45; c.fillStyle = ['#ff3fd2', '#ff3a1a', '#9f8cff'][i % 3]; c.fillRect(x, y, 8, 8); c.fillRect(x + 10, y + 4, 6, 6); } c.globalAlpha = 1;
  // 가운데 마법진 (침대 주변)
  for (const [r, col, lw] of [[150, '#1a0408', 10], [150, '#ff3a3a', 3], [114, '#1a0408', 6], [114, '#ff8a3a', 2]]) { c.beginPath(); c.arc(w / 2, 220, r, 0, TAU); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
  c.lineWidth = 2; c.strokeStyle = '#ff3a3a'; c.globalAlpha = 0.7; c.beginPath(); for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 + k * 2 * TAU / 5; k ? c.lineTo(w / 2 + Math.cos(a) * 112, 220 + Math.sin(a) * 112) : c.moveTo(w / 2 + Math.cos(a) * 112, 220 + Math.sin(a) * 112); } c.stroke(); c.globalAlpha = 1;
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10; p.circ(w / 2 + Math.cos(a) * 132, 220 + Math.sin(a) * 132, 3.4, k % 2 ? '#ff3a3a' : '#ffb03a', 1.4); }
};
GROUND.village = (c, p, rnd, w, h) => villageGround(c, p, rnd, w, h);
GROUND.v_aurora = (c, p, rnd, w, h) => villageAurora(c, p, rnd, w, h);
GROUND.v_lake = (c, p, rnd, w, h) => villageLake(c, p, rnd, w, h);
GROUND.v_toys = (c, p, rnd, w, h) => villageToys(c, p, rnd, w, h);
GROUND.v_forest = (c, p, rnd, w, h) => villageForest(c, p, rnd, w, h);
// 트리버스터 콜라보 바닥 (그림은 art-treebuster.js)
GROUND.tb_hub = (c, p, rnd, w, h) => tbHubGround(c, p, rnd, w, h);
GROUND.tb_normal = (c, p, rnd, w, h) => tbGround(c, p, rnd, w, h, 1);
GROUND.tb_fire = (c, p, rnd, w, h) => tbGround(c, p, rnd, w, h, 2);
GROUND.tb_rotten = (c, p, rnd, w, h) => tbGround(c, p, rnd, w, h, 3);
GROUND.tb_electric = (c, p, rnd, w, h) => tbGround(c, p, rnd, w, h, 4);
GROUND.tb_ice = (c, p, rnd, w, h) => tbGround(c, p, rnd, w, h, 5);
GROUND.tb_radio = (c, p, rnd, w, h) => tbGround(c, p, rnd, w, h, 6);
// 업데이트 5: 바다 숲, 산타 마을 귀퉁이 4칸 (그림은 art-winter.js)
GROUND.tb_ocean = (c, p, rnd, w, h) => oceanGroundArt(c, p, rnd, w, h);
GROUND.tb_rock = (c, p, rnd, w, h) => rockGroundArt(c, p, rnd, w, h);
GROUND.tb_xmas = (c, p, rnd, w, h) => xmasGroundArt(c, p, rnd, w, h);
GROUND.v_ginger = (c, p, rnd, w, h) => winterCellGround('ginger', c, p, rnd, w, h);
GROUND.v_sled = (c, p, rnd, w, h) => winterCellGround('sled', c, p, rnd, w, h);
GROUND.v_gift = (c, p, rnd, w, h) => winterCellGround('gift', c, p, rnd, w, h);
GROUND.v_candy = (c, p, rnd, w, h) => winterCellGround('candy', c, p, rnd, w, h);
