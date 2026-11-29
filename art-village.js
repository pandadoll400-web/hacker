'use strict';
// 산타 마을 (크리스마스, 관리자가 열고 닫음): 캐릭터 10종 + 주인(잠꾸러기 산타) + 포탈

const VILLAGE_ART = {
  v_snowball(p) {     // 눈덩이
    p.circ(0, 6, 22, '#f4f8ff', 2.6);
    for (const [x, y] of [[-10, 14], [8, 18], [12, -4]]) p.oval(x, y, 4, 2.4, '#d8e6ff', 0);
    p.eyes(0, 2, 7, 2.6); p.smile(0, 9, 3.4); p.blush(0, 10, 12, 2.2); p.gloss(-10, -6, 5, 3);
    flakeArt(p.c, 20, -18, 5, '#9ff0ff', 1.8);
  },
  v_candle(p) {       // 촛불
    glow(p.c, 0, -26, 18, '#ffd23f', 0.7);
    p.path(q => { q.moveTo(0, -40); q.quadraticCurveTo(9, -28, 0, -20); q.quadraticCurveTo(-9, -28, 0, -40); q.closePath(); }, '#ffb02e', 1.8, [-9, -40, 18, 20]);
    p.oval(0, -26, 3, 5, '#fff6c0', 0); p.line([0, -20, 0, -15], INK, 2);
    p.rect(-11, -16, 22, 40, '#e8283a', 4, 2.4); p.flat(q => { q.moveTo(-11, -12); q.quadraticCurveTo(-6, -4, -4, -12); q.lineTo(-11, -12); }, '#ffffffcc');
    p.oval(0, 26, 18, 5, '#ffcf33', 2);
    p.eyes(0, 2, 4.4, 2); p.smile(0, 8, 2.4);
  },
  v_cocoa(p) {        // 코코아 머그
    for (let k = 0; k < 3; k++) p.line([-8 + k * 8, -18, -10 + k * 8, -30, -6 + k * 8, -40], '#ffffffaa', 2.4);
    p.path(q => { q.moveTo(18, -6); q.quadraticCurveTo(32, -6, 30, 6); q.quadraticCurveTo(28, 16, 18, 14); }, null, 0);
    p.line([18, -4, 28, -4, 28, 12, 18, 12], '#d42a3c', 5);
    p.rect(-20, -16, 38, 40, '#d42a3c', 8, 2.6); p.oval(-1, -16, 19, 5, '#6a3a20', 2);
    for (const x of [-10, 0, 9]) p.circ(x, -18, 3.4, '#ffffff', 1.2);
    p.rect(-20, 4, 38, 5, '#ffffff', 0, 0);
    p.eyes(-1, -4, 5, 2.2); p.smile(-1, 14, 2.6);
  },
  v_penguin(p) {      // 목도리 펭귄
    p.oval(0, 6, 18, 24, '#2a2a3a', 2.6); p.oval(0, 10, 12, 18, '#ffffff', 0);
    for (const s of [-1, 1]) p.oval(s * 17, 8, 5, 12, '#2a2a3a', 2, s * -0.4);
    p.rect(-14, -6, 28, 7, '#2f9a58', 3, 2); p.rect(4, -2, 7, 14, '#2f9a58', 2, 1.6);
    p.poly([-4, -10, 4, -10, 0, -4], '#ffb02e', 1.4);
    p.eyes(0, -16, 5, 2.2); p.blush(0, -10, 9, 2);
    for (const s of [-1, 1]) p.oval(s * 7, 30, 6, 3, '#ffb02e', 1.4);
    p.path(q => { q.moveTo(-12, -22); q.quadraticCurveTo(0, -42, 12, -22); q.closePath(); }, '#e8283a', 2, [-12, -42, 24, 20]); p.circ(0, -36, 4, '#ffffff', 1.4);
  },
  v_wreathcat(p) {    // 리스 고양이
    for (const s of [-1, 1]) p.poly([s * 6, -16, s * 18, -30, s * 18, -10], '#ff9a4a', 2.2);
    p.oval(0, 14, 17, 15, '#ff9a4a', 2.4); p.circ(0, -6, 16, '#ff9a4a', 2.6);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.oval(Math.cos(a) * 16, 8 + Math.sin(a) * 5, 5, 3, '#2f9a58', 1.2, a); }
    p.circ(-10, 10, 2.6, '#e8283a', 1); p.circ(10, 10, 2.6, '#e8283a', 1);
    p.eyes(0, -7, 6, 2.4); p.poly([-2, -1, 2, -1, 0, 1.5], '#ff6f91', 1); p.blush(0, 0, 10, 2);
    p.line([-8, -1, -20, -3], INK, 1.4); p.line([8, -1, 20, -3], INK, 1.4);
  },
  v_fawn(p) {         // 아기 순록
    for (const s of [-1, 1]) { p.line([s * 6, -20, s * 10, -32, s * 16, -34], '#a8703a', 3); p.line([s * 9, -28, s * 14, -26], '#a8703a', 2.4); }
    p.oval(0, 16, 16, 13, '#c88a4a', 2.4); for (const [x, y] of [[-8, 12], [6, 18], [2, 8]]) p.circ(x, y, 2, '#fff3d8', 0);
    p.oval(0, -6, 13, 14, '#d89a5a', 2.6); for (const s of [-1, 1]) p.oval(s * 13, -12, 6, 3, '#d89a5a', 2, s * 0.5);
    p.oval(0, 2, 7, 5, '#f0d0a8', 1.6); p.circ(0, 0, 3, '#5a3018', 1);
    p.eyes(0, -9, 5, 2.4); p.blush(0, -3, 9, 2);
    p.rect(-9, 6, 18, 4, '#e8283a', 2, 1.4); p.circ(0, 11, 3, '#ffd23f', 1.2);
  },
  v_soldier(p) {      // 장난감 병정
    p.rect(-9, 16, 7, 16, '#2a2a3a', 2, 2); p.rect(2, 16, 7, 16, '#2a2a3a', 2, 2);
    p.rect(-14, -6, 28, 24, '#d42a3c', 5, 2.4); p.line([-14, 4, 14, 4], '#ffd23f', 2); for (const y of [-2, 8]) p.circ(0, y, 1.8, '#ffd23f', 0.8);
    for (const s of [-1, 1]) p.rect(s * 14 - (s > 0 ? 0 : 6), -4, 6, 16, '#d42a3c', 3, 2);
    p.circ(0, -16, 11, '#ffd8c0', 2.4); p.circ(-6, -13, 2.4, '#ff8a8a', 0); p.circ(6, -13, 2.4, '#ff8a8a', 0);
    p.rect(-11, -40, 22, 20, '#2a2a3a', 4, 2.2); p.rect(-12, -24, 24, 4, '#ffd23f', 1, 1.4); p.circ(0, -40, 3, '#ffd23f', 1.2);
    p.eyes(0, -16, 4.4, 1.9); p.line([-3, -10, 3, -10], INK, 1.8);
  },
  v_aurora(p) {       // 오로라 고래 (비밀)
    glow(p.c, 0, 0, 44, '#7dff9a', 0.4);
    ['#7dff9a', '#48d8ff', '#c58bff'].forEach((col, k) => p.alpha(0.6, () => p.line([-30, -28 + k * 6, -10, -36 + k * 6, 10, -26 + k * 6, 30, -34 + k * 6], col, 4)));
    p.path(q => { q.moveTo(-26, 4); q.quadraticCurveTo(-24, -18, 2, -16); q.quadraticCurveTo(26, -14, 28, 6); q.quadraticCurveTo(24, 22, 0, 22); q.quadraticCurveTo(-20, 22, -26, 4); q.closePath(); }, '#3a5ad8', 2.6, [-26, -18, 54, 40]);
    p.path(q => { q.moveTo(-24, 2); q.lineTo(-38, -10); q.lineTo(-34, 6); q.lineTo(-40, 16); q.closePath(); }, '#3a5ad8', 2.2, [-40, -10, 16, 26]);
    p.oval(2, 14, 18, 6, '#9fd0ff', 0);
    p.eyes(12, -2, 4.4, 2.2); p.smile(14, 6, 2.6); p.blush(12, 6, 8, 1.8);
    star(p.c, -18, -22, 3.4, '#ffffff'); star(p.c, 26, -20, 3, '#fff6c0');
  },
  v_santabot(p) {     // 산타 로봇 (비밀)
    glow(p.c, 0, 0, 40, '#ff5a6a', 0.4);
    p.rect(-14, 6, 28, 24, '#d42a3c', 5, 2.4); p.rect(-14, 22, 28, 5, '#2a1a1a', 1, 1.4); p.rect(-4, 21, 8, 7, '#ffd23f', 1, 1.2);
    for (const s of [-1, 1]) { p.tube([s * 14, 10, s * 24, 22], '#c8c8d8', 5); p.circ(s * 25, 24, 4, '#ffffff', 1.4); }
    p.rect(-17, -22, 34, 28, '#c8c8d8', 7, 2.6); p.rect(-12, -16, 24, 12, '#140d2c', 4, 0);
    for (const s of [-1, 1]) { p.circ(s * 6, -10, 3, '#48ffd2', 0); glow(p.c, s * 6, -10, 6, '#48ffd2', 0.8); }
    p.path(q => { q.moveTo(-12, 0); q.quadraticCurveTo(0, 14, 12, 0); q.closePath(); }, '#ffffff', 1.8, [-12, 0, 24, 14]);
    p.path(q => { q.moveTo(-17, -22); q.quadraticCurveTo(-4, -44, 16, -38); q.lineTo(20, -30); q.lineTo(17, -22); q.closePath(); }, '#d42a3c', 2.2, [-17, -44, 37, 22]);
    p.rect(-18, -26, 36, 6, '#ffffff', 3, 1.8); p.circ(21, -30, 4, '#ffffff', 1.4);
    p.line([0, -44, 0, -50], '#c8c8d8', 2); p.circ(0, -51, 2.4, '#ff3a4a', 1);
  },
  v_northstar(p) {    // 북극성 요정 (비밀, 마을 최고)
    glow(p.c, 0, -6, 46, '#9ff0ff', 0.55); glow(p.c, 0, -6, 30, '#ffffff', 0.4);
    for (const s of [-1, 1]) p.path(q => { q.moveTo(s * 6, 2); q.quadraticCurveTo(s * 26, -22, s * 32, -6); q.quadraticCurveTo(s * 26, 6, s * 6, 8); q.closePath(); }, '#dff6ff', 2, [-32, -22, 64, 30]);
    const pts = []; for (let i = 0; i < 8; i++) { const r = i % 2 ? 8 : 22, a = -Math.PI / 2 + i * Math.PI / 4; pts.push(Math.cos(a) * r, Math.sin(a) * r - 4); }
    p.poly(pts, '#fff6c0', 2.4);
    p.eyes(0, -4, 5, 2.2); p.smile(0, 2, 2.6); p.blush(0, 2, 9, 1.8);
    p.path(q => { q.moveTo(-6, 14); q.lineTo(6, 14); q.lineTo(10, 30); q.lineTo(-10, 30); q.closePath(); }, '#9fd8ff', 2, [-10, 14, 20, 16]);
    star(p.c, -28, -28, 4, '#ffffff'); star(p.c, 28, -26, 3.6, '#9ff0ff'); star(p.c, 26, 20, 3, '#ffffff');
  },
};
Object.assign(ITEM_ART, VILLAGE_ART);
Object.assign(ITEM_MOTION, { v_snowball: 'hop', v_candle: 'breathe', v_cocoa: 'wobble', v_penguin: 'hop', v_wreathcat: 'breathe', v_fawn: 'hop', v_soldier: 'wobble', v_aurora: 'hover', v_santabot: 'hover', v_northstar: 'hover' });

