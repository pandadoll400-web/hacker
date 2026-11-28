'use strict';
// 업데이트 1 그림: 로얄 퓨즈 캐릭터 4종, 트리오 재료 5종, 트리오 결과 3종, 로얄 퓨즈 건물, 트리오 머신 건물

const U1_ART = {
  // ---------- 로얄 퓨즈 ----------
  divinecrown(p) {
    for (const s of [-1, 1]) { p.rect(s * 9 - 5, 14, 10, 15, '#e0a020', 3); p.rect(s * 9 - 7, 25, 14, 7, '#7a3ad0', 3, 2); }
    p.poly([-27, 18, -29, -20, -15, -5, 0, -31, 15, -5, 29, -20, 27, 18], '#ffd23f', 2.6);
    p.rect(-28, 10, 56, 11, '#f0a020', 4, 2.4);
    for (const [x, y, c] of [[-29, -21, '#ff5a6a'], [0, -32, '#48d8ff'], [29, -21, '#6fe08a']]) { p.circ(x, y, 5, c, 2); p.gloss(x - 1.6, y - 1.8, 1.8, 1.1); }
    for (const x of [-17, -6, 6, 17]) p.circ(x, 15.5, 2.6, x % 12 ? '#c58bff' : '#ff5a6a', 1.2);
    p.eyes(0, -1, 8, 3.2); p.smile(0, 4, 4.4); p.blush(0, 5, 14, 2.8); p.gloss(-18, -6, 3, 7, 0.3, 0.55);
    star(p.c, 30, 0, 5, '#ffffff'); star(p.c, -31, 3, 4, '#fff6c0');
  },
  divinesword(p) {
    for (const s of [-1, 1]) { p.rect(s * 6 - 4, 22, 8, 9, '#5a4a8a', 3); p.rect(s * 6 - 6, 28, 12, 5, '#7a3ad0', 2.5, 2); }
    p.rect(-4, 10, 8, 14, '#7a4a2a', 3, 2.2); for (const y of [13, 17, 21]) p.line([-3, y, 3, y - 1], '#c08a58', 1.4);
    p.path(c => { c.moveTo(-11, 10); c.lineTo(-11, -22); c.lineTo(0, -36); c.lineTo(11, -22); c.lineTo(11, 10); c.closePath(); }, '#dfe8ff', 2.6, [-11, -36, 22, 46]);
    p.path(c => { c.moveTo(0, -33); c.lineTo(8, -22); c.lineTo(8, 8); c.lineTo(0, 8); c.closePath(); }, '#b8c6ee', 0, [0, -33, 8, 41]);
    p.line([0, -30, 0, 7], '#ffffff', 1.6);
    p.rect(-24, 6, 48, 8, '#ffcf33', 4, 2.4); p.circ(-24, 10, 4.4, '#ff5a6a', 1.8); p.circ(24, 10, 4.4, '#ff5a6a', 1.8); p.circ(0, 10, 4.6, '#48d8ff', 1.8);
    p.eyes(0, -10, 5, 2.6); p.smile(0, -5, 3); p.blush(0, -4, 8, 2);
    star(p.c, -18, -24, 5.4, '#ffffff'); star(p.c, 18, -14, 4, '#fff6c0');
  },
  lafuse(p) { p.move(0, 5, () => U1_ART.lafuse0(p), 0, 0.86); },
  lafuse0(p) {
    // 횃불
    p.tube([16, -8, 23, -26], '#7a5238', 4); p.path(c => { c.moveTo(18, -27); c.lineTo(28, -27); c.lineTo(26, -21); c.lineTo(20, -21); c.closePath(); }, '#c8a23a', 2, [18, -27, 10, 6]);
    flameArt(p, 23, -27, 9, 0.8);
    for (const s of [-1, 1]) { p.rect(s * 8 - 5, 18, 10, 12, '#3a8a6a', 3); p.rect(s * 8 - 7, 27, 14, 6, '#ffcf33', 2.5, 2); }
    p.tube([-18, 4, -26, 14], '#4fc89a', 7); p.circ(-26, 16, 4.4, '#ffd9b5', 1.8);
    p.rect(-20, -10, 40, 32, '#4fc89a', 7, 2.6); p.line([-14, 6, 14, 6], '#2f8a6a', 2); p.poly([-5, -10, 5, -10, 0, 0], '#2f8a6a', 1.6);
    p.tube([16, 0, 18, -10], '#4fc89a', 7); p.circ(18, -10, 4.4, '#ffd9b5', 1.8);
    p.rect(-15, -30, 30, 22, '#ffd9b5', 8, 2.4);
    p.poly([-17, -27, -15, -41, -8, -33, 0, -44, 8, -33, 15, -41, 17, -27], '#ffd23f', 2.2); p.rect(-17, -30, 34, 5, '#f0a020', 2, 1.8);
    for (const x of [-10, 0, 10]) p.circ(x, -27.5, 1.6, '#ff5a6a', 0);
    for (const s of [-1, 1]) p.line([s * 9 - 3, -19, s * 9 + 3, -19], INK, 2.4);
    p.smile(0, -15, 3); p.blush(0, -14, 10, 2); p.gloss(-10, -26, 3, 1.4);
    p.rect(-11, -2, 22, 9, '#2a5a4a', 2, 1.4); p.text('LA FUSE', 0, 2.6, 4.6, '#ffe14a');
  },
  sun(p) {
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r0 = 22, r1 = i % 2 ? 30 : 34; p.poly([Math.cos(a - 0.17) * r0, Math.sin(a - 0.17) * r0, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a + 0.17) * r0, Math.sin(a + 0.17) * r0], i % 2 ? '#ffb02e' : '#ff8a2e', 2); }
    p.circ(0, 0, 23, '#ffd23f', 2.6); p.circ(0, 0, 17, '#ffe47a', 0);
    p.eyes(0, -3, 8, 3.2); p.grin(0, 5, 6); p.blush(0, 5, 14, 3.2); p.gloss(-10, -12, 6, 3);
  },
  // ---------- 트리오 재료 ----------
  soccerball(p) {
    p.circ(0, 0, 27, '#ffffff', 2.6);
    const hex = (x, y, r) => { const pts = []; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } p.poly(pts, '#2a2a3a', 1.4); };
    p.clip(c => c.arc(0, 0, 27, 0, TAU), () => { hex(0, -3, 9); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; hex(Math.cos(a) * 24, -3 + Math.sin(a) * 24, 8); p.line([Math.cos(a) * 8.5, -3 + Math.sin(a) * 8.5, Math.cos(a) * 17, -3 + Math.sin(a) * 17], '#8a8aa0', 1.6); } });
    p.circ(0, 0, 27, null, 2.6);
    p.c.globalAlpha = 0.95; p.oval(0, 11, 12, 7, '#ffffff', 0); p.c.globalAlpha = 1;
    p.eyes(0, 9, 6, 2.4); p.smile(0, 13, 2.8); p.blush(0, 14, 11, 2); p.gloss(-12, -15, 6, 3);
  },
  tennisball(p) {
    p.circ(0, 0, 26, '#d8f04a', 2.6);
    p.clip(c => c.arc(0, 0, 26, 0, TAU), () => { arc(p, -34, 0, 24, -1.2, 1.2, "#ffffff", 5); arc(p, 34, 0, 24, Math.PI - 1.2, Math.PI + 1.2, "#ffffff", 5); });
    p.circ(0, 0, 26, null, 2.6);
    p.eyes(0, -2, 7, 3); p.grin(0, 5, 5); p.blush(0, 6, 12, 2.6); p.gloss(-11, -14, 6, 3);
  },
  glasses(p) {
    for (const s of [-1, 1]) { p.line([s * 4, 6, s * 7, 28], '#4a3a6a', 3); p.oval(s * 8, 30, 5, 2.6, '#4a3a6a', 1.6); }
    p.rect(-6, -2, 12, 12, '#6a5ab8', 4, 2.2);
    p.line([-26, -12, -32, -6], '#2a2440', 3); p.line([26, -12, 32, -6], '#2a2440', 3); p.line([-6, -14, 6, -14], '#2a2440', 3);
    for (const s of [-1, 1]) { p.circ(s * 16, -14, 12, '#2a2440', 0); p.circ(s * 16, -14, 9.6, '#c8f0ff', 0); p.eye(s * 16, -13, 5.4, -s * 0.6, '#ffffff'); p.gloss(s * 16 - 4, -19, 3, 1.6); }
    p.smile(0, 3, 3);
  },
  planetring(p) {
    p.c.save(); p.c.rotate(-0.3); p.c.beginPath(); p.c.ellipse(0, 0, 34, 10, 0, Math.PI, TAU); p.c.lineWidth = 7; p.c.strokeStyle = '#3a2a5a'; p.c.stroke(); p.c.lineWidth = 4; p.c.strokeStyle = '#ffc06a'; p.c.stroke(); p.c.restore();
    p.circ(0, 0, 20, '#c58bff', 2.6);
    p.clip(c => c.arc(0, 0, 20, 0, TAU), () => { p.oval(-6, -9, 12, 3, '#e0c0ff', 0, -0.3); p.oval(4, 8, 14, 3, '#9a5ae0', 0, -0.3); });
    p.c.save(); p.c.rotate(-0.3); p.c.beginPath(); p.c.ellipse(0, 0, 34, 10, 0, 0, Math.PI); p.c.lineWidth = 7; p.c.strokeStyle = '#3a2a5a'; p.c.stroke(); p.c.lineWidth = 4; p.c.strokeStyle = '#ffc06a'; p.c.stroke(); p.c.restore();
    p.eyes(0, -3, 6.4, 2.6); p.smile(0, 1, 3); p.blush(0, 2, 11, 2); p.gloss(-9, -11, 4, 2);
  },
  planetsmile(p) {
    p.circ(0, 0, 25, '#4f9ff0', 2.6);
    p.clip(c => c.arc(0, 0, 25, 0, TAU), () => { p.path(c => { c.moveTo(-26, -6); c.quadraticCurveTo(-14, -16, -6, -10); c.quadraticCurveTo(-2, -2, -12, 4); c.quadraticCurveTo(-20, 10, -26, 6); c.closePath(); }, '#5fd06e', 1.8, [-26, -16, 22, 26]); p.path(c => { c.moveTo(10, 10); c.quadraticCurveTo(20, 4, 26, 12); c.lineTo(26, 26); c.quadraticCurveTo(14, 24, 10, 10); c.closePath(); }, '#5fd06e', 1.8, [10, 4, 16, 22]); p.oval(8, -18, 9, 3, '#ffffff', 0); });
    p.circ(0, 0, 25, null, 2.6);
    p.eyes(0, 0, 8, 3.2); p.grin(0, 8, 5); p.blush(0, 8, 14, 2.6); p.gloss(-11, -14, 6, 3);
  },
};
// 트리오 결과: 재료 3개를 한 그림에 모음
const trio = (ids, xs) => p => ids.forEach((id, k) => p.move(xs[k][0], xs[k][1], () => (U1_ART[id] || ITEM_ART[id])(p), xs[k][3] || 0, xs[k][2]));
Object.assign(U1_ART, {
  balltrio: trio(['lanball', 'f_shuttle', 'holedonut'], [[-19, 10, 0.54], [0, -9, 0.6], [19, 10, 0.54]]),
  studytrio: trio(['glasses', 'f_pencil', 'f_eraser'], [[-19, 6, 0.6], [1, -4, 0.66, -0.4], [20, 9, 0.56]]),
  planettrio: trio(['planetring', 'sun', 'planetsmile'], [[-20, 11, 0.5], [0, -6, 0.68], [20, 11, 0.5]]),
  royaltrio: trio(['divinesword', 'divinecrown', 'lafuse'], [[-21, 8, 0.52, -0.25], [0, -10, 0.62], [21, 9, 0.52]]),
  sporttrio: trio(['f_rope', 'f_racket', 'f_pingpong'], [[19, -8, 0.5], [-19, -4, 0.56, -0.3], [2, 15, 0.5]]),
});
// 녹차 트리오: 김 나는 녹차 찻잔, 웃는 찻잎, 키위 조각 (직접 디자인)
U1_ART.greentrio = p => {
  glow(p.c, 0, 4, 40, '#7dff6a', 0.35);
  // 찻잎 (뒤, 가운데)
  p.move(0, -14, () => {
    p.path(q => { q.moveTo(0, 18); q.bezierCurveTo(-20, 8, -16, -16, 0, -22); q.bezierCurveTo(16, -16, 20, 8, 0, 18); q.closePath(); }, '#5fcf4a', 2.4, [-20, -22, 40, 40]);
    p.line([0, 16, 0, -16], '#2f8a2a', 1.6); for (const s of [-1, 1]) p.line([0, -2, s * 9, -9], '#2f8a2a', 1.3);
    p.eyes(0, 0, 5, 2); p.smile(0, 5, 2.2); p.gloss(-6, -10, 3, 1.6);
  }, 0, 0.8);
  // 키위 조각 (오른쪽)
  p.move(18, 10, () => {
    p.circ(0, 0, 13, '#8a5a2a', 2.2); p.circ(0, 0, 10.5, '#9fdc4a', 0); p.circ(0, 0, 4, '#f4ffd0', 0);
    for (let k = 0; k < 10; k++) { const a = k * TAU / 10; p.circ(Math.cos(a) * 6.6, Math.sin(a) * 6.6, 0.9, '#1a1a10', 0); }
    p.eyes(0, -1, 3.6, 1.5); p.smile(0, 2.6, 1.6);
  });
  // 녹차 찻잔 (왼쪽 앞)
  p.move(-16, 12, () => {
    for (const s of [-4, 3]) p.tube([s, -16, s - 3, -22, s + 1, -27], '#ffffffaa', 2.4);
    p.path(q => { q.moveTo(-13, -10); q.lineTo(13, -10); q.quadraticCurveTo(12, 10, 0, 11); q.quadraticCurveTo(-12, 10, -13, -10); q.closePath(); }, '#f4fff0', 2.4, [-13, -10, 26, 21]);
    p.oval(0, -10, 13, 3.4, '#7fcf4a', 1.8);
    p.c.save(); p.c.beginPath(); p.c.arc(14, -2, 5, -1.2, 1.2); p.c.lineWidth = 2.6; p.c.strokeStyle = INK; p.c.stroke(); p.c.restore();
    p.eyes(0, -1, 4.4, 1.8); p.smile(0, 3.6, 2); p.blush(0, 3, 7, 1.8);
  });
};
Object.assign(ITEM_ART, U1_ART);


