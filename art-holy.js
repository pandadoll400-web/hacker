'use strict';
// 홀리 퓨즈 (업데이트 2, 크리스마스): 관리자가 [홀리 퓨즈 공개]를 누르기 전에는 검정 실루엣만. 기획서는 업데이트 2 폴더
// 건물 + 결과 캐릭터 16종 + 홀리 퓨즈럭 아이콘

// 바닥 가운데가 0,0. 로얄 퓨즈와 같은 크기
function holyFuseArt(p) {
  const c = p.c;
  // 옆 선물 기계 + 캔디케인 레버
  p.rect(-120, -58, 56, 58, '#2f8a4a', 7, 2.8);
  p.rect(-120, -36, 56, 9, '#ffd23f', 0, 2); p.rect(-96, -58, 9, 58, '#ffd23f', 0, 2);
  p.poly([-104, -58, -92, -72, -88, -58], '#ffd23f', 2); p.poly([-84, -58, -74, -70, -72, -58], '#ffd23f', 2);
  c.save(); c.lineCap = 'round';
  c.beginPath(); c.moveTo(-70, -52); c.lineTo(-70, -108); c.arc(-82, -108, 12, 0, Math.PI, true);
  c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ffffff'; c.stroke();
  c.setLineDash([7, 7]); c.strokeStyle = '#e8283a'; c.stroke(); c.restore();
  // 본체 (빨강 + 흰 테두리)
  p.rect(-62, -118, 160, 118, '#d42a3c', 10, 3);
  p.rect(-62, -118, 160, 14, '#ffffff', 8, 2.4);
  for (let i = 0; i < 8; i++) p.oval(-52 + i * 20, -104, 9, 5, '#ffffff', 0);
  p.rect(-54, -96, 144, 12, '#ffcf33', 4, 2.4);
  for (let i = 0; i < 7; i++) p.circ(-44 + i * 21, -90, 3, ['#48ff8a', '#ff5a6a', '#48d8ff', '#ffe14a'][i % 4], 1.4);
  // 선물 포장 셔터
  p.rect(-40, -78, 116, 78, '#2f9a58', 5, 2.6);
  for (let y = -70; y < 0; y += 9) p.line([-36, y, 72, y], '#1f6e3c', 2);
  p.rect(10, -78, 16, 78, '#ffd23f', 0, 2.2); p.rect(-40, -46, 116, 12, '#ffd23f', 0, 2.2);
  p.path(q => { q.moveTo(18, -40); q.bezierCurveTo(-6, -64, -10, -30, 18, -40); q.moveTo(18, -40); q.bezierCurveTo(42, -64, 46, -30, 18, -40); }, '#ffcf33', 2.2, [-10, -64, 56, 34]);
  p.circ(18, -40, 5, '#f0a020', 2);
  p.gloss(-26, -72, 18, 2.4, 0, 0.5);
  // 눈 덮인 지붕
  p.poly([-74, -114, 18, -184, 110, -114], '#1f6e3c', 3);
  p.path(q => { q.moveTo(-6, -166); q.lineTo(18, -188); q.lineTo(42, -166); q.quadraticCurveTo(36, -158, 30, -166); q.quadraticCurveTo(24, -156, 18, -166); q.quadraticCurveTo(10, -156, 4, -166); q.quadraticCurveTo(-1, -158, -6, -166); q.closePath(); }, '#ffffff', 2.4, [-6, -188, 48, 32]);
  p.path(q => { q.moveTo(-80, -112); q.lineTo(-62, -126); q.lineTo(98, -126); q.lineTo(116, -112); q.quadraticCurveTo(106, -102, 98, -112); q.quadraticCurveTo(88, -100, 78, -112); q.quadraticCurveTo(66, -102, 56, -112); q.quadraticCurveTo(46, -100, 36, -112); q.quadraticCurveTo(26, -102, 18, -112); q.quadraticCurveTo(8, -100, 0, -112); q.quadraticCurveTo(-10, -102, -20, -112); q.quadraticCurveTo(-30, -100, -40, -112); q.quadraticCurveTo(-50, -102, -60, -112); q.quadraticCurveTo(-70, -102, -80, -112); q.closePath(); }, '#ffffff', 2.4, [-80, -126, 196, 26]);
  // 꼬마전구 줄
  c.save(); c.beginPath(); c.moveTo(-60, -126); c.quadraticCurveTo(-20, -112, 18, -132); c.quadraticCurveTo(56, -112, 96, -126); c.lineWidth = 1.6; c.strokeStyle = '#2a1a1a'; c.stroke(); c.restore();
  [[-50, -122], [-30, -118], [-10, -121], [8, -128], [28, -128], [46, -121], [66, -118], [86, -122]].forEach(([x, y], i) => p.oval(x, y + 4, 3, 4, ['#ff5a6a', '#ffe14a', '#48d8ff', '#48ff8a'][i % 4], 1.2));
  // 리스
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.oval(18 + Math.cos(a) * 13, -150 + Math.sin(a) * 13, 6, 4, '#2f9a58', 1.4, a + 1.6); }
  for (const a of [0.4, 2.1, 3.8, 5.3]) p.circ(18 + Math.cos(a) * 13, -150 + Math.sin(a) * 13, 2.6, '#e8283a', 1);
  p.poly([12, -138, 18, -142, 24, -138, 26, -130, 18, -136, 10, -130], '#e8283a', 1.8);
  // 꼭대기 별
  glow(c, 18, -198, 26, '#ffe14a', 0.6);
  p.poly([18, -214, 22.5, -203, 34, -202, 25, -195, 28, -184, 18, -190, 8, -184, 11, -195, 2, -202, 13.5, -203], '#ffd23f', 2.4);
  p.gloss(15, -204, 2.4, 1.4);
  star(c, -40, -150, 4, '#ffffff'); star(c, 82, -158, 3.4, '#ffffff'); star(c, 104, -60, 3, '#dff4ff');
}
BUILD_ART.holyfuse = { draw: holyFuseArt, box: [-130, -222, 250, 232] };

