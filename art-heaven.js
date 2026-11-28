'use strict';
// 9 천상 서버 (숨겨진 지형): 캐릭터 10종 + 주인(최종 관리자 천사). 좌표와 붓 사용법은 art.js와 같습니다.

// 작은 흰 날개 한 쌍 (가운데 x, y, 크기 s)
function angelWings(p, x, y, s, col = '#ffffff') {
  for (const d of [-1, 1]) p.move(x + d * 6 * s, y, () => {
    p.path(q => { q.moveTo(0, 4); q.quadraticCurveTo(d * 6, -14, d * 22, -16); q.quadraticCurveTo(d * 19, -9, d * 23, -6); q.quadraticCurveTo(d * 17, -2, d * 20, 3); q.quadraticCurveTo(d * 10, 7, 0, 8); q.closePath(); }, col, 2.2, [d < 0 ? -23 : 0, -16, 23, 24]);
    p.line([d * 4, 2, d * 17, -9], '#c8d0ee', 1.4);
  }, 0, s);
}
// 금빛 후광
function haloRing(p, x, y, rx, broken) {
  const c = p.c;
  c.save(); c.lineCap = 'round';
  for (const [w, col] of [[6, INK], [3.4, '#ffd84a']]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    if (broken) { c.ellipse(x, y, rx, rx * 0.32, 0, 0.3, Math.PI * 0.9); c.moveTo(x - rx * 0.6, y + rx * 0.25); c.ellipse(x, y, rx, rx * 0.32, 0, Math.PI * 1.15, Math.PI * 1.9); }
    else c.ellipse(x, y, rx, rx * 0.32, 0, 0, TAU);
    c.stroke();
  }
  c.restore();
}

