'use strict';
// 8 버그 우주 (숨겨진 지형): 캐릭터 10종 + 주인(오류 외계왕). 좌표와 붓 사용법은 art.js와 같습니다.

Object.assign(ITEM_ART, {
  // 깨진 별: 금 간 노란 별, 조각이 떨어져 나감
  sp_star(p) {
    const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 29, a = -Math.PI / 2 + i * Math.PI / 5; pts.push(Math.cos(a) * r, Math.sin(a) * r + 2); }
    glow(p.c, 0, 2, 40, '#ffe14a', 0.45);
    p.poly(pts, '#ffd84a', 2.6);
    p.line([4, -24, -2, -8, 6, 2, 0, 14], '#8a5a10', 2.2);
    p.move(22, -18, () => p.poly([0, 0, 9, -3, 5, 7], '#ffd84a', 2), 0.4);
    p.move(-24, 22, () => p.poly([0, 0, 7, 2, 2, 8], '#ffd84a', 1.8), -0.3);
    p.eyes(-6, 0, 6, 2.6); p.smile(-6, 6, 3); p.blush(-6, 7, 9, 2.2); p.gloss(-10, -10, 5, 2.4);
  },
  // 렉 걸린 위성: 몸통 + 태양광 판, 잔상 하나
  sp_sat(p) {
    p.alpha(0.3, () => p.move(-9, 0, () => { p.rect(-36, -7, 18, 14, '#5fb4ff', 2, 0); p.rect(18, -7, 18, 14, '#5fb4ff', 2, 0); }));
    for (const s of [-1, 1]) {
      p.line([s * 12, 0, s * 18, 0], '#8b95a8', 4);
      p.rect(s < 0 ? -38 : 18, -10, 20, 20, '#3f7fe0', 2, 2.2);
      for (const k of [-3.5, 3.5]) p.line([s < 0 ? -38 : 18, k, s < 0 ? -18 : 38, k], '#1a3a80', 1.2);
    }
    p.rect(-13, -14, 26, 28, '#c8d0e0', 6, 2.4);
    p.line([0, -14, 0, -26], INK, 2); p.circ(0, -28, 3.4, '#ff5a6a', 1.6);
    p.eyes(0, -3, 5.5, 2.5); p.smile(0, 3, 3);
    p.text('LAG', 0, 22, 9, '#ff5a6a');
  },
  // 금 간 비행접시: 유리돔 금 + 아래 빛
  sp_ufo(p) {
    p.alpha(0.35, () => p.flat(q => { q.moveTo(-10, 8); q.lineTo(10, 8); q.lineTo(20, 32); q.lineTo(-20, 32); q.closePath(); }, '#9fffb0'));
    p.path(q => q.ellipse(0, -6, 15, 15, 0, Math.PI, TAU), '#bfefff', 2.4, [-15, -21, 30, 15]);
    p.line([-4, -19, 1, -12, -3, -7], '#3a6a8a', 1.6);
    p.oval(0, 0, 32, 10, '#9aa6c8', 2.6); p.oval(0, -2, 22, 5, '#c8d0ec', 0);
    for (let k = -2; k <= 2; k++) p.circ(k * 11, 3, 2.4, ['#ffe14a', '#ff5fae', '#48ffd2'][(k + 2) % 3], 1.2);
    p.eyes(0, -9, 5, 2.4); p.smile(0, -5, 2.6);
  },
  // 투명 우주인: 반투명 우주복 + 헬멧
  sp_astro(p) {
    p.alpha(0.55, () => {
      p.rect(-14, 10, 11, 18, '#e8eeff', 5); p.rect(3, 10, 11, 18, '#e8eeff', 5);
      p.tube([-16, 0, -27, 12], '#e8eeff', 8); p.tube([16, 0, 27, 8], '#e8eeff', 8);
      p.rect(-17, -6, 34, 26, '#f4f6ff', 10);
    });
    p.rect(-8, 2, 16, 10, '#5fb4ff', 3, 1.6); p.circ(-3, 7, 1.6, '#ff5a6a', 0); p.circ(3, 7, 1.6, '#ffe14a', 0);
    p.circ(0, -18, 17, '#f4f6ff', 2.4); p.circ(0, -18, 12, '#2a2f6b', 2);
    p.alpha(0.7, () => p.eyes(0, -18, 5, 2.4));
    p.gloss(-5, -24, 5, 2.4);
  },
  // 되감기 혜성: 꼬리가 앞으로 나 있음 + 되감기 표시
  sp_comet(p) {
    p.flat(q => { q.moveTo(-4, -12); q.lineTo(36, -24); q.lineTo(30, -6); q.lineTo(38, 6); q.lineTo(-4, 12); q.closePath(); }, '#7fd4ff88');
    p.flat(q => { q.moveTo(-4, -6); q.lineTo(28, -12); q.lineTo(26, 0); q.lineTo(-4, 6); q.closePath(); }, '#e6fbffcc');
    glow(p.c, -10, 0, 30, '#9ff0ff', 0.5);
    p.circ(-10, 0, 17, '#8fd0ff', 2.6);
    p.eyes(-14, -2, 5.5, 2.5); p.smile(-14, 4, 3);
    p.poly([-34, -26, -26, -31, -26, -21], '#ffffff', 1.6); p.poly([-26, -26, -18, -31, -18, -21], '#ffffff', 1.6);
  },
  // 404 행성: 고리 + 404 글자 + 텍스처 빠진 부분
  sp_planet(p) {
    const c = p.c, ring = (a, b) => { c.save(); c.rotate(-0.25); c.beginPath(); c.ellipse(0, 2, 34, 9, 0, a, b); c.lineWidth = 7; c.strokeStyle = '#24104e'; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#ff9a5a'; c.stroke(); c.restore(); };
    ring(Math.PI, TAU);
    p.circ(0, 0, 22, '#ff6a8a', 2.6);
    p.clip(q => q.arc(0, 0, 21, 0, TAU), () => { p.checker(4, -22, 18, 18, 3, '#ff3fd2', '#140a1e'); p.flat(q => q.ellipse(-4, 10, 22, 4, -0.2, 0, TAU), '#c83a6a88'); });
    p.text('404', -4, -2, 12, '#fff');
    ring(0, Math.PI);
    p.eyes(-4, 8, 5, 2.2); p.gloss(-10, -12, 5, 2.4);
  },
  // 무한로딩 로켓: 로켓 + 창에 로딩 원
  sp_rocket(p, t = 0) {
    p.flat(q => { q.moveTo(-8, 22); q.quadraticCurveTo(0, 42, 8, 22); q.closePath(); }, '#ff9a2e');
    p.flat(q => { q.moveTo(-4, 22); q.quadraticCurveTo(0, 34, 4, 22); q.closePath(); }, '#ffe14a');
    for (const s of [-1, 1]) p.poly([s * 10, 6, s * 22, 22, s * 10, 20], '#ff5a6a', 2.2);
    p.path(q => { q.moveTo(-12, 22); q.lineTo(-12, -8); q.quadraticCurveTo(-12, -30, 0, -38); q.quadraticCurveTo(12, -30, 12, -8); q.lineTo(12, 22); q.closePath(); }, '#e8eeff', 2.6, [-12, -38, 24, 60]);
    p.circ(0, -8, 8, '#2a2f6b', 2.2);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; p.alpha((i + 1) / 8, () => p.circ(Math.cos(a) * 5, -8 + Math.sin(a) * 5, 1.4, '#9ff0ff', 0)); }
    p.eyes(0, 9, 4.5, 2.2); p.smile(0, 14, 2.4);
  },
  // 버그 은하: 소용돌이 은하 + 가운데 벌레 눈
  sp_galaxy(p) {
    glow(p.c, 0, 0, 44, '#b06bff', 0.55);
    for (let arm = 0; arm < 3; arm++) {
      const pts = []; for (let k = 0; k <= 14; k++) { const a = arm * TAU / 3 + k * 0.32, r = 4 + k * 2.2; pts.push(Math.cos(a) * r, Math.sin(a) * r * 0.8); }
      p.line(pts, '#24104e', 8); p.line(pts, ['#ff7ad9', '#7fd4ff', '#ffe14a'][arm], 4);
    }
    p.circ(0, 0, 11, '#fff6d0', 2.4);
    p.line([-4, -10, -8, -18], INK, 1.8); p.line([4, -10, 8, -18], INK, 1.8);
    p.eyes(0, 0, 4.2, 2.2);
    for (const [x, y] of [[-26, -20], [24, 22], [28, -14], [-22, 24]]) star(p.c, x, y, 3.6, '#ffffff');
  },
  // 오버클럭 태양: 뜨거운 태양 + 온도계
  sp_sun(p, t = 0) {
    glow(p.c, 0, 0, 48, '#ff8a2e', 0.7);
    for (let i = 0; i < 12; i++) p.move(0, 0, () => p.poly([-5, -22, 0, -34, 5, -22], i % 2 ? '#ffe14a' : '#ff6a2a', 1.8), i * TAU / 12);
    p.circ(0, 0, 22, '#ffb02e', 2.6);
    p.circ(0, 0, 15, '#ffe14a', 0);
    p.eyes(0, -3, 7, 2.8); p.grin(0, 5, 6);
    p.rect(20, -30, 8, 24, '#ffffff', 4, 1.8); p.rect(22, -24, 4, 16, '#ff2a3c', 2, 0); p.circ(24, -6, 5, '#ff2a3c', 1.8);
    p.text('MAX', 0, 30, 9, '#ff2a3c');
  },
  // 서버의 신: 왕관 쓴 빛나는 서버 + 후광
  sp_god(p) {
    glow(p.c, 0, -2, 50, '#fff6a0', 0.75);
    p.c.save(); p.c.beginPath(); p.c.ellipse(0, -34, 20, 5, 0, 0, TAU); p.c.lineWidth = 4; p.c.strokeStyle = '#ffe14a'; p.c.stroke(); p.c.restore();
    for (const s of [-1, 1]) p.path(q => { q.moveTo(s * 14, -6); q.quadraticCurveTo(s * 36, -22, s * 38, 4); q.quadraticCurveTo(s * 28, 2, s * 30, 14); q.quadraticCurveTo(s * 20, 8, s * 14, 12); q.closePath(); }, '#ffffff', 2.2, [s < 0 ? -38 : 14, -22, 24, 36]);
    p.rect(-16, -22, 32, 46, '#3a3f66', 6, 2.6);
    for (let k = 0; k < 3; k++) { p.rect(-12, 4 + k * 6.5, 24, 4.4, '#1a1e3a', 1.4, 0); p.circ(8, 6.2 + k * 6.5, 1.4, ['#48ffd2', '#ffe14a', '#ff5fae'][k], 0); }
    p.rect(-12, -18, 24, 18, '#9ff0ff', 4, 1.8);
    p.eyes(0, -10, 5, 2.4); p.smile(0, -5, 2.6);
    p.poly([-12, -24, -12, -32, -6, -27, 0, -34, 6, -27, 12, -32, 12, -24], '#ffd23f', 2);
  },
});

