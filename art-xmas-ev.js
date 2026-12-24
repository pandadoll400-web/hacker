'use strict';
// 크리스마스 관리자 이벤트 그림: 빛코 루돌프(캐릭터), 선물 도둑 고블린, 자정 종

// 빛코 루돌프: 갈색 순록 + 큰 뿔 + 빨갛게 빛나는 코 + 목 방울
function rudolphArt(p, t = 0) {
  glow(p.c, 14, -2, 30, '#ff2a3c', 0.55 + Math.sin(t * 6) * 0.15);
  for (const [x, y] of [[-12, 20], [-4, 22], [8, 22], [16, 20]]) p.rect(x - 3, y - 6, 6, 12, '#7a4a26', 2, 2);
  p.oval(2, 10, 20, 12, '#a8683a', 2.6);
  p.oval(2, 14, 12, 6, '#f4dcb8', 0);
  p.path(q => { q.moveTo(-18, 6); q.quadraticCurveTo(-26, 2, -22, -4); q.quadraticCurveTo(-18, 0, -16, 4); q.closePath(); }, '#f4ecd8', 1.8, [-26, -4, 10, 10]);
  p.c.save(); p.c.lineCap = 'round';
  for (const [w, col] of [[5.4, INK], [3, '#7a4a26']]) for (const d of [-1, 1]) { p.c.strokeStyle = col; p.c.lineWidth = w; p.c.beginPath(); p.c.moveTo(4 + d * 4, -18); p.c.lineTo(4 + d * 10, -30); p.c.moveTo(4 + d * 8, -26); p.c.lineTo(4 + d * 16, -28); p.c.moveTo(4 + d * 7, -24); p.c.lineTo(4 + d * 5, -33); p.c.stroke(); }
  p.c.restore();
  p.circ(6, -10, 12, '#a8683a', 2.6);
  for (const d of [-1, 1]) p.oval(6 + d * 13, -14, 5, 2.6, '#a8683a', 1.8, d * 0.5);
  p.eyes(4, -12, 4.4, 2.2);
  p.oval(8, -4, 7, 5, '#f4dcb8', 1.8);
  p.circ(14, -5, 4.4, '#ff2a3c', 1.8); p.circ(13, -6.4, 1.4, '#ffffff', 0);
  p.rect(-6, 0, 22, 4, '#c8203a', 2, 1.6); p.circ(5, 6, 3.4, '#ffd23f', 1.6);
}
Object.assign(ITEM_ART, { xr_rudolph: p => rudolphArt(p) });
Object.assign(ITEM_MOTION, { xr_rudolph: 'hover' });

// 선물 도둑 고블린: 초록 피부, 뾰족 귀, 빨간 모자, 등에 자루
function goblinArt(p, t = 0, sack = true) {
  if (sack) { p.circ(-10, -2, 15, '#b08a5a', 2.4); p.line([-18, -14, -8, -12], '#6a4a2a', 2.4); }
  const s = Math.sin(t * 14);
  p.rect(-2 + s * 2, 14, 6, 10, '#3a6a2a', 2, 2); p.rect(8 - s * 2, 14, 6, 10, '#3a6a2a', 2, 2);
  p.oval(6, 8, 11, 10, '#6a3aa8', 2.4);
  p.line([10, 4, 22, -2 + s * 3], INK, 5); p.line([10, 4, 22, -2 + s * 3], '#6fc24a', 3);
  for (const d of [-1, 1]) p.poly([6 + d * 9, -12, 6 + d * 22, -18, 6 + d * 10, -6], '#6fc24a', 2);
  p.circ(6, -10, 11, '#6fc24a', 2.4);
  for (const d of [-1, 1]) { p.oval(6 + d * 4, -11, 3, 3.4, '#ffe14a', 1.4); p.circ(6 + d * 4, -11, 1.2, INK, 0); }
  p.path(q => { q.moveTo(1, -4); q.quadraticCurveTo(6, -1, 11, -4); }, null, 1.8);
  p.poly([2, -4, 3.4, -1.6, 4.6, -4], '#ffffff', 0.8);
  p.path(q => { q.moveTo(-4, -16); q.quadraticCurveTo(6, -30, 16, -16); q.closePath(); }, '#d8203a', 2.2, [-4, -30, 20, 14]);
  p.rect(-5, -18, 22, 4, '#ffffff', 2, 1.6); p.circ(16, -28, 3, '#ffffff', 1.4);
}
// 자정 종: 금종 + 리본
function bellArt(p) {
  glow(p.c, 0, 0, 30, '#ffd23f', 0.5);
  p.path(q => { q.moveTo(-16, 12); q.quadraticCurveTo(-14, -18, 0, -18); q.quadraticCurveTo(14, -18, 16, 12); q.quadraticCurveTo(20, 16, 0, 16); q.quadraticCurveTo(-20, 16, -16, 12); q.closePath(); }, '#ffd23f', 2.6, [-20, -18, 40, 34]);
  p.circ(0, 18, 4, '#e8a920', 1.8);
  p.line([-8, -8, -10, 8], '#fff6c0', 2.4);
  p.poly([-10, -20, 0, -16, -12, -12], '#d8203a', 1.8); p.poly([10, -20, 0, -16, 12, -12], '#d8203a', 1.8); p.circ(0, -17, 3, '#d8203a', 1.6);
  for (const [x, y] of [[-14, -18], [16, -6]]) star(p.c, x, y, 3, '#ffffff');
}
