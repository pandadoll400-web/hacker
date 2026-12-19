'use strict';
// 트리버스터 콜라보: 나무 5종, 숲 바닥 6종, 도끼 상점, 나무 포탈, 스냅3 나무꾼(갈색 모자 + 파란 도끼)
// 그림은 이 게임에서 새로 그림 (콜라보 이름만 표기)

const TB_COLORS = {
  1: { leaf: '#5fd25a', dark: '#2f8a3a', trunk: '#8a5a30', glow: '#9cff7a' },
  2: { leaf: '#ff8a3a', dark: '#c4321c', trunk: '#4a2418', glow: '#ffb04a' },
  3: { leaf: '#8a6aa0', dark: '#4a3a52', trunk: '#5a4632', glow: '#b07aff' },
  4: { leaf: '#ffe14a', dark: '#3a5ab8', trunk: '#3a3a52', glow: '#7ad8ff' },
  5: { leaf: '#cfefff', dark: '#6ab8e0', trunk: '#7a6a8a', glow: '#e8f8ff' },
  6: { leaf: '#9cff3a', dark: '#2f6a14', trunk: '#3a3a2a', glow: '#b8ff4a' },
  7: { leaf: '#ff7a9a', dark: '#1a6aa8', trunk: '#a88a4a', glow: '#4ad8ff' },   // 업데이트 5 바다 숲 (산호 나무)
  8: { leaf: '#b07aff', dark: '#4a4a5a', trunk: '#7a7a8a', glow: '#d8b0ff' },   // 암석 숲 (수정 바위 나무)
  9: { leaf: '#2f9a58', dark: '#1a6a3a', trunk: '#7a4a24', glow: '#ffd23f' },   // 크리스마스 숲 (크리스마스 트리)
};
// 나무 한 그루 (바닥 가운데가 0,0). lv 1~5 = 일반, 불꽃, 썩은, 전기, 얼음. sway: 흔들림(라디안)
function tbTreeArt(p, lv, sway = 0, t = 0) {
  if (lv === 7) { coralTreeArt(p, sway); return; }   // 바다 숲: 산호 나무 (art-winter.js)
  if (lv === 8) { crystalTreeArt(p, sway); return; }   // 암석 숲: 수정 바위 나무
  if (lv === 9) { xmasTreeArt(p, sway, t); return; }   // 크리스마스 숲: 크리스마스 트리
  const C = TB_COLORS[lv];
  shadow(p.c, 0, 2, 54, 0.6);
  p.path(q => { q.moveTo(-14, 0); q.quadraticCurveTo(-10, -40, -12, -78); q.lineTo(12, -78); q.quadraticCurveTo(10, -40, 16, 0); q.closePath(); }, C.trunk, 2.6, [-16, -78, 32, 78]);
  p.line([-4, -20, -2, -52], shade(C.trunk, -0.3), 2);
  if (lv === 3) { p.oval(-16, -6, 9, 5, '#c8a8d8', 1.6); p.oval(-16, -11, 6, 4, '#e8d0f0', 1.4); p.oval(18, -16, 7, 4, '#c8a8d8', 1.4); }
  p.move(0, -86, () => {
    const blobs = [[0, -40, 46], [-38, -10, 36], [38, -10, 36], [-20, 18, 32], [22, 18, 32], [0, 0, 40]];
    for (const [x, y, r] of blobs) p.circ(x, y, r, C.dark, 2.6);
    for (const [x, y, r] of blobs) p.circ(x, y - 4, r - 6, C.leaf, 0);
    if (lv === 2) for (const [x, y] of [[-30, -40], [10, -66], [36, -34], [-6, -24]]) p.path(q => { q.moveTo(x, y + 10); q.quadraticCurveTo(x - 9, y, x, y - 14); q.quadraticCurveTo(x + 9, y, x, y + 10); q.closePath(); }, '#ffe14a', 1.6, [x - 9, y - 14, 18, 24]);
    if (lv === 3) for (const [x, y] of [[-26, -30], [20, -46], [30, 6], [-12, 10]]) p.circ(x, y, 5, '#6a8a3a', 1.4);
    if (lv === 4) for (const [x, y] of [[-24, -44], [26, -30], [-4, 4]]) p.poly([x, y - 12, x - 6, y, x - 1, y, x - 5, y + 12, x + 7, y - 3, x + 1, y - 3, x + 5, y - 12], '#ffffff', 1.4);
    if (lv === 5) for (const [x, y] of [[-30, -32], [14, -60], [34, -8], [-10, 8]]) { p.line([x - 7, y, x + 7, y], '#ffffff', 2); p.line([x, y - 7, x, y + 7], '#ffffff', 2); }
    if (lv === 6) {   // 방사능: 노란 원판 위 ☢ 무늬 + 형광 방울
      glow(p.c, 0, -20, 50, '#b8ff4a', 0.35);
      p.circ(0, -24, 16, '#ffe14a', 2.4);
      for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3; p.path(q => { q.moveTo(0, -24); q.arc(0, -24, 13, a - 0.5, a + 0.5); q.closePath(); }, '#1a1a10', 0, [-13, -37, 26, 26]); }
      p.circ(0, -24, 3.5, '#1a1a10', 0);
      for (const [x, y] of [[-32, -40], [30, -50], [34, 8], [-26, 10]]) { p.circ(x, y, 5, '#d8ff8a', 1.4); }
    }
    p.gloss(-18, -58, 14, 5, -0.4, 0.4);
  }, sway);
}
// 숲 바닥
function tbGround(c, p, rnd, w, h, lv) {
  const base = { 1: ['#7ad65e', '#5fbf4e'], 2: ['#5a2418', '#3a140e'], 3: ['#5a4a5e', '#3a2e40'], 4: ['#2a3466', '#182048'], 5: ['#dff4ff', '#b8e0f2'], 6: ['#2a3a1c', '#16220e'] }[lv];
  c.fillStyle = vgrad(c, h, base[0], base[1]); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) blot(c, rnd() * w, rnd() * h, 40 + rnd() * 70, i % 2 ? shade(base[0], 0.25) : shade(base[1], -0.2), 0.25);
  const path = []; for (let y = -30; y <= h + 60; y += 70) path.push(w / 2 + Math.sin(y / 120) * 40, y);
  c.lineCap = 'round'; strokeCurve(c, path, shade(base[1], -0.25), 76); strokeCurve(c, path, lv === 5 ? '#f4fbff' : lv === 2 ? '#7a3a22' : '#a8845a', 62);
  if (lv === 1) blades(c, rnd, 500, w, h, ['#4fa544', '#93e06c', '#3f8f3c'], 9);
  if (lv === 2) for (let i = 0; i < 26; i++) glow(c, rnd() * w, rnd() * h, 6 + rnd() * 10, '#ff8a3a', 0.5);
  if (lv === 3) for (let i = 0; i < 18; i++) { const x = rnd() * w, y = rnd() * h; p.oval(x, y, 12 + rnd() * 10, 6, '#6a8a3a88', 0); }
  if (lv === 4) { c.strokeStyle = '#7ad8ff66'; c.lineWidth = 2; for (let i = 0; i < 10; i++) { let x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 30; y += 14; c.lineTo(x, y); } c.stroke(); } }
  if (lv === 5) for (let i = 0; i < 60; i++) { c.globalAlpha = 0.6; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1.3 + rnd() * 2, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (lv === 6) {   // 형광 웅덩이(그림만) + 노랑/검정 경고 줄무늬 드럼통
    for (let i = 0; i < 9; i++) { const x = 40 + rnd() * (w - 80), y = 40 + rnd() * (h - 80), r = 18 + rnd() * 22; glow(c, x, y, r * 1.6, '#9cff3a', 0.35, r * 0.8); p.oval(x, y, r, r * 0.45, '#7aff2a', 2, 0); p.oval(x - r * 0.3, y - r * 0.12, r * 0.3, r * 0.1, '#e8ffb8', 0); }
    for (const [x, y] of [[60, h * 0.3], [w - 60, h * 0.62], [w * 0.7, h * 0.15]]) { p.rect(x - 14, y - 34, 28, 36, '#ffe14a', 5, 2.2); for (let k = 0; k < 3; k++) p.rect(x - 14, y - 30 + k * 11, 28, 5, '#1a1a10', 0, 0); }
  }
  for (let i = 0; i < 6; i++) rock(p, i % 2 ? 24 + rnd() * 30 : w - 24 - rnd() * 30, rnd() * h, 8 + rnd() * 8, lv === 5 ? '#a8c8d8' : '#8a8478', rnd);
}
// 트리버스터 마을 바닥: 잔디 광장 + 통나무 길 + 콜라보 간판 자리
function tbHubGround(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#8ad86a', '#6cc356'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 80, i % 2 ? '#b9f07f' : '#3f9442', 0.2);
  blades(c, rnd, 600, w, h, ['#4fa544', '#93e06c', '#3f8f3c', '#b8f088'], 10);
  for (let y = 20; y < h; y += 46) { p.rect(w / 2 - 46, y, 92, 30, '#b8844a', 8, 2.2); p.line([w / 2 - 36, y + 15, w / 2 + 36, y + 15], '#8a5a30', 1.6); }
  for (let i = 0; i < 8; i++) rock(p, i % 2 ? 22 + rnd() * 30 : w - 22 - rnd() * 30, rnd() * h, 9 + rnd() * 8, '#a8b0a4', rnd);
}
// 도끼 상점 (바닥 가운데 0,0)
function axeShopArt(p) {
  p.rect(-62, -118, 124, 118, '#a8703a', 10, 3);
  for (let y = -104; y < 0; y += 16) p.line([-58, y, 58, y], '#8a5a30', 2);
  p.poly([-74, -112, 0, -162, 74, -112], '#3f8f3c', 3);
  p.poly([-60, -118, 0, -152, 60, -118], '#5fd25a', 0);
  p.rect(-26, -64, 52, 64, '#5a3418', 6, 2.6); p.circ(16, -32, 3.5, '#ffd23f', 1.4);
  p.rect(-56, -100, 112, 26, '#fff6e0', 6, 2.6);
  p.text('도끼 상점', 0, -86.5, 15, '#5a3418', '"Malgun Gothic", sans-serif');
  p.move(44, -46, () => axeIconArt(p, 1), 0.5, 0.55);
  p.move(-46, -46, () => axeIconArt(p, 5), -0.5, 0.55);
}
BUILD_ART.axeshop = { draw: axeShopArt, box: [-80, -170, 160, 178] };
// 도끼 아이콘 (단계별 날 색)
function axeIconArt(p, lv) {
  const head = ['#c8ccd8', '#ff8a3a', '#9a6ac8', '#ffe14a', '#8fd8ff', '#9cff3a', '#2ab8e0', '#b07aff', '#d42a3c'][lv - 1];
  p.rect(-4, -30, 8, 62, '#8a5a30', 3, 2.2);
  p.path(q => { q.moveTo(2, -28); q.quadraticCurveTo(30, -32, 28, -4); q.quadraticCurveTo(16, -10, 2, -6); q.closePath(); }, head, 2.4, [2, -32, 28, 28]);
  p.gloss(14, -22, 4, 1.6);
}
// 나무 포탈: 큰 나무 줄기 가운데 빛나는 구멍
function drawTreePortal(c, x, y, t, label1, s = 1) {
  glow(c, x, y - 30 * s, 80 * s, '#7dff6a', 0.35);
  c.save(); c.translate(x, y); c.scale(s, s);
  const p = mkPen(c);
  p.path(q => { q.moveTo(-50, 10); q.quadraticCurveTo(-40, -50, -46, -110); q.lineTo(46, -110); q.quadraticCurveTo(40, -50, 50, 10); q.closePath(); }, '#7a4a24', 3, [-50, -110, 100, 120]);
  for (const s of [-1, 1]) p.path(q => { q.moveTo(s * 44, 8); q.quadraticCurveTo(s * 70, 14, s * 80, 4); q.quadraticCurveTo(s * 64, 0, s * 46, -6); q.closePath(); }, '#6a3e1e', 2.4, [s < 0 ? -80 : 44, -6, 36, 20]);
  for (const [bx, by, r] of [[0, -150, 56], [-50, -122, 40], [50, -122, 40], [0, -112, 44]]) p.circ(bx, by, r, '#2f8a3a', 2.6);
  for (const [bx, by, r] of [[0, -154, 48], [-50, -126, 32], [50, -126, 32]]) p.circ(bx, by, r, '#5fd25a', 0);
  c.fillStyle = '#0c2a14'; c.beginPath(); c.ellipse(0, -36, 26, 38, 0, 0, TAU); c.fill();
  for (let k = 0; k < 5; k++) { const a0 = (calmMotion ? 0 : t * 3) + k * TAU / 5; c.lineWidth = 5; c.strokeStyle = k % 2 ? '#9cff7a' : '#ffe14a'; c.beginPath(); c.ellipse(0, -36, 8 + k * 3.6, 12 + k * 5, 0, a0, a0 + 2.2); c.stroke(); }
  c.lineWidth = 4; c.strokeStyle = '#c98a4c'; c.beginPath(); c.ellipse(0, -36, 26, 38, 0, 0, TAU); c.stroke();
  c.restore();
  for (let k = 0; k < 4; k++) { const a = (calmMotion ? 0 : t * 1.5) + k * TAU / 4; star(c, x + Math.cos(a) * 56 * s, y - 60 * s + Math.sin(a) * 40 * s, 4, k % 2 ? '#ffffff' : '#9cff7a'); }
  if (label1) label(label1, x, y + 22, 12, '#ffffff', '#2f6a2ae6');
}
// 스냅3 나무꾼 (발이 0,0): 갈색 모자, 살구색 얼굴, 청록 셔츠, 남색 바지
function lumberjackArt(p, walk = 0) {
  const s = Math.sin(walk);
  for (const k of [-1, 1]) { const lift = Math.max(0, s * k) * 6; p.rect(k * 8 - 6, -28 - lift, 12, 24, '#2a3458', 4, 2.2); p.oval(k * 8, -4 - lift, 9, 5, '#5a3418', 2); }
  p.path(c => c.roundRect(-20, -64, 40, 40, 12), '#2f8a7a', 2.6, [-20, -64, 40, 40]);
  p.rect(-3, -62, 6, 34, '#256a5e', 2, 0);
  p.tube([-18, -56, -24, -36 + s * 4], '#2f8a7a', 9); p.circ(-24, -34 + s * 4, 5.5, '#f5c8a0', 2);
  p.circ(0, -82, 19, '#f5c8a0', 2.6);
  p.circ(-6.5, -82, 2.6, INK, 0); p.circ(6.5, -82, 2.6, INK, 0); p.smile(0, -75, 3);
  p.blush(0, -76, 11, 1.8);
  p.oval(0, -96, 31, 8, '#8a5a30', 2.6);
  p.path(c => { c.moveTo(-17, -96); c.quadraticCurveTo(-16, -118, 0, -118); c.quadraticCurveTo(16, -118, 17, -96); c.closePath(); }, '#a8703a', 2.6, [-17, -118, 34, 22]);
  p.rect(-17, -102, 34, 6, '#5a3418', 1, 0);
}
// 파란 도끼 (손잡이 끝 0,0, 위로 날)
function blueAxeArt(p) {
  p.rect(-4, -70, 8, 76, '#8a5a30', 3, 2.2);
  p.path(q => { q.moveTo(3, -68); q.quadraticCurveTo(40, -74, 38, -36); q.quadraticCurveTo(22, -44, 3, -40); q.closePath(); }, '#4a9aff', 2.6, [3, -74, 38, 38]);
  p.path(q => { q.moveTo(-3, -66); q.quadraticCurveTo(-18, -60, -16, -46); q.lineTo(-3, -46); q.closePath(); }, '#2f6ad8', 2.2, [-18, -66, 15, 20]);
  p.line([12, -62, 30, -60], '#cfe6ff', 2.2);
  p.gloss(20, -58, 5, 2);
}
// 콘서트 무대 (바닥 가운데 0,0): 나무 단상 + 스피커 2개 + 조명 틀 + 음표 간판
function concertStageArt(p, t = 0) {
  p.rect(-96, -22, 192, 26, '#8a5a30', 6, 3);
  for (let x = -88; x < 92; x += 24) p.line([x, -20, x, 2], '#6a4220', 1.6);
  p.rect(-96, -30, 192, 10, '#c98a4c', 4, 2.4);
  for (const s of [-1, 1]) { p.rect(s * 108 - 16, -70, 32, 64, '#2a2440', 6, 2.6); p.circ(s * 108, -54, 9, '#4a4470', 2); p.circ(s * 108, -26, 12, '#4a4470', 2); p.circ(s * 108, -26, 5, '#1a1630', 0); }
  p.rect(-84, -132, 6, 104, '#4a4470', 2, 2); p.rect(78, -132, 6, 104, '#4a4470', 2, 2); p.rect(-84, -138, 168, 10, '#4a4470', 3, 2.2);
  for (let k = 0; k < 4; k++) p.circ(-66 + k * 44, -124, 6, ['#ff5a6a', '#ffe14a', '#7ad8ff', '#9cff7a'][k], 1.8);
  p.rect(-50, -168, 100, 26, '#ffd23f', 8, 2.6);
  p.text('♪ CONCERT ♪', 0, -154.5, 13, '#3a1c08', '"Arial Black", Arial, sans-serif');
}
// 농부 (발이 0,0): 밀짚모자, 멜빵바지, 쇠스랑
function farmerArt(p, beat = 0) {
  const s = Math.sin(beat * Math.PI * 2);
  for (const k of [-1, 1]) { const lift = Math.max(0, s * k) * 8; p.rect(k * 9 - 6, -30 - lift, 12, 26, '#3a5ab8', 4, 2.2); p.oval(k * 9, -4 - lift, 9, 5, '#5a3418', 2); }
  p.path(c => c.roundRect(-20, -68, 40, 42, 12), '#e8f0ff', 2.6, [-20, -68, 40, 42]);
  p.path(c => c.roundRect(-16, -58, 32, 34, 8), '#3a5ab8', 2.2, [-16, -58, 32, 34]);
  p.line([-12, -58, -8, -68], '#3a5ab8', 4); p.line([12, -58, 8, -68], '#3a5ab8', 4);
  p.tube([-18, -62, -30, -78 - s * 8], '#f5c8a0', 8); p.circ(-30, -80 - s * 8, 5, '#f5c8a0', 2);
  p.tube([18, -62, 30, -48 + s * 6], '#f5c8a0', 8);
  p.move(32, -46 + s * 6, () => { p.rect(-2.5, -60, 5, 76, '#a8703a', 2, 2); for (const x of [-9, 0, 9]) p.rect(x - 1.5, -78, 3, 18, '#b8bccc', 1, 1.4); p.rect(-11, -62, 22, 4, '#b8bccc', 1, 1.4); }, 0.2);
  p.circ(0, -86, 18, '#f5c8a0', 2.6);
  p.circ(-6, -86, 2.4, INK, 0); p.circ(6, -86, 2.4, INK, 0); p.smile(0, -79, 3.4); p.blush(0, -80, 10, 1.8);
  p.oval(0, -100, 32, 8, '#f0c860', 2.4);
  p.path(c => { c.moveTo(-16, -100); c.quadraticCurveTo(-14, -118, 0, -118); c.quadraticCurveTo(14, -118, 16, -100); c.closePath(); }, '#f0c860', 2.4, [-16, -118, 32, 18]);
  p.rect(-16, -106, 32, 5, '#c84a3a', 1, 0);
}
// 마법사 (발 근처가 0,0): 보라 로브, 별 모자, 흰 수염, 별 지팡이
function wizardArt(p, t = 0) {
  p.path(c => { c.moveTo(-30, 0); c.quadraticCurveTo(-24, -50, -18, -70); c.lineTo(18, -70); c.quadraticCurveTo(24, -50, 30, 0); c.closePath(); }, '#6a3ad0', 2.8, [-30, -70, 60, 70]);
  for (const [x, y] of [[-12, -30], [10, -18], [4, -50]]) star(p.c, x, y, 4, '#ffe14a');
  p.circ(0, -84, 17, '#f5c8a0', 2.6);
  p.path(c => { c.moveTo(-14, -80); c.quadraticCurveTo(0, -40, 14, -80); c.closePath(); }, '#ffffff', 2.2, [-14, -80, 28, 40]);
  p.circ(-6, -88, 2.4, INK, 0); p.circ(6, -88, 2.4, INK, 0);
  p.oval(0, -98, 30, 7, '#4a2aa0', 2.4);
  p.path(c => { c.moveTo(-18, -98); c.quadraticCurveTo(-6, -120, 4, -150); c.quadraticCurveTo(10, -122, 18, -98); c.closePath(); }, '#5a32c0', 2.6, [-18, -150, 36, 52]);
  star(p.c, 4, -124, 6, '#ffe14a');
  p.tube([22, -60, 30, -40], '#6a3ad0', 10);
  p.move(30, -36, () => { p.rect(-2.5, -76, 5, 80, '#8a5a30', 2, 2); glow(p.c, 0, -80, 18, '#ffe14a', 0.7); star(p.c, 0, -80, 10, '#ffe14a'); }, 0);
}
// 트리버스터 숲 퓨즈 (업데이트 4 예정, 바닥 가운데 0,0): 통나무 몸체 + 지붕 위 작은 나무 + 도끼 레버 + 나뭇잎 셔터 + 숲 6색 구슬
function tbFuseArt(p) {
  const c = p.c;
  // 옆 도끼 레버
  p.rect(-118, -60, 48, 60, '#7a4a24', 8, 2.8);
  for (let y = -50; y < 0; y += 14) p.line([-114, y, -74, y], '#5a3418', 2);
  p.move(-94, -60, () => { p.rect(-4, -70, 8, 74, '#a8703a', 3, 2.4); p.path(q => { q.moveTo(3, -68); q.quadraticCurveTo(32, -74, 30, -44); q.quadraticCurveTo(18, -50, 3, -46); q.closePath(); }, '#9cff3a', 2.6, [3, -74, 30, 30]); }, -0.25);
  // 통나무 몸체
  p.rect(-66, -124, 168, 124, '#8a5a30', 12, 3);
  for (let y = -110; y < 0; y += 18) { p.line([-62, y, 98, y], '#6a4220', 2.2); for (let x = -50; x < 96; x += 46) p.circ(x + ((y / 18) % 2) * 20, y + 8, 4, '#a8703a', 1.4); }
  p.rect(-58, -116, 152, 16, '#5fd25a', 6, 2.4);
  ['#5fd25a', '#ff8a3a', '#8a6aa0', '#ffe14a', '#cfefff', '#9cff3a'].forEach((col, i) => { glow(c, -44 + i * 26, -108, 9, col, 0.5); p.circ(-44 + i * 26, -108, 5, col, 1.6); });
  // 나뭇잎 셔터
  p.rect(-40, -94, 116, 94, '#2f8a3a', 8, 2.6);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) p.oval(-28 + k * 23 + (r % 2) * 11, -80 + r * 22, 11, 7, r % 2 ? '#5fd25a' : '#4fae4a', 1.4, 0.3);
  p.rect(6, -94, 24, 94, '#c98a4c', 0, 2.2);
  p.circ(18, -46, 9, '#ffd23f', 2.2);
  p.gloss(-30, -88, 18, 2.4, 0, 0.45);
  // 지붕 + 작은 나무
  p.poly([-80, -120, 18, -176, 116, -120], '#5a3418', 3);
  p.poly([-64, -126, 18, -166, 100, -126], '#7a4a24', 0);
  p.rect(12, -200, 12, 36, '#8a5a30', 3, 2.2);
  for (const [x, y, r] of [[18, -222, 22], [0, -206, 15], [36, -206, 15]]) { p.circ(x, y, r, '#2f8a3a', 2.4); p.circ(x - 2, y - 3, r - 5, '#5fd25a', 0); }
  star(c, -52, -170, 4, '#ffffff'); star(c, 96, -160, 3.4, '#d8ffb0');
}
BUILD_ART.tbfuse = { draw: tbFuseArt, box: [-130, -250, 250, 260] };

