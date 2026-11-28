'use strict';
// 어드민 럭키블럭: 관리자 스폰으로만 얻는 빨강/검정 블럭과 블럭에서 나오는 캐릭터 5종

// 빨강 + 검정 블럭, 흰 날개, 금 왕관, ADMIN 띠
function adminBlockArt(p) {
  glow(p.c, 0, 4, 42, '#ff3a5a', 0.4);
  for (const s of [-1, 1]) p.move(s * 18, 0, () => {
    p.path(q => {
      q.moveTo(0, 8); q.quadraticCurveTo(s * 8, -20, s * 28, -24); q.quadraticCurveTo(s * 25, -16, s * 30, -13);
      q.quadraticCurveTo(s * 24, -7, s * 28, -3); q.quadraticCurveTo(s * 22, 2, s * 25, 7); q.quadraticCurveTo(s * 13, 10, 0, 12); q.closePath();
    }, '#f4f6ff', 2.4, [s < 0 ? -30 : 0, -24, 30, 36]);
    p.line([s * 4, 3, s * 22, -16], '#b8c4ee', 1.6); p.line([s * 4, 8, s * 22, -4], '#b8c4ee', 1.6);
  });
  p.rect(-20, -16, 40, 38, '#1c1426', 8, 2.6);
  p.rect(-17, -13, 34, 18, '#ff3a5a', 5, 0);
  p.text('?', 0, -4, 18, '#ffd23f');
  p.rect(-24, 8, 48, 11, '#ffd23f', 3, 2.2);
  p.text('ADMIN', 0, 13.5, 8.5, '#3a0d14');
  p.poly([-14, -16, -14, -30, -7, -22, 0, -33, 7, -22, 14, -30, 14, -16], '#ffd23f', 2.2);
  for (const x of [-14, 0, 14]) p.circ(x, x ? -30 : -33, 2.4, '#ff5fae', 1.2);
  p.gloss(-11, -10, 5, 2.4);
  star(p.c, 27, -24, 4.4, '#ffffff'); star(p.c, -28, 20, 3.4, '#ffd0d8'); star(p.c, 22, 24, 3, '#fff6c0');
}

