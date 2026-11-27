'use strict';
// Celestial 럭키블럭: 날개 달린 행성 블럭과 블럭에서 나오는 캐릭터 5종

// 고리 두른 행성 + 하얀 깃털 날개 + 금색 물음표
function luckyBlockArt(p) {
  const c = p.c;
  for (const s of [-1, 1]) p.move(s * 16, -4, () => {
    p.path(q => {
      q.moveTo(0, 8); q.quadraticCurveTo(s * 8, -20, s * 30, -26); q.quadraticCurveTo(s * 27, -18, s * 32, -15);
      q.quadraticCurveTo(s * 26, -9, s * 31, -5); q.quadraticCurveTo(s * 24, -1, s * 27, 5); q.quadraticCurveTo(s * 14, 8, 0, 12); q.closePath();
    }, '#f4f6ff', 2.4, [s < 0 ? -32 : 0, -26, 32, 38]);
    p.line([s * 5, 3, s * 24, -18], '#b8c4ee', 1.6); p.line([s * 5, 8, s * 24, -6], '#b8c4ee', 1.6);
  });
  const ring = (a, b) => { c.save(); c.rotate(-0.32); c.beginPath(); c.ellipse(0, 1, 33, 9, 0, a, b); c.lineWidth = 8; c.strokeStyle = '#24104e'; c.stroke(); c.lineWidth = 4.4; c.strokeStyle = '#ffd86a'; c.stroke(); c.restore(); };
  ring(Math.PI, TAU);
  p.circ(0, 0, 21, '#7a5cff', 2.6);
  p.clip(q => q.arc(0, 0, 20, 0, TAU), () => {
    p.flat(q => q.ellipse(0, -9, 26, 4.4, -0.25, 0, TAU), '#b9a8ff99');
    p.flat(q => q.ellipse(0, 8, 26, 4, -0.25, 0, TAU), '#48d8ff77');
    p.flat(q => q.ellipse(0, 15, 26, 3, -0.25, 0, TAU), '#ff8ad899');
  });
  c.save(); c.font = '900 25px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#3a1c08'; c.strokeText('?', 0, 2); c.fillStyle = '#ffd23f'; c.fillText('?', 0, 2); c.restore();
  ring(0, Math.PI);
  p.gloss(-9, -11, 6, 3);
  star(c, 25, -22, 4.6, '#ffffff'); star(c, -27, 19, 3.6, '#fff6c0'); star(c, 19, 21, 3, '#9ff0ff');
}

