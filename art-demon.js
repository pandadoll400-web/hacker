'use strict';
// 10 악마 서버 (숨겨진 지형, 천상 서버 위): 캐릭터 10종 + 주인(버그 대마왕). 좌표와 붓 사용법은 art.js와 같습니다.

// 작은 악마 뿔 한 쌍 (가운데 x, y, 크기 s)
function demonHorns(p, x, y, s, col = '#ff3b4a') {
  for (const d of [-1, 1]) p.move(x + d * 9 * s, y, () => p.path(q => { q.moveTo(-4 * d, 4); q.quadraticCurveTo(d * 2, -6, d * 8, -16); q.quadraticCurveTo(d * 4, -4, d * 6, 6); q.closePath(); }, col, 2.2, [-8, -16, 16, 22]), 0, s);
}
// 화살표 꼬리
function demonTail(p, x, y, s, col = '#c8102e') {
  p.move(x, y, () => {
    p.c.save(); p.c.lineCap = 'round';
    for (const [w, c] of [[6, INK], [3.2, col]]) { p.c.lineWidth = w; p.c.strokeStyle = c; p.c.beginPath(); p.c.moveTo(0, 0); p.c.quadraticCurveTo(14, 6, 16, -10); p.c.stroke(); }
    p.c.restore();
    p.poly([16, -18, 22, -8, 10, -8], col, 2);
  }, 0, s);
}
// 박쥐 날개 한 쌍
function batWings(p, x, y, s, col = '#3a0a2a') {
  for (const d of [-1, 1]) p.move(x + d * 6 * s, y, () => p.path(q => { q.moveTo(0, 0); q.lineTo(d * 12, -14); q.lineTo(d * 26, -10); q.lineTo(d * 22, -2); q.lineTo(d * 26, 6); q.lineTo(d * 16, 4); q.lineTo(d * 12, 10); q.closePath(); }, col, 2.2, [-26, -14, 52, 24]), 0, s);
}
// 빨간 악마 눈
function demonEyes(p, x, y, gap, r = 3.4) { for (const d of [-1, 1]) { p.oval(x + d * gap, y, r, r * 1.2, '#ff2a3c', 1.6); p.circ(x + d * gap - 1, y - 1.2, r * 0.35, '#ffffff', 0); } }