// 주인: 잠꾸러기 산타 (OWNER_ART와 같은 형식, 지형 번호 VZ)
OWNER_ART[VZ] = {
  blanket: '#d42a3c', pillow: '#fff6e6', frame: '#8a5a30',
  body(p, s, mood) {
    p.rect(-13 - s * 2, 18 - Math.max(0, s) * 5, 11, 16, '#2a1a1a', 4); p.rect(2 + s * 2, 18 - Math.max(0, -s) * 5, 11, 16, '#2a1a1a', 4);
    p.tube([-19, 2, -27, 12 + s * 6], '#d42a3c', 9); p.tube([19, 2, 27, 12 - s * 6], '#d42a3c', 9);
    p.circ(-28, 15 + s * 6, 5.4, '#ffffff', 2); p.circ(28, 15 - s * 6, 5.4, '#ffffff', 2);
    p.rect(-21, -6, 42, 32, '#d42a3c', 14); p.rect(-21, 10, 42, 6, '#2a1a1a', 2, 1.6); p.rect(-5, 9, 10, 8, '#ffd23f', 2, 1.4); p.line([0, -4, 0, 9], '#ffffff', 4);
  },
  head(p, mood, t) {
    p.circ(0, -22, 20, '#ffd8c0');
    p.path(c => { c.moveTo(-19, -18); c.quadraticCurveTo(-24, 10, 0, 14); c.quadraticCurveTo(24, 10, 19, -18); c.quadraticCurveTo(0, -8, -19, -18); c.closePath(); }, '#ffffff', 2.2, [-24, -18, 48, 32]);
    p.oval(-6, -12, 8, 4, '#ffffff', 1.6, 0.25); p.oval(6, -12, 8, 4, '#ffffff', 1.6, -0.25); p.circ(0, -16, 4.4, '#ff9a8a', 1.6);
    ownerFace(p, 0, -25, 8, 4.6, mood, t); mouth(p, 0, -4, mood);
    p.path(c => { c.moveTo(-20, -30); c.quadraticCurveTo(-6, -58, 18, -50); c.lineTo(26, -38); c.lineTo(20, -30); c.closePath(); }, '#d42a3c', 2.4, [-20, -58, 46, 28]);
    p.rect(-22, -36, 44, 9, '#ffffff', 4.4, 2); p.circ(27, -38, 6, '#ffffff', 1.8);
  },
};