// ---------- 건물 (바닥 가운데가 0,0) ----------
function royalFuseArt(p) {
  // 옆 레버 기계
  p.rect(-118, -62, 52, 62, '#5a3a8a', 7, 2.8); p.rect(-112, -54, 40, 18, '#1a1038', 4, 2); for (let i = 0; i < 4; i++) p.rect(-108 + i * 9, -50, 6, 10, ['#ffd23f', '#ff5a6a', '#48ffd2', '#c58bff'][i], 1, 0);
  p.rect(-112, -28, 40, 8, '#3a2460', 3, 1.8); p.circ(-100, -12, 5, '#ffd23f', 1.8); p.circ(-84, -12, 5, '#ff5a6a', 1.8);
  p.tube([-104, -62, -104, -82], '#8a8aa0', 3); p.circ(-104, -86, 5, '#ff5a6a', 2);
  p.tube([-80, -60, -64, -96], '#c8c8d8', 5); p.circ(-62, -100, 8, '#ff3b5c', 2.4); p.gloss(-64, -103, 2.6, 1.6);
  // 본체
  p.rect(-62, -118, 160, 118, '#6a48b8', 10, 3);
  p.rect(-54, -96, 144, 12, '#ffcf33', 4, 2.4); for (let i = 0; i < 7; i++) p.circ(-44 + i * 21, -90, 3, i % 2 ? '#ff5a6a' : '#48d8ff', 1.4);
  // 셔터
  p.rect(-40, -78, 116, 78, '#cfd4e8', 5, 2.6); for (let y = -70; y < 0; y += 9) p.line([-36, y, 72, y], '#8a90b0', 2.2);
  p.rect(10, -14, 16, 6, '#5a5f78', 2, 1.6); p.gloss(-26, -72, 18, 2.4, 0, 0.5);
  // 왕관 지붕
  p.poly([-70, -114, -66, -176, -24, -134, 18, -196, 60, -134, 102, -176, 106, -114], '#ffd23f', 3);
  p.rect(-72, -124, 180, 16, '#f0a020', 5, 2.6);
  for (const [x, y, c] of [[-66, -178, '#ff5a6a'], [18, -198, '#48d8ff'], [102, -178, '#6fe08a']]) { p.circ(x, y, 9, c, 2.4); p.gloss(x - 3, y - 3, 3, 2); star(p.c, x + 10, y - 8, 5, '#ffffff'); }
  for (let i = 0; i < 6; i++) p.circ(-50 + i * 28, -116, 4, i % 2 ? '#c58bff' : '#ff5a6a', 1.6);
  p.circ(18, -150, 15, '#fff6d0', 2.4); p.text('R', 18, -149, 17, '#a86400');
  p.gloss(-40, -150, 4, 12, 0.5, 0.5);
}
function trioMachineArt(p) {
  // 투입구 3개
  [['#ff8a3a', 'ball'], ['#4f9ff0', 'study'], ['#c58bff', 'planet']].forEach(([col, kind], k) => {
    const x = (k - 1) * 62;
    p.tube([x, -120, x * 0.5, -96], '#8a8aa0', 8);
    p.path(c => { c.moveTo(x - 26, -168); c.lineTo(x + 26, -168); c.lineTo(x + 12, -124); c.lineTo(x - 12, -124); c.closePath(); }, col, 2.6, [x - 26, -168, 52, 44]);
    p.oval(x, -168, 26, 7, shade(col, -0.4), 2.2);
    p.circ(x, -146, 11, '#ffffff', 2);
    if (kind === 'ball') { p.circ(x, -146, 7, '#ffffff', 1.6); p.poly([x - 3, -149, x + 3, -149, x + 4, -144, x, -141, x - 4, -144], '#2a2a3a', 0); }
    if (kind === 'study') { p.rect(x - 7, -151, 14, 10, '#ffe47a', 1.5, 1.6); p.line([x, -151, x, -141], '#c8a23a', 1.4); }
    if (kind === 'planet') { p.circ(x, -146, 5, '#c58bff', 1.4); p.c.beginPath(); p.c.ellipse(x, -146, 9, 2.6, -0.3, 0, TAU); p.c.lineWidth = 1.6; p.c.strokeStyle = '#ffc06a'; p.c.stroke(); }
  });
  // 본체
  p.rect(-92, -100, 184, 100, '#2f6a8a', 12, 3);
  p.rect(-84, -92, 168, 16, '#1a3048', 5, 2); p.text('TRIO MACHINE', 0, -83.4, 11, '#ffe14a');
  for (const s of [-1, 1]) { p.circ(s * 62, -48, 20, '#c8d0e0', 2.6); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; p.rect(s * 62 + Math.cos(a) * 20 - 3, -48 + Math.sin(a) * 20 - 3, 6, 6, '#a8b0c4', 1, 1.4); } p.circ(s * 62, -48, 8, '#5a6478', 2); }
  p.rect(-34, -70, 68, 52, '#14202e', 8, 2.6); p.rect(-28, -64, 56, 40, '#48ffd2', 5, 0); p.c.globalAlpha = 0.25; for (let y = -62; y < -26; y += 5) p.line([-26, y, 26, y], '#0a3a32', 1.4); p.c.globalAlpha = 1;
  p.text("1+1+1", 0, -50, 11, '#0a3a32'); p.text("= 1", 0, -36, 11, '#0a3a32');
  p.rect(-48, -14, 96, 14, '#ffcf33', 4, 2.4); for (let i = 0; i < 6; i++) p.line([-40 + i * 16, -12, -46 + i * 16, -2], '#a86400', 2.6);
  p.gloss(-70, -88, 10, 3, 0, 0.4);
}
const BUILD_ART = { royalfuse: { draw: royalFuseArt, box: [-130, -210, 250, 220] }, triomachine: { draw: trioMachineArt, box: [-100, -180, 200, 190] } };
Object.assign(ITEM_MOTION, { divinecrown: "hop", divinesword: "hover", lafuse: "breathe", sun: "spin", soccerball: "hop", tennisball: "hop", glasses: "wobble", planetring: "hover", planetsmile: "hover", balltrio: "breathe", studytrio: "breathe", planettrio: "hover", royaltrio: "hover", sporttrio: "hop", greentrio: "breathe" });