Object.assign(ITEM_ART, {
  // 버그 꼬마 악마: 동글동글 빨간 꼬마 + 작은 뿔 + 꼬리
  dm_imp(p) {
    glow(p.c, 0, 4, 34, '#ff3b4a', 0.35);
    demonTail(p, 12, 14, 1);
    p.circ(0, 6, 17, '#ff5a5a', 2.6); demonHorns(p, 0, -8, 0.9);
    p.eyes(0, 3, 6, 2.4); p.path(q => { q.moveTo(-6, 11); q.quadraticCurveTo(0, 16, 6, 11); }, null, 2);
    p.poly([-3, 11, -1, 14, 1, 11], '#ffffff', 1);
    p.blush(0, 10, 10, 2);
  },
  // 깨진 해골 아이콘: 픽셀 금이 간 해골 앱 아이콘
  dm_skull(p) {
    p.rect(-20, -20, 40, 40, '#2a0a1a', 9, 2.6);
    p.path(q => { q.moveTo(-12, 2); q.quadraticCurveTo(-12, -14, 0, -14); q.quadraticCurveTo(12, -14, 12, 2); q.lineTo(8, 4); q.lineTo(8, 12); q.lineTo(-8, 12); q.lineTo(-8, 4); q.closePath(); }, '#f4ecd8', 2.2, [-12, -14, 24, 26]);
    p.oval(-5, -3, 3.4, 4, INK, 0); p.oval(5, -3, 3.4, 4, INK, 0); p.poly([0, 2, -2, 6, 2, 6], INK, 0);
    for (const x of [-4, 0, 4]) p.line([x, 8, x, 12], INK, 1.4);
    p.line([4, -14, 1, -8, 6, -4], '#ff3fd2', 1.8);
    p.rect(12, -22, 6, 6, '#ff3fd2', 0, 0); p.rect(18, -16, 4, 4, '#48ffd2', 0, 0);
  },
  // 파란 화면 불꽃: 파란 오류 화면 색 불꽃
  dm_flame(p) {
    glow(p.c, 0, 4, 36, '#3a7bff', 0.5);
    p.path(q => { q.moveTo(0, 24); q.quadraticCurveTo(-20, 20, -16, 0); q.quadraticCurveTo(-12, -10, -6, -14); q.quadraticCurveTo(-6, -4, 0, -2); q.quadraticCurveTo(-2, -16, 8, -26); q.quadraticCurveTo(8, -12, 16, -4); q.quadraticCurveTo(22, 18, 0, 24); q.closePath(); }, '#2f6bff', 2.6, [-20, -26, 42, 50]);
    p.path(q => { q.moveTo(0, 20); q.quadraticCurveTo(-10, 16, -8, 6); q.quadraticCurveTo(-2, 8, 0, 2); q.quadraticCurveTo(6, 8, 8, 10); q.quadraticCurveTo(8, 18, 0, 20); q.closePath(); }, '#9fd0ff', 0, [-10, 2, 18, 18]);
    p.eyes(0, 8, 5, 2.2); p.text(':(', 0, 16, 7, INK);
  },
  // 스팸 박쥐: 날개에 메일 아이콘이 붙은 박쥐
  dm_bat(p) {
    batWings(p, 0, 0, 1.15);
    p.circ(0, 2, 13, '#4a1a5a', 2.6); demonHorns(p, 0, -8, 0.6, '#8a2a9a');
    demonEyes(p, 0, 0, 5, 3);
    p.poly([-3, 8, -1, 12, 1, 8], '#ffffff', 1); p.poly([3, 8, 5, 12, 6, 8], '#ffffff', 1);
    p.move(-24, 8, () => { p.rect(-7, -5, 14, 10, '#ffffff', 2, 1.6); p.line([-7, -5, 0, 1, 7, -5], INK, 1.4); }, 0, 0.8);
    p.move(24, 8, () => { p.rect(-7, -5, 14, 10, '#ffe14a', 2, 1.6); p.text('!', 0, 3, 7, INK); }, 0, 0.8);
  },
  // 오류 삼지창: ERROR 깃발이 달린 삼지창
  dm_pitch(p) {
    p.line([-14, 26, 10, -16], INK, 7); p.line([-14, 26, 10, -16], '#8a5a2a', 4);
    p.move(12, -20, () => {
      p.path(q => { q.moveTo(-10, 4); q.lineTo(-12, -10); q.lineTo(-8, -6); q.lineTo(-6, 6); q.lineTo(6, 6); q.lineTo(8, -6); q.lineTo(12, -10); q.lineTo(10, 4); q.closePath(); }, '#c8c8d8', 2.2, [-12, -10, 24, 16]);
      p.poly([-2, 6, 0, -16, 2, 6], '#c8c8d8', 2);
    }, 0.5);
    p.rect(-6, 2, 20, 12, '#ff3b4a', 2, 2); p.text('ERR', 4, 10.6, 6.4, '#ffffff');
    demonEyes(p, -6, 18, 4, 2.4);
  },
  // 메모리 누수 가마솥: 보라 물약이 넘쳐 흐르는 가마솥
  dm_cauldron(p) {
    glow(p.c, 0, -6, 34, '#b14aff', 0.45);
    p.path(q => { q.moveTo(-22, -4); q.quadraticCurveTo(-24, 22, 0, 22); q.quadraticCurveTo(24, 22, 22, -4); q.closePath(); }, '#2a2a3a', 2.6, [-24, -4, 48, 26]);
    p.oval(0, -4, 22, 6, '#b14aff', 2.4);
    for (const [x, y, r] of [[-8, -12, 5], [4, -16, 6], [12, -10, 4]]) p.circ(x, y, r, '#d68aff', 1.8);
    p.path(q => { q.moveTo(16, -2); q.quadraticCurveTo(22, 6, 18, 14); q.quadraticCurveTo(16, 8, 14, 2); q.closePath(); }, '#b14aff', 1.6, [14, -2, 8, 16]);
    p.text('RAM', 0, 12, 7, '#d68aff');
    demonEyes(p, 0, 4, 7, 2.6);
    for (const d of [-1, 1]) p.line([d * 14, 22, d * 18, 28], INK, 3);
  },
  // 크래시 뿔투구: 금 간 뿔 달린 검은 투구
  dm_horn(p) {
    glow(p.c, 0, 0, 38, '#ff6a3a', 0.4);
    for (const d of [-1, 1]) p.move(d * 14, -6, () => p.path(q => { q.moveTo(-5 * d, 4); q.quadraticCurveTo(d * 8, -4, d * 14, -24); q.quadraticCurveTo(d * 4, -8, d * 8, 8); q.closePath(); }, '#f4ecd8', 2.4, [-14, -24, 28, 32]));
    p.path(q => { q.moveTo(-18, 18); q.lineTo(-18, -2); q.quadraticCurveTo(-18, -18, 0, -18); q.quadraticCurveTo(18, -18, 18, -2); q.lineTo(18, 18); q.closePath(); }, '#2a2030', 2.6, [-18, -18, 36, 36]);
    p.rect(-12, 0, 24, 6, '#140a14', 2, 0);
    demonEyes(p, 0, 3, 6, 2.4);
    p.line([0, -18, -4, -10, 2, -4], '#ff8a3a', 2);
    p.text('CRASH', 0, 14, 5.4, '#ff8a3a');
  },
  // 바이러스 악마: 가시 돋은 초록 바이러스 + 뿔 + 악마 눈 (비밀)
  dm_virus(p) {
    glow(p.c, 0, 0, 44, '#5aff6a', 0.55);
    for (let k = 0; k < 10; k++) { const a = k * TAU / 10; p.line([Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 26, Math.sin(a) * 26], INK, 4.4); p.line([Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 26, Math.sin(a) * 26], '#3acc4a', 2.2); p.circ(Math.cos(a) * 27, Math.sin(a) * 27, 3.2, '#8aff6a', 1.6); }
    p.circ(0, 0, 18, '#3acc4a', 2.6);
    for (const [x, y] of [[-8, -9], [9, 8], [-10, 9]]) p.circ(x, y, 2.6, '#1f8a2a', 0);
    demonHorns(p, 0, -14, 0.8, '#c8102e');
    demonEyes(p, 0, -2, 6, 3.4);
    p.path(q => { q.moveTo(-7, 7); q.quadraticCurveTo(0, 13, 7, 7); }, null, 2.2);
    p.poly([-4, 8, -2, 11, 0, 8.6], '#ffffff', 0.8); p.poly([2, 8.6, 4, 11, 5, 8], '#ffffff', 0.8);
  },
  // 블루스크린 군주: 파란 모니터 얼굴 왕 + 왕관 (비밀)
  dm_lord(p) {
    glow(p.c, 0, 0, 46, '#2f6bff', 0.55);
    batWings(p, 0, 6, 1.3, '#1a1a4a');
    p.rect(-20, -14, 40, 30, '#1a1a2a', 5, 2.6); p.rect(-16, -10, 32, 22, '#1f5bff', 2, 0);
    p.text(':(', -6, 0, 9, '#ffffff'); p.rect(-10, 5, 20, 2, '#cfe0ff', 0, 0); p.rect(-10, 9, 14, 2, '#cfe0ff', 0, 0);
    p.rect(-6, 16, 12, 6, '#2a2a3a', 1, 2); p.rect(-12, 22, 24, 4, '#2a2a3a', 2, 2);
    p.poly([-14, -14, -14, -26, -7, -19, 0, -28, 7, -19, 14, -26, 14, -14], '#ffd23f', 2.2);
    for (const x of [-7, 0, 7]) p.circ(x, -17, 2, '#ff3b4a', 1);
    demonHorns(p, 0, -24, 0.7);
  },
  // 최종 보스 마왕: 큰 뿔 + 망토 + 불타는 왕관의 마왕 (비밀, 가장 비쌈)
  dm_end(p) {
    glow(p.c, 0, 0, 50, '#ff2a3c', 0.6);
    p.path(q => { q.moveTo(-14, -6); q.quadraticCurveTo(-30, 10, -26, 28); q.lineTo(26, 28); q.quadraticCurveTo(30, 10, 14, -6); q.closePath(); }, '#5a0a1a', 2.6, [-30, -6, 60, 34]);
    p.path(q => { q.moveTo(-10, -4); q.lineTo(-12, 26); q.lineTo(12, 26); q.lineTo(10, -4); q.closePath(); }, '#1a0a14', 2.2, [-12, -4, 24, 30]);
    p.circ(0, -12, 14, '#c8203a', 2.6);
    for (const d of [-1, 1]) p.move(d * 10, -20, () => p.path(q => { q.moveTo(-5 * d, 4); q.quadraticCurveTo(d * 14, -2, d * 20, -22); q.quadraticCurveTo(d * 8, -10, d * 8, 8); q.closePath(); }, '#2a1a1a', 2.4, [-20, -22, 40, 30]));
    for (const d of [-1, 1]) { p.poly([d * 9, -15, d * 3, -13, d * 8, -10], '#ffe14a', 1.4); }
    p.path(q => { q.moveTo(-7, -5); q.lineTo(-4, -7); q.lineTo(-1, -5); q.lineTo(1, -7); q.lineTo(4, -5); q.lineTo(7, -7); }, null, 2);
    for (const [x, c] of [[-8, '#ff8a3a'], [0, '#ffe14a'], [8, '#ff8a3a']]) p.path(q => { q.moveTo(x - 4, -24); q.quadraticCurveTo(x - 4, -32, x, -38); q.quadraticCurveTo(x + 4, -32, x + 4, -24); q.closePath(); }, c, 1.6, [x - 4, -38, 8, 14]);
    p.rect(-6, 6, 12, 8, '#ffd23f', 2, 1.8); p.text('END', 0, 12, 5, '#5a0a1a');
    star(p.c, -24, -18, 4, '#ffe14a'); star(p.c, 24, -14, 3.4, '#ff8a3a');
  },
});

