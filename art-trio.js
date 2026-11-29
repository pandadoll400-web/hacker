'use strict';
// 트리오 럭키블럭: 날개 달린 작은 네모 3개와 블럭에서 나오는 캐릭터 5종

// 작은 네모 하나: 흰 깃털 날개 한 쌍 + 금색 물음표
function trioCube(p, x, y, s, color) {
  p.move(x, y, () => {
    for (const d of [-1, 1]) p.move(d * 9, -2, () => {
      p.path(q => {
        q.moveTo(0, 5); q.quadraticCurveTo(d * 5, -12, d * 18, -16); q.quadraticCurveTo(d * 16, -10, d * 19, -8);
        q.quadraticCurveTo(d * 15, -4, d * 17, 1); q.quadraticCurveTo(d * 9, 5, 0, 7); q.closePath();
      }, '#f4f6ff', 2, [d < 0 ? -19 : 0, -16, 19, 23]);
      p.line([d * 3, 2, d * 14, -10], '#b8c4ee', 1.3);
    });
    p.rect(-11, -11, 22, 22, color, 6, 2.4);
    p.rect(-8, 4, 16, 4, shade(color, -0.22), 2, 0);
    p.c.save(); p.c.font = '900 15px "Arial Black", Arial, sans-serif'; p.c.textAlign = 'center'; p.c.textBaseline = 'middle';
    p.c.lineJoin = 'round'; p.c.lineWidth = 4; p.c.strokeStyle = '#3a1c08'; p.c.strokeText('?', 0, 0.5); p.c.fillStyle = '#ffd23f'; p.c.fillText('?', 0, 0.5); p.c.restore();
    p.gloss(-5, -6, 3.4, 1.8);
  }, 0, s);
}
function trioBlockArt(p) {
  glow(p.c, 0, 2, 40, '#48ffd2', 0.35);
  trioCube(p, -16, 12, 1, '#ff6fae');
  trioCube(p, 16, 12, 1, '#ffd23f');
  trioCube(p, 0, -13, 1.05, '#3fd8c8');
  star(p.c, 27, -22, 4.4, '#ffffff'); star(p.c, -28, -8, 3.4, '#9ff0ff'); star(p.c, 2, 30, 3, '#fff6c0');
}

