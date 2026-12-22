'use strict';
// 크리스마스 블랙마켓 (손그림 기획): 블랙마켓 캐릭터 4종 + 한정 트럭 결과 1종, 블랙마켓 건물, 한정 트럭, 아이콘
// 펜 좌표: 캐릭터는 가운데 0,0, 발이 아래 (+y). events.js 뒤에 불러서 ICON_ART에 바로 붙임
const BM_ART = {
  bm_sign(p) {      // 날개 달린 표지판 네모 (얼굴이 붙은 나무 표지판)
    for (const s of [-1, 1]) p.move(s * 22, -16, () => p.path(q => { q.moveTo(0, 6); q.quadraticCurveTo(s * 10, -16, s * 26, -18); q.quadraticCurveTo(s * 22, -10, s * 26, -6); q.quadraticCurveTo(s * 18, 0, s * 20, 6); q.quadraticCurveTo(s * 10, 10, 0, 6); q.closePath(); }, '#f4f6ff', 2.2, [s < 0 ? -26 : 0, -18, 26, 28]));
    p.rect(-3, 2, 6, 26, '#a8743a', 2, 2.2);
    p.rect(-14, 24, 28, 6, '#7a5228', 3, 2);
    p.rect(-20, -34, 40, 36, '#e8b86a', 6, 2.6); p.rect(-20, -34, 40, 8, '#f4d08a', 6, 0);
    p.eyes(0, -18, 4.6, 2); p.smile(0, -10, 2.6); p.blush(0, -12, 11, 1.6);
    p.line([-14, -30, 14, -30], '#c8944a', 1.6);
    p.circ(16, -36, 4, '#e8283a', 1.6); p.line([16, -40, 19, -44], '#2f9a58', 2);
  },
  bm_snail(p) {     // 등에 크리스마스 트리를 진 달팽이
    p.path(q => { q.moveTo(-30, 24); q.quadraticCurveTo(-34, 6, -22, 2); q.lineTo(26, 18); q.quadraticCurveTo(30, 24, 22, 26); q.lineTo(-24, 26); q.closePath(); }, '#9fdc7a', 2.4, [-34, 2, 64, 24]);
    p.circ(6, 4, 20, '#c8844a', 2.6); p.circ(6, 4, 13, '#e0a060', 2); p.circ(6, 4, 6, '#f0c080', 1.6);
    for (const s of [-1, 1]) { p.line([-24 + s * 3, 4, -26 + s * 6, -12], '#7cc25a', 2.4); p.circ(-26 + s * 6, -13, 3.4, '#ffffff', 1.6); p.circ(-26 + s * 6, -13, 1.6, INK, 0); }
    p.smile(-25, 14, 2); p.blush(-25, 12, 6, 1.2);
    p.move(8, -14, () => {
      p.poly([0, -26, -14, 0, 14, 0], '#2f9a58', 2.2); p.poly([0, -36, -10, -16, 10, -16], '#3fb86a', 2);
      p.rect(-3, 0, 6, 5, '#7a5228', 1, 1.4);
      for (const [x, y, c] of [[-6, -6, '#e8283a'], [5, -10, '#ffd23f'], [-2, -20, '#5ad0ff']]) p.circ(x, y, 2.2, c, 1);
      star(p.c, 0, -38, 4, '#ffd23f');
    });
  },
  bm_tree(p) {      // 꼬마 트리 (얼굴, 전구, 별)
    glow(p.c, 0, -10, 40, '#5dff7a', 0.3);
    legs(p, 20, '#7a5228');
    p.poly([0, -46, -18, -18, 18, -18], '#3fb86a', 2.4);
    p.poly([0, -34, -24, 2, 24, 2], '#2f9a58', 2.4);
    p.poly([0, -18, -28, 20, 28, 20], '#268a4c', 2.4);
    p.eyes(0, 0, 4.4, 2); p.smile(0, 8, 2.4); p.blush(0, 6, 10, 1.6);
    for (const [x, y, c] of [[-14, 14, '#e8283a'], [14, 14, '#ffd23f'], [-8, -16, '#5ad0ff'], [9, -22, '#ff7ad9'], [0, -32, '#ffffff']]) p.circ(x, y, 2.6, c, 1.2);
    star(p.c, 0, -48, 6, '#ffd23f');
  },
  bm_ghost(p) {     // 홀리 고스트: 날개 달린 하얀 유령 + 금빛 후광 + 작은 트리
    glow(p.c, 0, -6, 48, '#fff6c0', 0.5);
    for (const s of [-1, 1]) p.move(s * 16, -6, () => p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(s * 14, -26, s * 32, -24); q.quadraticCurveTo(s * 26, -14, s * 32, -10); q.quadraticCurveTo(s * 22, -4, s * 26, 2); q.quadraticCurveTo(s * 14, 6, 0, 8); q.closePath(); }, '#ffffff', 2.2, [s < 0 ? -32 : 0, -26, 32, 34]));
    p.path(q => { q.moveTo(-18, 22); q.lineTo(-18, -8); q.bezierCurveTo(-18, -34, 18, -34, 18, -8); q.lineTo(18, 22); q.lineTo(12, 16); q.lineTo(6, 24); q.lineTo(0, 16); q.lineTo(-6, 24); q.lineTo(-12, 16); q.closePath(); }, '#f6f4ff', 2.6, [-18, -34, 36, 58]);
    p.eyes(0, -10, 4.6, 2); p.smile(0, -2, 2.2); p.blush(0, -4, 10, 1.6);
    p.c.lineWidth = 3; p.c.strokeStyle = '#ffd23f'; p.c.beginPath(); p.c.ellipse(0, -38, 13, 4, 0, 0, TAU); p.c.stroke();
    p.move(0, 8, () => { p.poly([0, -10, -7, 2, 7, 2], '#2f9a58', 1.6); star(p.c, 0, -11, 2.4, '#ffd23f'); });
    star(p.c, -26, -30, 3.4, '#ffffff'); star(p.c, 26, -32, 3, '#fff6c0');
  },
  bm_cookieghost(p) {   // 쿠키 고스트 (한정 트럭): 홀리 고스트가 초코칩 쿠키를 안고 있음 + 금빛 후광 두 겹
    glow(p.c, 0, -4, 54, '#ffd23f', 0.5); glow(p.c, 0, 4, 40, '#c8844a', 0.35);
    for (const s of [-1, 1]) p.move(s * 18, -8, () => p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(s * 16, -28, s * 36, -26); q.quadraticCurveTo(s * 28, -16, s * 36, -10); q.quadraticCurveTo(s * 24, -2, s * 28, 4); q.quadraticCurveTo(s * 16, 8, 0, 10); q.closePath(); }, '#fff6d8', 2.2, [s < 0 ? -36 : 0, -28, 36, 38]));
    p.path(q => { q.moveTo(-20, 24); q.lineTo(-20, -10); q.bezierCurveTo(-20, -38, 20, -38, 20, -10); q.lineTo(20, 24); q.lineTo(13, 17); q.lineTo(7, 26); q.lineTo(0, 17); q.lineTo(-7, 26); q.lineTo(-13, 17); q.closePath(); }, '#fffaf0', 2.6, [-20, -38, 40, 64]);
    p.eyes(0, -14, 4.8, 2); p.smile(0, -6, 2.4); p.blush(0, -8, 11, 1.8);
    p.circ(0, 10, 15, '#c8844a', 2.4); p.circ(0, 10, 11.5, '#e0a060', 0);
    for (const [x, y] of [[-6, 4], [5, 6], [-2, 13], [7, 15], [-8, 15]]) p.circ(x, y, 2.4, '#5a3418', 0);
    for (const s of [-1, 1]) p.circ(s * 15, 6, 5, '#fffaf0', 2);
    p.c.lineWidth = 3.4; p.c.strokeStyle = '#ffd23f'; p.c.beginPath(); p.c.ellipse(0, -44, 15, 4.6, 0, 0, TAU); p.c.stroke();
    p.c.lineWidth = 1.6; p.c.strokeStyle = '#fff6c0'; p.c.beginPath(); p.c.ellipse(0, -44, 19, 6, 0, 0, TAU); p.c.stroke();
    star(p.c, -30, -34, 4, '#ffffff'); star(p.c, 30, -36, 3.6, '#ffd23f'); star(p.c, 28, 20, 3, '#fff6c0');
  },
};
for (const id of Object.keys(BM_ART)) ITEM_ART[id] = BM_ART[id];
Object.assign(ITEM_MOTION, { bm_sign: 'wobble', bm_snail: 'breathe', bm_tree: 'hop', bm_ghost: 'hover', bm_cookieghost: 'hover' });