Object.assign(ITEM_ART, {
  // 깨진 후광: 금 간 후광이 둥둥, 조각 하나가 떨어져 나감
  hv_halo(p) {
    glow(p.c, 0, 0, 38, '#ffe14a', 0.45);
    p.circ(0, 6, 15, '#fff6e0', 2.4); p.eyes(0, 4, 5, 2.2); p.smile(0, 10, 2.4); p.blush(0, 9, 8, 2);
    haloRing(p, 0, -16, 20, true);
    p.move(22, -6, () => p.poly([0, 0, 7, -2, 5, 5], '#ffd84a', 1.8), 0.5);
    star(p.c, -22, -4, 3.4, '#ffffff');
  },
  // 렉 걸린 구름: 반쯤 픽셀로 깨진 구름
  hv_cloud(p) {
    const puffs = [[-16, 6, 13], [-2, -4, 16], [15, 2, 13], [4, 10, 13]];
    for (const [x, y, r] of puffs) p.circ(x, y, r + 2.4, INK, 0);
    for (const [x, y, r] of puffs) p.circ(x, y, r, '#ffffff', 0);
    p.clip(q => q.rect(10, -24, 30, 50), () => p.checker(10, -24, 30, 50, 6, '#c9d0ff', '#ffffff'));
    p.eyes(-2, 2, 6, 2.4); p.line([-6, 9, 2, 9], INK, 1.8);
    for (let k = 0; k < 3; k++) p.rect(20 + k * 5, -18 + k * 7, 4, 4, '#9f8cff', 0, 0);
  },
  // 픽셀 하프: 계단 모양 하프 + 줄
  hv_harp(p) {
    p.path(q => { q.moveTo(-14, 24); q.lineTo(-14, -18); q.quadraticCurveTo(-6, -30, 8, -22); q.quadraticCurveTo(18, -14, 16, 2); q.lineTo(16, 24); q.closePath(); }, '#ffd84a', 2.6, [-14, -30, 32, 54]);
    p.rect(-10, -16, 22, 36, '#2a1c4a', 3, 0);
    for (let k = 0; k < 5; k++) p.line([-7 + k * 4.4, -14 + k * 2, -7 + k * 4.4, 18], k % 2 ? '#ffffff' : '#9ff0ff', 1.4);
    p.eyes(1, -2, 4.4, 2); p.smile(1, 4, 2);
    star(p.c, 20, -24, 3.6, '#fff6c0');
  },
  // 404 날개: 한쪽만 있는 날개 + 404 표지
  hv_wing(p) {
    angelWings(p, 0, 0, 1.25);
    p.rect(-13, -6, 26, 22, '#ff5a6e', 6, 2.4);
    p.text('404', 0, 5, 10, '#ffffff');
    p.eyes(0, -14, 5, 2.2);
    p.line([-24, 14, -16, 6], '#ff3b5c', 2.2); p.line([-24, 6, -16, 14], '#ff3b5c', 2.2);
  },
  // 무한 계단: 위로 끝없이 이어지는 계단
  hv_stairs(p) {
    for (let k = 0; k < 5; k++) p.rect(-24 + k * 9, 16 - k * 9, 20, 9, k % 2 ? '#f4eaff' : '#ffffff', 2, 2);
    p.c.globalAlpha = 0.5; for (let k = 5; k < 7; k++) p.rect(-24 + k * 9, 16 - k * 9, 20, 9, '#ffffff', 2, 1.6); p.c.globalAlpha = 1;
    p.eyes(-6, 10, 4.4, 1.8); p.smile(-6, 15, 1.8);
    star(p.c, 22, -26, 4, '#ffe14a');
  },
  // 버그 천국문: 금빛 문, 반쯤 열린 틈에서 체크무늬
  hv_gate(p) {
    glow(p.c, 0, -4, 40, '#fff3b0', 0.5);
    p.path(q => { q.moveTo(-22, 26); q.lineTo(-22, -10); q.quadraticCurveTo(0, -34, 22, -10); q.lineTo(22, 26); q.closePath(); }, '#ffd84a', 2.6, [-22, -34, 44, 60]);
    p.path(q => { q.moveTo(-16, 26); q.lineTo(-16, -8); q.quadraticCurveTo(0, -26, 16, -8); q.lineTo(16, 26); q.closePath(); }, '#fff6e0', 2, [-16, -26, 32, 52]);
    p.clip(q => q.rect(-2, -20, 18, 46), () => p.checker(-2, -20, 18, 46, 5, '#ff3fd2', '#140a1e'));
    p.line([-2, -20, -2, 26], INK, 2);
    p.eyes(-8, 2, 4, 1.8); p.smile(-8, 8, 1.8);
    haloRing(p, 0, -30, 12, false);
  },
  // 관리자 깃털펜: 큰 흰 깃털 펜 + 잉크병
  hv_quill(p) {
    p.rect(-20, 10, 18, 16, '#3a2a6a', 4, 2.4); p.rect(-17, 6, 12, 6, '#2a1c4a', 2, 2);
    p.move(6, -4, () => {
      p.path(q => { q.moveTo(-14, 26); q.quadraticCurveTo(-18, -6, 12, -30); q.quadraticCurveTo(14, -4, -14, 26); q.closePath(); }, '#ffffff', 2.4, [-18, -30, 32, 56]);
      p.line([-14, 26, 6, -20], '#c8d0ee', 1.6);
      for (let k = 0; k < 4; k++) p.line([-8 + k * 4, 14 - k * 9, -2 + k * 5, 10 - k * 9], '#dfe4f8', 1.2);
      p.poly([-16, 24, -12, 22, -16, 30], '#ffd84a', 1.6);
    }, 0.1);
    p.eyes(-11, 17, 3.6, 1.6);
    star(p.c, 22, 12, 3.6, '#ffe14a');
  },
  // 세이브 천사: 플로피디스크 몸 + 날개 + 후광
  hv_saver(p) {
    glow(p.c, 0, 0, 40, '#9ff0ff', 0.45);
    angelWings(p, 0, -2, 1.15);
    p.rect(-15, -14, 30, 32, '#4a7aff', 4, 2.4);
    p.rect(-9, -14, 18, 10, '#cfe0ff', 1, 1.6); p.rect(3, -12, 4, 6, '#4a7aff', 0, 0);
    p.rect(-10, 4, 20, 12, '#ffffff', 2, 1.6);
    p.eyes(0, 9, 4.4, 1.8);
    haloRing(p, 0, -22, 13, false);
    p.gloss(-10, -10, 3, 1.6);
  },
  // 롤백 대천사: 되감기 화살표 날개 + 큰 후광
  hv_rollback(p) {
    glow(p.c, 0, -2, 44, '#ffd0ff', 0.45);
    angelWings(p, 0, -6, 1.4, '#ffe6ff');
    p.oval(0, 8, 14, 16, '#f4eaff', 2.4);
    p.circ(0, -12, 11, '#fff6e0', 2.4);
    p.eyes(0, -13, 4.4, 2); p.smile(0, -8, 2);
    p.c.save(); p.c.lineWidth = 2.6; p.c.strokeStyle = '#b06bff'; p.c.beginPath(); p.c.arc(0, 10, 7, 0.6, TAU - 0.4); p.c.stroke(); p.c.restore();
    p.poly([6, 2, 10, 8, 3, 8], '#b06bff', 0);
    haloRing(p, 0, -26, 16, false);
    for (const [x, y] of [[-26, -24], [24, -20], [-22, 20]]) star(p.c, x, y, 3.4, '#fff6c0');
  },
  // 최종 패치 신: 빛나는 왕관 쓴 천사 + 패치 망치
  hv_patch(p) {
    glow(p.c, 0, -4, 48, '#fff3b0', 0.55);
    angelWings(p, 0, -6, 1.55, '#fffbe8');
    p.path(q => { q.moveTo(-14, -2); q.quadraticCurveTo(-22, 20, -18, 28); q.lineTo(18, 28); q.quadraticCurveTo(22, 20, 14, -2); q.closePath(); }, '#ffffff', 2.4, [-22, -2, 44, 30]);
    p.line([-12, 16, 12, 16], '#ffd84a', 2.4);
    p.circ(0, -12, 12, '#fff0d8', 2.4);
    p.eye(-4.4, -13, 3.4, 1, '#ffffff'); p.eye(4.4, -13, 3.4, -1, '#ffffff'); p.smile(0, -7, 2.2);
    p.poly([-11, -22, -11, -31, -5, -26, 0, -34, 5, -26, 11, -31, 11, -22], '#ffd23f', 2);
    p.move(20, 10, () => { p.rect(-2, -4, 4, 18, '#8a5a2a', 1.4, 1.6); p.rect(-8, -10, 16, 8, '#c9d0ff', 2, 2); p.text('v9', 0, -5.6, 6, '#3a2a6a'); }, 0.35);
    star(p.c, -26, -28, 4.4, '#ffffff'); star(p.c, 26, -26, 3.6, '#ffe14a');
  },
});