const TRIO_ART = {
  // 세쌍둥이 젤리: 빨강, 초록, 노랑 젤리 셋이 나란히
  tb_jelly(p) {
    const jelly = (x, y, w, h, col) => {
      p.path(q => { q.moveTo(x - w, y + h); q.lineTo(x - w, y - h * 0.3); q.quadraticCurveTo(x - w, y - h, x, y - h); q.quadraticCurveTo(x + w, y - h, x + w, y - h * 0.3); q.lineTo(x + w, y + h); q.closePath(); }, col, 2.4, [x - w, y - h, w * 2, h * 2]);
      p.oval(x - w * 0.4, y - h * 0.45, w * 0.28, h * 0.22, '#ffffffaa', 0, -0.4);
      p.eyes(x, y, w * 0.5, 2.2); p.smile(x, y + 5, 2.4);
    };
    jelly(-18, 10, 10, 15, '#ff5a6e'); jelly(18, 10, 10, 15, '#ffd84a'); jelly(0, 4, 12, 18, '#5ae68a');
    p.blush(0, 10, 9, 2);
  },
  // 삼색 경단: 꼬치에 분홍, 흰, 초록 경단
  tb_dango(p) {
    p.line([-24, 26, 24, -26], '#c8904a', 4.4); p.line([-24, 26, 24, -26], '#f0c27a', 2);
    for (const [x, y, col] of [[13, -14, '#ff9ac8'], [0, 0, '#fff6f0'], [-13, 14, '#8fdc6a']]) {
      p.circ(x, y, 11.5, col, 2.4); p.gloss(x - 4, y - 4, 3, 1.8); p.eyes(x, y, 4.4, 1.8); p.smile(x, y + 4, 1.8);
    }
    star(p.c, 22, 8, 3.6, '#fff6c0');
  },
  // 트리플 주사위: 주사위 셋이 쌓여 있음
  tb_dice(p) {
    const die = (x, y, s, rot, col, n) => p.move(x, y, () => {
      p.rect(-s, -s, s * 2, s * 2, col, s * 0.35, 2.4);
      const d = s * 0.5, pips = { 1: [[0, 0]], 2: [[-d, -d], [d, d]], 3: [[-d, -d], [0, 0], [d, d]] }[n];
      for (const [px, py] of pips) p.circ(px, py, s * 0.17, '#2a1c4a', 0);
      p.gloss(-s * 0.5, -s * 0.55, s * 0.25, s * 0.14);
    }, rot);
    die(-15, 12, 12, -0.2, '#ffffff', 2); die(15, 12, 12, 0.18, '#ffe7f2', 3);
    die(0, -10, 13, 0.08, '#e8fbff', 1);
    p.eyes(0, -14, 4.6, 2); p.smile(0, -6, 2.2);
  },
  // 신호등 삼형제: 빨강, 노랑, 초록 불마다 얼굴
  tb_light(p) {
    p.rect(-4, 26, 8, 8, '#3a3a52', 2, 2);
    p.rect(-14, -32, 28, 60, '#3a3a52', 9, 2.6);
    for (const s of [-1, 1]) p.poly([s * 14, -28, s * 21, -24, s * 14, -18], '#2a2a40', 1.8);
    [['#ff4a5a', -18], ['#ffd23f', -1], ['#5dff7a', 16]].forEach(([col, y], k) => {
      glow(p.c, 0, y, 14, col, 0.45);
      p.circ(0, y, 8, col, 2); p.eyes(0, y - 1, 3.4, 1.5);
      if (k === 0) p.line([-2.6, y + 3.6, 2.6, y + 3.6], INK, 1.4); else p.smile(0, y + 3, 1.8);
    });
    p.gloss(-8, -26, 3, 1.6);
  },
  // 트리오 피닉스: 불꽃 볏 셋(청록, 분홍, 금)과 큰 날개
  tb_phoenix(p) {
    for (const s of [-1, 1]) {
      p.path(q => { q.moveTo(s * 6, 2); q.quadraticCurveTo(s * 18, -22, s * 36, -24); q.quadraticCurveTo(s * 30, -12, s * 36, -4); q.quadraticCurveTo(s * 26, -4, s * 28, 8); q.quadraticCurveTo(s * 16, 6, s * 8, 14); q.closePath(); }, '#ff8a3a', 2.4, [-36, -24, 72, 38]);
      p.path(q => { q.moveTo(s * 10, 4); q.quadraticCurveTo(s * 20, -14, s * 30, -17); q.quadraticCurveTo(s * 22, -4, s * 12, 8); q.closePath(); }, '#ffd23f', 0, [-30, -17, 60, 25]);
    }
    for (const [x, col] of [[-8, '#3fd8c8'], [8, '#ff6fae'], [0, '#ffd23f']]) p.path(q => { q.moveTo(x, 30); q.quadraticCurveTo(x - 7, 22, x - 2, 14); q.quadraticCurveTo(x + 6, 22, x, 30); q.closePath(); }, col, 1.8, [x - 7, 14, 14, 16]);
    p.oval(0, 8, 13, 14, '#ff5a3a', 2.4); p.oval(0, 12, 7, 8, '#ffd8a0', 0);
    [['#3fd8c8', -9, -0.5], ['#ffd23f', 0, 0], ['#ff6fae', 9, 0.5]].forEach(([col, x, r]) => p.move(x, -18, () => p.path(q => { q.moveTo(0, 6); q.quadraticCurveTo(-6, -2, 0, -14); q.quadraticCurveTo(6, -2, 0, 6); q.closePath(); }, col, 2, [-6, -14, 12, 20]), r));
    p.circ(0, -10, 11, '#ff6a3a', 2.4);
    p.eye(-4.4, -11, 3.4, 1, '#fff6c0'); p.eye(4.4, -11, 3.4, -1, '#fff6c0');
    p.poly([-3, -6, 3, -6, 0, -1], '#ffd23f', 1.6);
    p.gloss(-5, -16, 3, 1.6);
    star(p.c, 24, -30, 4, '#ffffff'); star(p.c, -26, 18, 3.4, '#9ff0ff'); star(p.c, 26, 16, 3, '#ffb0e0');
  },
  // 베스트 브로: 트리오 피닉스와 셀레스티얼 드래곤이 나란히, 사이에 하트 + BEST BRO 리본
  bestbro(p) {
    glow(p.c, 0, -2, 46, '#ffd23f', 0.3);
    p.move(14, -4, () => ITEM_ART.cl_dragon(p), 0.12, 0.6);
    p.move(-15, -6, () => TRIO_ART.tb_phoenix(p), -0.12, 0.6);
    p.move(0, -26, () => p.path(q => { q.moveTo(0, 6); q.bezierCurveTo(-11, -2, -7, -12, 0, -6); q.bezierCurveTo(7, -12, 11, -2, 0, 6); q.closePath(); }, '#ff5fae', 2, [-11, -12, 22, 18]));
    p.path(q => { q.moveTo(-32, 22); q.lineTo(32, 22); q.lineTo(28, 29); q.lineTo(32, 36); q.lineTo(-32, 36); q.lineTo(-28, 29); q.closePath(); }, '#ffd23f', 2.2, [-32, 22, 64, 14]);
    p.c.save(); p.c.font = '900 9.5px "Arial Black", Arial, sans-serif'; p.c.textAlign = 'center'; p.c.textBaseline = 'middle'; p.c.fillStyle = '#3a1c08'; p.c.fillText('BEST BRO', 0, 29.5); p.c.restore();
    star(p.c, -30, -26, 3.6, '#ffffff'); star(p.c, 31, -22, 3.2, '#9ff0ff');
  },
  // OP 브로스: 태양과 홀리 산타가 어깨동무, 뒤에 금빛 후광 + OP BROS 리본 (기간 한정)
  opbros(p) {
    glow(p.c, 0, -4, 50, '#ffb02e', 0.4); glow(p.c, 0, -4, 34, '#ff4a5a', 0.25);
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; p.alpha(0.5, () => p.line([Math.cos(a) * 30, -6 + Math.sin(a) * 30, Math.cos(a) * 42, -6 + Math.sin(a) * 42], k % 2 ? '#ffd23f' : '#fff6c0', 3)); }
    p.move(-14, -6, () => ITEM_ART.sun(p), -0.12, 0.58);
    p.move(15, -6, () => ITEM_ART.hs_santa(p), 0.12, 0.58);
    p.path(q => { q.moveTo(-34, 22); q.lineTo(34, 22); q.lineTo(30, 29); q.lineTo(34, 36); q.lineTo(-34, 36); q.lineTo(-30, 29); q.closePath(); }, '#ff3a4a', 2.2, [-34, 22, 68, 14]);
    p.c.save(); p.c.font = '900 10px "Arial Black", Arial, sans-serif'; p.c.textAlign = 'center'; p.c.textBaseline = 'middle'; p.c.fillStyle = '#ffe14a'; p.c.fillText('OP BROS', 0, 29.5); p.c.restore();
    star(p.c, -32, -30, 4, '#ffffff'); star(p.c, 33, -28, 3.6, '#fff6c0'); star(p.c, 0, -40, 3.4, '#ffd23f');
  },
};
Object.assign(ITEM_ART, TRIO_ART);
Object.assign(ITEM_MOTION, { opbros: 'hover', bestbro: 'hover', tb_jelly: 'hop', tb_dango: 'wobble', tb_dice: 'spin', tb_light: 'breathe', tb_phoenix: 'hover' });