// 오류 외계왕: 초록 외계인 + 깨진 왕관 + 망토
OWNER_ART.push({
  blanket: '#4a3aa8', pillow: '#c9d0ff', frame: '#1a1438',
  body(p, s, mood, t) {
    p.rect(-13, 16 - Math.max(0, s) * 5, 10, 16, '#3fae5a', 4); p.rect(3, 16 - Math.max(0, -s) * 5, 10, 16, '#3fae5a', 4);
    p.path(c => { c.moveTo(-18, -8); c.quadraticCurveTo(-34, 14, -28, 32); c.lineTo(28, 32); c.quadraticCurveTo(34, 14, 18, -8); c.closePath(); }, '#6a3fd0', 2.4, [-34, -8, 68, 40]);
    p.tube([-17, 0, -27, 10 + s * 6], '#5fd070', 7); p.tube([17, 0, 27, 10 - s * 6], '#5fd070', 7);
    p.rect(-15, -6, 30, 26, '#5fd070', 10);
    p.text('ERR', 0, 7, 10, '#ff2a3c');
  },
  head(p, mood, t) {
    for (const s of [-1, 1]) { p.line([s * 9, -40, s * 15, -54], INK, 2.2); p.circ(s * 15, -56, 3.6, mood === 'sleep' ? '#7a8a7a' : '#ff5fae', 1.6); }
    p.oval(0, -26, 23, 20, '#6ae07a', 2.6);
    p.oval(0, -14, 9, 4, '#4fc060', 0);
    if (mood === 'sleep') { for (const s of [-1, 1]) p.line([s * 9 - 5, -26, s * 9 + 5, -26], INK, 2.6); }
    else { for (const s of [-1, 1]) p.oval(s * 9, -27, 6.4, 8.4, mood === 'rage' ? '#ff2a3c' : INK, 0, s * 0.35); p.circ(-11, -30, 1.8, '#ffffff', 0); p.circ(7, -30, 1.8, '#ffffff', 0); }
    mouth(p, 0, -12, mood);
    p.poly([-14, -42, -14, -52, -8, -46, -2, -55, 2, -47, 8, -54, 14, -44], '#ffd23f', 2);
    p.line([-2, -55, 1, -48, -1, -44], '#8a5a10', 1.4);
    if (mood !== 'sleep' && mood !== 'walk') glow(p.c, 0, -26, 30, '#48ff8a', 0.35 + Math.sin(t * 10) * 0.15);
  },
});
Object.assign(ITEM_MOTION, { sp_star: 'wobble', sp_planet: 'spin', sp_sat: 'hover', sp_ufo: 'hover', sp_astro: 'hover', sp_comet: 'hover', sp_rocket: 'hover', sp_galaxy: 'breathe', sp_sun: 'breathe', sp_god: 'hover' });
