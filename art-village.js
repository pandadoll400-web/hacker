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
  // ---- 새 10종 (눈 숲, 얼음 호수, 장난감 공장, 오로라 언덕) ----
  v_squirrel(p) {     // 솔방울 다람쥐 (눈 숲)
    p.path(q => { q.moveTo(8, 22); q.bezierCurveTo(34, 20, 36, -16, 18, -30); q.bezierCurveTo(30, -10, 22, 8, 8, 10); q.closePath(); }, '#c8743a', 2.4, [8, -30, 28, 52]);
    p.flat(q => { q.moveTo(18, -24); q.bezierCurveTo(26, -10, 22, 4, 12, 10); q.lineTo(14, 4); q.bezierCurveTo(20, -4, 22, -14, 18, -24); }, '#ffe2c0');
    p.oval(-2, 14, 15, 15, '#d8844a', 2.4); p.oval(-2, 18, 9, 10, '#ffe8cc', 0);
    p.circ(-4, -10, 14, '#d8844a', 2.6); for (const s of [-1, 1]) p.poly([-4 + s * 6, -20, -4 + s * 11, -32, -4 + s * 13, -18], '#d8844a', 2);
    p.eyes(-4, -11, 5, 2.4); p.circ(-4, -4, 2.2, '#5a3018', 1); p.blush(-4, -4, 10, 2);
    // 솔방울
    p.oval(-6, 16, 8, 11, '#8a5428', 2); for (let k = 0; k < 3; k++) p.line([-12, 10 + k * 5, -6, 13 + k * 5, 0, 10 + k * 5], '#5a3418', 1.6);
    p.oval(-6, 4, 7, 3, '#ffffff', 1.2);
  },
  v_owl(p) {          // 눈올빼미 (눈 숲, 영웅)
    glow(p.c, 0, 0, 36, '#bfe8ff', 0.35);
    p.oval(0, 6, 22, 26, '#f4f8ff', 2.6);
    for (const s of [-1, 1]) p.path(q => { q.moveTo(s * 18, -6); q.quadraticCurveTo(s * 32, 8, s * 20, 26); q.quadraticCurveTo(s * 16, 10, s * 18, -6); q.closePath(); }, '#e2ecf8', 2, [-32, -6, 64, 32]);
    for (const [x, y] of [[-8, 14], [6, 18], [-2, 24], [10, 8], [-12, 4]]) p.line([x - 2.4, y, x, y + 2.4, x + 2.4, y], '#7a8aa8', 1.6);
    for (const s of [-1, 1]) p.poly([s * 8, -16, s * 18, -30, s * 20, -14], '#f4f8ff', 2);
    for (const s of [-1, 1]) { p.circ(s * 8, -6, 8, '#ffffff', 2); p.circ(s * 8, -6, 5, '#ffcf33', 0); p.circ(s * 8, -6, 2.6, INK, 0); p.circ(s * 8 - 1.2, -7.4, 1, '#ffffff', 0); }
    p.poly([-3, 0, 3, 0, 0, 6], '#ffb02e', 1.4);
    for (const s of [-1, 1]) p.line([s * 6, 31, s * 6, 34, s * 3, 35], '#ffb02e', 2);
    flakeArt(p.c, 24, -24, 4.4, '#ffffff', 1.6);
  },
  v_icefish(p) {      // 얼음 물고기 (얼음 호수)
    p.path(q => { q.moveTo(-24, 0); q.quadraticCurveTo(-4, -22, 18, -4); q.quadraticCurveTo(-4, 20, -24, 0); q.closePath(); }, '#8fe6ff', 2.6, [-24, -16, 42, 32]);
    p.path(q => { q.moveTo(16, -4); q.lineTo(32, -16); q.lineTo(28, -2); q.lineTo(32, 12); q.closePath(); }, '#5ac8f0', 2.2, [16, -16, 16, 28]);
    p.flat(q => { q.moveTo(-14, -6); q.lineTo(-4, -12); q.lineTo(-2, -2); q.closePath(); }, '#e6fbff');
    p.path(q => { q.moveTo(-6, -12); q.quadraticCurveTo(0, -22, 8, -10); q.closePath(); }, '#5ac8f0', 1.8, [-6, -22, 14, 12]);
    p.eyes(-12, -2, 4, 2); p.smile(-15, 5, 2);
    for (const [x, y, r] of [[-30, -18, 3], [-34, -26, 2.2], [-26, -30, 1.6]]) p.circ(x, y, r, '#e6fbff88', 1.2);
    flakeArt(p.c, 6, 14, 3.4, '#ffffff', 1.4);
  },
  v_seal(p) {         // 아기 물범 (얼음 호수)
    p.path(q => { q.moveTo(-26, 22); q.quadraticCurveTo(-30, -6, -6, -16); q.quadraticCurveTo(20, -22, 24, 4); q.quadraticCurveTo(26, 24, 4, 26); q.closePath(); }, '#eef4fb', 2.6, [-30, -22, 56, 48]);
    p.path(q => { q.moveTo(20, 18); q.lineTo(34, 12); q.lineTo(32, 26); q.closePath(); }, '#d8e2ee', 2, [20, 12, 14, 14]);
    for (const s of [-1, 1]) p.oval(-2 + s * 14, 22, 7, 3.4, '#d8e2ee', 1.6, s * 0.4);
    p.eyes(-4, -4, 7, 3); p.oval(-4, 4, 4, 2.6, '#3a3a4a', 1);
    for (const s of [-1, 1]) { p.line([-4 + s * 4, 6, -4 + s * 14, 4], INK, 1.2); p.line([-4 + s * 4, 8, -4 + s * 13, 10], INK, 1.2); }
    p.blush(-4, 6, 12, 2.4);
    p.rect(-18, -18, 26, 6, '#2f9a58', 3, 1.6); p.circ(8, -16, 3, '#e8283a', 1);
  },
  v_polar(p) {        // 스케이트 북극곰 (얼음 호수, 영웅)
    for (const s of [-1, 1]) { p.rect(s * 9 - 6, 18, 12, 10, '#ffffff', 3, 2); p.rect(s * 9 - 8, 27, 16, 3, '#c8c8d8', 1, 1.2); p.line([s * 9 - 10, 32, s * 9 + 8, 32, s * 9 + 10, 29], '#8a9ab8', 2); }
    p.oval(0, 6, 20, 18, '#f8f8ff', 2.6);
    p.rect(-18, -4, 36, 8, '#4a7ae8', 4, 2); p.rect(8, 0, 7, 16, '#4a7ae8', 2, 1.6); for (const x of [-12, -4, 4]) p.line([x, -4, x, 4], '#ffffff', 1.6);
    for (const s of [-1, 1]) p.oval(s * 22, 6, 6, 10, '#f8f8ff', 2, s * 0.8);
    p.circ(0, -16, 15, '#f8f8ff', 2.6); for (const s of [-1, 1]) p.circ(s * 12, -27, 5, '#f8f8ff', 2);
    p.oval(0, -10, 7, 5, '#ffffff', 1.6); p.oval(0, -12, 3, 2, INK, 0);
    p.eyes(0, -19, 5, 2.2); p.blush(0, -12, 12, 2.2);
    p.path(q => { q.moveTo(-14, -26); q.quadraticCurveTo(0, -40, 14, -26); q.closePath(); }, '#4a7ae8', 2, [-14, -40, 28, 14]); p.circ(0, -38, 3.6, '#ffffff', 1.4);
  },
  v_train(p) {        // 장난감 기차 (장난감 공장)
    p.rect(-26, -10, 22, 26, '#d42a3c', 4, 2.4); p.rect(-22, -6, 14, 10, '#ffe9a0', 2, 1.6);
    p.rect(-4, -2, 30, 18, '#2f9a58', 4, 2.4); p.rect(14, -18, 8, 16, '#2a2a3a', 2, 2); p.rect(12, -20, 12, 4, '#ffd23f', 1, 1.4);
    for (let k = 0; k < 3; k++) p.circ(18 + k * 4, -26 - k * 7, 3 + k * 1.4, '#ffffffcc', 1);
    for (const x of [-18, -4, 12, 22]) { p.circ(x, 20, 6, '#2a2a3a', 2); p.circ(x, 20, 2, '#ffd23f', 0); }
    p.poly([26, 8, 32, 16, 26, 16], '#ffd23f', 1.4);
    p.eyes(8, 6, 4, 2); p.smile(8, 11, 2.4);
  },
  v_jackbox(p) {      // 깜짝 상자 (장난감 공장, 영웅)
    p.rect(-20, 6, 40, 26, '#7a4ae8', 3, 2.6); p.line([-20, 19, 20, 19], '#ffd23f', 3); p.line([0, 6, 0, 32], '#ffd23f', 3);
    p.rect(-22, 2, 44, 6, '#9a6aff', 2, 2); p.rect(18, 14, 8, 4, '#c8c8d8', 1, 1.2); p.circ(28, 16, 3, '#ffd23f', 1.2);
    p.path(q => { q.moveTo(-22, 2); q.lineTo(-34, -14); q.lineTo(-30, -18); q.lineTo(-18, 0); q.closePath(); }, '#9a6aff', 2, [-34, -18, 16, 20]);
    for (let k = 0; k < 4; k++) p.oval(k % 2 ? 3 : -3, 0 - k * 6, 8, 3, '#c8c8d8', 1.6);
    p.circ(0, -30, 13, '#ffd8c0', 2.4);
    p.path(q => { q.moveTo(-13, -34); q.lineTo(-22, -48); q.lineTo(-6, -40); q.lineTo(0, -54); q.lineTo(6, -40); q.lineTo(22, -48); q.lineTo(13, -34); q.closePath(); }, '#e8283a', 2, [-22, -54, 44, 20]);
    for (const x of [-22, 0, 22]) p.circ(x, x ? -48 : -54, 2.6, '#ffd23f', 1);
    p.circ(0, -27, 3.4, '#e8283a', 1.2); p.eyes(0, -33, 4.4, 2); p.grin(0, -23, 4);
  },
  v_lantern(p) {      // 별 랜턴 (오로라 언덕)
    glow(p.c, 0, 2, 34, '#ffe9a0', 0.55);
    p.line([0, -38, 0, -28], '#2a2a3a', 2.4); arc(p, 0, -36, 5, Math.PI, TAU, '#2a2a3a', 2.4);
    p.rect(-14, -28, 28, 6, '#2a4a8a', 2, 2); p.rect(-12, 22, 24, 6, '#2a4a8a', 2, 2);
    p.rect(-12, -22, 24, 44, '#fff6c0', 4, 2.4);
    for (const x of [-12, 12]) p.line([x, -22, x, 22], '#2a4a8a', 3);
    const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.4 : 10, a = -Math.PI / 2 + i * Math.PI / 5; pts.push(Math.cos(a) * r, Math.sin(a) * r - 4); }
    p.poly(pts, '#ffd23f', 1.6);
    p.eyes(0, 8, 3.6, 1.8); p.smile(0, 13, 2);
    star(p.c, -22, -18, 3, '#ffffff'); star(p.c, 22, 14, 3, '#fff6c0');
  },
  v_golem(p) {        // 얼음 수정 골렘 (오로라 언덕, 영웅)
    glow(p.c, 0, 0, 40, '#9ff0ff', 0.4);
    for (const s of [-1, 1]) { p.poly([s * 10, 14, s * 20, 14, s * 18, 32, s * 8, 32], '#7ad8f0', 2.2); p.poly([s * 18, -12, s * 32, -4, s * 30, 18, s * 20, 10], '#8fe6ff', 2.2); }
    p.poly([-18, -16, 0, -22, 18, -16, 20, 14, 0, 20, -20, 14], '#a8f0ff', 2.6);
    p.flat(q => { q.moveTo(-12, -14); q.lineTo(-2, -18); q.lineTo(-8, 6); q.closePath(); }, '#e6fbff');
    p.poly([-12, -18, -8, -34, -2, -22, 4, -38, 8, -22, 14, -30, 12, -16], '#c8f6ff', 2);
    for (const s of [-1, 1]) { p.circ(s * 7, -4, 3.4, '#48d8ff', 0); glow(p.c, s * 7, -4, 7, '#48ffd2', 0.7); }
    p.line([-5, 6, 0, 8, 5, 6], INK, 2);
    star(p.c, 26, -26, 3.4, '#ffffff');
  },
  v_aurorafox(p) {    // 오로라 여우 (오로라 언덕, 비밀 - 마을 최고)
    glow(p.c, 0, 0, 48, '#c58bff', 0.4); glow(p.c, 0, 0, 34, '#7dff9a', 0.35);
    ['#7dff9a', '#48d8ff', '#c58bff', '#ff8ad8'].forEach((col, k) => p.alpha(0.75, () => p.path(q => { q.moveTo(10, 16); q.bezierCurveTo(30, 14 - k * 4, 40, -8 - k * 6, 26 + k * 2, -30 - k * 3); q.bezierCurveTo(30, -10 - k * 4, 24, 6, 6, 8); q.closePath(); }, col, 1.6, [6, -40, 36, 58])));
    p.oval(-2, 14, 15, 14, '#eef4ff', 2.4);
    p.path(q => { q.moveTo(-18, -8); q.lineTo(-20, -32); q.lineTo(-6, -18); q.lineTo(6, -18); q.lineTo(16, -32); q.lineTo(14, -8); q.quadraticCurveTo(10, 8, -2, 10); q.quadraticCurveTo(-14, 8, -18, -8); q.closePath(); }, '#eef4ff', 2.6, [-20, -32, 36, 42]);
    for (const s of [-1, 1]) p.poly([-2 + s * 14, -24, -2 + s * 16, -30, -2 + s * 10, -21], '#c58bff', 0);
    p.eyes(-2, -8, 5, 2.4); p.circ(-2, 0, 2.4, INK, 0); p.blush(-2, -1, 12, 2);
    const pts = []; for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.4 : 6, a = -Math.PI / 2 + i * Math.PI / 4; pts.push(-2 + Math.cos(a) * r, -26 + Math.sin(a) * r); }
    p.poly(pts, '#fff6c0', 1.2);
    star(p.c, -28, -24, 4, '#ffffff'); star(p.c, -26, 20, 3, '#9ff0ff'); star(p.c, 32, 22, 3.4, '#fff6c0');
  },
};
Object.assign(ITEM_ART, VILLAGE_ART);
Object.assign(ITEM_MOTION, { v_snowball: 'hop', v_candle: 'breathe', v_cocoa: 'wobble', v_penguin: 'hop', v_wreathcat: 'breathe', v_fawn: 'hop', v_soldier: 'wobble', v_aurora: 'hover', v_santabot: 'hover', v_northstar: 'hover',
  v_squirrel: 'hop', v_owl: 'breathe', v_icefish: 'wobble', v_seal: 'breathe', v_polar: 'wobble', v_train: 'wobble', v_jackbox: 'hop', v_lantern: 'hover', v_golem: 'breathe', v_aurorafox: 'hover' });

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

