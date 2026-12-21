'use strict';
// 업데이트 6: 이클립스 맵 고급화
// 우주 레이어 전부가 월드 좌표에 고정: 땅과 함께 스크롤돼서 캐릭터가 움직여도 하늘이 따로 미끄러지지 않음
// 그리는 순서: 밤 어둡게 -> 성운·별 타일(screen) -> 별자리 -> 반짝이 별 -> 하늘 소품(일식/행성/달/소행성) -> 오로라 -> 별똥별 -> 별가루

const ECL_COLORS = ['#5a2fd0', '#2a3aa0', '#1ab8c8', '#c04ad8', '#ffb02a', '#3a1a8a'];
const eclRnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
let eclTiles = null;
// 성운 + 별 타일 2장 (600 x 640). 위아래 가장자리는 흐리게 해서 칸 경계가 안 보이게
function eclTile(seed) {
  const W = WORLD.w, H = WORLD.zoneH;
  return layer(W, H, c => {
    for (let i = 0; i < 16; i++) {
      const x = eclRnd(i, seed) * W, y = eclRnd(i, seed + 7) * H, r = 90 + eclRnd(i, seed + 3) * 170, col = ECL_COLORS[i % ECL_COLORS.length];
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col + (i % 6 === 4 ? '40' : '66')); g.addColorStop(0.5, col + '22'); g.addColorStop(1, col + '00');
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 은하수 띠
    c.save(); c.translate(W / 2, H / 2); c.rotate(seed % 2 ? 0.5 : -0.45);
    const band = c.createLinearGradient(0, -70, 0, 70); band.addColorStop(0, '#ffffff00'); band.addColorStop(0.5, '#d8c8ff2a'); band.addColorStop(1, '#ffffff00');
    c.fillStyle = band; c.fillRect(-W, -70, W * 2, 140); c.restore();
    // 작은 별
    for (let i = 0; i < 260; i++) {
      const x = eclRnd(i, seed + 11) * W, y = eclRnd(i, seed + 13) * H, s = 0.5 + eclRnd(i, seed + 17) ** 3 * 1.6;
      c.globalAlpha = 0.35 + eclRnd(i, seed + 19) * 0.65; c.fillStyle = ['#ffffff', '#cfe0ff', '#ffe9b8', '#e0d0ff'][i % 4];
      c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
    }
    // 십자 빛 별
    c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) {
      const x = eclRnd(i, seed + 23) * W, y = eclRnd(i, seed + 29) * H, s = 5 + eclRnd(i, seed + 31) * 7;
      glow(c, x, y, s * 2.2, '#cfe0ff', 0.5);
      c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke();
    }
    // 위아래 가장자리 흐리게
    c.globalCompositeOperation = 'destination-in';
    const m = c.createLinearGradient(0, 0, 0, H); m.addColorStop(0, '#000000'); m.addColorStop(1, '#000000');
    const e = c.createLinearGradient(0, 0, 0, H); e.addColorStop(0, '#0000'); e.addColorStop(0.06, '#000f'); e.addColorStop(0.94, '#000f'); e.addColorStop(1, '#0000');
    c.fillStyle = e; c.fillRect(0, 0, W, H);
  });
}
// 이클립스가 켜졌다 꺼질 때 부드럽게 (켜짐 2초, 꺼짐 1초). TB 안에서 켜지는 순간 화면 타이틀
function eclUpdate() {
  const on = eventOn('eclipse'), now = R.time, dt = Math.min(0.1, Math.max(0, now - (R.eclT ?? now)));
  R.eclT = now;
  R.eclA = clamp((R.eclA || 0) + (on ? dt / 2 : -dt), 0, 1);
  if (on && R.eclWas === false && inTB()) R.eclIntro = now;
  R.eclWas = on;
  return R.eclA;
}
function drawEclipseWorld(camY, t) {
  const a = eclUpdate();
  if (a <= 0.005) return;
  if (!eclTiles) eclTiles = [eclTile(1), eclTile(2)];
  const tt = calmMotion ? 0 : t, W = WORLD.w, H = WORLD.zoneH;
  ctx.save();
  for (const k of TB_IDS) {
    const top = zoneTop(k), row = TB_AREAS[k].row;
    if (top > camY + view.h + 40 || top + H < camY - 40) continue;
    ctx.globalAlpha = a;
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#4a3c8c'; ctx.fillRect(0, top, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * 0.28; ctx.fillStyle = '#0a0626'; ctx.fillRect(0, top, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * 0.95; ctx.drawImage(eclTiles[row % 2], 0, top);
    ctx.globalCompositeOperation = 'source-over';
    eclConstellation(row, top, a);
    eclTwinkle(row, top, a, tt);
    ctx.globalAlpha = a;
    if (k === TB_HUB) eclSun(W - 120, top + 140, 46, tt);
    else { const x = row % 2 ? 110 : W - 110, y = top + 150; [eclPlanet, eclMoon, eclRocks][row % 3](x, y, tt, row); }
    if (row % 2 === 0) eclAurora(top, a, tt, row);
    eclShooting(row, top, a, t);
    eclDust(row, top, a, tt);
  }
  ctx.restore();
}
function eclConstellation(row, top, a) {
  const pts = []; for (let i = 0; i < 5; i++) pts.push([60 + eclRnd(i, row * 5 + 41) * (WORLD.w - 120), top + 260 + eclRnd(i, row * 5 + 43) * 300]);
  ctx.globalAlpha = a * 0.35; ctx.strokeStyle = '#9fc0ff'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 5]);
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
  ctx.globalAlpha = a * 0.8; for (const [x, y] of pts) star(ctx, x, y, 3.4, '#cfe0ff');
}
function eclTwinkle(row, top, a, t) {
  for (let i = 0; i < 32; i++) {
    const x = eclRnd(i, row + 51) * WORLD.w, y = top + eclRnd(i, row + 53) * WORLD.zoneH, f = 0.5 + Math.sin(t * (1.2 + eclRnd(i, row + 57) * 2) + i * 2.1) * 0.5;
    ctx.globalAlpha = a * (0.25 + f * 0.75); star(ctx, x, y, 1.6 + f * 2.6, i % 5 ? '#ffffff' : '#ffe9a8');
  }
}
// 로비의 거대 일식: 검은 원판 + 금빛 코로나(회전 쐐기 2겹) + 다이아몬드 링
function eclSun(x, y, r, t) {
  glow(ctx, x, y, r * 4.2, '#ffb02a', 0.3);
  glow(ctx, x, y, r * 2.2, '#fff0b0', 0.35);
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  for (const L of [{ n: 18, len: r * 2.4, rot: t * 0.05, col: '#ffb02a', w: 0.09, al: 0.5 }, { n: 12, len: r * 1.7, rot: -t * 0.08, col: '#fff0b0', w: 0.12, al: 0.55 }]) {
    const g = ctx.createRadialGradient(0, 0, r, 0, 0, L.len); g.addColorStop(0, L.col + 'cc'); g.addColorStop(1, L.col + '00');
    ctx.fillStyle = g; ctx.globalAlpha *= 1; const o = ctx.globalAlpha; ctx.globalAlpha = o * L.al;
    for (let i = 0; i < L.n; i++) {
      const an = L.rot + i * TAU / L.n, ln = L.len * (0.75 + eclRnd(i, L.n) * 0.4);
      ctx.beginPath(); ctx.moveTo(Math.cos(an - L.w) * r, Math.sin(an - L.w) * r); ctx.lineTo(Math.cos(an) * ln, Math.sin(an) * ln); ctx.lineTo(Math.cos(an + L.w) * r, Math.sin(an + L.w) * r); ctx.fill();
    }
    ctx.globalAlpha = o;
  }
  const ring = ctx.createRadialGradient(0, 0, r * 0.95, 0, 0, r * 1.4); ring.addColorStop(0, '#ffffff'); ring.addColorStop(0.25, '#ffe9a8'); ring.addColorStop(1, '#ffb02a00');
  ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(0, 0, r * 1.4, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const disk = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r); disk.addColorStop(0, '#1a1240'); disk.addColorStop(1, '#04020e');
  ctx.fillStyle = disk; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#fff6d8'; ctx.stroke();
  // 다이아몬드 링: 테두리 한 점이 강하게 빛남
  const dx = Math.cos(-2.3) * r, dy = Math.sin(-2.3) * r, pulse = 0.8 + Math.sin(t * 2) * 0.2;
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, dx, dy, 26 * pulse, '#ffffff', 0.9);
  ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(dx - 44 * pulse, dy); ctx.lineTo(dx + 44 * pulse, dy); ctx.moveTo(dx, dy - 30 * pulse); ctx.lineTo(dx, dy + 30 * pulse); ctx.stroke();
  // 렌즈 플레어 (해에서 아래 왼쪽으로)
  for (const [k, s, c] of [[1.6, 10, '#7a6aff'], [2.4, 6, '#48ffd2'], [3.3, 14, '#ffb02a']]) glow(ctx, -dx * k * 0.6, -dy * k * 0.6 + r * k * 0.6, s, c, 0.35);
  ctx.restore();
}
// 고리 행성 + 공전 위성
function eclPlanet(x, y, t, row) {
  const r = 30, tilt = -0.35, cols = [['#ffb6e0', '#8a3ad8'], ['#9fe0ff', '#2a5ab8'], ['#ffd89a', '#b8502a']][row % 3];
  const ringPart = (from, to) => { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); for (const [rr, c, w] of [[r * 1.9, '#ffe9a8', 3], [r * 1.65, '#c8a0ff', 2.4], [r * 2.15, '#ffffff66', 1.4]]) { ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.26, 0, from, to); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore(); };
  const ma = t * 0.5 + row, mx = x + Math.cos(ma) * r * 2.6, my = y + Math.sin(ma) * r * 0.8;
  const moon = () => { const g = ctx.createRadialGradient(mx - 2, my - 2, 1, mx, my, 7); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8a8ab8'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 6, 0, TAU); ctx.fill(); };
  glow(ctx, x, y, r * 2.6, cols[1], 0.3);
  if (Math.sin(ma) < 0) moon();
  ringPart(Math.PI, TAU);
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, cols[0]); g.addColorStop(1, cols[1]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.globalAlpha *= 0.35; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; for (const k of [-0.4, 0.1, 0.5]) { ctx.beginPath(); ctx.ellipse(x, y + k * r, r * 1.1, r * 0.12, 0, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha /= 0.35; const sh = ctx.createLinearGradient(x - r, y - r, x + r, y + r); sh.addColorStop(0.45, '#04021000'); sh.addColorStop(1, '#040210cc'); ctx.fillStyle = sh; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ringPart(0, Math.PI);
  if (Math.sin(ma) >= 0) moon();
}
// 초승달 + 작은 별
function eclMoon(x, y, t) {
  const r = 26;
  glow(ctx, x, y, r * 3, '#cfe0ff', 0.35);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const g = ctx.createRadialGradient(x - 8, y - 8, 2, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b8c4ee'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  for (const [cx, cy, cr] of [[-8, 6, 5], [7, -8, 4], [10, 9, 3]]) { ctx.fillStyle = '#9aa8d8'; ctx.beginPath(); ctx.arc(x + cx, y + cy, cr, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#0a0626ee'; ctx.beginPath(); ctx.arc(x + r * 0.55, y - r * 0.2, r * 0.95, 0, TAU); ctx.fill();
  ctx.restore();
  for (let i = 0; i < 3; i++) star(ctx, x - 40 + i * 30, y + 40 + Math.sin(t + i) * 3, 3, '#ffffff');
}
// 떠다니는 소행성과 수정 조각 (천천히 회전)
function eclRocks(x, y, t, row) {
  for (let i = 0; i < 6; i++) {
    const px = x + (eclRnd(i, row + 61) - 0.5) * 170, py = y + (eclRnd(i, row + 67) - 0.5) * 110 + Math.sin(t * 0.8 + i) * 4, s = 6 + eclRnd(i, row + 71) * 12, crystal = i % 3 === 0;
    ctx.save(); ctx.translate(px, py); ctx.rotate(t * (0.2 + i * 0.05) * (i % 2 ? 1 : -1));
    if (crystal) { glow(ctx, 0, 0, s * 2.4, '#7affd0', 0.5); ctx.fillStyle = '#9ff8e8'; ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s * 1.3); ctx.lineTo(-s * 0.6, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke(); }
    else {
      ctx.fillStyle = '#4a3c6a'; ctx.beginPath(); for (let k = 0; k < 7; k++) { const an = k * TAU / 7, rr = s * (0.75 + eclRnd(k, i + row) * 0.4); ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd27a88'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = '#2a2040'; ctx.beginPath(); ctx.arc(s * 0.2, s * 0.1, s * 0.25, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}
// 오로라 리본 (lighter)
function eclAurora(top, a, t, row) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) {
    const base = top + 90 + k * 60 + row * 7 % 40, g = ctx.createLinearGradient(0, 0, WORLD.w, 0);
    g.addColorStop(0, '#48ffd200'); g.addColorStop(0.3, k ? '#c58bff' : '#48ffd2'); g.addColorStop(0.7, k ? '#48ffd2' : '#7a6aff'); g.addColorStop(1, '#7a6aff00');
    ctx.strokeStyle = g; ctx.beginPath();
    for (let x = -10; x <= WORLD.w + 10; x += 12) { const y = base + Math.sin(x * 0.011 + t * 0.4 + k * 2 + row) * 18 + Math.sin(x * 0.027 + t * 0.7) * 6; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.globalAlpha = a * 0.12; ctx.lineWidth = 30; ctx.stroke();
    ctx.globalAlpha = a * 0.22; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
}
// 별똥별: 칸마다 9초에 한 번 0.9초 동안
function eclShooting(row, top, a, t) {
  if (calmMotion) return;
  const ph = (t + row * 2.3) % 9; if (ph > 0.9) return;
  const n = Math.floor((t + row * 2.3) / 9), f = ph / 0.9, x0 = eclRnd(n, row + 81) * WORLD.w * 0.7, y0 = top + 50 + eclRnd(n, row + 83) * 220;
  const x = x0 + f * 280, y = y0 + f * 120, tail = ctx.createLinearGradient(x - 90, y - 38, x, y);
  tail.addColorStop(0, '#ffffff00'); tail.addColorStop(1, '#ffffff');
  ctx.save(); ctx.globalAlpha = a * Math.sin(f * Math.PI); ctx.strokeStyle = tail; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 90, y - 38); ctx.lineTo(x, y); ctx.stroke(); glow(ctx, x, y, 10, '#ffffff', 0.9); ctx.restore();
}
// 떠오르는 별가루
function eclDust(row, top, a, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) {
    const sp = 10 + (i % 5) * 5, y = top + WORLD.zoneH - ((eclRnd(i, row + 91) * WORLD.zoneH + t * sp) % WORLD.zoneH), x = eclRnd(i, row + 93) * WORLD.w + Math.sin(t * 0.6 + i) * 12;
    ctx.globalAlpha = a * (0.35 + Math.abs(Math.sin(t * 1.4 + i)) * 0.5); ctx.fillStyle = i % 3 ? '#ffe9a8' : '#cfe0ff';
    ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 3) * 0.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// 화면 타이틀 (이클립스가 켜지는 순간, 2.6초)
function drawEclipseIntro() {
  if (R.eclIntro == null) return;
  const f = (R.time - R.eclIntro) / 2.6;
  if (f >= 1 || f < 0) { R.eclIntro = null; return; }
  const w = view.w, h = view.h, al = Math.min(1, f / 0.12, (1 - f) / 0.25);
  ctx.save();
  if (f < 0.25) { ctx.globalAlpha = (1 - f / 0.25) * 0.55; ctx.fillStyle = '#ffd27a'; ctx.fillRect(0, 0, w, h); }
  ctx.globalAlpha = al;
  const cy = h * 0.32, band = ctx.createLinearGradient(0, 0, w, 0); band.addColorStop(0, '#0a062600'); band.addColorStop(0.2, '#0a0626e0'); band.addColorStop(0.8, '#0a0626e0'); band.addColorStop(1, '#0a062600');
  ctx.fillStyle = band; ctx.fillRect(0, cy - 46, w, 92);
  const line = ctx.createLinearGradient(0, 0, w, 0); line.addColorStop(0, '#ffd27a00'); line.addColorStop(0.5, '#ffd27a'); line.addColorStop(1, '#ffd27a00');
  ctx.fillStyle = line; ctx.fillRect(0, cy - 46, w, 2); ctx.fillRect(0, cy + 44, w, 2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.min(52, w * 0.12)}px Georgia, "Times New Roman", serif`;
  const txt = ctx.createLinearGradient(0, cy - 24, 0, cy + 16); txt.addColorStop(0, '#fff6d8'); txt.addColorStop(0.5, '#ffd27a'); txt.addColorStop(1, '#c8841a');
  ctx.shadowColor = '#ffb02a'; ctx.shadowBlur = 18; ctx.fillStyle = txt; ctx.fillText('E C L I P S E', w / 2, cy - 8);
  ctx.shadowBlur = 0; ctx.font = `800 14px ${FONT}`; ctx.fillStyle = '#e8dcff'; ctx.fillText('이클립스 변이 · 숲의 캐릭터가 행성 모습으로 변해요', w / 2, cy + 28);
  // 빛줄기가 글자 위를 훑고 지나감
  const sx = -120 + f * (w + 240), sh = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); sh.addColorStop(0, '#ffffff00'); sh.addColorStop(0.5, '#ffffff55'); sh.addColorStop(1, '#ffffff00');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = sh; ctx.fillRect(sx - 60, cy - 46, 120, 92);
  ctx.restore();
}
