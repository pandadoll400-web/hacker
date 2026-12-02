'use strict';
// 트레이트 머신 (업데이트 3 예정): 트리오 머신이 있던 자리에 지금은 검정 실루엣만. 기획서는 업데이트 3 폴더
// 사용자 그림: 키 큰 상자 + 꼭대기 "traits!" 간판 + 위에 꽂힌 지팡이 사탕 + 양옆 흰 날개

// 바닥 가운데가 0,0
function traitMachineArt(p) {
  const c = p.c;
  // 날개 (상자 뒤)
  for (const s of [-1, 1]) p.move(s * 46, -112, () => {
    p.path(q => {
      q.moveTo(0, -10); q.quadraticCurveTo(s * 34, -40, s * 74, -30); q.quadraticCurveTo(s * 64, -20, s * 76, -12);
      q.quadraticCurveTo(s * 62, -4, s * 72, 6); q.quadraticCurveTo(s * 56, 10, s * 64, 22); q.quadraticCurveTo(s * 34, 22, 0, 18); q.closePath();
    }, '#f6f8ff', 2.8, [s < 0 ? -76 : 0, -40, 76, 62]);
    for (const [a, b] of [[[s * 10, -2], [s * 62, -22]], [[s * 10, 6], [s * 60, -4]], [[s * 10, 13], [s * 54, 14]]]) p.line([a[0], a[1], b[0], b[1]], '#b8c4ee', 1.6);
  });
  // 지팡이 사탕 (간판 위에 꽂힘)
  c.save(); c.lineCap = 'round';
  c.beginPath(); c.moveTo(2, -170); c.lineTo(2, -226); c.arc(-14, -226, 16, 0, Math.PI, true);
  c.lineWidth = 15; c.strokeStyle = INK; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#ffffff'; c.stroke();
  c.setLineDash([8, 8]); c.strokeStyle = '#e8283a'; c.stroke(); c.restore();
  // 본체: 키 큰 상자
  p.rect(-46, -150, 92, 150, '#7a3cff', 10, 3);
  p.rect(-38, -138, 76, 92, '#2a1660', 8, 2.4);
  // 창 안: 특성 4개 구슬 (불, 번개, 산타, 무지개)
  [['#ff8a3a', -18, -112], ['#ffe14a', 18, -112], ['#ff4a5a', -18, -74], ['#ff7ad9', 18, -74]].forEach(([col, x, y]) => {
    glow(c, x, y, 18, col, 0.45); p.circ(x, y, 11, col, 2.2); p.gloss(x - 4, y - 4, 3, 1.6);
  });
  // 아래 투입구 + 버튼
  p.rect(-30, -38, 60, 12, '#140a30', 5, 2.2);
  p.circ(-24, -14, 6, '#48ff8a', 2); p.circ(0, -14, 6, '#ffd23f', 2); p.circ(24, -14, 6, '#ff5a6a', 2);
  p.gloss(-36, -146, 16, 2.4, 0, 0.5);
  // 간판 "traits!"
  p.rect(-50, -176, 100, 30, '#ffffff', 8, 3);
  p.rect(-46, -172, 92, 22, '#ffe9f0', 6, 0);
  p.text('traits!', 0, -160.5, 17, '#d42a3c', '"Arial Black", Arial, sans-serif');
  star(c, -56, -196, 4.4, '#ffffff'); star(c, 58, -186, 3.6, '#fff6c0'); star(c, 60, -60, 3, '#dff4ff');
}
BUILD_ART.traitmachine = { draw: traitMachineArt, box: [-125, -250, 250, 260] };
