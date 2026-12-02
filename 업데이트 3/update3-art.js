'use strict';
// 업데이트 3 기획서 그림: 산타 특성 아이콘, 특성 럭 아이콘, 무기 3종, 클로버 캐릭터
// 게임 페이지(index.html) 위에서 불러 씀. 건물 그림 traitMachineArt는 게임의 art-trait.js에 있음
const U3_INFO = {
  t_santa:   { name: '산타 특성', sub: '수익 x3.5' },
  traitluck: { name: '특성 럭', sub: '관리자 이벤트 · HUD 아이콘' },
  ax_omega:  { name: '오메가 도끼', sub: '무기고' },
  ax_gold:   { name: '골드 도끼', sub: '무기고' },
  ax_net:    { name: '그물채', sub: '무기고' },
  clover:    { name: '클로버', sub: '상점 캐릭터 350K' },
};
// 산타 모자 (특성 아이콘과 캐릭터 위 오라에 같이 씀)
function santaHat(p, x, y, s) {
  p.move(x, y, () => {
    p.path(q => { q.moveTo(-18, 6); q.quadraticCurveTo(-14, -18, 6, -24); q.quadraticCurveTo(22, -26, 26, -6); q.quadraticCurveTo(18, -14, 12, -10); q.quadraticCurveTo(14, -2, 18, 6); q.closePath(); }, '#e8283a', 2.4, [-18, -26, 44, 32]);
    p.rect(-22, 2, 44, 11, '#ffffff', 5.5, 2.4);
    p.circ(27, -4, 6, '#ffffff', 2.2);
    p.gloss(-6, -14, 4, 2);
  }, 0, s);
}
const U3_ART = {
  t_santa(p) {
    glow(p.c, 0, 0, 34, '#ff4a5a', 0.5);
    santaHat(p, -2, 2, 1.05);
    p.text('x3.5', 12, 24, 13, '#ffe9ec');
  },
  traitluck(p) {   // 트레이트 머신 미니 + 네잎클로버
    glow(p.c, 0, 0, 34, '#ff7ad9', 0.45);
    p.move(-6, 22, () => traitMachineArt(p), 0, 0.2);
    p.move(14, 8, () => cloverArt(p, '#3fd46a'), 0.2, 0.55);
    p.text('UP', 14, 26, 11, '#fff6c0');
  },
  ax_omega(p) {    // 오메가 도끼: 보라 빛 두 날 + Ω
    glow(p.c, 6, -10, 30, '#b06bff', 0.5);
    p.move(0, 0, () => {
      p.rect(-3.5, -26, 7, 56, '#5a3a2a', 3, 2.2);
      for (const y of [6, 14, 22]) p.line([-3.5, y, 3.5, y - 3], '#2a1a12', 1.6);
      for (const s of [-1, 1]) p.path(q => { q.moveTo(0, -22); q.quadraticCurveTo(s * 26, -30, s * 24, -8); q.quadraticCurveTo(s * 14, -12, 0, -6); q.closePath(); }, '#8a5cff', 2.4, [s < 0 ? -26 : 0, -30, 26, 24]);
      p.circ(0, -16, 6.5, '#2a1660', 2); p.text('Ω', 0, -15.5, 9, '#e8d8ff', 'Georgia, serif');
      p.gloss(-14, -20, 4, 1.6);
    }, -0.35);
    star(p.c, 22, -24, 3.6, '#ffffff');
  },
  ax_gold(p) {     // 골드 도끼: 금 한쪽 날
    glow(p.c, 6, -10, 28, '#ffd23f', 0.45);
    p.move(0, 0, () => {
      p.rect(-3.5, -26, 7, 56, '#8a5a30', 3, 2.2);
      p.path(q => { q.moveTo(2, -24); q.quadraticCurveTo(30, -28, 28, -2); q.quadraticCurveTo(16, -8, 2, -4); q.closePath(); }, '#ffcf33', 2.4, [2, -28, 28, 26]);
      p.line([8, -20, 22, -18], '#fff6c0', 2);
      p.rect(-5, -27, 10, 8, '#e0a020', 2, 2);
      p.gloss(14, -18, 4, 1.6);
    }, -0.35);
    star(p.c, -18, -20, 3.4, '#fff6c0');
  },
  ax_net(p) {      // 그물채
    p.move(0, 0, () => {
      p.rect(-2.5, -6, 5, 38, '#c98a4c', 2.5, 2);
      p.oval(0, -20, 15, 14, '#ffffff22', 2.6);
      p.c.save(); p.c.beginPath(); p.c.ellipse(0, -20, 14, 13, 0, 0, TAU); p.c.clip();
      for (let k = -14; k <= 14; k += 5) { p.line([k, -34, k, -6], '#dfe8ff', 1.1); p.line([-15, -20 + k, 15, -20 + k], '#dfe8ff', 1.1); }
      p.c.restore();
      p.oval(0, -20, 15, 14, '#00000000', 2.6);
    }, 0.35);
  },
  clover(p) {      // 클로버 캐릭터 (스케치: 네잎 머리 + 팔다리)
    for (const s of [-1, 1]) { p.line([s * 6, 12, s * 9, 28], '#2a8a46', 4.4); p.oval(s * 10, 29, 5, 3, '#2a8a46', 1.8); p.line([s * 12, 2, s * 24, 10], '#2a8a46', 4); }
    p.line([0, 4, 0, 14], '#2a8a46', 4.6);
    for (const [x, y] of [[-9, -12], [9, -12], [-9, 4], [9, 4]]) p.path(q => { q.moveTo(x, y + 10); q.bezierCurveTo(x - 14, y, x - 8, y - 12, x, y - 5); q.bezierCurveTo(x + 8, y - 12, x + 14, y, x, y + 10); q.closePath(); }, '#3fd46a', 2.4, [x - 14, y - 12, 28, 22]);
    p.circ(0, -4, 9, '#5ae68a', 2.2);
    p.eyes(0, -6, 3.6, 1.8); p.smile(0, -1, 2.4); p.blush(0, -1, 7, 1.6);
    p.gloss(-10, -18, 3.4, 1.8);
  },
};