const LUCKY_ART = {
  // 별똥 병아리: 노란 병아리 + 유성 꼬리
  cl_chick(p) {
    p.flat(q => { q.moveTo(-6, -6); q.lineTo(-35, -22); q.lineTo(-30, -11); q.lineTo(-36, -1); q.lineTo(-6, 9); q.closePath(); }, '#ffb84a88');
    p.flat(q => { q.moveTo(-6, -2); q.lineTo(-28, -11); q.lineTo(-27, -2); q.lineTo(-6, 5); q.closePath(); }, '#fff3a0cc');
    star(p.c, -31, -15, 5, '#ffffff'); star(p.c, -25, 3, 3.6, '#ffe14a');
    for (const s of [-1, 1]) p.line([4 + s * 6, 21, 4 + s * 6, 28, 4 + s * 6 + 4, 29], '#ff8a2e', 2.6);
    p.circ(4, 4, 20, '#ffd84a', 2.6); p.oval(5, 11, 11, 8, '#fff3b0', 0);
    p.oval(-9, 8, 6, 10, '#f0b030', 2, 0.4);
    p.poly([0, -14, -2, -24, 4, -17, 8, -24, 8, -14], '#ffd84a', 2);
    p.eyes(10, 0, 6, 2.8); p.poly([17, 3, 26, 6, 17, 9], '#ff8a2e', 2); p.blush(10, 7, 9, 2.4); p.gloss(-4, -8, 6, 3);
    star(p.c, 4, -27, 5, '#ffe14a');
  },
  // 초승달 토끼: 초승달 모양 몸
  cl_rabbit(p) {
    for (const s of [-1, 1]) { p.oval(-6 + s * 6, -28, 4.6, 12, '#f6f2ff', 2.2, s * 0.28); p.oval(-6 + s * 6, -27, 2.2, 8, '#ffb0d0', 0, s * 0.28); }
    p.path(q => { q.moveTo(10, -24); q.bezierCurveTo(-34, -24, -36, 28, 10, 25); q.bezierCurveTo(-12, 17, -12, -15, 10, -24); q.closePath(); }, '#fff1b0', 2.6, [-30, -24, 40, 49]);
    p.eyes(-13, -3, 5, 2.6); p.poly([-13, 3, -10, 3, -11.5, 5], '#ff6f91', 1); p.smile(-11.5, 5, 2.6); p.blush(-11.5, 6, 8, 2.2);
    p.circ(-3, 20, 4, '#f6f2ff', 1.8); p.circ(-16, 20, 4, '#f6f2ff', 1.8);
    p.gloss(-18, -12, 4, 2); star(p.c, 20, -10, 4.6, '#ffffff'); star(p.c, 22, 10, 3.4, '#ffe14a'); star(p.c, 14, 0, 2.4, '#9ff0ff');
  },
  // 성운 고양이: 보라 소용돌이 털
  cl_cat(p) {
    p.tube([16, 20, 30, 10, 26, -6, 20, -4], '#8a5cff', 6);
    p.oval(2, 14, 19, 15, '#7a4ae6', 2.6);
    for (const s of [-1, 1]) p.poly([s * 6, -18, s * 20, -32, s * 22, -12], '#7a4ae6', 2.4);
    for (const s of [-1, 1]) p.poly([s * 9, -18, s * 18, -27, s * 19, -15], '#ff8ad8', 0);
    p.circ(0, -8, 17, '#8a5cff', 2.6);
    p.c.save(); p.c.lineWidth = 2; p.c.strokeStyle = '#ff9ae8aa'; p.c.beginPath(); for (let a = 0; a < 9; a += 0.2) { const r = 1 + a * 1.4; p.c.lineTo(8 + Math.cos(a) * r * 0.6, 14 + Math.sin(a) * r * 0.5); } p.c.stroke();
    p.c.strokeStyle = '#9ff0ffaa'; p.c.beginPath(); for (let a = 0; a < 7; a += 0.2) { const r = 1 + a * 1.2; p.c.lineTo(-8 + Math.cos(-a) * r * 0.5, 16 + Math.sin(-a) * r * 0.4); } p.c.stroke(); p.c.restore();
    p.eye(-6, -9, 4.4, 1, '#fff6c0'); p.eye(6, -9, 4.4, -1, '#fff6c0'); p.poly([-2, -3, 2, -3, 0, -1], '#ff6f91', 1); p.smile(0, -1, 2.6); p.blush(0, -2, 10, 2.4);
    for (const [x, y, s] of [[-10, 8, 2.6], [12, 20, 2.2], [-4, 24, 2], [10, -18, 2.2]]) star(p.c, x, y, s * 1.6, '#ffffff');
    p.gloss(-8, -18, 5, 2.6);
  },
  // 토성 고래: 몸에 고리
  cl_whale(p) {
    const c = p.c, ring = (a, b) => { c.save(); c.rotate(0.22); c.beginPath(); c.ellipse(0, 6, 31, 8, 0, a, b); c.lineWidth = 7; c.strokeStyle = '#3a2410'; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#ffcf7a'; c.stroke(); c.restore(); };
    for (const [x, y, s] of [[-4, -30, 4.6], [4, -34, 3.6], [0, -25, 3]]) star(c, x, y, s, '#9ff0ff');
    p.line([0, -12, 0, -22], '#9ff0ff', 2.4);
    ring(Math.PI, TAU);
    p.path(q => { q.moveTo(-24, 4); q.bezierCurveTo(-26, -16, 18, -18, 22, 0); q.lineTo(32, -8); q.lineTo(30, 6); q.lineTo(34, 16); q.lineTo(22, 10); q.bezierCurveTo(14, 22, -22, 22, -24, 4); q.closePath(); }, '#4a8aff', 2.6, [-26, -16, 60, 34]);
    p.path(q => { q.moveTo(-22, 8); q.bezierCurveTo(-16, 18, 10, 18, 18, 10); q.bezierCurveTo(6, 12, -10, 12, -22, 8); q.closePath(); }, '#cfe6ff', 0, [-22, 8, 40, 10]);
    p.oval(-2, 12, 6, 3, '#2a5ac8', 1.8, 0.4);
    p.eye(-12, -2, 4.6, 1); p.smile(-10, 5, 3); p.blush(-10, 6, 6, 2);
    for (const [x, y] of [[4, -8], [12, -4], [-2, -12]]) p.circ(x, y, 1.6, '#ffffffcc', 0);
    ring(0, Math.PI);
    p.gloss(-8, -10, 6, 2.4);
  },
  // 셀레스티얼 드래곤: 남색 몸, 별자리, 금빛 뿔과 날개
  cl_dragon(p) {
    for (const s of [-1, 1]) {
      p.path(q => { q.moveTo(s * 8, 2); q.quadraticCurveTo(s * 18, -24, s * 36, -26); q.quadraticCurveTo(s * 30, -14, s * 35, -6); q.quadraticCurveTo(s * 26, -5, s * 27, 6); q.quadraticCurveTo(s * 18, 4, s * 10, 14); q.closePath(); }, '#2a2a7a', 2.4, [-36, -26, 72, 40]);
      p.line([s * 10, 2, s * 31, -21], '#ffd86a', 1.8); p.line([s * 12, 7, s * 27, 0], '#ffd86a', 1.6);
    }
    p.tube([10, 22, 26, 26, 30, 14, 24, 8], '#33338f', 6); p.poly([24, 4, 30, 8, 22, 12], '#ffd86a', 1.6);
    p.oval(0, 14, 16, 15, '#33338f', 2.4); p.oval(0, 17, 9, 10, '#7a7ae6', 1.6);
    for (const s of [-1, 1]) { p.poly([s * 10, -20, s * 18, -36, s * 4, -24], '#ffd23f', 2); p.gloss(s * 12, -27, 1.6, 3, s * 0.4); }
    p.path(q => q.roundRect(-19, -24, 38, 28, 12), '#3a3aa8', 2.4, [-19, -24, 38, 28]);
    p.eye(-8, -12, 5.4, 1, '#ffe9a0'); p.eye(8, -12, 5.4, -1, '#ffe9a0');
    p.poly([-6, -2, -3, 2, 0, -2, 3, 2, 6, -2], '#ffffff', 1.4);
    // 별자리
    const pts = [[-8, 8], [-2, 16], [6, 10], [4, 22]];
    p.line(pts.flat(), '#9ff0ffaa', 1.4); for (const [x, y] of pts) star(p.c, x, y, 2.8, '#ffffff');
    star(p.c, -14, -20, 2.6, '#9ff0ff'); star(p.c, 14, -2, 2.4, '#fff6c0');
    p.gloss(-11, -19, 4, 2);
  },
};
Object.assign(ITEM_ART, LUCKY_ART);
Object.assign(ITEM_MOTION, { cl_chick: 'hop', cl_rabbit: 'hop', cl_cat: 'breathe', cl_whale: 'hover', cl_dragon: 'hover' });