// 산타 마을 바닥: 눈 덮인 광장 + 오두막 + 트리 + 가로등
function villageGround(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#eef6ff', '#dfeeff', '#d4e6fb'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) blot(c, rnd() * w, rnd() * h, 40 + rnd() * 70, i % 2 ? '#ffffff' : '#c8dcf4', 0.35);
  // 가운데 돌길 광장
  c.fillStyle = '#c8b8a8'; c.beginPath(); c.ellipse(w / 2, h * 0.55, 150, 90, 0, 0, TAU); c.fill();
  for (let k = 0; k < 40; k++) { const a = rnd() * TAU, r = rnd() * 0.9; p.oval(w / 2 + Math.cos(a) * 140 * r, h * 0.55 + Math.sin(a) * 82 * r, 12, 7, '#b0a090', 1); }
  c.fillStyle = '#ffffffcc'; c.beginPath(); c.ellipse(w / 2, h * 0.55, 150, 90, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = '#ffffff'; c.stroke();
  // 오두막
  for (const [x, y, col] of [[90, 120, '#a8603a'], [w - 100, 140, '#8a5a30'], [80, h - 170, '#9a6040']]) {
    p.rect(x - 44, y - 30, 88, 60, col, 4, 2.6); p.poly([x - 54, y - 26, x, y - 74, x + 54, y - 26], '#d42a3c', 2.6);
    p.path(q => { q.moveTo(x - 56, y - 24); q.lineTo(x, y - 78); q.lineTo(x + 56, y - 24); q.quadraticCurveTo(x + 40, y - 34, x + 30, y - 24); q.quadraticCurveTo(x + 10, y - 36, x, y - 26); q.quadraticCurveTo(x - 14, y - 36, x - 26, y - 24); q.quadraticCurveTo(x - 40, y - 34, x - 56, y - 24); q.closePath(); }, '#ffffff', 2, [x - 56, y - 78, 112, 54]);
    p.rect(x - 12, y - 4, 24, 34, '#5a3018', 4, 2); p.rect(x + 18, y - 18, 18, 16, '#ffe9a0', 2, 2); p.rect(x - 36, y - 18, 18, 16, '#ffe9a0', 2, 2);
  }
  // 트리
  for (const [x, y, s] of [[w - 90, h - 190, 1.2], [w / 2, 110, 1], [w - 60, h / 2 - 20, 0.8]]) p.move(x, y, () => {
    p.rect(-6, 22, 12, 12, '#8a5a30', 2, 2);
    for (const [yy, ww] of [[24, 30], [6, 24], [-12, 18]]) p.poly([-ww, yy, 0, yy - 24, ww, yy], '#2f9a58', 2.4);
    for (const [xx, yy, col] of [[-12, 18, '#e8283a'], [10, 12, '#ffd23f'], [-4, 0, '#48d8ff'], [6, -10, '#e8283a']]) p.circ(xx, yy, 3, col, 1);
    p.poly([0, -44, 3, -37, 10, -36, 4, -31, 6, -24, 0, -28, -6, -24, -4, -31, -10, -36, -3, -37], '#ffd23f', 1.6);
  }, 0, s);
  // 가로등
  for (const [x, y] of [[w / 2 - 170, h * 0.55], [w / 2 + 170, h * 0.55]]) {
    p.rect(x - 3, y - 70, 6, 70, '#2a2a3a', 2, 1.6); p.rect(x - 9, y - 84, 18, 16, '#ffe9a0', 4, 2); glow(c, x, y - 76, 30, '#ffe9a0', 0.5);
    p.line([x - 3, y - 50, x + 3, y - 40, x - 3, y - 30], '#e8283a', 3);
  }
  for (let i = 0; i < 60; i++) { c.globalAlpha = 0.6; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1.4 + rnd() * 2, 0, TAU); c.fill(); } c.globalAlpha = 1;
}

