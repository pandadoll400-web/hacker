'use strict';
// 메인 게임(일반 지형 + 기지) 크리스마스 꾸미기: 쌓인 눈, 가장자리 트리/선물/눈사람/캔디 케인, 경계 전구 줄, 내리는 눈
// 그냥 꾸미기만 함 (특성, 이벤트와 관계 없음). 끄려면 XMAS_MAIN = false
const XMAS_MAIN = true;
const xmasCache = {};
const XMAS_BULBS = ['#ff4a5a', '#ffd23f', '#3fd87a', '#5ab8ff', '#ff8ad8'];
// 지형마다 눈 양: 용암은 녹아서 조금, 코어/보이드는 살짝
const xmasSnowAmt = terrain => ({ lava: 0.35, core: 0.55, void: 0.55, space: 0.5, heaven: 0.8, hell: 0.25 })[terrain] ?? 1;

// 작은 소품 (발 = 0,0)
function xmasPine(c, s) {
  c.save(); c.scale(s, s);
  c.fillStyle = '#5a3a1e'; c.fillRect(-4, -10, 8, 10);
  for (const [y, w] of [[-10, 26], [-26, 21], [-40, 15]]) {
    c.beginPath(); c.moveTo(-w, y); c.lineTo(0, y - 22); c.lineTo(w, y); c.closePath();
    c.fillStyle = '#1a1230'; c.lineWidth = 4; c.strokeStyle = '#1a1230'; c.stroke(); c.fillStyle = '#2f8a4a'; c.fill();
    c.beginPath(); c.moveTo(-w * 0.8, y - 3); c.quadraticCurveTo(0, y - 12, w * 0.8, y - 3); c.lineTo(w * 0.5, y - 8); c.quadraticCurveTo(0, y - 16, -w * 0.5, y - 8); c.closePath(); c.fillStyle = '#f4fbff'; c.fill();
  }
  c.restore();
}
function xmasGift(c, s, col) {
  c.save(); c.scale(s, s);
  c.fillStyle = '#1a1230'; c.fillRect(-12, -22, 24, 22); c.fillStyle = col; c.fillRect(-10, -20, 20, 18);
  c.fillStyle = '#fff3b0'; c.fillRect(-2, -20, 4, 18); c.fillRect(-10, -13, 20, 4);
  c.beginPath(); c.ellipse(-5, -23, 5, 3, -0.5, 0, TAU); c.ellipse(5, -23, 5, 3, 0.5, 0, TAU); c.fill();
  c.fillStyle = '#ffffffcc'; c.fillRect(-10, -21, 20, 3);
  c.restore();
}
function xmasSnowman(c, s) {
  c.save(); c.scale(s, s);
  for (const [y, r] of [[-12, 13], [-33, 10]]) { c.beginPath(); c.arc(0, y, r + 2, 0, TAU); c.fillStyle = '#1a1230'; c.fill(); c.beginPath(); c.arc(0, y, r, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); }
  c.fillStyle = '#1a1230'; c.beginPath(); c.arc(-3.5, -35, 1.6, 0, TAU); c.arc(3.5, -35, 1.6, 0, TAU); c.fill();
  c.fillStyle = '#ff8a2e'; c.beginPath(); c.moveTo(0, -32); c.lineTo(9, -30); c.lineTo(0, -29); c.fill();
  c.fillStyle = '#d42a3c'; c.fillRect(-10, -26, 20, 4); c.fillRect(4, -26, 4, 10);
  c.fillStyle = '#1a1230'; c.fillRect(-8, -46, 16, 3); c.fillRect(-5, -56, 10, 10);
  c.restore();
}
function xmasCane(c, s) {
  c.save(); c.scale(s, s); c.lineCap = 'round';
  const path = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -28); c.arc(-6, -28, 6, 0, Math.PI, true); };
  path(); c.lineWidth = 8; c.strokeStyle = '#1a1230'; c.stroke();
  path(); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke();
  c.setLineDash([4, 4]); path(); c.strokeStyle = '#e8283c'; c.stroke(); c.setLineDash([]);
  c.restore();
}
// 소품 자리: 양 옆 가장자리 (가운데 길은 비움). 지형마다 다르게
function xmasProps(i, rnd) {
  const out = [];
  for (const side of [0, 1]) for (let k = 0; k < 3; k++) {
    const x = side ? WORLD.w - 30 - rnd() * 22 : 30 + rnd() * 22, y = 150 + k * 150 + rnd() * 50;
    out.push({ x, y, kind: ['pine', 'gift', 'snowman', 'cane', 'pine', 'gift'][(k * 2 + side + i) % 6], col: XMAS_BULBS[Math.floor(rnd() * 4)], s: 0.8 + rnd() * 0.3 });
  }
  return out;
}
// 지형 위에 덮는 눈 + 소품 (한 번 그려 캐시)
function xmasZoneLayer(i) {
  if (xmasCache[i]) return xmasCache[i];
  const w = WORLD.w, h = WORLD.zoneH, rnd = seeded(900 + i), amt = xmasSnowAmt(ZONES[i].terrain), props = xmasProps(i, rnd);
  const lay = layer(w, h, c => {
    c.globalAlpha = amt;
    // 위쪽 가장자리에 쌓인 눈 띠 (물결)
    c.beginPath(); c.moveTo(0, 0);
    for (let x = 0; x <= w; x += 12) c.lineTo(x, 40 + Math.sin(x / 31 + i) * 7 + Math.sin(x / 11 + i * 3) * 3);
    c.lineTo(w, 0); c.closePath();
    c.fillStyle = '#f6fbff'; c.fill();
    // 양 옆 눈 더미
    for (const side of [0, 1]) for (let y = 30; y < h - 20; y += 34 + rnd() * 20) {
      const x = side ? w - 8 + rnd() * 8 : rnd() * 8, r = 22 + rnd() * 18;
      c.beginPath(); c.ellipse(x, y, r, r * 0.55, 0, 0, TAU); c.fillStyle = '#eef6ff'; c.fill();
      c.beginPath(); c.ellipse(x + (side ? -4 : 4), y - 3, r * 0.6, r * 0.3, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    }
    // 바닥에 흩어진 눈 자국
    for (let n = 0; n < 14; n++) {
      const x = 60 + rnd() * (w - 120), y = 40 + rnd() * (h - 80), r = 10 + rnd() * 26;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffffffcc'); g.addColorStop(0.7, '#f0f7ffaa'); g.addColorStop(1, '#f0f7ff00');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 0.6, 0, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    // 소품 (그림자 + 발밑 눈)
    for (const q of props) {
      c.save(); c.translate(q.x, q.y);
      c.fillStyle = '#0a042033'; c.beginPath(); c.ellipse(0, 2, 20 * q.s, 6 * q.s, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, 16 * q.s, 5 * q.s, 0, 0, TAU); c.fill();
      if (q.kind === 'pine') xmasPine(c, q.s); else if (q.kind === 'gift') xmasGift(c, q.s, q.col); else if (q.kind === 'snowman') xmasSnowman(c, q.s); else xmasCane(c, q.s);
      c.restore();
    }
  });
  return (xmasCache[i] = { lay, props });
}
// 지형 위 반짝임: 트리 꼭대기 별, 트리 전구 (살아 있는 부분만 매 프레임)
function drawXmasZone(i, t) {
  if (!XMAS_MAIN) return;
  const top = zoneTop(i), d = xmasZoneLayer(i);
  ctx.drawImage(d.lay, 0, top, WORLD.w, WORLD.zoneH);
}
// 경계 위에 그리는 살아 있는 빛 (전구 줄, 트리 별/전구): 모든 바닥을 그린 다음
function drawXmasLights(i, t) {
  if (!XMAS_MAIN) return;
  const top = zoneTop(i), d = xmasZoneLayer(i);
  for (const q of d.props) if (q.kind === 'pine') {
    const x = q.x, y = top + q.y, s = q.s;
    star(ctx, x, y - 64 * s, 5 * s + (calmMotion ? 0 : Math.sin(t * 4 + x) * 1.2), '#ffe14a');
    for (let n = 0; n < 5; n++) {
      const a = calmMotion ? 1 : 0.5 + 0.5 * Math.sin(t * 3 + n * 1.7 + x);
      const bx = x + [-12, 9, -6, 7, -2][n] * s, by = y + [-16, -24, -36, -44, -55][n] * s;
      glow(ctx, bx, by, 7 * s, XMAS_BULBS[n], 0.5 * a); ctx.fillStyle = XMAS_BULBS[n]; ctx.beginPath(); ctx.arc(bx, by, 2.4 * s, 0, TAU); ctx.fill();
    }
  }
  drawXmasGarland(top, i, t);
}
// 지형 위 경계를 따라 늘어진 전구 줄
function drawXmasGarland(y0, seed, t) {
  const n = 5, seg = WORLD.w / n;
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = '#1a3a22';
  ctx.beginPath();
  for (let k = 0; k < n; k++) { const x0 = k * seg; ctx.moveTo(x0, y0 + 6); ctx.quadraticCurveTo(x0 + seg / 2, y0 + 30, x0 + seg, y0 + 6); }
  ctx.stroke(); ctx.restore();
  for (let k = 0; k < n; k++) for (let m = 1; m < 6; m++) {
    const u = m / 6, x = k * seg + seg * u, y = y0 + 6 + 2 * (1 - u) * u * 24 * 2, col = XMAS_BULBS[(k * 5 + m + seed) % XMAS_BULBS.length];
    const a = calmMotion ? 1 : 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.6 + k * 1.3 + m * 2.1 + seed));
    glow(ctx, x, y + 4, 9, col, 0.55 * a);
    ctx.fillStyle = '#1a1230'; ctx.fillRect(x - 1.5, y - 1, 3, 3);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y + 4, 2.8, 4, 0, 0, TAU); ctx.fill();
  }
}
// 기지: 가장자리 눈 + 위쪽 전구 줄 + 구석 선물
function xmasBaseLayer() {
  if (xmasCache.base) return xmasCache.base;
  const w = WORLD.w, h = WORLD.baseH, rnd = seeded(977);
  return (xmasCache.base = layer(w, h, c => {
    c.beginPath(); c.moveTo(0, 0);
    for (let x = 0; x <= w; x += 12) c.lineTo(x, 36 + Math.sin(x / 27) * 5 + Math.sin(x / 9) * 2);
    c.lineTo(w, 0); c.closePath(); c.fillStyle = '#f6fbffee'; c.fill();
    for (const side of [0, 1]) for (let y = 24; y < h; y += 30 + rnd() * 18) {
      const x = side ? w - 4 + rnd() * 6 : rnd() * 6, r = 16 + rnd() * 14;
      c.beginPath(); c.ellipse(x, y, r, r * 0.5, 0, 0, TAU); c.fillStyle = '#eef6ffdd'; c.fill();
    }
    for (const [x, y, col, s] of [[22, h - 30, '#d42a3c', 0.9], [44, h - 20, '#2f9a58', 0.75], [w - 24, h - 28, '#5ab8ff', 0.9], [w - 46, h - 18, '#ffd23f', 0.7]]) { c.save(); c.translate(x, y); xmasGift(c, s, col); c.restore(); }
  }));
}
function drawXmasBase(t) {
  if (!XMAS_MAIN) return;
  ctx.drawImage(xmasBaseLayer(), 0, WORLD.baseTop, WORLD.w, WORLD.baseH);
}
// 내리는 눈 (화면 기준). 메인 게임에서만, 움직임 줄이기면 안 그림
const xmasFlakes = [];
function drawXmasSnowfall(t) {
  if (!XMAS_MAIN || calmMotion) return;
  if (!xmasFlakes.length) for (let n = 0; n < 70; n++) xmasFlakes.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, v: 0.04 + Math.random() * 0.06, s: Math.random() * TAU });
  ctx.save(); ctx.fillStyle = '#ffffff';
  for (const f of xmasFlakes) {
    const y = ((f.y + t * f.v) % 1) * (view.h + 20) - 10, x = ((f.x + Math.sin(t * 0.7 + f.s) * 0.02) % 1) * view.w;
    ctx.globalAlpha = 0.35 + f.r * 0.18; ctx.beginPath(); ctx.arc(x, y, f.r, 0, TAU); ctx.fill();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