const ADMIN_ART = {
  // 클릭 커서: 하얀 화살표 커서 + 클릭 물결
  ad_cursor(p) {
    for (const r of [26, 18]) { p.c.save(); p.c.globalAlpha *= 0.5; p.c.beginPath(); p.c.arc(-14, -16, r, -0.2, 1.8); p.c.lineWidth = 2.4; p.c.strokeStyle = '#48d8ff'; p.c.stroke(); p.c.restore(); }
    p.poly([-14, -26, -14, 18, -3, 8, 5, 26, 13, 22, 5, 5, 19, 4], '#ffffff', 2.8);
    p.eyes(-6, -2, 4.4, 2.4); p.smile(-6, 4, 2.6); p.blush(-6, 6, 7, 2.2);
    p.gloss(-10, -16, 2, 5, 0);
  },
  // 마스터 키: 금 열쇠, 손잡이에 얼굴
  ad_key(p) {
    p.rect(-4, -2, 8, 34, '#ffc83a', 2, 2.4);
    p.rect(4, 18, 9, 5, '#ffc83a', 1.5, 2); p.rect(4, 26, 7, 5, '#ffc83a', 1.5, 2);
    p.circ(0, -14, 18, '#ffd23f', 2.6); p.circ(0, -14, 11, '#fff3b0', 1.6);
    p.eyes(0, -16, 4.6, 2.4); p.smile(0, -10, 2.8); p.blush(0, -9, 8, 2);
    p.gloss(-8, -24, 4, 2);
    star(p.c, 20, -24, 4, '#ffffff'); star(p.c, -20, 10, 3, '#fff6c0');
  },
  // 밴 해머: 빨간 망치 머리 + 나무 손잡이, BAN 글씨
  ad_hammer(p) {
    p.move(0, 0, () => {
      p.rect(-4, -6, 8, 40, '#a8683a', 3, 2.4);
      p.rect(-26, -28, 52, 24, '#ff3a5a', 6, 2.6);
      p.rect(-30, -26, 6, 20, '#c8c8d8', 2, 2); p.rect(24, -26, 6, 20, '#c8c8d8', 2, 2);
      p.text('BAN', 0, -16, 11, '#ffffff');
      p.gloss(-16, -24, 6, 2);
    }, -0.25);
    p.eyes(2, 6, 4, 2); p.line([-1, 13, 6, 12], INK, 2);
    star(p.c, 26, 8, 4.4, '#ffe14a'); star(p.c, -24, 14, 3, '#ff8a8a');
  },
  // 관리자 방패: 남색 방패 + 금 테두리 + 체크 표시
  ad_shield(p) {
    glow(p.c, 0, 0, 36, '#48a8ff', 0.35);
    const shield = s => q => { q.moveTo(0, -30 * s); q.quadraticCurveTo(14 * s, -24 * s, 26 * s, -24 * s); q.quadraticCurveTo(28 * s, 14 * s, 0, 32 * s); q.quadraticCurveTo(-28 * s, 14 * s, -26 * s, -24 * s); q.quadraticCurveTo(-14 * s, -24 * s, 0, -30 * s); q.closePath(); };
    p.path(shield(1), '#ffd23f', 2.6, [-28, -30, 56, 62]);
    p.path(shield(0.8), '#2a4ab8', 2, [-22, -24, 44, 50]);
    p.line([-11, 4, -3, 12, 12, -6], '#ffffff', 4.4);
    p.eyes(0, -10, 6, 2.4); p.blush(0, -5, 10, 2.2);
    p.gloss(-12, -16, 4, 2.4);
  },
  // 어드민 킹: 관리자 로봇 왕, 망토 + 큰 왕관 + 지팡이
  ad_king(p) {
    glow(p.c, 0, 0, 44, '#ffd23f', 0.5);
    p.path(q => { q.moveTo(-14, -2); q.lineTo(-30, 32); q.lineTo(30, 32); q.lineTo(14, -2); q.closePath(); }, '#c81e3a', 2.4, [-30, -2, 60, 34]);
    p.line([-24, 28, 24, 28], '#ffffff', 3);
    p.rect(-14, 2, 28, 26, '#3a3f5a', 6, 2.4); p.rect(-6, 8, 12, 8, '#48ffd2', 3, 1.6);
    p.rect(-18, -24, 36, 26, '#5a6080', 9, 2.6);
    p.rect(-13, -18, 26, 13, '#140d2c', 5, 0);
    for (const s of [-1, 1]) { p.circ(s * 6, -12, 3, '#ff3a5a', 0); glow(p.c, s * 6, -12, 6, '#ff3a5a', 0.8); }
    p.poly([-16, -24, -18, -42, -8, -32, 0, -46, 8, -32, 18, -42, 16, -24], '#ffd23f', 2.4);
    for (const [x, y] of [[-18, -42], [0, -46], [18, -42]]) p.circ(x, y, 2.6, '#48d8ff', 1.2);
    p.rect(22, -20, 4, 46, '#ffd23f', 2, 1.8); p.circ(24, -24, 5, '#ff5fae', 1.8);
    p.gloss(-11, -20, 5, 2);
    star(p.c, -30, -30, 4.6, '#ffffff'); star(p.c, 32, 10, 3.6, '#fff6c0'); star(p.c, -32, 14, 3, '#ffd23f');
  },
};
Object.assign(ITEM_ART, ADMIN_ART);
Object.assign(ITEM_MOTION, { ad_cursor: 'hop', ad_key: 'wobble', ad_hammer: 'wobble', ad_shield: 'breathe', ad_king: 'hover' });
