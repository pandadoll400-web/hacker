'use strict';
// 홀리 퓨즈 (업데이트 2 예정, 크리스마스): 게임에는 아직 검정 실루엣만 나옴. 기획서는 업데이트 2 폴더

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