// 블랙마켓 럭키블럭: 날개 단 검은 상자 + 금 리본 + ? + 작은 트리
function bmBlockArt(p) {
  glow(p.c, 0, 2, 46, '#b06bff', 0.35); glow(p.c, 0, 2, 30, '#ffd23f', 0.25);
  for (const s of [-1, 1]) p.move(s * 20, -2, () => p.path(q => { q.moveTo(0, 6); q.quadraticCurveTo(s * 8, -18, s * 26, -20); q.quadraticCurveTo(s * 22, -12, s * 26, -8); q.quadraticCurveTo(s * 18, -2, s * 21, 4); q.quadraticCurveTo(s * 10, 8, 0, 8); q.closePath(); }, '#f4f6ff', 2, [s < 0 ? -26 : 0, -20, 26, 28]));
  p.rect(-21, -14, 42, 38, '#1a1426', 7, 2.6); p.rect(-21, -14, 42, 9, '#2c2440', 7, 0);
  p.rect(-4, -14, 8, 38, '#ffd23f', 0, 0); p.rect(-21, 3, 42, 7, '#ffd23f', 0, 0);
  p.text('?', 0, 6, 20, '#ffffff');
  p.move(14, -18, () => { p.poly([0, -16, -8, 0, 8, 0], '#2f9a58', 1.8); star(p.c, 0, -17, 3, '#ffd23f'); });
  star(p.c, -27, 18, 3.4, '#ffffff'); star(p.c, 27, 16, 3, '#ffd23f');
}
// 속도 1.2배: 날개 달린 빨간 부츠 + x1.2
function bmSpeedArt(p) {
  glow(p.c, 0, 0, 38, '#48ffd2', 0.35);
  p.move(-18, -2, () => p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(-10, -16, -22, -16); q.quadraticCurveTo(-18, -9, -22, -6); q.quadraticCurveTo(-14, -2, -16, 4); q.closePath(); }, '#ffffff', 1.8, [-22, -16, 22, 20]));
  p.path(q => { q.moveTo(-12, -22); q.lineTo(4, -22); q.lineTo(4, 6); q.lineTo(20, 10); q.quadraticCurveTo(26, 14, 22, 20); q.lineTo(-12, 20); q.closePath(); }, '#e8283a', 2.4, [-12, -22, 38, 42]);
  p.rect(-14, -26, 20, 8, '#ffffff', 3, 2);
  p.line([-12, 16, 22, 16], '#ffd23f', 2.4);
  for (const k of [0, 1, 2]) p.line([-30 - k * 2, 2 + k * 7, -20 - k * 2, 2 + k * 7], '#48ffd2', 2.4);
  p.text('x1.2', 14, -14, 12, '#ffe14a');
}
// 한정 트럭 아이콘
function truckIconArt(p) { p.move(0, 8, () => truckArt(p, 0), 0, 0.36); }
// 한정 트럭 (가운데 아래가 0,0): 빨간 앞부분 + 초록 짐칸 + 전구 + LIMITED TRUCK + 트리 + 선물
function truckArt(p, t = 0) {
  p.rect(-88, -84, 120, 70, '#1d8a4a', 8, 3); p.rect(-88, -84, 120, 14, '#2fae58', 8, 0);
  p.rect(-82, -66, 108, 22, '#ffffff', 5, 2); p.text('LIMITED', -28, -60, 12, '#d42a3c'); p.text('TRUCK', -28, -49, 12, '#1d8a4a');
  for (let k = 0; k < 9; k++) { const x = -82 + k * 13.5, on = Math.floor(t * 3 + k) % 2; p.line([x, -84, x + 6.5, -80], '#2a2a3a', 1.4); p.circ(x + 6.5, -79, 2.8, ['#e8283a', '#ffd23f', '#5ad0ff'][k % 3], 1); if (on) glow(p.c, x + 6.5, -79, 7, '#fff6c0', 0.5); }
  p.move(-60, -84, () => { p.poly([0, -24, -12, 0, 12, 0], '#2f9a58', 2); star(p.c, 0, -25, 4, '#ffd23f'); });
  p.rect(-6, -100, 18, 16, '#e8283a', 3, 2); p.rect(1, -100, 4, 16, '#ffd23f', 0, 0); p.rect(-6, -94, 18, 4, '#ffd23f', 0, 0);
  p.path(q => { q.moveTo(32, -14); q.lineTo(32, -66); q.lineTo(66, -66); q.lineTo(86, -40); q.lineTo(88, -14); q.closePath(); }, '#d42a3c', 3, [32, -66, 56, 52]);
  p.path(q => { q.moveTo(40, -42); q.lineTo(40, -60); q.lineTo(63, -60); q.lineTo(78, -42); q.closePath(); }, '#bfeaff', 2, [40, -60, 38, 18]);
  p.circ(84, -24, 4, '#ffe14a', 1.6);
  p.rect(30, -70, 38, 6, '#ffffff', 3, 1.6);
  p.rect(-92, -18, 184, 8, '#3a3446', 3, 2.2);
  for (const x of [-56, 56]) { p.circ(x, -8, 14, '#2a2a3a', 2.6); p.circ(x, -8, 6, '#c8ccd8', 1.8); }
}
// 블랙마켓 건물 (가운데 아래가 0,0): 날개 달린 검은 상자 상점 + 트리 + 전구 + 간판
function bmarketArt(p) {
  for (const s of [-1, 1]) p.move(s * 56, -72, () => p.path(q => { q.moveTo(0, 10); q.quadraticCurveTo(s * 14, -30, s * 44, -34); q.quadraticCurveTo(s * 36, -22, s * 44, -16); q.quadraticCurveTo(s * 30, -8, s * 36, 2); q.quadraticCurveTo(s * 20, 10, 0, 14); q.closePath(); }, '#f4f6ff', 2.6, [s < 0 ? -44 : 0, -34, 44, 48]));
  p.rect(-60, -110, 120, 110, '#1a1426', 10, 3); p.rect(-60, -110, 120, 18, '#2c2440', 10, 0);
  p.rect(-50, -98, 100, 24, '#0c0816', 5, 2); p.text('BLACK', 0, -91, 11, '#ffd23f'); p.text('MARKET', 0, -80, 11, '#ff7ad9');
  p.rect(-34, -64, 68, 64, '#2a2038', 6, 2.4); p.rect(-30, -60, 60, 26, '#fff0b8', 4, 1.6);
  for (let k = 0; k < 3; k++) p.rect(-26 + k * 19, -56, 14, 18, ['#e8283a', '#2f9a58', '#ffd23f'][k], 3, 1.4);
  p.rect(-6, -30, 12, 30, '#120c1e', 3, 1.6);
  for (let k = 0; k < 8; k++) p.circ(-54 + k * 15.5, -110, 3, ['#e8283a', '#ffd23f', '#5ad0ff', '#5dff7a'][k % 4], 1.2);
  p.move(-78, 0, () => { p.poly([0, -56, -18, -24, 18, -24], '#3fb86a', 2.2); p.poly([0, -40, -22, 0, 22, 0], '#2f9a58', 2.2); star(p.c, 0, -58, 5, '#ffd23f'); p.circ(-8, -10, 2.4, '#e8283a', 1); p.circ(8, -20, 2.4, '#ffd23f', 1); });
  p.rect(-14, -132, 28, 22, '#1a1426', 4, 2.4); p.text('?', 0, -121, 16, '#ffd23f');
}
BUILD_ART.bmarket = { draw: bmarketArt, box: [-112, -146, 224, 152] };
BUILD_ART.truck = { draw: p => truckArt(p, 0), box: [-96, -104, 192, 112] };
Object.assign(ICON_ART, { bmblock: bmBlockArt, bmspeed: bmSpeedArt, truck: truckIconArt, bmarket: p => p.move(0, 34, () => bmarketArt(p), 0, 0.36) });

