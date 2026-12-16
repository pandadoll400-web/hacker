'use strict';
// 업데이트 5 (트리버스터 겨울): 캔디 산타 럭블 8종, 이클립스 모습, 펫 3종, 알, 알 조각, 알 제작 타워, 펫 부화기, 룰렛, 바다 도끼, 바다 숲, HUD 아이콘, 산타 마을 귀퉁이 4칸
// 캐릭터 그림 좌표: 가운데 0,0, 대략 -40~40. 아이콘(HUD): 가운데 0,0, 대략 -38~38
const legs = (p, y = 18, col = '#f4f0ff') => { for (const s of [-1, 1]) { p.rect(s * 6 - 3, y, 6, 12, col, 2, 2); p.rect(s * 6 - 5, y + 10, 10, 4, INK, 2, 0); } };
const legsAt = (p, x, y, s = 1) => p.move(x, y, () => legs(p, 0), 0, s);
function sunArt(p, r = 16) {
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10; p.poly([Math.cos(a - 0.2) * r, Math.sin(a - 0.2) * r, Math.cos(a) * (r + 9), Math.sin(a) * (r + 9), Math.cos(a + 0.2) * r, Math.sin(a + 0.2) * r], '#ffb02a', 1.6); }
  p.circ(0, 0, r, '#ffd23f', 2.4);
}
function candyCaneArt(p, h = 40, w = 3.6) {
  p.c.save(); p.c.lineCap = 'round';
  const path = q => { q.moveTo(0, h / 2); q.lineTo(0, -h / 2 + 8); q.arc(-8, -h / 2 + 8, 8, 0, Math.PI, true); };
  p.c.beginPath(); path(p.c); p.c.lineWidth = w * 2 + 4; p.c.strokeStyle = INK; p.c.stroke();
  p.c.beginPath(); path(p.c); p.c.lineWidth = w * 2; p.c.strokeStyle = '#ffffff'; p.c.stroke();
  p.c.setLineDash([4, 5]); p.c.beginPath(); path(p.c); p.c.lineWidth = w * 2; p.c.strokeStyle = '#e8283a'; p.c.stroke(); p.c.restore();
}
function eggArt(p, s = 1) {   // 크리스마스 알: 빨강 + 초록 줄무늬, 눈꽃
  p.move(0, 0, () => {
    glow(p.c, 0, 0, 34, '#ffd23f', 0.3);
    const egg = q => { q.moveTo(0, -26); q.bezierCurveTo(18, -26, 22, 6, 20, 12); q.bezierCurveTo(16, 26, -16, 26, -20, 12); q.bezierCurveTo(-22, 6, -18, -26, 0, -26); q.closePath(); };
    p.path(egg, '#f4f0e8', 2.6, [-22, -26, 44, 50]);
    p.clip(egg, () => { p.flat(q => q.rect(-24, -6, 48, 7), '#d42a3c'); p.flat(q => q.rect(-24, 6, 48, 5), '#2f9a58'); for (let x = -20; x < 22; x += 8) p.flat(q => { q.moveTo(x, -6); q.lineTo(x + 4, -10); q.lineTo(x + 8, -6); }, '#d42a3c'); });
    p.path(egg, null, 2.6, [-22, -26, 44, 50]);
    for (let k = 0; k < 3; k++) p.line([-7 + Math.cos(k * Math.PI / 3) * 5, -15 + Math.sin(k * Math.PI / 3) * 5, -7 - Math.cos(k * Math.PI / 3) * 5, -15 - Math.sin(k * Math.PI / 3) * 5], '#7ad8ff', 1.6);
    p.gloss(8, -14, 4, 7, 0.3, 0.55); star(p.c, 20, -22, 3.6, '#fff6c0');
  }, 0, s);
}
function shardArt(p) {   // 알 조각
  p.poly([-14, -12, 2, -20, 16, -8, 12, 10, -4, 16, -16, 4], '#f4f0e8', 2.4);
  p.poly([-14, -2, 14, -4, 12, 4, -15, 6], '#d42a3c', 0); p.line([-15, 9, 13, 7], '#2f9a58', 3);
  p.poly([-14, -12, 2, -20, 16, -8, 12, 10, -4, 16, -16, 4], null, 2.4);
  p.gloss(4, -10, 3, 5, 0.4, 0.6);
}
function wingArt(p, s) {   // 날개 한쪽 (s = -1 왼쪽, 1 오른쪽), 뿌리 0,0
  p.path(q => { q.moveTo(0, -2); q.quadraticCurveTo(s * 14, -22, s * 36, -18); q.quadraticCurveTo(s * 32, -10, s * 34, -6); q.quadraticCurveTo(s * 26, -2, s * 30, 4); q.quadraticCurveTo(s * 20, 6, s * 22, 12); q.quadraticCurveTo(s * 10, 10, 0, 8); q.closePath(); }, '#ffffff', 2.2, [-36, -22, 72, 34]);
  p.line([s * 6, 0, s * 26, -12], '#c8d4f0', 1.4); p.line([s * 6, 4, s * 22, 2], '#c8d4f0', 1.4);
}
function eclipseArt(p, r = 20, face = true) {   // 해 뒤에 달이 반쯤 가린 모습 (손그림의 금 간 해)
  for (let k = 0; k < 9; k++) { const a = Math.PI * 0.5 + k * Math.PI / 8; p.poly([Math.cos(a - 0.16) * r, Math.sin(a - 0.16) * r, Math.cos(a) * (r + 11), Math.sin(a) * (r + 11), Math.cos(a + 0.16) * r, Math.sin(a + 0.16) * r], '#ffb02a', 1.6); }
  p.circ(0, 0, r, '#ffd23f', 2.4);
  p.clip(q => q.arc(0, 0, r, 0, TAU), () => { p.flat(q => { q.moveTo(2, -r); q.lineTo(-3, -r * 0.3); q.lineTo(4, r * 0.1); q.lineTo(-2, r); q.lineTo(r + 4, r); q.lineTo(r + 4, -r); q.closePath(); }, '#2a2a5a'); });
  p.line([2, -r, -3, -r * 0.3, 4, r * 0.1, -2, r], INK, 2);
  p.c.beginPath(); p.c.arc(0, 0, r, 0, TAU); p.c.lineWidth = 2.4; p.c.strokeStyle = INK; p.c.stroke();
  if (face) { p.oval(r * 0.45, -r * 0.25, 2.2, 4, '#e8e8ff', 1.2); p.oval(r * 0.42, r * 0.3, 2, 3.4, '#e8e8ff', 1.2); p.eyes(-r * 0.42, -2, 4, 1.8); p.smile(-r * 0.42, 5, 2.4); }
  star(p.c, r * 0.6, -r * 0.65, 2.6, '#ffffff');
}
const WINTER_ART = {
  // ---------- 산타 럭키블럭 8종 ----------
  sl_reindeer(p) {   // 뿔 달린 십자 기둥 + 망치 (손그림 3K)
    legs(p, 16, '#c8a070');
    p.rect(-6, -26, 12, 44, '#a8703a', 4, 2.4); p.rect(-26, -4, 52, 9, '#a8703a', 4, 2.4);
    for (const s of [-1, 1]) p.line([s * 5, -24, s * 12, -34, s * 18, -32, s * 12, -34, s * 13, -40], '#7a4a24', 2.6);
    p.eyes(0, -14, 3.4, 1.8); p.smile(0, -8, 2); p.circ(0, -10.5, 2, '#e8283a', 1);
    p.move(24, -4, () => { p.rect(-1.5, -4, 3, 22, '#8a5a30', 1, 1.4); p.rect(-6, -10, 12, 7, '#c8ccd8', 2, 1.6); }, 0.3);
  },
  sl_sunmoon(p) {
    p.move(-13, -2, () => { legs(p, 14, '#ffd23f'); sunArt(p, 13); p.eyes(0, -2, 4, 1.8); p.smile(0, 4, 2.6); p.blush(0, 3, 8, 1.6); });
    p.move(15, 4, () => { legs(p, 12, '#dfe6ff'); p.circ(0, 0, 12, '#dfe6ff', 2.4); p.circ(-4, 4, 2.2, '#b8c0e0', 0); p.circ(5, -5, 2.6, '#b8c0e0', 0); p.eyes(0, -1, 3.6, 1.6); p.smile(0, 4, 2); });
    star(p.c, 30, -22, 3.4, '#fff6c0');
  },
  sl_candy(p) {
    p.move(-12, 0, () => { legs(p, 10, '#ff8aa8'); p.poly([-24, -12, -12, -2, -24, 8], '#ff5a8a', 2); p.poly([24, -12, 12, -2, 24, 8], '#ff5a8a', 2); p.circ(0, -2, 13, '#ff8aa8', 2.4); p.clip(q => q.arc(0, -2, 13, 0, TAU), () => { for (let k = -2; k <= 2; k++) p.line([k * 8 - 10, -16, k * 8 + 10, 12], '#ffffffaa', 3); }); p.c.beginPath(); p.c.arc(0, -2, 13, 0, TAU); p.c.lineWidth = 2.4; p.c.strokeStyle = INK; p.c.stroke(); p.eyes(0, -3, 4, 1.7); p.smile(0, 3, 2.2); }, 0, 0.9);
    p.move(18, 2, () => { candyCaneArt(p, 44, 3.6); p.eyes(0, -6, 3, 1.5); p.smile(0, 0, 1.8); legsAt(p, 0, 20, 0.7); });
  },
  sl_tree(p) {
    p.move(-10, 0, () => {
      legs(p, 16, '#8a5a30');
      p.poly([0, -36, -14, -16, -8, -16, -20, 2, -12, 2, -22, 18, 22, 18, 12, 2, 20, 2, 8, -16, 14, -16], '#2f9a58', 2.4);
      for (const [x, y, c] of [[-8, -10, '#ff5a6a'], [8, -2, '#ffd23f'], [-10, 10, '#7ad8ff'], [10, 12, '#ff5a6a']]) p.circ(x, y, 2.6, c, 1.2);
      star(p.c, 0, -38, 6, '#ffd23f'); p.eyes(0, 2, 4, 1.8); p.smile(0, 8, 2.4);
    });
    p.move(22, 10, () => { legs(p, 6, '#a8703a'); p.circ(0, 0, 8, '#a8703a', 2.2); for (const s of [-1, 1]) p.line([s * 5, -6, s * 9, -14, s * 13, -13, s * 9, -14, s * 9, -18], '#5a3418', 2); p.eyes(0, -1, 3, 1.4); p.circ(0, 3, 2, '#e8283a', 1); }, 0, 0.95);
  },
  sl_starhat(p) {
    p.move(-14, 0, () => { legs(p, 14, '#ffd23f'); const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 8 : 19; pts.push(Math.cos(a) * r, Math.sin(a) * r); } p.poly(pts, '#ffd23f', 2.4); p.eyes(0, 0, 3.4, 1.6); p.smile(0, 5, 2); });
    p.move(16, 2, () => {
      legs(p, 14, '#ffffff');
      p.path(q => { q.moveTo(-13, 10); q.quadraticCurveTo(-10, -18, 6, -24); q.quadraticCurveTo(12, -10, 13, 10); q.closePath(); }, '#d42a3c', 2.4, [-13, -24, 26, 34]);
      p.rect(-15, 8, 30, 8, '#ffffff', 4, 2.2); p.circ(8, -24, 5, '#ffffff', 2); p.eyes(0, -2, 3.4, 1.6); p.smile(0, 3, 2);
    });
  },
  sl_mitten(p) {
    p.move(-14, 0, () => {
      legs(p, 16, '#d42a3c');
      p.path(q => { q.moveTo(-12, 14); q.lineTo(-12, -10); q.quadraticCurveTo(-12, -26, 2, -26); q.quadraticCurveTo(14, -26, 13, -10); q.lineTo(13, 14); q.closePath(); }, '#e8283a', 2.4, [-12, -26, 25, 40]);
      p.oval(-15, -2, 5, 9, '#e8283a', 2.2, -0.4); p.rect(-14, 12, 29, 7, '#ffffff', 3, 2); p.eyes(1, -6, 3.6, 1.7); p.smile(1, 0, 2.2);
    });
    p.move(16, 2, () => {
      legs(p, 14, '#f4ecd8');
      p.rect(-13, -16, 26, 32, '#f4ecd8', 2, 2.4); p.text('letter', 0, -11, 5.4, '#7a4a24', 'Arial, sans-serif');
      for (const y of [-4, 2, 8]) p.line([-8, y + 4, 8, y + 4], '#c8b088', 1); p.eyes(0, -3, 3.4, 1.6); p.smile(0, 2, 2);
    });
  },
  sl_cocoa(p) {
    p.move(-16, 0, () => { legs(p, 12, '#ffffff'); p.circ(0, -2, 14, '#ffffff', 2.4); p.c.save(); p.c.lineWidth = 3; p.c.strokeStyle = '#e8283a'; p.c.beginPath(); for (let a = 0; a < 12; a += 0.25) { const r = a * 1.05; p.c.lineTo(Math.cos(a) * r, -2 + Math.sin(a) * r); } p.c.stroke(); p.c.restore(); });
    p.move(14, 2, () => {
      legs(p, 14, '#c8a070');
      p.rect(-13, -16, 26, 32, '#8a5226', 4, 2.4); p.oval(0, -16, 13, 3.4, '#5a3018', 2); p.path(q => { q.moveTo(13, -8); q.quadraticCurveTo(24, -6, 22, 4); q.quadraticCurveTo(20, 10, 13, 8); }, null, 3.4);
      for (const x of [-6, 0, 6]) p.line([x, -22, x + 2, -28, x - 1, -34], '#ffffffaa', 1.6); p.eyes(0, -4, 4, 1.8); p.smile(0, 3, 2.4);
    });
  },
  sl_cookie(p) {
    glow(p.c, 0, -4, 40, '#ffd23f', 0.45);
    p.move(-6, -2, () => {
      legs(p, 18, '#e0a050');
      for (let k = 0; k < 9; k++) { const a = k * TAU / 9; p.circ(Math.cos(a) * 21, Math.sin(a) * 21, 6, '#e0a050', 2); }
      p.circ(0, 0, 21, '#e8b060', 2.6);
      for (const [x, y] of [[-10, -12], [8, -14], [13, 4], [-13, 6], [2, 13], [-2, -4]]) p.circ(x, y, 2.6, '#5a3018', 0);
      p.eyes(0, -2, 5, 2.2); p.grin(0, 6, 5); p.blush(0, 4, 11, 2);
      for (const s of [-1, 1]) p.line([s * 20, 4, s * 30, -10], '#e0a050', 3.4);
    });
    p.move(26, 14, () => { legs(p, 4, '#ffffff'); p.rect(-7, -8, 14, 12, '#ffffff', 4, 2); p.eyes(0, -3, 2.6, 1.2); }, 0, 0.9);
    star(p.c, -30, -26, 4.4, '#fff6c0'); star(p.c, 28, -26, 3.4, '#ffffff');
  },
  // ---------- 펫 3종 ----------
  pet_rudolph(p) {
    shadow(p.c, 0, 22, 22, 0.4);
    p.oval(0, 8, 20, 13, '#a8703a', 2.4); for (const x of [-12, -4, 6, 14]) p.rect(x - 2.5, 14, 5, 10, '#7a4a24', 2, 1.8);
    p.circ(-14, -8, 12, '#a8703a', 2.4); for (const s of [-1, 1]) p.line([-14 + s * 5, -18, -14 + s * 10, -28, -14 + s * 15, -27, -14 + s * 10, -28, -14 + s * 10, -34], '#5a3418', 2.4);
    p.eyes(-14, -9, 4, 1.8); p.circ(-24, -4, 4, '#ff2a3a', 1.6); glow(p.c, -24, -4, 10, '#ff5a6a', 0.6);
    p.rect(-6, -2, 10, 5, '#d42a3c', 2, 1.6); p.circ(-1, 4, 2.4, '#ffd23f', 1.2);
  },
  pet_snowman(p) {
    shadow(p.c, 0, 26, 20, 0.4);
    p.circ(0, 12, 15, '#ffffff', 2.4); p.circ(0, -10, 11, '#ffffff', 2.4);
    for (const y of [6, 14]) p.circ(0, y, 1.8, INK, 0);
    p.eyes(0, -12, 4, 1.7); p.poly([0, -8, 9, -6, 0, -5], '#ff8a2e', 1.2);
    p.rect(-10, -2, 20, 4, '#2f9a58', 2, 1.6); p.rect(4, -2, 4, 10, '#2f9a58', 2, 1.4);
    p.rect(-9, -28, 18, 10, '#1a1a2a', 2, 2); p.rect(-13, -20, 26, 4, '#1a1a2a', 2, 2);
    for (const s of [-1, 1]) p.line([s * 13, 8, s * 24, 0, s * 26, -6], '#7a4a24', 2.2);
    for (const [x, y] of [[20, -22], [-22, -16]]) star(p.c, x, y, 3, '#dff4ff');
  },
  pet_sled(p) {
    glow(p.c, 0, 0, 36, '#ffd23f', 0.5);
    p.path(q => { q.moveTo(-26, 4); q.lineTo(18, 4); q.quadraticCurveTo(28, 4, 28, -8); }, null, 3);
    p.rect(-22, -12, 40, 14, '#ffd23f', 5, 2.4); p.line([-20, 10, 20, 10, 28, 4], '#c8a23a', 3);
    for (const x of [-14, 10]) p.line([x, 2, x, 10], '#c8a23a', 2.4);
    p.circ(-2, -22, 10, '#f5c8a0', 2.2); p.eyes(-2, -22, 3.4, 1.5); p.smile(-2, -17, 1.8);
    p.path(q => { q.moveTo(-12, -26); q.quadraticCurveTo(-4, -44, 10, -38); q.lineTo(8, -26); q.closePath(); }, '#2f9a58', 2, [-12, -44, 22, 18]);
    p.circ(10, -38, 3, '#ffd23f', 1.4);
    for (const s of [-1, 1]) p.oval(s * 14 - 2, -24, 7, 4, '#dff4ffcc', 1.4, s * 0.5);
    star(p.c, 24, -24, 4, '#fff6c0'); star(p.c, -28, -12, 3, '#ffffff');
  },
  // ---------- 알 / 조각 / 건물 ----------
  egg(p) { eggArt(p, 1.25); },
  shard(p) { p.move(0, 0, () => shardArt(p), 0, 1.6); },
  candycane(p) { p.move(0, 0, () => { glow(p.c, 0, 0, 30, '#ff5a6a', 0.3); candyCaneArt(p, 60, 5); }, 0.25, 1); },
  axe7(p) {   // 바다 도끼: 금 간 그루터기에 꽂힌 도끼 (손그림 2 오른쪽 아래)
    glow(p.c, 0, -6, 38, '#4ad8ff', 0.35);
    p.path(q => { q.moveTo(-26, 26); q.lineTo(-24, -4); q.quadraticCurveTo(0, -10, 24, -4); q.lineTo(26, 26); q.closePath(); }, '#a8703a', 2.6, [-26, -10, 52, 36]);
    p.oval(0, -5, 24, 6, '#e0b070', 2.4); for (const r of [6, 12, 18]) p.oval(0, -5, r, r / 4, null, 1);
    p.line([-6, -2, -10, 8, -4, 14, -10, 24], INK, 2);
    p.line([-14, 4, -14, 22], '#7a4a24', 1.6); p.line([14, 6, 16, 22], '#7a4a24', 1.6);
    p.rect(-3, -40, 6, 36, '#8a5a30', 2, 2.2); p.circ(0, -36, 2, '#ffffff', 0);
    p.path(q => { q.moveTo(3, -24); q.quadraticCurveTo(24, -26, 22, -6); q.lineTo(3, -8); q.closePath(); }, '#2ab8e0', 2.4, [3, -26, 21, 20]);
    p.path(q => { q.moveTo(8, -12); q.quadraticCurveTo(12, -16, 16, -12); q.quadraticCurveTo(19, -9, 21, -12); }, null, 1.6);
    p.text('?', 34, -24, 16, '#ffffff', '"Arial Black", Arial');
  },
  tower(p) {   // 알 제작 타워 (나무 옆)
    shadow(p.c, 0, 30, 26, 0.5);
    p.rect(-14, -10, 28, 40, '#dfe6ff', 4, 2.4); for (let y = -4; y < 28; y += 8) p.line([-12, y, 12, y], '#b8c4ee', 1.4);
    p.rect(-18, -16, 36, 8, '#d42a3c', 3, 2.2); p.rect(-6, 14, 12, 16, '#5a3418', 5, 2);
    p.rect(-16, -2, 32, 8, '#140d2c', 3, 1.4); p.text('50 → 1', 0, 2.2, 5.6, '#ffd23f');
    p.move(0, -30, () => eggArt(p, 0.5));
    for (let k = 0; k < 4; k++) p.move(-26 + k * 3, 16 - k * 9, () => shardArt(p), k, 0.35);
  },
  incubator(p) {   // 펫 부화기 (얼음 숲): 얼음 받침 + 유리 돔 + 따뜻한 등
    shadow(p.c, 0, 28, 30, 0.5);
    p.rect(-28, 14, 56, 14, '#9fd8f0', 6, 2.4); for (const x of [-18, 0, 18]) p.circ(x, 21, 3, '#ffd23f', 1.2);
    glow(p.c, 0, -2, 26, '#ffb04a', 0.55);
    p.path(q => { q.moveTo(-22, 14); q.quadraticCurveTo(-24, -28, 0, -28); q.quadraticCurveTo(24, -28, 22, 14); q.closePath(); }, '#dff4ff66', 2.4, [-24, -28, 48, 42]);
    p.move(0, 2, () => eggArt(p, 0.5));
    p.rect(-6, -36, 12, 8, '#3a3a52', 2, 2); p.circ(0, -28, 4, '#ffd23f', 1.4);
    p.gloss(-12, -10, 4, 10, 0.1, 0.4);
    for (const [x, y] of [[26, -18], [-28, -8]]) { p.line([x - 4, y, x + 4, y], '#ffffff', 1.6); p.line([x, y - 4, x, y + 4], '#ffffff', 1.6); }
  },
  spinner(p) {   // 이클립스 룰렛 기계 (손그림 3 위: 받침대 위 금 간 해 지구본)
    shadow(p.c, 0, 30, 24, 0.5);
    p.poly([-22, 30, 22, 30, 12, 22, -12, 22], '#3a3466', 2.4); p.rect(-3, 10, 6, 14, '#5a5a7a', 1, 2);
    p.path(q => { q.arc(0, -8, 24, Math.PI * 0.75, Math.PI * 2.25); }, null, 3);
    p.move(0, -8, () => eclipseArt(p, 17, true));
  },
  // ---------- HUD 아이콘 ----------
  ic_eclipse(p) { glow(p.c, 0, 0, 40, '#ffb02a', 0.35); eclipseArt(p, 20); },
  ic_wing(p) { glow(p.c, 0, 0, 40, '#dff4ff', 0.35); for (const s of [-1, 1]) p.move(s * 12, 0, () => wingArt(p, s), 0, 0.95); eclipseArt(p, 15); },
  ic_snow(p) {
    glow(p.c, 0, 0, 38, '#cfefff', 0.4);
    p.circ(0, 16, 14, '#ffffff', 2.4); p.circ(0, -6, 10, '#ffffff', 2.4); p.circ(0, -22, 7.5, '#ffffff', 2.2);
    p.eyes(0, -23, 3, 1.3); p.poly([0, -20, 7, -19, 0, -18], '#ff8a2e', 1);
    for (const s of [-1, 1]) p.line([s * 9, -6, s * 22, -16, s * 26, -14, s * 22, -16, s * 22, -22], '#7a4a24', 2.2);
    for (const [x, y] of [[22, 14], [28, 6], [24, 22]]) p.circ(x, y, 5, '#ffffff', 1.8);
  },
  ic_candy(p) { glow(p.c, 0, 0, 38, '#ff5a6a', 0.35); candyCaneArt(p, 56, 5); },
  ic_egg(p) { glow(p.c, 0, 0, 38, '#ffd23f', 0.3); p.move(-8, 4, () => eggArt(p, 0.9)); p.move(16, 14, () => shardArt(p), 0.4, 0.7); p.move(20, -16, () => shardArt(p), -0.6, 0.5); },
  ic_spin(p) { p.move(0, 4, () => WINTER_ART.spinner(p), 0, 1.05); },
};
// 이클립스 변이 모습: 캐릭터 스프라이트 → 밤쪽 그림자 + 금빛 가장자리 + 행성 고리 + 작은 달
function eclipseSprite(src, t = 0) {
  const w = src.width, h = src.height;
  return layer(w, h, c => {
    const cx = w / 2, cy = h / 2, R = w * 0.4;
    const ring = (front) => { c.save(); c.translate(cx, cy + h * 0.04); c.rotate(-0.28); c.beginPath(); c.ellipse(0, 0, R * 1.12, R * 0.28, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); c.lineWidth = w * 0.028; c.strokeStyle = '#1a1230'; c.stroke(); c.lineWidth = w * 0.018; const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, '#ffd23f'); g.addColorStop(0.5, '#ff9ae0'); g.addColorStop(1, '#7a6aff'); c.strokeStyle = g; c.stroke(); c.restore(); };
    const halo = c.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.15); halo.addColorStop(0, '#7a4aff55'); halo.addColorStop(1, '#7a4aff00'); c.fillStyle = halo; c.fillRect(0, 0, w, h);
    ring(false);
    const body = layer(w, h, k => {
      k.drawImage(src, 0, 0); k.globalCompositeOperation = 'source-atop';
      k.globalAlpha = 0.35; k.fillStyle = '#5a3aff'; k.fillRect(0, 0, w, h);
      const g = k.createLinearGradient(w * 0.25, 0, w * 0.9, 0); g.addColorStop(0, '#0a062000'); g.addColorStop(1, '#0a0620'); k.globalAlpha = 0.6; k.fillStyle = g; k.fillRect(0, 0, w, h);
      k.globalAlpha = 0.9; for (let i = 0; i < 26; i++) { const x = (i * 97.7) % w, y = (i * 61.3 + 17) % h; k.fillStyle = i % 3 ? '#ffffff' : '#ffd23f'; k.beginPath(); k.arc(x, y, w * (i % 4 ? 0.004 : 0.007), 0, TAU); k.fill(); }
    });
    const rim = layer(w, h, k => { k.drawImage(silhouette(src, '#ffd23f'), -w * 0.012, 0); k.globalCompositeOperation = 'destination-out'; k.drawImage(src, w * 0.006, 0); });
    c.drawImage(body, 0, 0); c.drawImage(rim, 0, 0);
    ring(true);
    c.save(); const a = 2.4 + t; c.translate(cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 0.3 - h * 0.02); c.beginPath(); c.arc(0, 0, w * 0.035, 0, TAU); c.fillStyle = '#dfe6ff'; c.fill(); c.lineWidth = w * 0.008; c.strokeStyle = '#1a1230'; c.stroke(); c.restore();
    for (const [x, y, s] of [[0.15, 0.18, 0.03], [0.86, 0.2, 0.022], [0.8, 0.84, 0.026]]) star(c, w * x, h * y, w * s, '#fff6c0');
  });
}
// 바다 숲 (7번째): 바닥과 산호 나무
function oceanGround(w, h, seed = 7) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return layer(w, h, c => {
    const p = mkPen(c);
    c.fillStyle = vgrad(c, h, '#1a6aa8', '#0c3a6a'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 80, i % 2 ? '#3ab8e8' : '#06284a', 0.25);
    c.strokeStyle = '#7ad8ff55'; c.lineWidth = 3; for (let y = 30; y < h; y += 46) { c.beginPath(); for (let x = -10; x <= w + 10; x += 10) c.lineTo(x, y + Math.sin(x / 34 + y) * 6); c.stroke(); }
    const path = []; for (let y = -30; y <= h + 60; y += 70) path.push(w / 2 + Math.sin(y / 120) * 40, y);
    c.lineCap = 'round'; strokeCurve(c, path, '#a88a4a', 76); strokeCurve(c, path, '#f0d89a', 62);
    for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h; p.oval(x, y, 6 + rnd() * 6, 3 + rnd() * 3, ['#ff9ab8', '#ffd23f', '#ffffff'][i % 3], 1.4, rnd() * 3); }
    for (let i = 0; i < 30; i++) { c.globalAlpha = 0.5; c.strokeStyle = '#dff4ff'; c.lineWidth = 1.4; c.beginPath(); c.arc(rnd() * w, rnd() * h, 2 + rnd() * 4, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  });
}
function coralTreeArt(p, sway = 0) {
  shadow(p.c, 0, 2, 54, 0.6);
  p.move(0, 0, () => {
    const br = [[0, 0, 0, -70], [0, -40, -40, -90], [0, -50, 42, -100], [-20, -66, -54, -120], [22, -76, 20, -140], [0, -70, -6, -150], [30, -84, 60, -118]];
    for (const [a, b, c2, d] of br) p.tube([a, b, (a + c2) / 2 + 6, (b + d) / 2, c2, d], '#ff7a9a', 12);
    for (const [, , x, y] of br) p.circ(x, y, 10, '#ffb0c8', 2.2);
    for (const [x, y] of [[-30, -60], [36, -70], [8, -120]]) { p.circ(x, y, 5, '#7ad8ff', 1.4); }
    p.gloss(-10, -110, 8, 4, -0.4, 0.4);
  }, sway);
  for (const [x, y, r] of [[-60, -40, 6], [50, -150, 5], [70, -60, 4]]) { p.c.globalAlpha = 0.6; p.c.beginPath(); p.c.arc(x, y, r, 0, TAU); p.c.strokeStyle = '#dff4ff'; p.c.lineWidth = 1.6; p.c.stroke(); p.c.globalAlpha = 1; }
}
// 바다 숲 바닥 (게임 GROUND.tb_ocean): 물결 + 모래 길 + 조개 + 물방울
function oceanGroundArt(c, p, rnd, w, h) {
  c.fillStyle = vgrad(c, h, '#1a6aa8', '#0c3a6a'); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) blot(c, rnd() * w, rnd() * h, 50 + rnd() * 80, i % 2 ? '#3ab8e8' : '#06284a', 0.25);
  c.strokeStyle = '#7ad8ff55'; c.lineWidth = 3; for (let y = 30; y < h; y += 46) { c.beginPath(); for (let x = -10; x <= w + 10; x += 10) c.lineTo(x, y + Math.sin(x / 34 + y) * 6); c.stroke(); }
  const path = []; for (let y = -30; y <= h + 60; y += 70) path.push(w / 2 + Math.sin(y / 120) * 40, y);
  c.lineCap = 'round'; strokeCurve(c, path, '#a88a4a', 76); strokeCurve(c, path, '#f0d89a', 62);
  for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h; p.oval(x, y, 6 + rnd() * 6, 3 + rnd() * 3, ['#ff9ab8', '#ffd23f', '#ffffff'][i % 3], 1.4, rnd() * 3); }
  for (let i = 0; i < 30; i++) { c.globalAlpha = 0.5; c.strokeStyle = '#dff4ff'; c.lineWidth = 1.4; c.beginPath(); c.arc(rnd() * w, rnd() * h, 2 + rnd() * 4, 0, TAU); c.stroke(); c.globalAlpha = 1; }
}
// 산타 마을 귀퉁이 4칸 바닥
function winterCellGround(kind, c, p, rnd, w, h) {
  const col = { ginger: ['#d89a58', '#a86a32'], sled: ['#e4f2ff', '#a8cce8'], gift: ['#ffb0bc', '#e0606e'], candy: ['#fff6f8', '#ffd0dc'] }[kind];
  c.fillStyle = vgrad(c, h, col[0], col[1]); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) blot(c, rnd() * w, rnd() * h, 40 + rnd() * 70, '#ffffff', 0.16);
  for (let i = 0; i < 50; i++) { c.globalAlpha = 0.55; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(rnd() * w, rnd() * h, 1.4 + rnd() * 2.2, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (kind === 'ginger') for (const [x, y] of [[110, 150], [470, 170], [140, 500], [470, 520]]) { p.rect(x - 40, y - 36, 80, 62, '#c8803a', 8, 3); p.poly([x - 50, y - 34, x, y - 80, x + 50, y - 34], '#ffffff', 3); for (let k = -2; k <= 2; k++) p.circ(x + k * 16, y - 36, 4, ['#ff5a6a', '#5fd25a', '#ffd23f'][(k + 3) % 3], 1.2); p.rect(x - 11, y - 4, 22, 30, '#5a3418', 5, 2); p.rect(x + 18, y - 22, 14, 14, '#ffe9a8', 3, 2); }
  if (kind === 'sled') { for (const y of [180, 470]) { p.rect(40, y + 14, w - 80, 22, '#8a5226', 6, 3); for (let x = 90; x < w - 60; x += 170) p.move(x, y, () => { p.rect(-40, -20, 72, 32, '#d42a3c', 9, 3); p.rect(-34, -26, 24, 8, '#ffd23f', 3, 2); p.path(q => { q.moveTo(-46, 16); q.lineTo(40, 16); q.quadraticCurveTo(54, 16, 52, 0); }, null, 4); }); } }
  if (kind === 'gift') for (let i = 0; i < 10; i++) { const x = 70 + (i % 4) * 150 + (rnd() - 0.5) * 30, y = 120 + Math.floor(i / 4) * 190 + (rnd() - 0.5) * 30, s = 24 + rnd() * 12, cc = ['#3a8ad8', '#2f9a58', '#ffd23f', '#b07aff'][i % 4]; p.rect(x - s, y - s, s * 2, s * 1.8, cc, 6, 3); p.rect(x - 5, y - s, 10, s * 1.8, '#ffffff', 0, 2); p.rect(x - s, y - 4, s * 2, 8, '#ffffff', 0, 2); }
  if (kind === 'candy') for (let i = 0; i < 14; i++) p.move(50 + (i % 5) * 120 + (Math.floor(i / 5) % 2) * 60, 110 + Math.floor(i / 5) * 200, () => candyCaneArt(p, 70, 6), (rnd() - 0.5) * 0.4);
}
// 캔디 산타 럭키블럭 / 이클립스 럭키블럭 아이콘
function candyBlockArt(p) { santaBlockArt(p); p.move(26, 8, () => candyCaneArt(p, 34, 3.4), 0.35); }
function eclipseBlockArt(p) {
  glow(p.c, 0, 2, 44, '#ffb02a', 0.4);
  p.rect(-22, -20, 44, 42, '#2a1a5a', 8, 2.6); p.rect(-22, -20, 44, 10, '#3a2a7a', 8, 0);
  p.move(0, 2, () => eclipseArt(p, 12, true));
  p.c.save(); p.c.translate(0, 2); p.c.rotate(-0.3); p.c.beginPath(); p.c.ellipse(0, 0, 30, 7, 0, 0, TAU); p.c.lineWidth = 2.6; p.c.strokeStyle = '#ffd23f'; p.c.stroke(); p.c.restore();
  star(p.c, 26, -24, 4.4, '#ffffff'); star(p.c, -27, 20, 3.4, '#ffd23f');
}
// 펫 (발이 아래, 가운데 0,0): 플레이어를 따라다님
const PET_ART = { rudolph: p => WINTER_ART.pet_rudolph(p), snowpet: p => WINTER_ART.pet_snowman(p), sledelf: p => WINTER_ART.pet_sled(p) };
// 등록: 캐릭터 그림, 움직임, 아이콘, 건물
for (const id of ['sl_reindeer', 'sl_sunmoon', 'sl_candy', 'sl_tree', 'sl_starhat', 'sl_mitten', 'sl_cocoa', 'sl_cookie']) ITEM_ART[id] = WINTER_ART[id];
Object.assign(ITEM_MOTION, { sl_reindeer: 'wobble', sl_sunmoon: 'hover', sl_candy: 'hop', sl_tree: 'breathe', sl_starhat: 'hop', sl_mitten: 'wobble', sl_cocoa: 'breathe', sl_cookie: 'hover' });
// 이클립스 럭블 캐릭터: 본게임 비밀 캐릭터 그림 (sprite가 행성 모습을 덧씌움)
const ECLIPSE_BASE = { ec_spirit: 'spirit', ec_bsdevil: 'bsdevil', ec_jelly: 'jelly', ec_exadmin: 'exadmin' };
for (const [id, base] of Object.entries(ECLIPSE_BASE)) { ITEM_ART[id] = p => ITEM_ART[base](p); ITEM_MOTION[id] = 'hover'; }
const WINTER_BUILD = {
  spinner: { draw: p => p.move(0, -60, () => WINTER_ART.spinner(p), 0, 2), box: [-70, -150, 140, 156] },
  eggtower: { draw: p => p.move(0, -48, () => WINTER_ART.tower(p), 0, 1.6), box: [-62, -150, 124, 156] },
  incubator: { draw: p => p.move(0, -56, () => WINTER_ART.incubator(p), 0, 2), box: [-75, -150, 150, 156] },
};
Object.assign(BUILD_ART, WINTER_BUILD);
// 이클립스 룰렛 판 (WHEEL 6칸, 같은 크기). 가운데에 이클립스
function wheelCanvas(size) {
  return layer(size, size, c => {
    const p = mkPen(c), cx = size / 2, cy = size / 2, R = size / 2 - 10, seg = TAU / WHEEL.length;
    c.beginPath(); c.arc(cx, cy, R + 8, 0, TAU); c.fillStyle = '#1a1230'; c.fill(); c.beginPath(); c.arc(cx, cy, R + 4, 0, TAU); c.fillStyle = '#ffd23f'; c.fill();
    WHEEL.forEach((w, i) => {
      const a = -Math.PI / 2 + i * seg, m = a + seg / 2;
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a, a + seg); c.closePath(); c.fillStyle = w.color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1230'; c.stroke();
      c.save(); c.translate(cx + Math.cos(m) * R * 0.64, cy + Math.sin(m) * R * 0.64); c.rotate(m + Math.PI / 2);
      const fs = Math.round(size * (w.name.length > 4 ? 0.042 : 0.06)); c.font = `900 ${fs}px "Malgun Gothic", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#1a1230'; c.fillStyle = '#ffffff';
      const lines = w.name.split(' '); lines.forEach((s, k) => { const y = (k - (lines.length - 1) / 2) * fs * 1.05; c.strokeText(s, 0, y); c.fillText(s, 0, y); });
      c.font = `900 ${Math.round(size * 0.04)}px "Malgun Gothic", sans-serif`; c.strokeText(w.pct + '%', 0, fs * (lines.length / 2 + 0.6)); c.fillStyle = '#ffe14a'; c.fillText(w.pct + '%', 0, fs * (lines.length / 2 + 0.6));
      c.restore();
    });
    p.move(cx, cy, () => eclipseArt(p, 20, true), 0, size / 300 * 1.2);
  });
}