// 버그 대마왕: 검붉은 몸 + 큰 뿔 + 박쥐 날개 + 망토 + 삼지창
OWNER_ART.push({
  blanket: '#5a0a1a', pillow: '#2a0a14', frame: '#1a0a0a',
  body(p, s, mood, t) {
    for (const d of [-1, 1]) p.move(d * 14, -6, () => p.path(q => { q.moveTo(0, 6); q.lineTo(d * 16, -18); q.lineTo(d * 36, -14); q.lineTo(d * 30, -4); q.lineTo(d * 36, 6); q.lineTo(d * 22, 6); q.lineTo(d * 16, 14); q.closePath(); }, '#3a0a2a', 2.4, [-36, -18, 72, 32]), 0, 1 + Math.sin(t * 6) * 0.05);
    p.rect(-13, 16 - Math.max(0, s) * 5, 10, 16, '#2a0a14', 4); p.rect(3, 16 - Math.max(0, -s) * 5, 10, 16, '#2a0a14', 4);
    p.path(c => { c.moveTo(-16, -8); c.quadraticCurveTo(-26, 14, -22, 32); c.lineTo(22, 32); c.quadraticCurveTo(26, 14, 16, -8); c.closePath(); }, '#8a1020', 2.4, [-26, -8, 52, 40]);
    p.line([-10, -6, 0, 6, 10, -6], '#ffd23f', 2);
    p.tube([-16, 0, -26, 10 + s * 6], '#c8203a', 7); p.tube([16, 0, 26, 10 - s * 6], '#c8203a', 7);
    p.line([30, -26, 26, 30], INK, 5); p.line([30, -26, 26, 30], '#5a3a2a', 2.6);
    p.move(30, -28, () => { p.poly([-6, 2, -7, -8, -3, -4, 0, -12, 3, -4, 7, -8, 6, 2], '#c8c8d8', 1.8); }, 0.08);
  },
  head(p, mood, t) {
    for (const d of [-1, 1]) p.move(d * 12, -40, () => p.path(q => { q.moveTo(-5 * d, 6); q.quadraticCurveTo(d * 10, 0, d * 16, -18); q.quadraticCurveTo(d * 6, -6, d * 8, 8); q.closePath(); }, '#2a1a1a', 2.4, [-16, -18, 32, 26]));
    p.circ(0, -26, 20, '#c8203a', 2.6);
    if (mood === 'sleep') { for (const s of [-1, 1]) p.line([s * 8 - 5, -24, s * 8 + 5, -24], INK, 2.6); }
    else for (const s of [-1, 1]) { p.oval(s * 8, -25, 5, 6, mood === 'rage' ? '#ffe14a' : '#ffd23f', 1.6); p.oval(s * 8, -25, 1.6, 4.4, INK, 0); }
    mouth(p, 0, -14, mood);
    p.poly([-4, -13, -2, -9, 0, -13], '#ffffff', 1); p.poly([2, -13, 4, -9, 6, -13], '#ffffff', 1);
    if (mood !== 'sleep' && mood !== 'walk') glow(p.c, 0, -30, 34, '#ff3b4a', 0.35 + Math.sin(t * 8) * 0.15);
  },
});
Object.assign(ITEM_MOTION, { dm_imp: 'wobble', dm_skull: 'breathe', dm_flame: 'hover', dm_bat: 'hover', dm_pitch: 'wobble', dm_cauldron: 'breathe', dm_horn: 'breathe', dm_virus: 'hover', dm_lord: 'hover', dm_end: 'hover' });