// 최종 관리자 천사: 흰 로브 + 큰 날개 + 금빛 후광 + 관리자 배지
OWNER_ART.push({
  blanket: '#f4eaff', pillow: '#ffffff', frame: '#c8a23a',
  body(p, s, mood, t) {
    for (const d of [-1, 1]) p.move(d * 14, -4, () => {
      p.path(q => { q.moveTo(0, 6); q.quadraticCurveTo(d * 10, -22, d * 34, -26); q.quadraticCurveTo(d * 29, -15, d * 35, -9); q.quadraticCurveTo(d * 26, -4, d * 30, 4); q.quadraticCurveTo(d * 15, 9, 0, 12); q.closePath(); }, '#ffffff', 2.4, [d < 0 ? -35 : 0, -26, 35, 38]);
      p.line([d * 5, 4, d * 26, -14], '#c8d0ee', 1.6);
    }, 0, 1 + Math.sin(t * 6) * 0.04);
    p.rect(-13, 16 - Math.max(0, s) * 5, 10, 16, '#f4eaff', 4); p.rect(3, 16 - Math.max(0, -s) * 5, 10, 16, '#f4eaff', 4);
    p.path(c => { c.moveTo(-16, -8); c.quadraticCurveTo(-26, 14, -22, 32); c.lineTo(22, 32); c.quadraticCurveTo(26, 14, 16, -8); c.closePath(); }, '#ffffff', 2.4, [-26, -8, 52, 40]);
    p.line([0, -6, 0, 30], '#ffd84a', 2.4);
    p.tube([-16, 0, -26, 10 + s * 6], '#fff0d8', 7); p.tube([16, 0, 26, 10 - s * 6], '#fff0d8', 7);
    p.rect(-8, 2, 16, 10, '#ffd23f', 3, 1.8); p.text('ADMIN', 0, 7.4, 5, '#5a3a08');
  },
  head(p, mood, t) {
    p.circ(0, -26, 20, '#fff0d8', 2.6);
    p.path(q => { q.moveTo(-20, -28); q.quadraticCurveTo(-20, -48, 0, -48); q.quadraticCurveTo(20, -48, 20, -28); q.quadraticCurveTo(10, -38, 0, -36); q.quadraticCurveTo(-10, -38, -20, -28); q.closePath(); }, '#ffe9a0', 2.2, [-20, -48, 40, 20]);
    if (mood === 'sleep') { for (const s of [-1, 1]) p.line([s * 8 - 5, -24, s * 8 + 5, -24], INK, 2.6); }
    else { for (const s of [-1, 1]) p.oval(s * 8, -25, 5, 6.6, mood === 'rage' ? '#ff2a3c' : INK, 0); p.circ(-9.6, -27.4, 1.6, '#ffffff', 0); p.circ(6.4, -27.4, 1.6, '#ffffff', 0); }
    mouth(p, 0, -14, mood);
    haloRing(p, 0, -54, 17, false);
    if (mood !== 'sleep' && mood !== 'walk') glow(p.c, 0, -40, 34, '#fff3b0', 0.35 + Math.sin(t * 8) * 0.15);
  },
});
Object.assign(ITEM_MOTION, { hv_halo: 'hover', hv_cloud: 'hover', hv_harp: 'wobble', hv_wing: 'hover', hv_stairs: 'breathe', hv_gate: 'breathe', hv_quill: 'wobble', hv_saver: 'hover', hv_rollback: 'hover', hv_patch: 'hover' });