// 포탈: 빨강·초록 소용돌이
function drawPortal(c, x, y, t, label1) {
  glow(c, x, y, 70, '#ff5a6a', 0.35); glow(c, x, y, 50, '#7dff9a', 0.3);
  c.save(); c.translate(x, y); c.scale(1, 0.62);
  c.fillStyle = '#140d2c'; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill();
  for (let k = 0; k < 6; k++) { const a0 = (calmMotion ? 0 : t * 3) + k * TAU / 6; c.lineWidth = 6; c.strokeStyle = k % 2 ? '#ff4a5a' : '#5dff7a'; c.beginPath(); c.arc(0, 0, 18 + k * 3.4, a0, a0 + 2.2); c.stroke(); }
  c.lineWidth = 6; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#ffd23f'; c.setLineDash([6, 8]); c.lineDashOffset = calmMotion ? 0 : -t * 20; c.stroke();
  c.restore();
  for (let k = 0; k < 4; k++) { const a = (calmMotion ? 0 : t * 1.5) + k * TAU / 4; star(c, x + Math.cos(a) * 46, y + Math.sin(a) * 28, 4, k % 2 ? '#ffffff' : '#ffd23f'); }
  if (label1) label(label1, x, y - 46, 12, '#ffffff', '#b81e30e6');
}