// 결과 캐릭터 16종 (재료 12 + 비밀 4)과 홀리 퓨즈럭 아이콘
const HOLY_ART = {
  // ---------- 일반 ----------
  h_ginger(p) {   // 진저쿠키
    const body = '#c8803a';
    p.path(q => { q.arc(0, -14, 13, 0, TAU); }, body, 2.6, [-13, -27, 26, 26]);
    p.path(q => { q.moveTo(-9, -4); q.lineTo(-26, 0); q.quadraticCurveTo(-30, 8, -22, 9); q.lineTo(-10, 6); q.lineTo(-14, 26); q.quadraticCurveTo(-12, 33, -4, 30); q.lineTo(0, 18); q.lineTo(4, 30); q.quadraticCurveTo(12, 33, 14, 26); q.lineTo(10, 6); q.lineTo(22, 9); q.quadraticCurveTo(30, 8, 26, 0); q.lineTo(9, -4); q.closePath(); }, body, 2.6, [-30, -4, 60, 37]);
    p.line([-24, 3, -18, 5], '#ffffff', 2.4); p.line([18, 5, 24, 3], '#ffffff', 2.4); p.line([-11, 26, -6, 26], '#ffffff', 2.4); p.line([6, 26, 11, 26], '#ffffff', 2.4);
    for (const y of [4, 12]) p.circ(0, y, 2.6, y < 8 ? '#e8283a' : '#2f9a58', 1.2);
    p.eyes(0, -16, 5, 2.2); p.smile(0, -11, 4); p.blush(0, -10, 8, 2);
  },
  h_pine(p) {     // 솔방울
    p.oval(0, 4, 18, 24, '#8a5a30', 2.6);
    for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const w = 18 - Math.abs(r - 2) * 3; if (Math.abs(i * 7) > w) continue; p.path(q => { q.moveTo(i * 7 - 5, -14 + r * 8); q.quadraticCurveTo(i * 7, -6 + r * 8, i * 7 + 5, -14 + r * 8); }, '#a8703a', 1.6, [-20, -20, 40, 50]); }
    p.oval(-6, -24, 9, 4, '#2f9a58', 1.8, -0.4); p.oval(6, -24, 9, 4, '#2f9a58', 1.8, 0.4); p.circ(0, -22, 3, '#e8283a', 1.4);
    p.eyes(0, 4, 6, 2.4); p.smile(0, 10, 3); p.gloss(-9, -6, 3, 6, 0.2);
  },
  h_bell(p) {     // 금종
    p.path(q => { q.moveTo(-18, 14); q.quadraticCurveTo(-16, -22, 0, -24); q.quadraticCurveTo(16, -22, 18, 14); q.quadraticCurveTo(22, 20, 0, 20); q.quadraticCurveTo(-22, 20, -18, 14); q.closePath(); }, '#ffcf33', 2.6, [-22, -24, 44, 44]);
    p.circ(0, 23, 5, '#f0a020', 2); p.rect(-20, 12, 40, 6, '#f0a020', 3, 2);
    p.oval(-8, -26, 9, 5, '#e8283a', 2, -0.3); p.oval(8, -26, 9, 5, '#e8283a', 2, 0.3); p.circ(0, -25, 3.4, '#c81e2e', 1.6);
    p.eyes(0, -4, 6, 2.6); p.smile(0, 3, 3.6); p.blush(0, 4, 10, 2.2); p.gloss(-9, -12, 3, 7, 0.3);
    star(p.c, 22, -18, 3.6, '#ffffff');
  },
  // ---------- 고급 ----------
  h_cane(p) {     // 캔디케인
    const c = p.c; c.save(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(6, 30); c.lineTo(6, -10); c.arc(-6, -10, 12, 0, Math.PI, true);
    c.lineWidth = 15; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#ffffff'; c.stroke();
    c.setLineDash([8, 8]); c.strokeStyle = '#e8283a'; c.stroke(); c.restore();
    p.oval(8, 4, 9, 5, '#2f9a58', 1.6, 0.5); p.circ(4, 2, 3, '#e8283a', 1.2);
    p.eyes(6, 14, 3.4, 1.8); p.smile(6, 19, 2.2); p.gloss(1, -18, 3, 1.6);
  },
  h_mitten(p) {   // 벙어리장갑
    p.path(q => { q.moveTo(-14, 18); q.lineTo(-16, -10); q.quadraticCurveTo(-16, -28, 0, -28); q.quadraticCurveTo(16, -28, 16, -8); q.lineTo(14, 18); q.closePath(); }, '#e8283a', 2.6, [-16, -28, 32, 46]);
    p.path(q => { q.moveTo(14, 0); q.quadraticCurveTo(30, -6, 26, 6); q.quadraticCurveTo(22, 14, 14, 12); q.closePath(); }, '#e8283a', 2.4, [14, -6, 16, 20]);
    p.rect(-17, 16, 33, 12, '#ffffff', 5, 2.2);
    for (let i = 0; i < 3; i++) star(p.c, -8 + i * 8, -14, 3, '#ffffff');
    p.eyes(0, -2, 5.5, 2.4); p.smile(0, 4, 3.4); p.blush(0, 5, 9, 2);
  },
  h_flake(p) {    // 눈송이
    glow(p.c, 0, 0, 34, '#9ff0ff', 0.4);
    for (let i = 0; i < 6; i++) p.move(0, 0, () => { p.line([0, 0, 0, -28], '#5ac8ff', 6.4); p.line([0, 0, 0, -28], '#e8faff', 3.4); p.line([-6, -20, 0, -14, 6, -20], '#e8faff', 2.6); }, i * TAU / 6);
    p.circ(0, 0, 11, '#dff6ff', 2.2); p.eyes(0, -1, 4.4, 1.9); p.smile(0, 4, 2.4); p.blush(0, 4, 7, 1.6);
  },
  // ---------- 희귀 ----------
  h_ornament(p) { // 오너먼트 볼
    p.line([0, -34, 0, -24], '#c8a040', 2); p.rect(-6, -26, 12, 7, '#ffcf33', 2, 2);
    p.circ(0, 2, 22, '#c81e8a', 2.6);
    p.clip(q => q.arc(0, 2, 21, 0, TAU), () => { p.flat(q => q.rect(-24, -6, 48, 6), '#ffcf33'); p.flat(q => q.rect(-24, 10, 48, 4), '#ffffffaa'); });
    p.eyes(0, -4, 7, 2.6); p.smile(0, 4, 3.6); p.blush(0, 5, 11, 2.2); p.gloss(-10, -8, 6, 3);
    star(p.c, 22, -18, 3.6, '#fff6c0');
  },
  h_gift(p) {     // 선물상자
    p.rect(-20, -6, 40, 32, '#2f9ad8', 4, 2.6); p.rect(-23, -14, 46, 11, '#3fb0f0', 3, 2.4);
    p.rect(-4, -14, 8, 40, '#ffd23f', 0, 2);
    p.path(q => { q.moveTo(0, -14); q.bezierCurveTo(-24, -34, -20, -8, 0, -14); q.moveTo(0, -14); q.bezierCurveTo(24, -34, 20, -8, 0, -14); }, '#ffcf33', 2.2, [-24, -34, 48, 26]);
    p.eyes(-10, 8, 3.4, 2); p.eyes(10, 8, 3.4, 2); p.grin(0, 14, 4);
  },
  h_snowman(p) {  // 눈사람
    p.circ(0, 14, 17, '#f4f8ff', 2.6); p.circ(0, -12, 13, '#f4f8ff', 2.6);
    p.rect(-11, -30, 22, 8, '#2a2a3a', 2, 2); p.rect(-7, -42, 14, 14, '#2a2a3a', 2, 2); p.rect(-7, -32, 14, 3, '#e8283a', 0, 0);
    p.rect(-13, -2, 26, 6, '#e8283a', 3, 2); p.rect(4, 0, 6, 14, '#e8283a', 2, 2);
    p.eyes(0, -14, 4.6, 2); p.poly([0, -10, 11, -8, 0, -6], '#ff8a2e', 1.4);
    for (const y of [10, 18]) p.circ(0, y, 2.2, '#2a2a3a', 0);
    p.line([-16, 10, -30, 0], '#8a5a30', 2.6); p.line([16, 10, 30, 0], '#8a5a30', 2.6);
  },
  // ---------- 영웅 ----------
  h_reindeer(p) { // 빨간코 순록
    for (const s of [-1, 1]) { p.line([s * 8, -20, s * 14, -36, s * 22, -40], '#8a5a30', 4); p.line([s * 13, -32, s * 20, -30], '#8a5a30', 3.4); }
    p.oval(0, 16, 15, 14, '#a8703a', 2.4);
    p.oval(0, -8, 15, 16, '#b87a40', 2.6); for (const s of [-1, 1]) p.oval(s * 15, -16, 6, 3.4, '#b87a40', 2, s * 0.5);
    p.oval(0, 0, 9, 7, '#e8c8a0', 1.8);
    glow(p.c, 0, -3, 12, '#ff3a4a', 0.6); p.circ(0, -3, 5, '#ff3a4a', 1.8); p.gloss(-2, -5, 1.6, 1);
    p.eyes(0, -12, 6, 2.4); p.smile(0, 4, 2.6);
    p.rect(-12, 6, 24, 5, '#2f9a58', 2, 1.6); p.circ(0, 12, 3.4, '#ffd23f', 1.4);
  },
  h_sled(p) {     // 썰매
    p.path(q => { q.moveTo(-30, 18); q.lineTo(26, 18); q.quadraticCurveTo(38, 18, 34, 8); }, null, 0); p.line([-30, 22, 26, 22, 34, 12, 30, 6], '#ffcf33', 3.4);
    p.line([-20, 14, -20, 22], '#ffcf33', 2.6); p.line([18, 14, 18, 22], '#ffcf33', 2.6);
    p.path(q => { q.moveTo(-28, 14); q.lineTo(24, 14); q.quadraticCurveTo(30, -4, 22, -8); q.lineTo(-20, -8); q.quadraticCurveTo(-32, -10, -28, 14); q.closePath(); }, '#d42a3c', 2.6, [-32, -10, 62, 24]);
    p.rect(-22, -12, 40, 6, '#ffcf33', 3, 2);
    p.rect(-14, -26, 14, 14, '#2f9a58', 2, 2); p.rect(0, -22, 12, 10, '#2f9ad8', 2, 2); p.line([-7, -26, -7, -12], '#ffd23f', 2); p.line([6, -22, 6, -12], '#ffd23f', 2);
    p.eyes(-2, 2, 6, 2.4); p.smile(-2, 7, 3);
  },
  h_tree(p) {     // 크리스마스 트리
    p.rect(-5, 22, 10, 10, '#8a5a30', 2, 2);
    for (const [y, w] of [[24, 26], [8, 21], [-8, 16]]) p.poly([-w, y, 0, y - 22, w, y], '#2f9a58', 2.6);
    for (const [x, y, col] of [[-12, 18, '#e8283a'], [10, 14, '#ffd23f'], [-6, 2, '#48d8ff'], [8, -2, '#e8283a'], [0, -14, '#ffd23f']]) p.circ(x, y, 3, col, 1.2);
    p.eyes(0, 8, 5, 2.2); p.smile(0, 13, 3);
    p.poly([0, -40, 3.5, -32, 12, -31, 5, -26, 7, -18, 0, -22, -7, -18, -5, -26, -12, -31, -3.5, -32], '#ffd23f', 2); glow(p.c, 0, -29, 14, '#ffe14a', 0.5);
  },
  // ---------- 비밀 ----------
  hs_wreath(p) {  // 홀리 리스
    glow(p.c, 0, 0, 38, '#7dff6a', 0.3);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; p.oval(Math.cos(a) * 22, Math.sin(a) * 22, 9, 5.5, i % 2 ? '#2f9a58' : '#237a44', 1.6, a + 1.6); }
    for (const a of [0.3, 1.5, 2.6, 3.7, 4.9]) p.circ(Math.cos(a) * 22, Math.sin(a) * 22, 3.6, '#e8283a', 1.4);
    p.circ(0, 0, 15, '#fff3d8', 1.6);
    p.poly([-12, 18, 0, 12, 12, 18, 14, 32, 0, 22, -14, 32], '#e8283a', 2); p.circ(0, 18, 4, '#c81e2e', 1.6);
    p.eyes(0, -4, 6, 2.6); p.smile(0, 3, 3.6); p.blush(0, 4, 10, 2.2);
    p.oval(0, -30, 12, 4, '#fff6c0', 2); star(p.c, 26, -26, 4, '#ffffff');
  },
  hs_star(p) {    // 홀리 스타
    glow(p.c, 0, 0, 44, '#ffe14a', 0.6);
    const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 30, a = -Math.PI / 2 + i * Math.PI / 5; pts.push(Math.cos(a) * r, Math.sin(a) * r + 2); }
    p.poly(pts, '#ffd23f', 2.8);
    p.oval(0, -32, 12, 4, '#fff6c0', 2);
    p.eyes(0, 0, 6, 2.6); p.smile(0, 7, 3.4); p.blush(0, 8, 10, 2.2); p.gloss(-8, -8, 4, 2);
    star(p.c, -28, -24, 4.4, '#ffffff'); star(p.c, 28, 22, 3.4, '#fff6c0');
  },
  hs_angel(p) {   // 홀리 엔젤
    glow(p.c, 0, -4, 42, '#fff6c0', 0.5);
    for (const s of [-1, 1]) p.path(q => { q.moveTo(s * 8, 0); q.quadraticCurveTo(s * 20, -30, s * 36, -22); q.quadraticCurveTo(s * 30, -12, s * 34, -4); q.quadraticCurveTo(s * 24, 0, s * 26, 10); q.quadraticCurveTo(s * 16, 10, s * 8, 14); q.closePath(); }, '#f4f6ff', 2.4, [-36, -30, 72, 44]);
    p.path(q => { q.moveTo(-8, 0); q.lineTo(-16, 30); q.lineTo(16, 30); q.lineTo(8, 0); q.closePath(); }, '#ffffff', 2.4, [-16, 0, 32, 30]);
    p.rect(-14, 24, 28, 5, '#ffd23f', 2, 1.6);
    p.circ(0, -10, 12, '#ffe0c8', 2.4);
    p.path(q => { q.arc(0, -12, 13, Math.PI, 0); q.quadraticCurveTo(14, -2, 10, -4); q.quadraticCurveTo(0, -18, -10, -4); q.quadraticCurveTo(-14, -2, -13, -12); }, '#ffd86a', 2, [-14, -25, 28, 23]);
    p.oval(0, -30, 12, 4, '#fff6c0', 2.2); p.eyes(0, -8, 4.6, 2); p.smile(0, -3, 2.6); p.blush(0, -3, 8, 1.8);
    p.rect(-4, 4, 8, 10, '#e8283a', 2, 1.4); star(p.c, 0, 9, 3, '#ffd23f');
  },
  hs_santa(p) { p.move(0, 4, () => HOLY_ART.hs_santa0(p), 0, 0.86); },
  hs_santa0(p) {   // 홀리 산타 (최고 3%)
    glow(p.c, 0, 0, 48, '#ff5a6a', 0.45); glow(p.c, 0, -36, 20, '#fff6c0', 0.6);
    p.oval(0, 16, 24, 20, '#d42a3c', 2.6);
    p.rect(-24, 12, 48, 8, '#2a1a1a', 3, 2); p.rect(-6, 10, 12, 12, '#ffd23f', 2, 2); p.rect(-3, 13, 6, 6, '#2a1a1a', 1, 0);
    p.rect(-3, -2, 6, 12, '#ffffff', 2, 0);
    for (const s of [-1, 1]) { p.oval(s * 24, 8, 7, 11, '#d42a3c', 2.2, s * -0.4); p.circ(s * 27, 18, 5.4, '#ffffff', 1.8); }
    p.path(q => { q.moveTo(-15, -10); q.quadraticCurveTo(-18, 14, 0, 18); q.quadraticCurveTo(18, 14, 15, -10); q.closePath(); }, '#f4f6ff', 2.4, [-18, -10, 36, 28]);
    p.circ(0, -14, 13, '#ffd8c0', 2.4);
    p.path(q => { q.moveTo(-8, -6); q.quadraticCurveTo(0, -1, 8, -6); q.quadraticCurveTo(4, 0, 0, -1); q.quadraticCurveTo(-4, 0, -8, -6); }, '#ffffff', 1.6, [-8, -6, 16, 6]);
    p.eyes(0, -16, 5, 2.2); p.circ(0, -11, 2.6, '#ff8a8a', 1); p.blush(0, -11, 9, 2);
    p.path(q => { q.moveTo(-15, -22); q.quadraticCurveTo(-4, -46, 14, -40); q.lineTo(20, -30); q.lineTo(15, -22); q.closePath(); }, '#d42a3c', 2.4, [-15, -46, 35, 24]);
    p.rect(-16, -26, 32, 7, '#ffffff', 3.4, 2); p.circ(21, -30, 5, '#ffffff', 1.8);
    p.oval(0, -44, 13, 4, '#fff6c0', 2.2);
    star(p.c, -32, -30, 4.4, '#ffffff'); star(p.c, 34, -8, 3.6, '#ffd23f'); star(p.c, -30, 28, 3, '#9ff0ff');
  },
};
// 홀리 퓨즈럭 아이콘 (지금 퓨즈럭 = 로얄 퓨즈 + 클로버): 작은 홀리 퓨즈 + 호랑가시 잎
function holyLuckArt(p) {
  p.move(-6, 31, () => holyFuseArt(p), 0, 0.28);
  p.move(18, 12, () => {
    for (let i = 0; i < 3; i++) p.move(0, 0, () => p.path(q => { q.moveTo(0, 0); q.quadraticCurveTo(-6, -8, -4, -16); q.lineTo(-1, -13); q.lineTo(0, -20); q.lineTo(1, -13); q.lineTo(4, -16); q.quadraticCurveTo(6, -8, 0, 0); q.closePath(); }, '#2f9a58', 2, [-6, -20, 12, 20]), i * TAU / 3 - 0.3);
    for (const [x, y] of [[-2, 2], [3, 1], [0, -3]]) p.circ(x, y, 3, '#e8283a', 1.4);
  }, 0.15, 0.95);
}
Object.assign(ITEM_ART, HOLY_ART);
Object.assign(ITEM_MOTION, { h_ginger: 'hop', h_pine: 'wobble', h_bell: 'wobble', h_cane: 'wobble', h_mitten: 'hop', h_flake: 'spin', h_ornament: 'hover', h_gift: 'hop', h_snowman: 'breathe', h_reindeer: 'hop', h_sled: 'hover', h_tree: 'breathe', hs_wreath: 'spin', hs_star: 'hover', hs_angel: 'hover', hs_santa: 'hover' });