// ---- 마을 바깥 지형 바닥 4종 (꾸밈만, 이동 효과 없음) ----
const snowDots = (c, rnd, w, h, n = 50) => { c.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { c.globalAlpha = 0.55; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1.3 + rnd() * 2, 0, TAU); c.fill(); } c.globalAlpha = 1; };
const snowPine = (p, x, y, s) => p.move(x, y, () => {
  p.rect(-5, 20, 10, 12, '#6a4428', 2, 2);
  for (const [yy, ww] of [[24, 28], [6, 22], [-12, 16]]) { p.poly([-ww, yy, 0, yy - 24, ww, yy], '#2a7a50', 2.4); p.flat(q => { q.moveTo(-ww * 0.5, yy - 12); q.lineTo(0, yy - 24); q.lineTo(ww * 0.5, yy - 12); q.quadraticCurveTo(0, yy - 16, -ww * 0.5, yy - 12); }, '#ffffff'); }
}, 0, s);
// 오로라 언덕: 밤하늘 오로라 띠 + 눈 언덕 + 별
function villageAurora(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#141c48', '#26306a', '#c8d8f4'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) star(c, rnd() * w, rnd() * h * 0.5, 1.4 + rnd() * 2.4, i % 5 ? '#ffffff' : '#fff6c0');
  ['#7dff9a', '#48d8ff', '#c58bff'].forEach((col, k) => {
    c.save(); c.globalAlpha = 0.28; c.strokeStyle = col; c.lineWidth = 34 - k * 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, 90 + k * 30); c.bezierCurveTo(w * 0.3, 20 + k * 40, w * 0.6, 170 + k * 20, w + 20, 70 + k * 34); c.stroke(); c.restore();
  });
  for (const [x, y, rx, ry] of [[w * 0.2, h * 0.62, 210, 90], [w * 0.8, h * 0.68, 240, 100], [w * 0.5, h * 0.9, 340, 120]]) { c.fillStyle = '#eef6ff'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, TAU); c.lineTo(x + rx, h); c.lineTo(x - rx, h); c.fill(); c.lineWidth = 3; c.strokeStyle = '#c8dcf4'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, TAU); c.stroke(); }
  c.fillStyle = '#eef6ff'; c.fillRect(0, h * 0.85, w, h * 0.15);
  for (const [x, y, s] of [[60, h * 0.55, 0.8], [w - 70, h * 0.6, 0.9], [w * 0.36, h * 0.5, 0.6]]) snowPine(p, x, y, s);
  // 눈사람 하나
  p.move(w * 0.72, h * 0.8, () => { p.circ(0, 10, 18, '#ffffff', 2.4); p.circ(0, -14, 12, '#ffffff', 2.4); p.eyes(0, -16, 3.6, 1.6); p.poly([0, -12, 9, -11, 0, -9], '#ff8a2e', 1); p.rect(-10, -6, 20, 4, '#4a7ae8', 2, 1.2); }, 0, 1);
  snowDots(c, rnd, w, h, 40);
}
// 얼음 호수: 가운데 큰 얼음판 + 금 + 갈대 + 눈 둑
function villageLake(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#eef6ff', '#e2eefc', '#d8e8fa'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) blot(c, rnd() * w, rnd() * h, 40 + rnd() * 60, i % 2 ? '#ffffff' : '#c8dcf4', 0.35);
  const g = c.createRadialGradient(w / 2, h * 0.5, 30, w / 2, h * 0.5, 260); g.addColorStop(0, '#d8f6ff'); g.addColorStop(1, '#8ad4f4');
  c.fillStyle = g; c.beginPath(); c.ellipse(w / 2, h * 0.52, 250, 210, 0, 0, TAU); c.fill();
  c.lineWidth = 10; c.strokeStyle = '#ffffff'; c.stroke();
  c.save(); c.beginPath(); c.ellipse(w / 2, h * 0.52, 246, 206, 0, 0, TAU); c.clip();
  c.strokeStyle = '#ffffffaa'; c.lineWidth = 2;
  for (let k = 0; k < 9; k++) { let x = w / 2 + (rnd() - 0.5) * 360, y = h * 0.52 + (rnd() - 0.5) * 300; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); }
  for (let k = 0; k < 7; k++) { c.globalAlpha = 0.35; c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); const x = w / 2 - 180 + k * 60; c.moveTo(x, h * 0.3); c.lineTo(x + 50, h * 0.3 - 30); c.stroke(); }
  c.globalAlpha = 1; c.restore();
  for (const [x, y] of [[40, h * 0.3], [w - 40, h * 0.7], [70, h * 0.82], [w - 60, h * 0.22]]) for (let k = 0; k < 4; k++) { p.line([x + k * 6 - 9, y + 10, x + k * 6 - 9 + (k - 1.5) * 3, y - 22 - (k % 2) * 6], '#8a7a4a', 2.4); p.oval(x + k * 6 - 9 + (k - 1.5) * 3, y - 24 - (k % 2) * 6, 2.6, 6, '#6a4a2a', 1); }
  for (const [x, y, s] of [[60, 110, 0.7], [w - 70, h - 80, 0.8]]) snowPine(p, x, y, s);
  snowDots(c, rnd, w, h, 40);
}
// 장난감 공장: 벽돌길 + 컨베이어 + 선물 상자 더미 + 굴뚝
function villageToys(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#f4ece4', '#ecdcd0', '#e4d0c4'); c.fillRect(0, 0, w, h);
  c.fillStyle = '#c8705a'; c.fillRect(0, h * 0.46, w, 90);
  c.strokeStyle = '#a8584a'; c.lineWidth = 2;
  for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) c.strokeRect(k * 48 - (r % 2) * 24, h * 0.46 + r * 22.5, 48, 22.5);
  // 컨베이어
  for (const y of [h * 0.22, h * 0.78]) {
    p.rect(30, y - 14, w - 60, 28, '#4a4a5a', 12, 2.4); for (let k = 0; k < 13; k++) p.circ(46 + k * ((w - 92) / 12), y, 7, '#8a8a9a', 1.6);
    for (let k = 0; k < 5; k++) { const x = 70 + k * 110, col = ['#e8283a', '#2f9a58', '#4a7ae8', '#ffd23f', '#9a6aff'][k]; p.rect(x - 14, y - 40, 28, 26, col, 3, 2); p.line([x, y - 40, x, y - 14], '#ffffff', 3); p.line([x - 14, y - 27, x + 14, y - 27], '#ffffff', 3); }
  }
  // 선물 더미 + 굴뚝
  for (const [x, y, col, s] of [[70, h * 0.62, '#e8283a', 30], [104, h * 0.66, '#2f9a58', 24], [86, h * 0.56, '#ffd23f', 20], [w - 80, h * 0.36, '#4a7ae8', 28], [w - 112, h * 0.38, '#e8283a', 20]]) { p.rect(x - s / 2, y - s / 2, s, s, col, 3, 2); p.line([x, y - s / 2, x, y + s / 2], '#ffffff', 2.6); p.line([x - s / 2, y, x + s / 2, y], '#ffffff', 2.6); }
  for (const x of [w * 0.4, w * 0.62]) { p.rect(x - 14, 20, 28, 60, '#8a4a3a', 2, 2.2); p.rect(x - 18, 16, 36, 10, '#6a3a2a', 2, 2); for (let k = 0; k < 3; k++) { c.globalAlpha = 0.6; p.circ(x + k * 8, 4 - k * 12, 8 + k * 3, '#ffffff', 0); c.globalAlpha = 1; } }
  snowDots(c, rnd, w, h, 30);
}
// 눈 숲: 눈 쌓인 전나무 숲 + 발자국 + 통나무
function villageForest(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#eef6f2', '#e2f0ea', '#d8ebe2'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) blot(c, rnd() * w, rnd() * h, 40 + rnd() * 60, i % 2 ? '#ffffff' : '#c8e4d8', 0.35);
  let fx = w * 0.3, fy = 30; for (let k = 0; k < 16; k++) { fx += (rnd() - 0.4) * 30; fy += 36; p.oval(fx + (k % 2 ? 9 : -9), fy, 4, 6, '#b8d0c8', 0); }
  for (const [x, y, s] of [[50, 90, 1], [w - 50, 120, 1.1], [40, h * 0.45, 0.9], [w - 40, h * 0.5, 1], [70, h - 120, 1.1], [w - 80, h - 90, 0.9], [w * 0.35, 70, 0.7], [w * 0.7, h - 40, 0.7]]) snowPine(p, x, y, s);
  p.rect(w * 0.55, h * 0.4, 70, 18, '#8a5a30', 9, 2.2); p.circ(w * 0.55 + 62, h * 0.4 + 9, 8, '#c8945a', 1.6); p.rect(w * 0.55 + 4, h * 0.4 - 6, 56, 8, '#ffffff', 4, 0);
  for (const [x, y] of [[w * 0.25, h * 0.7], [w * 0.75, h * 0.28]]) { p.oval(x, y, 20, 10, '#8a8a9a', 2); p.oval(x - 2, y - 6, 16, 6, '#ffffff', 0); }
  snowDots(c, rnd, w, h, 50);
}