// ---------- 트리 채우기 미니게임 ----------
// 보상: 별빛 트리 요정 (트리 드레스, 별 왕관, 날개)
ITEM_ART.xt_fairy = p => {
  glow(p.c, 0, -6, 52, '#ffe14a', 0.5); glow(p.c, 0, 6, 36, '#5dff7a', 0.3);
  for (const s of [-1, 1]) p.move(s * 12, -12, () => p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(s * 18, -26, s * 32, -18); q.quadraticCurveTo(s * 26, -8, s * 30, 0); q.quadraticCurveTo(s * 18, 8, 0, 6); q.closePath(); }, '#fff6c0', 2, [s < 0 ? -32 : 0, -26, 32, 34]));
  legs(p, 22, '#7a5228');
  p.poly([0, -10, -24, 24, 24, 24], '#2f9a58', 2.4); p.poly([0, -16, -16, 8, 16, 8], '#3fb86a', 2);
  for (const [x, y, c] of [[-12, 18, '#e8283a'], [10, 16, '#ffd23f'], [-4, 6, '#5ad0ff'], [6, 0, '#ff7ad9']]) p.circ(x, y, 2.6, c, 1.2);
  p.circ(0, -24, 13, '#ffe8d0', 2.4);
  p.eyes(0, -25, 4.2, 1.8); p.smile(0, -19, 2); p.blush(0, -20, 9, 1.4);
  p.path(q => { q.moveTo(-12, -30); q.quadraticCurveTo(-14, -40, -4, -38); q.lineTo(0, -34); q.lineTo(4, -38); q.quadraticCurveTo(14, -40, 12, -30); q.closePath(); }, '#ffcf6a', 2, [-14, -40, 28, 10]);
  star(p.c, 0, -44, 7, '#ffe14a'); star(p.c, 0, -44, 3, '#ffffff');
  star(p.c, -28, -34, 3.4, '#ffffff'); star(p.c, 28, -30, 3, '#ffe14a');
};
ITEM_MOTION.xt_fairy = 'hover';
// 빛나는 재료: 금빛 오너먼트 공 + 별
function xtOrbArt(p) {
  glow(p.c, 0, 0, 30, '#ffe14a', 0.7);
  p.rect(-4, -20, 8, 6, '#c8a23a', 2, 1.6); p.line([0, -20, 0, -25], '#c8a23a', 2);
  p.circ(0, 0, 15, '#ffd23f', 2.4); p.circ(0, 0, 10, '#ffe88a', 0);
  p.gloss(-5, -6, 4, 2.4); star(p.c, 0, 2, 6, '#fff6c0');
}
// 큰 크리스마스 트리 (가운데 아래가 0,0)
function xtTreeArt(p) {
  p.rect(-14, -26, 28, 26, '#7a5228', 3, 2.6);
  p.rect(-30, -8, 60, 12, '#c81e2e', 3, 2.2); p.rect(-4, -8, 8, 12, '#ffd23f', 0, 0);
  p.poly([0, -210, -46, -140, 46, -140], '#3fb86a', 3);
  p.poly([0, -172, -64, -92, 64, -92], '#2f9a58', 3);
  p.poly([0, -128, -82, -24, 82, -24], '#268a4c', 3);
  for (const [y, w] of [[-150, 34], [-104, 50], [-40, 66]]) { p.c.lineWidth = 3; p.c.strokeStyle = '#fff6c0'; p.c.beginPath(); p.c.moveTo(-w, y); p.c.quadraticCurveTo(0, y + 18, w, y + 4); p.c.stroke(); }
}
BUILD_ART.xtree = { draw: xtTreeArt, box: [-90, -222, 180, 230] };
// 트리 위 오너먼트 자리 20개 (넣은 개수만큼 빛남)
const XT_SLOTS = (() => { const out = [], rnd = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(7); const rows = [[-190, 3, 22], [-160, 4, 36], [-128, 4, 48], [-96, 4, 60], [-62, 5, 70]]; for (const [y, n, w] of rows) for (let k = 0; k < n; k++) out.push({ x: -w + (2 * w) * (n === 1 ? 0.5 : k / (n - 1)) + (rnd() - 0.5) * 8, y: y + (rnd() - 0.5) * 10 }); return out; })();
Object.assign(ICON_ART, { xtree: p => { p.move(0, 40, () => xtTreeArt(p), 0, 0.36); star(p.c, 0, -38, 6, '#ffe14a'); }, xtorb: xtOrbArt });