// ---------- 산타 럭키블럭: 선물 포장 블럭 + 날개, 전용 캐릭터 5종 ----------
function santaBlockArt(p) {
  glow(p.c, 0, 2, 42, '#ff5a6a', 0.35);
  for (const s of [-1, 1]) p.move(s * 18, 0, () => {
    p.path(q => { q.moveTo(0, 8); q.quadraticCurveTo(s * 8, -20, s * 28, -24); q.quadraticCurveTo(s * 25, -16, s * 30, -13); q.quadraticCurveTo(s * 24, -7, s * 28, -3); q.quadraticCurveTo(s * 22, 2, s * 25, 7); q.quadraticCurveTo(s * 13, 10, 0, 12); q.closePath(); }, '#f4f6ff', 2.4, [s < 0 ? -30 : 0, -24, 30, 36]);
    p.line([s * 4, 3, s * 22, -16], '#b8c4ee', 1.6); p.line([s * 4, 8, s * 22, -4], '#b8c4ee', 1.6);
  });
  p.rect(-20, -16, 40, 38, '#d42a3c', 7, 2.6);
  p.rect(-4, -16, 8, 38, '#2f9a58', 0, 2); p.rect(-20, -1, 40, 8, '#2f9a58', 0, 2);
  p.path(q => { q.moveTo(0, -16); q.bezierCurveTo(-20, -34, -18, -10, 0, -16); q.moveTo(0, -16); q.bezierCurveTo(20, -34, 18, -10, 0, -16); }, '#ffd23f', 2.2, [-20, -34, 40, 24]);
  p.circ(0, -16, 4, '#f0a020', 1.6);
  p.c.save(); p.c.font = '900 17px "Arial Black", Arial, sans-serif'; p.c.textAlign = 'center'; p.c.textBaseline = 'middle'; p.c.lineJoin = 'round'; p.c.lineWidth = 4; p.c.strokeStyle = '#3a1c08'; p.c.strokeText('?', -11, 12); p.c.fillStyle = '#ffd23f'; p.c.fillText('?', -11, 12); p.c.restore();
  p.oval(0, -20, 18, 4, '#ffffff', 0); p.gloss(-12, -10, 4, 2);
  star(p.c, 27, -24, 4.4, '#ffffff'); star(p.c, -28, 20, 3.4, '#ffd0d8'); star(p.c, 22, 24, 3, '#dff4ff');
}
const SANTA_BLOCK_ART = {
  sb_cookie(p) {   // 쿠키 상자: 파란 틴 상자 + 쿠키
    p.oval(0, 14, 24, 9, '#2a5ab8', 2.4); p.rect(-24, -4, 48, 18, '#3a6ad8', 3, 2.4); p.oval(0, -4, 24, 9, '#5a8af0', 2.4);
    for (const [x, y] of [[-10, -8], [4, -10], [12, -4]]) { p.circ(x, y, 7, '#e0a050', 2); for (const k of [0, 1, 2]) p.circ(x - 2 + k * 2, y - 1 + (k % 2) * 3, 1.2, '#5a3018', 0); }
    p.flat(q => q.rect(-24, 4, 48, 3), '#ffffff99');
    p.eyes(0, 6, 7, 2.4); p.smile(0, 11, 3); p.blush(0, 11, 12, 2);
  },
  sb_elf(p) {      // 꼬마 요정: 초록 모자 + 뾰족 귀
    p.oval(0, 20, 14, 12, '#2f9a58', 2.4); p.rect(-14, 16, 28, 4, '#ffd23f', 1, 1.4);
    for (const s of [-1, 1]) p.poly([s * 12, -6, s * 24, -12, s * 14, 2], '#ffd8c0', 2);
    p.circ(0, -2, 14, '#ffd8c0', 2.4);
    p.path(q => { q.moveTo(-15, -8); q.quadraticCurveTo(-4, -40, 18, -34); q.lineTo(15, -8); q.closePath(); }, '#2f9a58', 2.4, [-15, -40, 33, 32]);
    p.rect(-16, -12, 32, 6, '#e8283a', 3, 1.8); p.circ(19, -34, 4, '#ffd23f', 1.6);
    p.eyes(0, -1, 5, 2.4); p.smile(0, 5, 3); p.blush(0, 5, 9, 2);
  },
  sb_stocking(p) { // 선물 양말: 빨간 양말에서 선물이 빼꼼
    p.rect(-6, -30, 12, 12, '#2f9ad8', 2, 2); p.line([0, -30, 0, -18], '#ffd23f', 2); p.rect(4, -26, 10, 9, '#ffd23f', 2, 1.8);
    p.path(q => { q.moveTo(-12, -16); q.lineTo(12, -16); q.lineTo(12, 10); q.quadraticCurveTo(28, 10, 26, 22); q.quadraticCurveTo(24, 32, 4, 30); q.quadraticCurveTo(-12, 30, -12, 14); q.closePath(); }, '#d42a3c', 2.6, [-12, -16, 40, 48]);
    p.rect(-15, -20, 30, 10, '#ffffff', 4, 2.2);
    for (const [x, y] of [[-4, 4], [6, 16], [-6, 20]]) star(p.c, x, y, 3, '#ffffff');
    p.eyes(0, -2, 5, 2.2); p.smile(0, 3, 2.6);
  },
  sb_bear(p) {     // 눈꽃 곰: 하얀 곰 + 목도리 + 눈꽃
    for (const s of [-1, 1]) p.circ(s * 14, -20, 7, '#f4f8ff', 2.2);
    p.oval(0, 16, 20, 16, '#f4f8ff', 2.4); p.circ(0, -6, 17, '#f4f8ff', 2.6);
    p.rect(-16, 6, 32, 7, '#2f9ad8', 3, 2); p.rect(6, 8, 7, 14, '#2f9ad8', 2, 1.8);
    p.oval(0, 0, 7, 5, '#ffffff', 1.4); p.circ(0, -2, 2.4, INK, 0);
    p.eyes(0, -10, 6, 2.4); p.blush(0, -3, 11, 2.2);
    flakeArt(p.c, 20, -26, 6, '#9ff0ff', 2); flakeArt(p.c, -24, 4, 4, '#9ff0ff', 1.6);
  },
  sb_goldsled(p) { // 황금 썰매: 금빛 썰매 + 선물 더미 (최고 1%)
    glow(p.c, 0, 0, 44, '#ffe14a', 0.55);
    p.line([-32, 24, 26, 24, 34, 14, 30, 8], '#fff6c0', 4);
    p.path(q => { q.moveTo(-30, 16); q.lineTo(24, 16); q.quadraticCurveTo(32, -4, 22, -8); q.lineTo(-22, -8); q.quadraticCurveTo(-34, -10, -30, 16); q.closePath(); }, '#ffcf33', 2.6, [-34, -10, 66, 26]);
    p.rect(-24, -12, 44, 6, '#f0a020', 3, 2);
    for (const [x, y, w, col] of [[-16, -28, 14, '#d42a3c'], [0, -24, 12, '#2f9a58'], [10, -32, 12, '#2f9ad8']]) { p.rect(x, y, w, w, col, 2, 1.8); p.line([x + w / 2, y, x + w / 2, y + w], '#ffd23f', 1.8); }
    p.eyes(-2, 2, 7, 2.6); p.grin(-2, 8, 4);
    star(p.c, -32, -24, 4.6, '#ffffff'); star(p.c, 32, -18, 4, '#fff6c0'); star(p.c, 30, 20, 3, '#ffffff');
  },
};
Object.assign(ITEM_ART, SANTA_BLOCK_ART);
Object.assign(ITEM_MOTION, { sb_cookie: 'hop', sb_elf: 'hop', sb_stocking: 'wobble', sb_bear: 'breathe', sb_goldsled: 'hover' });