// ---------- 트리버스터 숲 퓨즈 결과 16종 (업데이트 4 기획서 그림 그대로) ----------
const tfLeafPath = (p, x, y, s, rot, col) => p.move(x, y, () => p.path(q => { q.moveTo(0, -12); q.quadraticCurveTo(9, -4, 0, 12); q.quadraticCurveTo(-9, -4, 0, -12); q.closePath(); }, col, 1.8, [-9, -12, 18, 24]), rot, s);
const TBF_ART = {
  // ---------- 일반 ----------
  tf_acorn(p) {
    p.oval(0, 8, 16, 18, '#c8803a', 2.6); p.path(q => { q.moveTo(-17, -4); q.quadraticCurveTo(0, -24, 17, -4); q.closePath(); }, '#7a4a24', 2.4, [-17, -24, 34, 20]);
    for (let x = -12; x <= 12; x += 6) p.line([x, -6, x + 3, -14], '#5a3418', 1.4);
    p.rect(-2, -26, 4, 8, '#5a3418', 2, 1.6); p.eyes(0, 6, 5.5, 2.2); p.smile(0, 13, 3); p.blush(0, 12, 10, 1.8);
    p.move(18, 4, () => { p.rect(-1.5, -18, 3, 26, '#a8a8b8', 1, 1.4); p.poly([-4, -18, 0, -26, 4, -18], '#d8dce8', 1.4); }, 0.15);
  },
  tf_pine(p) {
    glow(p.c, 0, 0, 28, '#9cff7a', 0.35);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.line([s * 4, -2 + k * 3, s * (20 - k * 2), -14 + k * 6], '#2f8a3a', 2.4);
    p.circ(0, 4, 13, '#5fd25a', 2.4); p.eyes(0, 3, 4.6, 2); p.smile(0, 9, 2.4);
    for (let k = 0; k < 5; k++) p.line([-8 + k * 4, -8, -10 + k * 5, -20], '#2f8a3a', 2);
    star(p.c, 16, -16, 3.4, '#fff6c0');
  },
  tf_shroom(p) {
    p.rect(-9, -2, 18, 22, '#f4ece0', 7, 2.4); p.eyes(0, 7, 4.6, 2); p.smile(0, 13, 2.6); p.blush(0, 12, 9, 1.6);
    p.path(q => { q.moveTo(-24, 0); q.quadraticCurveTo(-22, -26, 0, -26); q.quadraticCurveTo(22, -26, 24, 0); q.closePath(); }, '#e8283a', 2.6, [-24, -26, 48, 26]);
    for (const [x, y, r] of [[-12, -10, 4], [6, -17, 5], [14, -6, 3.4]]) p.circ(x, y, r, '#ffffff', 0);
  },
  // ---------- 고급 ----------
  tf_frog(p) {
    tfLeafPath(p, 0, -16, 1.5, 0.3, '#5fd25a'); p.line([0, -22, 4, -10], '#2f8a3a', 1.4);
    p.oval(0, 8, 20, 15, '#4fae4a', 2.6); for (const s of [-1, 1]) { p.circ(s * 10, -4, 7, '#4fae4a', 2.2); p.circ(s * 10, -4, 3.6, '#ffffff', 0); p.circ(s * 10, -3.4, 2, INK, 0); }
    p.smile(0, 10, 7); p.blush(0, 10, 16, 2); p.oval(-12, 20, 7, 4, '#3f8f3c', 1.8); p.oval(12, 20, 7, 4, '#3f8f3c', 1.8);
  },
  tf_logbear(p) {
    p.rect(-20, -6, 40, 30, '#8a5a30', 10, 2.6); for (let y = 2; y < 22; y += 7) p.line([-16, y, 16, y], '#6a4220', 1.6);
    p.circ(0, -14, 14, '#a8703a', 2.6); for (const s of [-1, 1]) p.circ(s * 11, -25, 5, '#a8703a', 2.2);
    p.oval(0, -10, 6, 4.4, '#f4d4a8', 1.6); p.circ(0, -11.4, 1.8, INK, 0); p.eyes(0, -17, 5, 2); p.circ(-2, -8, 0.9, INK, 0);
    for (const [x, y] of [[-14, 10], [12, 4]]) { p.circ(x, y, 4, '#c98a4c', 1.2); p.circ(x, y, 1.6, '#8a5a30', 0); }
  },
  tf_snail(p) {
    p.path(q => { q.moveTo(-26, 18); q.quadraticCurveTo(-30, 6, -18, 4); q.lineTo(20, 16); q.quadraticCurveTo(24, 20, 18, 22); q.lineTo(-22, 22); q.closePath(); }, '#cdb48a', 2.4, [-30, 4, 54, 18]);
    p.circ(6, 0, 16, '#6a8a3a', 2.6); p.circ(6, 0, 9, '#8aaa4a', 1.6); p.circ(6, 0, 3.6, '#4a6a2a', 0);
    for (const [x, y] of [[0, -12], [16, -8], [18, 8]]) p.circ(x, y, 3, '#9cff7a', 0);
    for (const x of [-24, -18]) { p.line([x, 6, x - 2, -6], '#a8946a', 2); p.circ(x - 2, -7, 2.4, INK, 0); }
    p.smile(-20, 12, 2.4);
  },
  // ---------- 희귀 ----------
  tf_squirrel(p) {
    p.path(q => { q.moveTo(8, 16); q.quadraticCurveTo(32, 10, 26, -16); q.quadraticCurveTo(20, -30, 12, -18); q.quadraticCurveTo(20, -4, 6, 4); q.closePath(); }, '#ff8a3a', 2.4, [6, -30, 26, 46]);
    for (const [x, y] of [[24, -20], [28, -6]]) p.path(q => { q.moveTo(x, y + 6); q.quadraticCurveTo(x - 5, y, x, y - 8); q.quadraticCurveTo(x + 5, y, x, y + 6); q.closePath(); }, '#ffe14a', 1.2, [x - 5, y - 8, 10, 14]);
    p.oval(-4, 8, 13, 15, '#e86a2a', 2.6); p.circ(-6, -10, 12, '#e86a2a', 2.6); p.poly([-14, -18, -12, -28, -6, -20], '#e86a2a', 1.8);
    p.oval(-4, 10, 7, 9, '#ffd8a8', 0); p.eyes(-6, -11, 4.4, 2); p.smile(-6, -5, 2.4);
  },
  tf_owl(p) {
    glow(p.c, 0, 0, 30, '#ffe14a', 0.3);
    p.oval(0, 6, 18, 22, '#3a5ab8', 2.6); p.oval(0, 10, 11, 14, '#c8d8ff', 0);
    for (const s of [-1, 1]) { p.circ(s * 8, -6, 7.5, '#ffe14a', 2); p.circ(s * 8, -6, 3.2, INK, 0); p.poly([s * 14, -18, s * 18, -28, s * 8, -18], '#3a5ab8', 1.8); }
    p.poly([-2.6, 0, 2.6, 0, 0, 5], '#ffb02e', 1.4);
    p.poly([18, -10, 12, 2, 17, 2, 13, 14, 24, -2, 19, -2, 23, -10], '#ffe14a', 1.6);
  },
  tf_fawn(p) {
    glow(p.c, 0, 0, 30, '#cfefff', 0.4);
    for (const x of [-10, -3, 6, 13]) p.rect(x - 2.4, 8, 4.8, 16, '#bfe6f5', 2, 1.8);
    p.oval(2, 6, 18, 10, '#cfefff', 2.4); for (const [x, y] of [[-4, 2], [6, 6], [12, 0]]) p.circ(x, y, 1.6, '#ffffff', 0);
    p.circ(-14, -8, 10, '#cfefff', 2.4); p.eyes(-14, -9, 3.6, 1.8); p.circ(-22, -6, 2, '#6ab8e0', 0);
    for (const s of [-1, 1]) p.move(-14 + s * 5, -17, () => { p.line([0, 0, s * 4, -10], '#ffffff', 2.2); p.line([s * 2, -5, s * 8, -8], '#ffffff', 1.8); }, 0);
  },
  // ---------- 영웅 ----------
  tf_spirit(p) {
    glow(p.c, 0, 0, 32, '#b07aff', 0.35);
    p.path(q => { q.moveTo(-14, 26); q.quadraticCurveTo(-18, 0, -8, -16); q.lineTo(8, -16); q.quadraticCurveTo(18, 0, 14, 26); q.closePath(); }, '#5a4632', 2.6, [-18, -16, 36, 42]);
    for (const [x, y, r] of [[0, -22, 14], [-12, -16, 10], [12, -16, 10]]) p.circ(x, y, r, '#8a6aa0', 2.2);
    for (const [x, y] of [[-6, -28], [8, -24], [-14, -14]]) p.circ(x, y, 2.6, '#6a8a3a', 0);
    p.circ(-5, 2, 3.6, '#b8ff4a', 0); p.circ(5, 2, 3.6, '#b8ff4a', 0); p.line([-4, 12, 4, 12], '#2a1a10', 2);
    p.oval(-12, 22, 4, 3, '#c8a8d8', 1.4); p.oval(12, 24, 5, 3.4, '#c8a8d8', 1.4);
  },
  tf_beaver(p) {
    p.oval(14, 18, 12, 6, '#5a3418', 2, 0.3); for (let k = 0; k < 3; k++) p.line([8 + k * 5, 14, 10 + k * 5, 22], '#3a2010', 1);
    p.oval(0, 6, 16, 18, '#8a5226', 2.6); p.oval(0, 10, 9, 11, '#c8945a', 0);
    p.circ(0, -12, 12, '#8a5226', 2.6); for (const s of [-1, 1]) p.circ(s * 9, -21, 3.6, '#8a5226', 1.8);
    p.eyes(0, -14, 4.4, 2); p.oval(0, -7, 4, 2.6, '#3a2010', 0); p.rect(-2.6, -5, 5.2, 4, '#ffffff', 1, 1);
    p.move(-18, 0, () => { p.rect(-2, -20, 4, 30, '#a8703a', 1.5, 1.6); p.path(q => { q.moveTo(1, -19); q.quadraticCurveTo(14, -22, 13, -8); q.quadraticCurveTo(7, -11, 1, -10); q.closePath(); }, '#c8ccd8', 1.8, [1, -22, 13, 14]); }, -0.3);
  },
  tf_beetle(p) {
    glow(p.c, 0, 2, 30, '#7ad8ff', 0.4);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.line([s * 10, 2 + k * 7, s * 22, 6 + k * 8], '#1a2040', 2);
    p.oval(0, 8, 15, 17, '#2a3466', 2.6); p.line([0, -6, 0, 24], '#7ad8ff', 1.8);
    p.circ(0, -10, 9, '#1a2040', 2.2); p.path(q => { q.moveTo(-2, -16); q.quadraticCurveTo(-4, -30, 6, -34); q.quadraticCurveTo(2, -26, 3, -16); q.closePath(); }, '#3a5ab8', 2, [-4, -34, 10, 18]);
    p.circ(-4, -10, 2, '#7ad8ff', 0); p.circ(4, -10, 2, '#7ad8ff', 0);
    p.poly([12, 0, 8, 8, 12, 8, 9, 16, 17, 6, 13, 6, 16, 0], '#ffe14a', 1.2);
  },
  // ---------- 비밀 ----------
  tfs_guard(p) {
    glow(p.c, 0, -2, 36, '#9cff7a', 0.4);
    p.rect(-14, -2, 28, 28, '#5a3418', 6, 2.6); p.rect(-20, 4, 6, 18, '#5a3418', 3, 2); p.rect(14, 4, 6, 18, '#5a3418', 3, 2);
    p.circ(0, -12, 13, '#8a5a30', 2.6); p.circ(-5, -12, 3, '#9cff7a', 0); p.circ(5, -12, 3, '#9cff7a', 0);
    for (const [x, y, r] of [[0, -28, 9], [-10, -24, 7], [10, -24, 7]]) p.circ(x, y, r, '#5fd25a', 2);
    p.move(22, 6, () => { p.rect(-2, -26, 4, 36, '#a8703a', 1.5, 1.6); p.circ(0, -28, 5, '#9cff7a', 1.6); }, 0.1);
    star(p.c, -22, -24, 4, '#ffffff');
  },
  tfs_shroomking(p) {
    glow(p.c, 0, -6, 36, '#b8ff4a', 0.45);
    p.rect(-11, 0, 22, 24, '#e8f0d8', 8, 2.4); p.eyes(0, 9, 5, 2.2); p.smile(0, 16, 3);
    p.path(q => { q.moveTo(-28, 2); q.quadraticCurveTo(-26, -30, 0, -30); q.quadraticCurveTo(26, -30, 28, 2); q.closePath(); }, '#7aff2a', 2.6, [-28, -30, 56, 32]);
    p.circ(0, -16, 9, '#ffe14a', 1.8); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 3; p.path(q => { q.moveTo(0, -16); q.arc(0, -16, 7.4, a - 0.5, a + 0.5); q.closePath(); }, '#1a1a10', 0, [-8, -24, 16, 16]); }
    p.poly([-12, -30, -8, -40, -2, -32, 2, -42, 6, -32, 12, -40, 14, -30], '#ffd23f', 1.8);
  },
  tfs_jack(p) {
    glow(p.c, 0, 0, 36, '#ffd23f', 0.45);
    for (const k of [-1, 1]) p.rect(k * 7 - 5, 10, 10, 16, '#3a3466', 3, 2);
    p.path(c => c.roundRect(-16, -12, 32, 26, 9), '#c8402a', 2.4, [-16, -12, 32, 26]); for (const y of [-6, 2]) p.line([-14, y, 14, y], '#7a1a10', 1.6);
    p.circ(0, -22, 12, '#f5c8a0', 2.4); p.circ(-4, -22, 2, INK, 0); p.circ(4, -22, 2, INK, 0); p.smile(0, -17, 2.6);
    p.path(q => { q.moveTo(-12, -18); q.quadraticCurveTo(0, 0, 12, -18); q.quadraticCurveTo(0, -8, -12, -18); q.closePath(); }, '#8a5226', 1.6, [-12, -18, 24, 18]);
    p.oval(0, -32, 16, 4, '#8a5226', 2); p.rect(-9, -42, 18, 10, '#a8642c', 4, 2);
    p.move(20, 0, () => { p.rect(-2.4, -30, 4.8, 40, '#8a5a30', 2, 1.8); p.path(q => { q.moveTo(2, -29); q.quadraticCurveTo(22, -32, 21, -12); q.quadraticCurveTo(12, -16, 2, -14); q.closePath(); }, '#ffd23f', 2.2, [2, -32, 20, 20]); }, 0.25);
  },
  tfs_world(p) {
    glow(p.c, 0, -4, 40, '#9cff7a', 0.5); glow(p.c, 0, -14, 26, '#ffe14a', 0.35);
    p.path(q => { q.moveTo(-12, 26); q.quadraticCurveTo(-6, 4, -8, -8); q.lineTo(8, -8); q.quadraticCurveTo(6, 4, 12, 26); q.closePath(); }, '#8a5a30', 2.6, [-12, -8, 24, 34]);
    for (const s of [-1, 1]) p.line([s * 4, 22, s * 18, 28], '#6a4220', 2.4);
    const cols = ['#5fd25a', '#ff8a3a', '#8a6aa0', '#ffe14a', '#cfefff', '#9cff3a'];
    [[0, -30, 12], [-14, -20, 10], [14, -20, 10], [-8, -36, 8], [8, -36, 8], [0, -16, 10]].forEach(([x, y, r], i) => p.circ(x, y, r, cols[i], 2));
    p.eyes(0, 4, 4.6, 2); p.smile(0, 10, 3);
    star(p.c, 0, -48, 6, '#fff6c0'); star(p.c, -22, -36, 3.4, '#ffffff'); star(p.c, 22, -34, 3.4, '#ffffff');
  },
};
Object.assign(ITEM_ART, TBF_ART);
Object.assign(ITEM_MOTION, { tf_acorn: 'hop', tf_pine: 'hover', tf_shroom: 'hop', tf_frog: 'hop', tf_logbear: 'wobble', tf_snail: 'breathe', tf_squirrel: 'hop', tf_owl: 'hover', tf_fawn: 'hop', tf_spirit: 'hover', tf_beaver: 'wobble', tf_beetle: 'breathe', tfs_guard: 'breathe', tfs_shroomking: 'wobble', tfs_jack: 'hop', tfs_world: 'hover' });
