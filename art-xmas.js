'use strict';
// 업데이트 6: 크리스마스 럭키블럭 캐릭터 4종, 상점 소환(밀키·쿠키), 블럭 아이콘, 인첸트 머신, 이모트 아이콘
// 펜 좌표: 캐릭터는 가운데 0,0, 발이 아래 (+y)
const XMAS_ART = {
  xb_penguin(p) {   // 빨간 썰매를 탄 펭귄
    p.rect(-26, 14, 52, 9, '#d42a3c', 4, 2.4);
    for (const s of [-1, 1]) p.line([s * 20, 23, s * 20, 28, s * 28, 28], '#c8a070', 2.6);
    p.oval(0, -2, 17, 20, '#26304a', 2.6); p.oval(0, 2, 11, 15, '#f4f0ff', 0);
    p.eyes(0, -8, 4.6, 2); p.poly([-4, -2, 4, -2, 0, 3], '#ffb02a', 1.6);
    p.blush(0, -1, 9, 1.6);
    p.path(q => { q.moveTo(-14, -16); q.quadraticCurveTo(0, -36, 14, -16); q.closePath(); }, '#d42a3c', 2.2);
    p.circ(12, -30, 4.4, '#ffffff', 1.8); p.rect(-15, -18, 30, 5, '#ffffff', 2, 1.6);
    p.rect(-22, -6, 6, 14, '#26304a', 3, 2); p.rect(16, -6, 6, 14, '#26304a', 3, 2);
    p.line([-12, 10, 12, 10], '#2f9a58', 3);
  },
  xb_flake(p) {     // 눈꽃 모양 날개를 단 요정
    glow(p.c, 0, -4, 40, '#9fe0ff', 0.45);
    for (const s of [-1, 1]) p.move(s * 18, -6, () => {
      for (let k = 0; k < 3; k++) { const a = -0.6 + k * 0.6; p.line([0, 0, s * Math.cos(a) * 18, Math.sin(a) * 18], '#bfeaff', 3); p.circ(s * Math.cos(a) * 18, Math.sin(a) * 18, 2.6, '#ffffff', 1.2); }
    });
    legs(p, 14, '#bfeaff');
    p.oval(0, 0, 12, 16, '#e8f6ff', 2.4);
    p.circ(0, -18, 11, '#fff0e0', 2.4);
    p.eyes(0, -19, 4, 1.8); p.smile(0, -13, 2.2); p.blush(0, -14, 8, 1.4);
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; p.line([0, -34, Math.cos(a) * 6, -34 + Math.sin(a) * 6], '#7ad8ff', 2.2); }
    star(p.c, 0, -34, 3, '#ffffff');
  },
  xb_soldier(p) {   // 호두 병정 (높은 모자, 큰 턱)
    glow(p.c, 0, -6, 42, '#ff5a4a', 0.35);
    legs(p, 18, '#26304a');
    p.rect(-13, -4, 26, 24, '#d42a3c', 4, 2.4);
    p.line([-13, 6, 13, 6], '#ffd23f', 2.4); p.circ(0, 0, 2, '#ffd23f', 1); p.circ(0, 12, 2, '#ffd23f', 1);
    p.rect(-11, -24, 22, 22, '#ffe0c4', 5, 2.4);
    p.rect(-10, -12, 20, 10, '#f4f0ff', 3, 2);
    p.line([-7, -7, 7, -7], INK, 2);
    p.eyes(0, -18, 4.2, 1.8); p.circ(0, -15, 2, '#ff9a8a', 1);
    p.rect(-12, -44, 24, 22, '#26304a', 4, 2.4); p.rect(-12, -26, 24, 4, '#ffd23f', 1, 1.4);
    p.circ(0, -46, 4, '#ff5a4a', 1.8);
    for (const s of [-1, 1]) p.rect(s * 17 - 3, -2, 6, 18, '#d42a3c', 3, 2);
    p.line([20, 14, 20, -18], '#c8ccd8', 2.6); star(p.c, 20, -20, 3.6, '#ffd23f');
  },
  xb_aurora(p) {    // 오로라 뿔 순록
    glow(p.c, 0, -6, 46, '#7affd0', 0.45);
    for (const s of [-1, 1]) p.rect(s * 9 - 3, 14, 6, 14, '#a8703a', 2, 2);
    p.oval(0, 6, 18, 12, '#b88050', 2.6);
    p.circ(0, -14, 13, '#c89060', 2.6);
    p.oval(0, -8, 7, 5, '#f4e0c8', 1.6); p.circ(0, -11, 3.4, '#ff5a6a', 1.6);
    p.eyes(0, -18, 4.6, 2); p.blush(0, -12, 11, 1.6);
    const cols = ['#7affd0', '#7ad8ff', '#c58bff'];
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.line([s * 6, -26, s * (12 + k * 5), -36 - k * 4, s * (8 + k * 6), -44 - k * 3], cols[k], 3);
    for (const [x, y] of [[-18, -40], [18, -46], [0, -50]]) star(p.c, x, y, 3, '#ffffff');
  },
  milky(p) {        // 우유팩 (손그림: 상자 로봇)
    legs(p, 16, '#f4f0ff');
    p.rect(-14, -14, 28, 32, '#f4f0ff', 3, 2.6);
    p.poly([-14, -14, 0, -26, 14, -14], '#7ad8ff', 2.4);
    p.rect(-4, -30, 8, 6, '#f4f0ff', 1, 2);
    p.rect(-14, 4, 28, 9, '#7ad8ff', 0, 0); p.text('MILK', 0, 8.5, 6, '#ffffff');
    p.eyes(0, -4, 4.4, 2); p.smile(0, 1, 2.2); p.blush(0, 0, 9, 1.4);
    for (const s of [-1, 1]) p.line([s * 14, -2, s * 22, 6], '#f4f0ff', 3.4);
  },
  cookie(p) {       // 초코칩 쿠키 (손그림: 동그란 쿠키, 팔 벌림)
    legs(p, 16, '#c8884a');
    p.circ(0, -2, 19, '#e0a050', 2.6);
    for (const [x, y] of [[-9, -12], [7, -13], [12, 3], [-12, 5], [1, 11], [-1, -4]]) p.circ(x, y, 2.4, '#5a3018', 0);
    p.eyes(0, -4, 4.6, 2); p.smile(0, 3, 2.6);
    for (const s of [-1, 1]) p.line([s * 18, -2, s * 27, -10], '#e0a050', 3.6);
  },
};
// 산타 모자를 쓴 크리스마스 럭키블럭
function xmasBlockArt(p) {
  glow(p.c, 0, 2, 44, '#ffd23f', 0.35);
  p.rect(-21, -14, 42, 38, '#2f9a58', 7, 2.6); p.rect(-21, -14, 42, 9, '#3fb86a', 7, 0);
  p.rect(-4, -14, 8, 38, '#ffd23f', 0, 0); p.rect(-21, 3, 42, 7, '#ffd23f', 0, 0);
  p.text('?', 0, 6, 20, '#ffffff');
  p.path(q => { q.moveTo(-20, -12); q.quadraticCurveTo(-4, -40, 22, -30); q.quadraticCurveTo(12, -24, 18, -12); q.closePath(); }, '#d42a3c', 2.4);
  p.rect(-22, -16, 44, 7, '#ffffff', 3, 2);
  p.circ(23, -30, 5, '#ffffff', 2);
  star(p.c, -26, 18, 3.4, '#ffffff'); star(p.c, 27, 14, 3, '#ffd23f');
}
// 인첸트 머신: 금 간 행성 구슬이 상자 받침 위에 떠 있음 (손그림)
function enchantMachineArt(p, t = 0) {
  shadow(p.c, 0, 36, 34, 0.55);
  p.rect(-34, 2, 68, 34, '#3a2a7a', 6, 2.8); p.rect(-34, 2, 68, 9, '#4a3a9a', 6, 0);
  p.rect(-24, 16, 48, 12, '#140d2c', 3, 1.6); p.text('ENCHANT', 0, 22, 7, '#d8b8ff');
  for (const s of [-1, 1]) p.rect(s * 30 - 3, -6, 6, 10, '#c8ccd8', 2, 1.8);
  const bob = Math.sin(t * 2) * 2;
  p.move(0, -24 + bob, () => {
    glow(p.c, 0, 0, 44, '#b98aff', 0.6);
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; p.poly([Math.cos(a - 0.14) * 20, Math.sin(a - 0.14) * 20, Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(a + 0.14) * 20, Math.sin(a + 0.14) * 20], '#d8b8ff', 1.6); }
    p.circ(0, 0, 20, '#7a4ad8', 2.6);
    p.clip(q => q.arc(0, 0, 20, 0, TAU), () => { p.circ(-7, -7, 10, '#9a6aff', 0); p.circ(8, 8, 7, '#5a2ab8', 0); });
    p.line([4, -20, -2, -8, 5, 0, -3, 10, 2, 20], INK, 2.2);
    star(p.c, -8, -8, 3.4, '#ffffff');
  });
}
// 이모트 그림 (말풍선 안, 반지름 약 14)
const EMOTE_ART = {
  cane: p => candyCaneArt(p, 26, 3),
  bolt: p => p.poly([4, -14, -8, 2, -1, 2, -5, 14, 9, -3, 2, -3, 6, -14], '#ffe14a', 2),
  butterfly: p => { for (const s of [-1, 1]) { p.oval(s * 7, -5, 7, 8, '#ff8ac4', 1.8); p.oval(s * 6, 6, 5, 6, '#c58bff', 1.8); } p.rect(-1.5, -10, 3, 20, INK, 1.5, 0); },
  arrow: p => p.poly([0, 14, -12, 0, -5, 0, -5, -13, 5, -13, 5, 0, 12, 0], '#48ffd2', 2),
  heart: p => p.path(q => { q.moveTo(0, 12); q.bezierCurveTo(-18, 0, -12, -16, 0, -6); q.bezierCurveTo(12, -16, 18, 0, 0, 12); }, '#ff4f78', 2),
  gg: p => { p.rect(-16, -10, 32, 20, '#2a2255', 6, 2); p.text('GG', 0, 0, 14, '#ffe14a'); },
};

// 등록
for (const id of Object.keys(XMAS_ART)) ITEM_ART[id] = XMAS_ART[id];
Object.assign(ITEM_MOTION, { xb_penguin: 'wobble', xb_flake: 'hover', xb_soldier: 'breathe', xb_aurora: 'hop', milky: 'hop', cookie: 'wobble' });
BUILD_ART.enchant = { draw: p => p.move(0, -40, () => enchantMachineArt(p), 0, 1.7), box: [-72, -150, 144, 156] };
