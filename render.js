'use strict';
const cv = document.getElementById('game'), ctx = cv.getContext('2d', { alpha: false }), pen = mkPen(ctx);
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { w: WORLD.w, h: 900, scale: 1, dpr: 1, camY: 0 };
const FONT = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

// 가로는 항상 맵 전체가 보이고, 세로만 움직임
function resize() {
  const cw = cv.clientWidth || 600, ch = cv.clientHeight || 900;
  view.dpr = Math.min(1.5, devicePixelRatio || 1);
  cv.width = Math.round(cw * view.dpr); cv.height = Math.round(ch * view.dpr);
  view.scale = cw / view.w; view.h = ch / view.scale;
}
// 화면 좌표(css px) -> 맵 좌표. 화면이 뒤집혀 있으면 같이 뒤집음
function toWorld(x, y) {
  let wx = x / view.scale, wy = y / view.scale;
  if (on('flip')) { wx = view.w - wx; wy = view.h - wy; }
  return { x: wx + (view.camX || 0), y: wy + view.camY };
}
const hitBuilding = q => liveBuildings().find(k => { const b = BUILDINGS[k]; return Math.abs(q.x - b.x) < b.w / 2 && q.y > b.y - b.h && q.y < b.y + 14; }) || null;
const isHot = k => R.nearBuild === k || hoverBuild === k;

// 업데이트 6: 금테 배지 (알 타워·부화기·트레이트 머신·인첸트 머신 이름표)
function goldLabel(text, x, y, size, color = '#fff6d8', back = '#1a1238ee') {
  ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 1.4, h = size * 1.75;
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#8a5a12'); g.addColorStop(0.5, '#ffe9a8'); g.addColorStop(1, '#8a5a12');
  ctx.save(); ctx.shadowColor = '#0008'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, h / 2 + 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = '#ffffff18'; ctx.beginPath(); ctx.roundRect(x - w / 2 + 3, y - h / 2 + 2, w - 6, h * 0.4, h / 3); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y + 0.5);
}
// 바닥 빛 웅덩이 + 떠오르는 반짝이
function lightPool(x, y, r, color, t, n = 6) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r, color, 0.35, r * 0.38);
  if (!calmMotion) for (let i = 0; i < n; i++) { const f = (t * 0.45 + i / n) % 1; ctx.globalAlpha = Math.sin(f * Math.PI) * 0.9; star(ctx, x + Math.sin(i * 2.4 + t * 0.7) * r * 0.55, y - f * 120, 2 + (i % 3), i % 2 ? '#ffffff' : color); }
  ctx.restore();
}
// 원형 진행 게이지 (f: 0~1)
function ringGauge(x, y, r, f, color, t) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.lineWidth = 7; ctx.strokeStyle = '#140d2ccc'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 4; const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, color);
  ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f, 0.02, 1)); ctx.stroke();
  const a = -Math.PI / 2 + TAU * clamp(f, 0.02, 1); glow(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 10, '#ffffff', 0.9);
  ctx.restore();
}
// 완료 빛줄기 (회전)
function readyRays(x, y, r, color, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(calmMotion ? 0 : t * 0.6); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r); g.addColorStop(0, color + 'aa'); g.addColorStop(1, color + '00'); ctx.fillStyle = g;
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r); ctx.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r); ctx.fill(); }
  ctx.restore();
}
function label(text, x, y, size, color, back) {
  ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (back) {
    const w = ctx.measureText(text).width + size;
    ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.8, w, size * 1.6, size * 0.5); ctx.fill();
  } else { ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.28; ctx.strokeStyle = '#120a24dd'; ctx.strokeText(text, x, y); }
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function render(dt = 0.016) {
  const p = R.player, t = R.time;
  ctx.imageSmoothingQuality = 'high';
  const vil = (!R.snap || R.snap.vil) && inVillage();   // 산타 마을 스냅(업데이트 5)은 마을 카메라 그대로
  const tb = inTB();   // 트리버스터 안이면 스냅 중에도 트리버스터 범위 안에서 스냅을 따라감
  const target = tb ? clamp((R.snap ? R.snap.y - 40 : p.y) - view.h * 0.54, TB_TOP - 60, Math.max(TB_TOP - 60, TB_BOTTOM + 60 - view.h)) : vil ? clamp((R.snap ? R.snap.y - 40 : p.y) - view.h * 0.54, VILLAGE_TOP - 60, Math.max(VILLAGE_TOP - 60, VILLAGE_BOTTOM + 60 - view.h)) : clamp((R.snap ? (R.snap.kind >= 2 ? R.snap.y : R.snap.y - 60) : p.y) - view.h * (!R.snap && p.y >= WORLD.baseTop ? 0.44 : 0.54), worldTop() - 80, Math.max(worldTop() - 80, WORLD.h + BASE_PAD - view.h));
  R.camY = R.camY === null || Math.abs(target - R.camY) > 900 ? target : R.camY + (target - R.camY) * (1 - Math.exp(-dt * 9));
  // 산타 마을에서만 카메라가 좌우로도 따라감 (마을 밖은 항상 0)
  const targetX = vil ? clamp((R.snap ? R.snap.x : p.x) - view.w / 2, -WORLD.w, WORLD.w * 2 - view.w) : 0;
  R.camX = R.camX == null || !vil || Math.abs(targetX - R.camX) > 900 ? targetX : R.camX + (targetX - R.camX) * (1 - Math.exp(-dt * 9));
  const camY = view.camY = R.camY, camX = view.camX = R.camX, k = view.dpr * view.scale, vis = (y, m = 90) => y > camY - m && y < camY + view.h + m;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0b0720'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.save();
  if (on('flip')) { ctx.translate(view.w, view.h); ctx.rotate(Math.PI); }
  if (R.shake > 0 && !calmMotion) ctx.translate(view.w / 2, view.h / 2), ctx.scale(1.05, 1.05), ctx.translate(-view.w / 2, -view.h / 2), ctx.translate((Math.random() - 0.5) * 22 * R.shake, (Math.random() - 0.5) * 22 * R.shake);
  ctx.translate(-camX, -camY);

  // 바닥: 아래 지형부터 그려서 위 지형 경계가 덮도록
  if (vis(WORLD.baseTop + 380, 500)) { ctx.drawImage(baseGround(), 0, WORLD.baseTop, WORLD.w, WORLD.baseH + BASE_PAD); drawXmasBase(t); }
  ZONES.forEach((z, i) => {
    if (zoneBottom(i) < camY - 40 || zoneTop(i) > camY + view.h + 40) return;
    ctx.drawImage(ground(i), 0, zoneTop(i), WORLD.w, WORLD.zoneH + EDGE);
    drawXmasZone(i, t);   // 크리스마스 꾸미기: 쌓인 눈 + 가장자리 소품
    if (z.terrain === 'void') drawTiles(t, vis, zoneTop(i));
    if (z.terrain === 'lava' || z.terrain === 'hell') for (const f of FEATURES[i]) if (vis(f.y, 120)) drawLava(ctx, f, t);
    if (z.terrain === 'core') for (const f of FEATURES[i]) if (vis(f.y)) drawLaser(ctx, pen, f, t);
    if (z.terrain === 'sand') for (const f of FEATURES[i]) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(Math.floor(t * 6) * 0.6); ctx.lineWidth = 4; ctx.strokeStyle = '#5a351288'; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.55, 0, 4.2); ctx.stroke(); ctx.restore(); }
  });
  ZONES.forEach((z, i) => { if (zoneBottom(i) > camY - 60 && zoneTop(i) < camY + view.h + 60) drawXmasLights(i, t); });
  if (XMAS_MAIN && vis(WORLD.baseTop, 80)) drawXmasGarland(WORLD.baseTop, 7, t);
  ZONES.forEach((z, i) => { if (vis(zoneBottom(i))) drawBorder(z, i, t); });
  if (VILLAGE_BOTTOM + 200 > camY && VILLAGE_TOP - 200 < camY + view.h) drawVillage(camX, camY, t);
  if (TB_BOTTOM + 200 > camY && TB_TOP - 200 < camY + view.h) drawTBGround(camY, t);
  ctx.lineJoin = ctx.lineCap = 'round';

  // y좌표 순서로 그려 앞뒤가 자연스럽게 겹침
  const list = [];
  for (const it of R.items) if (it !== p.carry && vis(it.y, 150)) list.push([it.y + 20, () => drawGroundItem(it, t)]);
  ZONES.forEach((z, i) => { const b = bedOf(i); if (vis(b.y, 150)) list.push([b.y - 30, () => drawBedCached(b, i, R.owners[i].state === 'sleep')]); });
  { const b = bedOf(VZ), vo = R.owners[VZ]; if (vo && vis(b.y, 150)) list.push([b.y - 30, () => drawBedCached(b, VZ, true)]); if (vo && vis(vo.y, 150)) list.push([vo.y + 10, () => drawOwner(vo, t)]); }
  if (villageOpen() && vis(BASE_PORTAL.y, 120)) list.push([BASE_PORTAL.y, () => drawPortal(ctx, BASE_PORTAL.x, BASE_PORTAL.y, t, '산타 마을')]);
  if (vis(VILLAGE_PORTAL.y, 120)) list.push([VILLAGE_PORTAL.y, () => drawPortal(ctx, VILLAGE_PORTAL.x, VILLAGE_PORTAL.y, t, '기지로')]);
  // 트리버스터: 기지의 나무 포탈(열렸을 때), 마을의 기지로 포탈, 도끼 상점, 나무
  if (tbOpen() && vis(BASE_TB_PORTAL.y, 200)) list.push([BASE_TB_PORTAL.y, () => drawTreePortal(ctx, BASE_TB_PORTAL.x, BASE_TB_PORTAL.y, t, '트리버스터', 0.5)]);
  if (vis(TB_PORTAL.y, 200)) list.push([TB_PORTAL.y, () => drawTreePortal(ctx, TB_PORTAL.x, TB_PORTAL.y, t, '기지로')]);
  if (vis(AXE_SHOP.y, 200)) list.push([AXE_SHOP.y, () => drawAxeShop(t)]);
  if ((tbFuseOpen() || S.tbfuse) && vis(TBFUSE_AT.y, 220)) list.push([TBFUSE_AT.y, () => drawTbFuse(t)]);
  else if (tbFuseShown() && vis(TBFUSE_AT.y, 220)) list.push([TBFUSE_AT.y, () => drawTbFuseShadow(t)]);
  for (const tr of tbTrees()) if (vis(tr.y, 220)) list.push([tr.y, () => drawTBTree(tr, t)]);
  if (eventOn('concert') && vis(CONCERT_AT.y, 260)) list.push([CONCERT_AT.y, () => drawConcert(t)]);
  // 업데이트 5: 이클립스 룰렛, 알 제작 타워, 펫 부화기, 캔디 케인, 따라다니는 펫
  if (inTB()) {
    if (vis(SPIN_AT.y, 200)) list.push([SPIN_AT.y, () => drawSpinner(t)]);
    if (vis(EGG_TOWER.y, 200)) list.push([EGG_TOWER.y, () => drawEggTower(t)]);
    if (vis(INCUB.y, 200)) list.push([INCUB.y, () => drawIncubator(t)]);
    for (const c of R.canes || []) if (vis(c.y, 80)) list.push([c.y, () => drawCane(c, t)]);
  }
  if (S.pet && R.petPos && vis(R.petPos.y, 100)) list.push([R.petPos.y + 20, () => drawPet(t)]);
  for (const o of R.owners) if (vis(o.y, 150)) list.push([o.state === 'sleep' ? o.y + 10 : o.y + 30, () => drawOwner(o, t)]);
  ZONES.forEach((z, i) => { if (z.terrain === 'trees') FEATURES[i].forEach((f, n) => { if (vis(f.y, 170)) list.push([f.y + f.r * 0.5, () => drawTree(f, n, t)]); }); });
  if (!inTB() && bmOpen() && vis(BMARKET_AT.y, 200)) list.push([BMARKET_AT.y, () => drawBMarket(t)]);
  if (!inTB() && xtOn()) {
    if (vis(XT_TREE.y, 260)) list.push([XT_TREE.y, () => drawXTree(t)]);
    const st = xtState(); for (const o of xtOrbs()) if (!(st && st.got.includes(o.n)) && vis(o.y, 60)) list.push([o.y, () => drawXtOrb(o, t)]);
  }
  if (!inTB() && truckOn() && vis(TRUCK_AT.y, 200)) list.push([TRUCK_AT.y, () => drawTruck(t)]);
  if (vis(SHOP.y, 180)) list.push([SHOP.y, () => drawShop(t)], [FUSE.y, () => drawEnchant(t)], [TRIO_AT.y, () => drawTraitShadow(t)]);
  if (vis(PEN.y, 260)) {
    list.push([PEN.y - 4, () => { baked('fenceB' + (S.penSkin || ''), PEN.x - 14, PEN.y - 30, PEN.w + 28, 60, q => drawFence(q.c, q, PEN.y - 10, true, S.penSkin)); if (S.penSkin === 'lights') drawFenceBulbs(ctx, PEN.y - 10, t); }], [PEN.y + PEN.h + 6, () => { baked('fenceF' + (S.penSkin || ''), PEN.x - 14, PEN.y + PEN.h - 36, PEN.w + 28, 64, q => drawFence(q.c, q, PEN.y + PEN.h - 14, false, S.penSkin)); if (S.penSkin === 'lights') drawFenceBulbs(ctx, PEN.y + PEN.h - 14, t); }]);
    S.pen.forEach((it, n) => { if (penGone(it)) return; const c = penPos(n); list.push([c.y + 22, () => drawPenItem(it, c, t, n)]); });
    list.push([PEN.y + PEN.h + 7, drawPenSign]);
  }
  for (const g of R.gifts) if (vis(g.y, 150)) list.push([g.y + 20, () => drawGift(g, t)]);
  if (R.rudolph && vis(R.rudolph.y, 120)) list.push([R.rudolph.y + 30, () => drawRudolph(t)]);
  if (R.goblin && !tb && !vil && vis(R.goblin.y, 120)) list.push([R.goblin.y + 28, () => drawGoblin(t)]);
  list.push([p.y + 28, () => drawPlayer(p, t)]);
  if (typeof SV !== 'undefined' && SV.sid) { const z = SV.state().z, now = NET.now(); for (const [uid, o] of Object.entries(SV.peers)) if (o.z === z && vis(o.y, 120)) list.push([o.y + 28, () => drawPeer(o, t, now, uid === SV.target())]); }
  if (R.snap || R.hammer) list.push([(R.snap || R.hammer).y + 30, () => drawSnap(ctx, pen, t)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const e of list) e[1]();
  if (R.opening) drawOpening(R.opening, t);   // 럭키블럭 연출은 맨 앞에

  if (!calmMotion) ZONES.forEach((z, i) => { if (zoneBottom(i) > camY && zoneTop(i) < camY + view.h) drawAmbient(ctx, i, t); });
  for (const q of R.passes) if (zoneBottom(q.zone) > camY - 20 && zoneTop(q.zone) < camY + view.h + 20) drawPass(ctx, pen, q, t);
  for (const it of R.items) if (it !== p.carry && vis(it.y)) drawItemLabel(it);
  for (const q of R.particles) { ctx.globalAlpha = Math.min(1, q.life * 3); ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * Math.min(1, q.life * 2.4), 0, TAU); ctx.fill(); }
  for (const f of R.floaters) { ctx.globalAlpha = clamp(f.life * 2, 0, 1); label(f.text, f.x, f.y, 15, f.color); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (!tb && !vil) drawXmasSnowfall(t);
  drawBell(t);   // 메인 게임에만 내리는 눈
  drawOverlay(t);
  drawEclipseIntro();
  drawMinimap();
  if (stick && stick.moved) {
    const sx = stick.x / view.scale, sy = stick.y / view.scale;
    ctx.globalAlpha = 0.4; ctx.fillStyle = '#0b0720'; ctx.beginPath(); ctx.arc(sx, sy, 60, 0, TAU); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.globalAlpha = 0.85;
    const kx = sx + stick.dx * 46, ky = sy + stick.dy * 46, g = ctx.createRadialGradient(kx - 8, ky - 8, 2, kx, ky, 26); g.addColorStop(0, '#fff'); g.addColorStop(1, '#9fb0ff'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, ky, 24, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
}
// 트리버스터 영역: 숲 5칸 + 마을 바닥, 지형 이름표 (아래 줄부터)
function drawTBGround(camY, t) {
  ctx.fillStyle = '#12301a'; ctx.fillRect(-40, Math.max(camY - 40, TB_TOP - 400), view.w + 80, view.h + 80);
  for (const k of [...TB_IDS].sort((a, b) => TB_AREAS[b].row - TB_AREAS[a].row)) {
    const y = zoneTop(k);
    if (y > camY + view.h + 40 || y + WORLD.zoneH + EDGE < camY - 40) continue;
    ctx.drawImage(ground(k), 0, y, WORLD.w, WORLD.zoneH + EDGE);
  }
  drawEclipseWorld(camY, t);   // 이클립스 중에는 우주 (eclipse.js, 월드 고정이라 땅과 같이 움직임)
  for (const k of TB_IDS) if (zoneTop(k) + 26 > camY - 30 && zoneTop(k) < camY + view.h) label(k === TB_HUB ? 'TREE BUSTER × 서버 터뜨리기' : `${ZONES[k].name} · 도끼 ${TB_AREAS[k].lv}단계`, WORLD.w / 2, zoneTop(k) + 26, 16, '#ffffff', k === TB_HUB ? '#2f6a2ae6' : shade(TB_COLORS[TB_AREAS[k].lv].dark, -0.2) + 'e6');
}
// 나무: 흔드는 중이면 흔들림 + 진행 막대, 쉬는 중이면 남은 초, 도끼가 모자라면 자물쇠
function drawTBTree(tr, t) {
  const q = R.tbShake, mine = q && q.tr.key === tr.key, rest = treeRest(tr), locked = S.axeLv < tr.lv;
  const sway = mine && !calmMotion ? Math.sin(t * 30) * 0.12 : calmMotion ? 0 : Math.sin(t * 1.2 + tr.n) * 0.025;
  if (!locked && !rest && dist(R.player, tr) < 140) glow(ctx, tr.x, tr.y - 80, 90, TB_COLORS[tr.lv].glow, 0.25);
  if (R.eclA > 0) { glow(ctx, tr.x, tr.y - 80, 95, '#ffb02a', 0.22 * R.eclA); glow(ctx, tr.x, tr.y + 6, 60, '#ffe9a8', 0.18 * R.eclA, 18); }   // 이클립스: 나무 뒤 금빛
  if (rest || locked) ctx.globalAlpha = 0.75;
  pen.move(tr.x, tr.y, () => tbTreeArt(pen, tr.lv, sway, t));
  ctx.globalAlpha = 1;
  if (mine) {
    const k = Math.min(1, q.t / q.need);
    ctx.fillStyle = '#140d2cdd'; ctx.beginPath(); ctx.roundRect(tr.x - 40, tr.y + 14, 80, 10, 5); ctx.fill();
    ctx.fillStyle = '#9cff7a'; ctx.beginPath(); ctx.roundRect(tr.x - 39, tr.y + 15, 78 * Math.max(0.04, k), 8, 4); ctx.fill();
    label('흔드는 중!', tr.x, tr.y - 190, 13, '#08251f', '#9cff7a');
  } else if (locked) label(`🔒 도끼 ${tr.lv}단계`, tr.x, tr.y + 20, 12, '#ffffff', '#3a0d2cdd');
  else if (rest) label(`쉬는 중 ${Math.ceil(rest)}초`, tr.x, tr.y + 20, 12, '#ffe9c0', '#3a240ddd');
  else if (dist(R.player, tr) < 120) label('눌러서 흔들기', tr.x, tr.y + 20, 12, '#08251f', '#9cff7a');
}
// 콘서트: 일반 숲 가운데 무대에서 농부와 대장장이가 박자에 맞춰 춤
const CONCERT_AT = { x: WORLD.w / 2, y: zoneTop(-11) + 230 };
const CONCERT_BPS = 2.1;
function drawConcert(t) {
  const { x, y } = CONCERT_AT, beat = calmMotion ? 0 : t * CONCERT_BPS, b = Math.abs(Math.sin(beat * Math.PI));
  pen.move(x, y, () => concertStageArt(pen, t));
  const lights = ['#ff5a6a', '#ffe14a', '#7ad8ff', '#9cff7a'];
  if (!calmMotion) for (let k = 0; k < 4; k++) { const on = Math.floor(beat * 2 + k) % 2; ctx.globalAlpha = on ? 0.32 : 0.1; ctx.fillStyle = lights[k]; ctx.beginPath(); ctx.moveTo(x - 66 + k * 44, y - 118); ctx.lineTo(x - 96 + k * 50, y - 6); ctx.lineTo(x - 50 + k * 50, y - 6); ctx.closePath(); ctx.fill(); }
  ctx.globalAlpha = 1;
  pen.move(x - 34, y - 26 - b * 12, () => farmerArt(pen, beat), Math.sin(beat * Math.PI) * 0.12, 0.62);
  pen.move(x + 36, y - 26 - (1 - b) * 12, () => smithBodyArt(pen, beat * 3), -Math.sin(beat * Math.PI) * 0.12, 0.55);
  if (!calmMotion) for (let k = 0; k < 5; k++) { const f = (t * 0.45 + k / 5) % 1; ctx.globalAlpha = 1 - f; label(k % 2 ? '♪' : '♫', x - 80 + k * 40 + Math.sin(t * 2 + k) * 10, y - 120 - f * 90, 18, lights[k % 4]); }
  ctx.globalAlpha = 1;
  label(`콘서트! ${clockText(eventLeft('concert'))} · 캐기 빨라짐`, x, y + 22, 12, '#3a0d2c', '#ffd23fee');
}
// ---------- 업데이트 5: 트리버스터 겨울 ----------
// 이클립스 중 트리버스터 맵: 남보라 우주 하늘 + 별 + 하늘의 이클립스와 고리 행성 (바닥 위, 나무 아래)
function drawSpinner(t) {
  const hot = isHot('spin'), ready = S.spins > 0;
  lightPool(SPIN_AT.x, SPIN_AT.y, 80, ready ? '#ffd23f' : '#b98aff', t);
  if (ready) readyRays(SPIN_AT.x, SPIN_AT.y - 70, 95, '#ffd23f', t);
  if (hot || ready) glow(ctx, SPIN_AT.x, SPIN_AT.y - 60, 100, '#ffb02a', ready ? 0.45 + (calmMotion ? 0 : Math.sin(t * 4) * 0.12) : 0.3);
  drawBuilding('spinner', SPIN_AT.x, SPIN_AT.y, 0.8);
  // 둘레를 도는 금빛 반짝이 3개
  if (!calmMotion) for (let k = 0; k < 3; k++) { const a = t * 1.6 + k * TAU / 3; star(ctx, SPIN_AT.x + Math.cos(a) * 62, SPIN_AT.y - 60 + Math.sin(a) * 22, 4 + Math.sin(t * 5 + k) * 1.5, k % 2 ? '#ffffff' : '#ffe14a'); }
  goldLabel(ready ? '이클립스 룰렛 · 1회 남음!' : '이클립스 룰렛', SPIN_AT.x, SPIN_AT.y + 18, 12, ready ? '#ffe9a8' : '#fff6d8');
}
function drawEggTower(t) {
  const hot = isHot('eggtower'), ok = (S.shards || 0) >= SHARD_PER_EGG || (eventOn('limegg') && (S.shards || 0) >= EGGS.limited.cost);
  lightPool(EGG_TOWER.x, EGG_TOWER.y, 70, '#ffe9a8', t);
  if (ok) readyRays(EGG_TOWER.x, EGG_TOWER.y - 100, 70, '#ffd23f', t);
  if (hot || ok) glow(ctx, EGG_TOWER.x, EGG_TOWER.y - 60, 90, '#ffe9a8', 0.35);
  drawBuilding('eggtower', EGG_TOWER.x, EGG_TOWER.y, 0.8);
  const fs = Math.min(1, (S.shards || 0) / SHARD_PER_EGG);
  ctx.fillStyle = '#140d2ccc'; ctx.beginPath(); ctx.roundRect(EGG_TOWER.x - 34, EGG_TOWER.y + 32, 68, 6, 3); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.roundRect(EGG_TOWER.x - 33, EGG_TOWER.y + 33, 66 * Math.max(0.03, fs), 4, 2); ctx.fill();
  goldLabel(`알 제작 · 조각 ${S.shards || 0}/${SHARD_PER_EGG}`, EGG_TOWER.x, EGG_TOWER.y + 18, 11, ok ? '#ffe9a8' : '#fff6d8');
}
function drawIncubator(t) {
  const hot = isHot('incub'), left = hatchLeft(), ready = S.hatch && left <= 0;
  lightPool(INCUB.x, INCUB.y, 75, ready ? '#ffd23f' : '#ffb04a', t);
  if (ready) readyRays(INCUB.x, INCUB.y - 70, 90, '#ffd23f', t);
  if (hot || S.hatch) glow(ctx, INCUB.x, INCUB.y - 60, 100, ready ? '#ffd23f' : '#ffb04a', 0.35 + (calmMotion ? 0 : Math.sin(t * 3) * 0.1));
  drawBuilding('incubator', INCUB.x, INCUB.y, 0.8);
  if (S.hatch && !ready) ringGauge(INCUB.x + 52, INCUB.y - 100, 14, 1 - left / HATCH_MS, '#ffb04a', t);
  goldLabel(ready ? '부화 완료! 눌러서 받기' : S.hatch ? `부화 중 ${clockText(left)}` : `펫 부화기 · 알 ${totalEggs()}개`, INCUB.x, INCUB.y + 18, 11, ready ? '#ffe9a8' : '#fff6d8');
}
let caneSprite = null;
function drawCane(c, t) {
  if (!caneSprite) caneSprite = icon('cane');
  const y = c.y - Math.max(0, c.fall) * Math.max(0, c.fall) * 500;
  if (c.fall <= 0) glow(ctx, c.x, c.y, 22, '#ff5a6a', 0.3);
  ctx.save(); ctx.translate(c.x, y); ctx.rotate(c.rot + (calmMotion ? 0 : Math.sin(t * 3 + c.x) * 0.08)); ctx.drawImage(caneSprite, -22, -22, 44, 44); ctx.restore();
}
// 펫: 플레이어 뒤를 살짝 늦게 따라옴 (R.petPos는 updatePet이 움직임)
const petSprites = {};
function drawPet(t) {
  const q = R.petPos, id = S.pet;
  if (!petSprites[id]) petSprites[id] = icon('pet_' + id);
  const hop = calmMotion ? 0 : Math.abs(Math.sin(t * 6)) * (q.moving ? 6 : 1.5);
  shadow(ctx, q.x, q.y + 18, 16, 0.4);
  ctx.save(); ctx.translate(q.x, q.y - hop); if (q.face < 0) ctx.scale(-1, 1); ctx.drawImage(petSprites[id], -26, -30, 52, 52); ctx.restore();
}
// 트리버스터 숲 퓨즈 (업데이트 4 예정): 검정 실루엣 + 붉은 빛, 눌러도 반응 없음
let tbFuseShadowSprite = null;
function drawTbFuseShadow(t) {
  const b = BUILD_ART.tbfuse, { x, y } = TBFUSE_AT, k = 0.62;
  if (!tbFuseShadowSprite) tbFuseShadowSprite = silhouette(buildingSprite('tbfuse'), '#05030c');
  shadow(ctx, x, y + 2, b.box[2] * k * 0.42, 0.7);
  glow(ctx, x, y - 70, 110, '#ff2a4a', 0.16 + (calmMotion ? 0 : Math.sin(t * 2) * 0.05));
  ctx.globalAlpha = 0.94; ctx.drawImage(tbFuseShadowSprite, x + b.box[0] * k, y + b.box[1] * k, b.box[2] * k, b.box[3] * k); ctx.globalAlpha = 1;
  label('곧 출시됩니다', x, y + b.box[1] * k - 10, 11, '#ffd0d8', '#140d2cd0');
  label('트리버스터 퓨즈 ???', x, y + 18, 12, '#9a92b8', '#140d2ce6');
}
// 공개된 트리버스터 숲 퓨즈: 진짜 건물 + 돌아가는 중이면 흔들림/남은 시간, 완성이면 반짝
function drawTbFuse(t) {
  const { x, y } = TBFUSE_AT, hot = isHot('tbfuse'), run = !!S.tbfuse, left = tbFuseLeft(), ready = run && left <= 0;
  if (hot || run) glow(ctx, x, y - 80, 120, ready ? '#ffd23f' : '#9cff7a', 0.3 + (calmMotion ? 0 : Math.sin(t * 3) * 0.08));
  const wob = run && !ready && !calmMotion ? Math.sin(t * 30) * 0.6 : 0;
  drawBuilding('tbfuse', x + wob, y, 0.62);
  if (ready) label('완성! 눌러서 획득', x, y + 18, 12, '#3a1c08', '#ffd23f');
  else if (run) label(`숲 퓨즈 ${fuseTime(left)}`, x, y + 18, 12, '#08251f', '#9cff7a');
  else label(hot ? '눌러서 숲 퓨즈' : '트리버스터 숲 퓨즈', x, y + 18, 12, hot ? '#3a1c08' : '#ffffff', hot ? '#9cff7a' : '#140d2ce6');
}
function drawAxeShop(t) {
  const hot = isHot('axe');
  if (hot) glow(ctx, AXE_SHOP.x, AXE_SHOP.y - 70, 110, '#ffd23f', 0.35);
  drawBuilding('axeshop', AXE_SHOP.x, AXE_SHOP.y, 0.85);
  label(hot ? '눌러서 도끼 강화' : `도끼 상점 · ${S.axeLv ? AXE_NAMES[S.axeLv - 1] : '도끼 없음'}`, AXE_SHOP.x, AXE_SHOP.y + 18, 13, hot ? '#3a1c08' : '#ffffff', hot ? '#ffd23f' : '#140d2ce6');
}
// 산타 마을: 십자 밖은 밤하늘 + 눈발, 아래 줄부터 그려서 위 지형 경계가 덮음. 지형마다 이름표
function drawVillage(camX, camY, t) {
  ctx.fillStyle = '#0d1430'; ctx.fillRect(camX - 40, Math.max(camY - 40, VILLAGE_TOP - 400), view.w + 80, view.h + 80);
  if (!calmMotion) { ctx.fillStyle = '#ffffff'; for (let n = 0; n < 40; n++) { const f = (t * (0.05 + (n % 5) * 0.012) + n * 0.137) % 1, x = camX + ((n * 97.3) % view.w) + Math.sin(t + n) * 10, y = camY + f * view.h; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x, y, 1.5 + (n % 3), 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
  for (const k of [...VIL_IDS].sort((a, b) => VAREAS[b].row - VAREAS[a].row)) {
    const x = zoneLeft(k), y = zoneTop(k);
    if (x > camX + view.w + 20 || x + WORLD.w < camX - 20 || y > camY + view.h + 40 || y + WORLD.zoneH + EDGE < camY - 40) continue;
    ctx.drawImage(ground(k), x, y, WORLD.w, WORLD.zoneH + EDGE);
  }
  for (const k of VIL_IDS) label(ZONES[k].name, zoneLeft(k) + WORLD.w / 2, zoneTop(k) + 26, 16, '#ffffff', k === VZ ? '#b81e30e6' : '#1f6a46e6');
}
// 럭키블럭: 손에서 앞으로 떨어짐 -> 통통 -> 흔들리며 빛 -> 펑! 캐릭터 등장
function drawOpening(o, t) {
  const d = defOf(o.it), color = RARITY[d.rarity].color, T = OPEN_T;
  let x = o.x, y = o.y, rot = 0, s = 64;
  if (o.t < T.land) {
    const k = o.t / T.land;
    x = o.x0 + (o.x - o.x0) * k; y = o.y0 + (o.y - o.y0) * k - Math.sin(k * Math.PI) * 70; rot = k * TAU;
  } else if (o.t < T.land + 0.2) y -= Math.sin((o.t - T.land) / 0.2 * Math.PI) * 14;
  else if (o.t < T.shake) { const k = (o.t - T.land - 0.2) / (T.shake - T.land - 0.2); x += Math.sin(o.t * 70) * 5 * k; glow(ctx, x, y, 40 + k * 50, color, 0.4 + k * 0.5); s = 64 + k * 10; }
  shadow(ctx, o.x, o.y + 30, 28, 0.55);
  if (!o.popped) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(icon(blockIcon(o.block)), -s / 2, -s / 2, s, s); ctx.restore(); return; }
  const k = o.t - T.shake, fade = clamp((T.done - o.t) / 0.4, 0, 1);
  ctx.save(); ctx.translate(o.x, o.y - 30); ctx.rotate(t * 0.8); ctx.globalAlpha = 0.5 * fade;
  for (let n = 0; n < 12; n++) { ctx.rotate(TAU / 12); ctx.fillStyle = n % 2 ? color : '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-12, -130); ctx.lineTo(12, -130); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
  glow(ctx, o.x, o.y - 30, 90, color, 0.7 * fade);
  const pop = k < 0.25 ? 0.3 + k / 0.25 * 0.95 : k < 0.45 ? 1.25 - (k - 0.25) / 0.2 * 0.25 : 1;
  drawAura(ctx, d.rarity, o.x, o.y - 30, t);
  drawItem(ctx, o.it.id, lookOf(o.it), o.x, o.y - 30 - Math.min(1, k * 4) * 24, 104 * pop, t, 7);
  label(d.name, o.x, o.y + 38, 17, '#ffffff', shade(color, -0.55) + 'ee');
  label(RARITY[d.rarity].name, o.x, o.y + 62, 13, color);
  if (o.first) label('새로운 캐릭터!', o.x, o.y - 112, 18, '#ffe14a');
}
function drawTiles(t, vis, top) {
  for (let r = 0; r < WORLD.zoneH / TILE_H; r++) for (let c = 0; c < WORLD.w / TILE_W; c++) {
    const x = c * TILE_W, y = top + r * TILE_H;
    if (!vis(y)) continue;
    const s = R.tiles.get(c + ',' + Math.floor(y / TILE_H));
    if (s && s.hole) { if (s.t < 0.5) { ctx.globalAlpha = 1 - s.t * 2; ctx.drawImage(tileSprite((r + c) % 2), x, y, TILE_W, TILE_H + 14); ctx.globalAlpha = 1; } continue; }
    ctx.drawImage(tileSprite(s ? 2 : (r + c) % 2), x + (s ? Math.sin(t * 46) * 2 : 0), y + (s ? 2 : Math.sin(t * 1.4 + c + r * 2) * 1.6), TILE_W, TILE_H + 14);
  }
}
// 움직이지 않는 그림은 한 번만 그려 재사용. (x, y, w, h)는 그림이 차지하는 영역
const bakedCache = new Map();
function baked(key, x, y, w, h, draw) {
  let k = bakedCache.get(key);
  if (!k) { k = layer(Math.ceil(w * 2), Math.ceil(h * 2), c => { c.scale(2, 2); c.translate(-x, -y); draw(mkPen(c)); }); bakedCache.set(key, k); }
  ctx.drawImage(k, x, y, w, h);
}
function bakedText(p, s, x, y, size, color) { p.c.font = `800 ${size}px ${FONT}`; p.c.textAlign = 'center'; p.c.textBaseline = 'middle'; p.c.fillStyle = color; p.c.fillText(s, x, y); }
function drawBedCached(b, i, occupied) {
  ctx.save(); ctx.translate(b.x, b.y);
  baked(`bed${i}${occupied}`, -100, -60, 200, 150, p => drawBed(p, i, occupied, 0));
  ctx.restore();
}
function drawBorder(z, i, t) {
  const y = zoneBottom(i), ok = speedStat() >= z.owner.req, col = ok ? '#48ffd2' : '#ff4f78', cx = WORLD.w / 2, cy = y - 34;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = col + '40'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD.w, y); ctx.stroke();
  ctx.setLineDash([22, 16]); ctx.lineDashOffset = calmMotion ? 0 : -t * 26; ctx.lineWidth = 5; ctx.strokeStyle = '#120a24aa'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
  ctx.restore();
  for (const x of [16, WORLD.w - 16]) {
    ctx.save(); ctx.translate(x, y); glow(ctx, 0, -32, 20, col, 0.6 + Math.sin(t * 4) * 0.15);
    baked(`post${ok}`, -24, -46, 48, 76, p => { shadow(p.c, 0, 14, 14); p.rect(-6, -26, 12, 40, '#39406a', 4, 2.4); p.circ(0, -32, 7, col, 2); });
    ctx.restore();
  }
  ctx.save(); ctx.translate(cx, cy);
  baked(`sign${i}${ok}`, -170, -50, 340, 100, p => {
    const c = p.c; c.font = `800 21px ${FONT}`;
    const w = Math.max(c.measureText(z.name).width + 66, 210);
    c.save(); c.shadowColor = '#0a042088'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#191433f2'; c.beginPath(); c.roundRect(-w / 2, -27, w, 54, 13); c.fill(); c.restore();
    c.lineWidth = 2.5; c.strokeStyle = col; c.beginPath(); c.roundRect(-w / 2, -27, w, 54, 13); c.stroke();
    p.circ(-w / 2 + 4, -22, 13, col, 2.4); p.text(i + 1, -w / 2 + 4, -21, 16, '#120a24', FONT);
    bakedText(p, z.name, 4, -10, 20, '#ffffff'); bakedText(p, `필요 스피드 ${z.owner.req}  ${ok ? '훔치기 가능' : '부족'}`, 0, 13, 13, col);
  });
  ctx.restore();
}
function drawTree(f, n, t) {
  const p = R.player, near = Math.abs(p.x - f.x) < 50 && p.y < f.y && p.y > f.y - 105, w = f.r * 4.1, h = w * 1.25;
  shadow(ctx, f.x, f.y + f.r * 0.55, f.r * 1.5, 0.6);
  ctx.save(); ctx.translate(f.x, f.y + f.r * 0.8); ctx.transform(1, 0, calmMotion ? 0 : Math.sin(t * 1.2 + n) * 0.022, 1, 0, 0); if (near) ctx.globalAlpha = 0.5;
  ctx.drawImage(treeSprite(n), -w / 2, -h * 0.9, w, h); ctx.restore();
}
function drawGroundItem(it, t) {
  const d = defOf(it), fall = Math.max(0, it.fall), age = R.time - it.born, pop = fall > 0 ? 1 : Math.min(1, 0.4 + age * 4), size = 82 * pop, near = it === R.nearest;
  drawAura(ctx, d.rarity, it.x, it.y, t);
  if (it.gold) glow(ctx, it.x, it.y + 4, 46, '#ffd23f', 0.4);
  if (it.wild && fall <= 0) { glow(ctx, it.x, it.y, 60, '#ffcf33', 0.3 + (calmMotion ? 0 : Math.sin(t * 3) * 0.1)); label('퓨즈 캐릭터 · 안 사라짐', it.x, it.y + 46, 10, '#4a2800', '#ffcf33ee'); }
  shadow(ctx, it.x, it.y + 27, 24 * (1 - Math.min(0.6, fall)), 0.6);
  if (near) { ctx.save(); ctx.translate(it.x, it.y + 27); ctx.scale(1, 0.42); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 33 + Math.sin(t * 8) * 2, 0, TAU); ctx.stroke(); ctx.restore(); }
  const fade = it.life - age < 3 && !calmMotion && Math.sin(t * 18) > 0;
  if (fade) ctx.globalAlpha = 0.35;
  drawItem(ctx, it.id, lookOf(it), it.x, it.y - fall * fall * 900, size, t, it.uid);
  ctx.globalAlpha = 1;
  if (fall <= 0) drawTraits(ctx, pen, it, it.x, it.y, size, t);
}
function drawItemLabel(it) {
  const d = defOf(it), r = rarOf(it), near = it === R.nearest;
  if (it.fall > 0) return;
  if (it.pin && !near) { label('내 것', it.x, it.y - 50, 12, '#08251f', '#48ffd2'); return; }
  if (!near && r.order < 2) return;
  label(near ? `[${r.name}] ${itemName(it)}` : r.name, it.x, it.y - 50, near ? 14 : 12, it.gold ? '#ffe07a' : r.color, '#140d2ce6');
  if (near) {
    const need = ZONES[it.zone].owner.req, bad = !it.away && speedStat() < need;
    label(bad ? `스피드 ${need} 필요` : `초당 ${fmt(itemIncome(it))} 코인`, it.x, it.y + 50, 13, bad ? '#ff8a9c' : '#ffe14a', '#140d2ce6');
  }
}
function drawPenItem(it, c, t, n) {
  drawAura(ctx, defOf(it).rarity, c.x, c.y, t); shadow(ctx, c.x, c.y + 26, 24, 0.55);
  drawItem(ctx, it.id, lookOf(it), c.x, c.y, 80, t, n);
  drawTraits(ctx, pen, it, c.x, c.y, 80, t);
}
function drawPenSign() {
  const x = PEN.x + PEN.w / 2, y = PEN.y - 22;
  ctx.save(); ctx.translate(x, y);
  baked('penSign' + S.pen.length, -110, -34, 220, 70, p => {
    p.c.save(); p.c.shadowColor = '#0a042088'; p.c.shadowBlur = 12; p.c.shadowOffsetY = 6; p.rect(-92, -18, 184, 36, '#d9964f', 9, 2.6); p.c.restore();
    for (const s of [-84, 84]) p.circ(s, 0, 2.6, '#7a4a22', 0);
    const text = `내 우리 ${S.pen.length}/${BALANCE.penSlots}`; bakedText(p, text, 0, 1.6, 18, '#4a2810'); bakedText(p, text, 0, 0, 18, '#fff8e8');
  });
  ctx.restore();
  if (!S.pen.length) label('인벤토리에서 물건을 장착하세요', x, PEN.y + 76, 15, '#ffffff', '#1b3d18cc');
  S.pen.forEach((it, n) => label(penGone(it) ? `도둑맞음! ${Math.ceil(it.gob - R.time)}s` : `초당 ${fmt(itemIncome(it))}`, PEN.x + PEN.w * (n + 0.5) / BALANCE.penSlots, PEN.y + PEN.h + 4, 12, '#ffe14a', '#140d2ce6'));
}
// 스피드 상점 건물
function drawShop(t) {
  const hot = isHot('speed'), b = calmMotion ? 0 : Math.sin(t * 2) * 1.6;
  ctx.save(); ctx.translate(SHOP.x, SHOP.y);
  if (hot) glow(ctx, 0, -60, 120, '#48ffd2', 0.45);
  baked('shopBack', -110, -110, 220, 160, p => { shadow(p.c, 0, 2, 78, 0.7); p.rect(-58, -92, 116, 92, '#6a58cc', 8, 3); p.rect(-50, -66, 100, 44, '#2a2156', 5, 2.4); });
  ctx.save(); ctx.translate(0, b * 0.8);
  baked('shopClerk', -30, -92, 60, 90, p => p.move(0, -42, () => { p.rect(-14, -6, 28, 24, '#ffb03a', 8, 2.2); p.path(c => c.roundRect(-16, -30, 32, 27, 11), '#e9fff8', 2.4, [-16, -30, 32, 27]); p.rect(-12, -25, 24, 16, '#12302e', 6, 1.8); p.flat(c => { c.roundRect(-8, -22, 4, 8, 2); c.roundRect(4, -22, 4, 8, 2); }, '#ffe14a'); }));
  ctx.restore();
  baked('shopFront', -80, -112, 160, 120, p => {
    p.rect(-64, -28, 128, 14, '#f0b060', 5, 2.6); p.rect(-58, -14, 116, 14, '#43358f', 3, 2.4);
    for (const k of [-40, 40]) p.move(k, -33, () => { p.rect(-5, -8, 10, 14, k < 0 ? '#48ffd2' : '#ff6fae', 3, 1.8); p.rect(-3, -12, 6, 4, '#ffffff', 1, 1.4); });
    for (let i = 0; i < 6; i++) p.path(c => { const a = -66 + i * 22; c.moveTo(a, -104); c.lineTo(a + 22, -104); c.lineTo(a + 22, -84); c.arc(a + 11, -84, 11, 0, Math.PI); c.closePath(); }, i % 2 ? '#f5f7ff' : '#28c8a8', 2.2, [-66, -104, 132, 36]);
  });
  glow(ctx, 0, -126, 80, '#48ffd2', 0.35 + Math.sin(t * 4) * 0.1, 40);
  ctx.translate(0, b);
  baked('shopSign', -70, -156, 140, 60, p => {
    p.rect(-60, -146, 120, 36, '#231c48', 10, 3); p.c.lineWidth = 2; p.c.strokeStyle = '#48ffd2'; p.c.beginPath(); p.c.roundRect(-56, -142, 112, 28, 7); p.c.stroke();
    p.poly([-42, -142, -53, -126, -45, -126, -50, -113, -35, -131, -43, -131], '#ffe14a', 2); bakedText(p, '스피드 상점', 10, -127, 15, '#ffffff');
  });
  ctx.restore();
  if (hot) label('눌러서 강화', SHOP.x, SHOP.y + 18, 14, '#08251f', '#48ffd2');
}
// 로얄 퓨즈 (그림은 art-royal.js)
const fuseTime = ms => { const s = Math.ceil(ms / 1000), two = v => String(v).padStart(2, '0'); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };
const buildingCache = {};
function buildingSprite(id) {
  const b = BUILD_ART[id];
  return buildingCache[id] || (buildingCache[id] = finish(layer(b.box[2] * 2, b.box[3] * 2, c => { c.scale(2, 2); c.translate(-b.box[0], -b.box[1]); b.draw(mkPen(c)); }), 6));
}
function drawBuilding(id, x, y, k) {
  const b = BUILD_ART[id];
  shadow(ctx, x, y + 2, b.box[2] * k * 0.42, 0.7);
  ctx.drawImage(buildingSprite(id), x + b.box[0] * k, y + b.box[1] * k, b.box[2] * k, b.box[3] * k);
}
// 트리 채우기 미니게임: 큰 트리 + 넣은 개수만큼 빛나는 오너먼트 + 진행 라벨, 지형의 빛나는 재료
let xtOrbSprite = null;
function drawXtOrb(o, t) {
  if (!xtOrbSprite) xtOrbSprite = icon('xtorb');
  const b = calmMotion ? 0 : Math.sin(t * 3 + o.n) * 4;
  lightPool(o.x, o.y + 14, 30, '#ffe14a', t);
  glow(ctx, o.x, o.y + b, 34, '#ffe14a', 0.45 + (calmMotion ? 0 : Math.sin(t * 5 + o.n) * 0.12));
  ctx.drawImage(xtOrbSprite, o.x - 26, o.y - 26 + b, 52, 52);
}
function drawXTree(t) {
  const { x, y } = XT_TREE, st = xtState(), put = st ? st.put : 0, done = st && st.done;
  lightPool(x, y, 120, done ? '#ffe14a' : '#5dff7a', t);
  glow(ctx, x, y - 90, 130, '#ffe14a', 0.18 + put / XTREE.need * 0.35 + (calmMotion ? 0 : Math.sin(t * 2) * 0.04));
  const K = XT_TREE.k;
  drawBuilding('xtree', x, y, K);
  for (let k = 0; k < XT_SLOTS.length; k++) {
    const s = XT_SLOTS[k], on = k < put, sx = x + s.x * K, sy = y + s.y * K;
    if (on) glow(ctx, sx, sy, 13, '#ffe14a', 0.6 + (calmMotion ? 0 : Math.sin(t * 4 + k) * 0.2));
    ctx.fillStyle = on ? '#ffe14a' : '#1a3a26'; ctx.strokeStyle = on ? '#fff6c0' : '#0e2416'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, on ? 5.6 : 4.4, 0, TAU); ctx.fill(); ctx.stroke();
  }
  star(ctx, x, y - 214 * K, done ? 14 : 10, done ? '#ffe14a' : '#8a8a6a');
  if (done && !calmMotion) readyRays(x, y - 214 * K, 60, '#ffe14a', t);
  goldLabel(done ? '트리 완성!' : `트리에 넣기 ${put}/${XTREE.need}`, x, y + 24, 14);
}
// 크리스마스 블랙마켓 (1번 지형 왼쪽)
function drawBMarket(t) {
  const { x, y } = BMARKET_AT, hot = isHot('bmarket');
  lightPool(x, y, 86, '#b06bff', t);
  glow(ctx, x, y - 70, 100, '#b06bff', hot ? 0.5 : 0.25 + (calmMotion ? 0 : Math.sin(t * 2) * 0.05));
  drawBuilding('bmarket', x, y, 0.72);
  if (!calmMotion) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = t * 1.1 + i * TAU / 4; star(ctx, x + Math.cos(a) * 52, y - 70 + Math.sin(a) * 16, 2.6, i % 2 ? '#ffd23f' : '#ff7ad9'); } ctx.restore(); }
  label(hot ? '눌러서 블랙마켓' : '블랙마켓', x, y + 18, 13, hot ? '#1a1426' : '#ffd23f', hot ? '#ffd23f' : '#1a1426e6');
  if (!bmReleased()) label('관리자만 (공개 전)', x, y - 128, 11, '#ffffff', '#b81e30e6');
}
// 한정 트럭: 처음 3초 오른쪽 밖에서 들어오고, 마지막 3초 왼쪽으로 빠져나감. 위에 남은 수량
const TRUCK_DRIVE = 3000;
function truckX(age) {
  if (age < TRUCK_DRIVE) { const k = 1 - Math.pow(1 - age / TRUCK_DRIVE, 3); return WORLD.w + 140 + (TRUCK_AT.x - WORLD.w - 140) * k; }
  const out = TRUCK.ms - age;
  if (out < TRUCK_DRIVE) { const k = Math.pow(1 - out / TRUCK_DRIVE, 2); return TRUCK_AT.x + (-180 - TRUCK_AT.x) * k; }
  return TRUCK_AT.x;
}
function drawTruck(t) {
  const age = truckAge(), x = truckX(age), y = TRUCK_AT.y, hot = isHot('truck'), moving = age < TRUCK_DRIVE || TRUCK.ms - age < TRUCK_DRIVE;
  const bob = moving && !calmMotion ? Math.sin(t * 18) * 1.4 : 0;
  lightPool(x, y, 96, '#ffd23f', t);
  if (hot) glow(ctx, x, y - 60, 120, '#ffd23f', 0.45);
  shadow(ctx, x, y + 2, 82, 0.7);
  ctx.save(); ctx.translate(x, y + bob); if (age >= TRUCK.ms - TRUCK_DRIVE) ctx.scale(-1, 1);
  const b = BUILD_ART.truck, k = 0.78; ctx.drawImage(buildingSprite('truck'), b.box[0] * k, b.box[1] * k, b.box[2] * k, b.box[3] * k);
  ctx.restore();
  if (!moving) {
    const left = truckStock();
    goldLabel(`남은 수량: ${left}`, x, y - 104, 14);
    label(hot ? '눌러서 만들기' : left ? 'LIMITED TRUCK' : 'SOLD OUT!!', x, y + 18, 13, hot ? '#3a1c08' : '#ffffff', hot ? '#ffd23f' : left ? '#b81e30e6' : '#140d2ce6');
  }
}
// 업데이트 6: 인첸트 머신 (퓨즈 머신 자리). 정각 1초 동안만 충전, 나머지는 SOLD OUT!!
function drawEnchant(t) {
  const { x, y } = FUSE, hot = isHot('enchant'), open = enchantOpenNow();
  lightPool(x, y, 80, '#b98aff', t);
  if (open) readyRays(x, y - 90, 110, '#ffe14a', t);
  glow(ctx, x, y - 90, 90, '#b98aff', hot ? 0.5 : 0.3 + (calmMotion ? 0 : Math.sin(t * 2) * 0.06));
  drawBuilding('enchant', x, y, 0.8);
  if (!calmMotion) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * TAU / 5; star(ctx, x + Math.cos(a) * 40, y - 92 + Math.sin(a) * 14, 3, i % 2 ? '#ffffff' : '#d8b8ff'); } ctx.restore(); }
  if (S.fuse) label(fuseLeft() <= 0 ? '퓨즈 완료! 눌러서 받기' : `퓨즈 ${fuseTime(fuseLeft())}`, x, y - 150, 11, '#4a2800', '#ffcf33ee');
  goldLabel(open ? '지금 충전! 빨리!' : hot ? '눌러서 인첸트' : '인첸트 머신', x, y + 18, 12, open ? '#ffe14a' : '#fff6d8');
}
function drawFuse(t) {
  const hot = isHot('fuse'), run = !!S.fuse, left = fuseLeft(), ready = run && left <= 0, k = run ? 1 - left / BALANCE.fuseMs : 0;
  const x = FUSE.x + 4 + (run && !ready && !calmMotion ? Math.sin(t * 30) * 0.6 : 0), y = FUSE.y, sx = x + 17, sy = y - 28;   // sx, sy: 셔터 가운데
  if (hot || ready) glow(ctx, sx, y - 70, 130, ready ? '#ffe14a' : '#ffcf33', ready ? 0.5 + Math.sin(t * 5) * 0.15 : 0.4);
  const holy = fuseKind() === 'holy';
  drawBuilding(holy ? 'holyfuse' : 'royalfuse', x, y, 0.72);
  if (run && !ready) {
    glow(ctx, sx, sy, 50, '#ff8a3a', 0.45 + Math.sin(t * 6) * 0.15, 30);
    S.fuse.mats.forEach((m, n) => { ctx.globalAlpha = 1 - k * 0.6; drawItem(ctx, m.id, m.gold, sx - 30 + n * 20, sy - 6, 24, t, n); });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1a1038'; ctx.beginPath(); ctx.roundRect(sx - 36, sy + 14, 72, 8, 4); ctx.fill();
    ctx.fillStyle = '#ffcf33'; ctx.beginPath(); ctx.roundRect(sx - 35, sy + 15, 70 * Math.max(0.03, k), 6, 3); ctx.fill();
  }
  if (ready) {
    const g = ctx.createLinearGradient(0, sy - 30, 0, sy + 28); g.addColorStop(0, '#fff6c0ee'); g.addColorStop(1, '#ffcf3300');
    ctx.fillStyle = g; ctx.fillRect(sx - 40, sy - 28, 80, 56);
    star(ctx, sx, sy - 4, 16 + Math.sin(t * 6) * 2, '#fff3a0'); label('?', sx, sy - 3, 20, '#ffffff');
    for (let n = 0; n < 5; n++) { const a = t * 1.2 + n * TAU / 5; star(ctx, sx + Math.cos(a) * 70, y - 70 + Math.sin(a) * 50, 5 + Math.sin(t * 6 + n) * 2.4, '#fff3a0'); }
  }
  drawLuckClover(ctx, t);
  if (ready) label('완료! 눌러서 획득', sx, y + 18, 14, '#4a2800', '#ffe14a');
  else if (run) label(fuseTime(left), sx, y + 18, 14, '#fff3c0', '#3a1c4aee');
  else label(hot ? '눌러서 퓨즈' : fuseName(), sx, y + 18, 13, hot ? '#3a1c08' : '#ffffff', hot ? '#ffcf33' : '#140d2ce6');
  // 삭제 예고 (건물 꼭대기 위에 작게). 삭제된 뒤에는 돌리던 퓨즈가 있는 사람에게만 남음
  if (holy) return;
  if (!trioReleased()) label('곧 삭제됩니다', sx - 14, y - 160, 11, '#ff8a8a', '#140d2cd0');
  else label('결과를 받으면 퓨즈가 사라져요', sx - 14, y - 160, 10, '#ffd0d0', '#140d2cd0');
}
// 어뷰즈까지 남은 시간 "15시간 3분 9초" / "3분 9초"
function abuseText(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return `${h ? h + '시간 ' : ''}${m}분 ${s % 60}초`;
}
// 홀리 퓨즈 (업데이트 2 예정): 로얄 퓨즈가 사라진 자리에 검정 실루엣만 (눌러도 반응 없음)
let holyShadowSprite = null;
function drawHolyShadow() {
  const b = BUILD_ART.holyfuse, x = FUSE.x + 4, y = FUSE.y, k = 0.72;
  if (!holyShadowSprite) holyShadowSprite = silhouette(buildingSprite('holyfuse'), '#05030c');
  shadow(ctx, x, y + 2, b.box[2] * k * 0.42, 0.7);
  glow(ctx, x + 17, y - 70, 110, '#ff5a6a', 0.14);
  ctx.globalAlpha = 0.92; ctx.drawImage(holyShadowSprite, x + b.box[0] * k, y + b.box[1] * k, b.box[2] * k, b.box[3] * k); ctx.globalAlpha = 1;
  label('곧 출시됩니다', x + 17, y - 176, 11, '#ffd0d8', '#140d2cd0');
  label('홀리 퓨즈 ???', x + 17, y + 18, 12, '#9a92b8', '#140d2ce6');
}
// 트레이트 머신 (업데이트 3 예정): 트리오 머신이 있던 자리에 검정 실루엣만 (눌러도 반응 없음). 그림은 art-trait.js
const TRIO_AT = { x: 300, y: FUSE.y, k: 0.6 };
let traitShadowSprite = null;
function drawTraitShadow(t) {
  const b = BUILD_ART.traitmachine, { x, y } = TRIO_AT, k = 0.5;   // 지팡이 사탕이 지형 간판에 안 닿게 조금 작게
  if (traitOpen()) { drawTraitMachine(t, x, y, k); if (!traitReleased()) label('관리자만 (공개 전)', x, y - 136, 11, '#ffffff', '#b81e30e6'); return; }
  if (!traitShadowSprite) traitShadowSprite = silhouette(buildingSprite('traitmachine'), '#05030c');
  shadow(ctx, x, y + 2, b.box[2] * k * 0.42, 0.7);
  glow(ctx, x, y - 70, 105, '#ff5a6a', 0.12 + (calmMotion ? 0 : Math.sin(t * 2) * 0.03));
  ctx.globalAlpha = 0.92; ctx.drawImage(traitShadowSprite, x + b.box[0] * k, y + b.box[1] * k, b.box[2] * k, b.box[3] * k); ctx.globalAlpha = 1;
  label('곧 출시됩니다', x, y - 46, 11, '#ffd0d8', '#140d2cd0');
  label('트레이트 머신 ???', x, y + 18, 12, '#9a92b8', '#140d2ce6');
}
// 공개된 트레이트 머신: 돌리는 중이면 흔들림 + 진행 막대, 다 되면 반짝
function drawTraitMachine(t, x, y, k) {
  const hot = isHot('trait'), run = !!S.trait, left = traitLeft(), ready = run && left <= 0, f = run ? 1 - left / TRAIT_MS : 0;
  lightPool(x, y, 80, ready ? '#ffe14a' : '#ff7ad9', t);
  if (ready) readyRays(x, y - 80, 110, '#ffe14a', t);
  if (run && !ready && !calmMotion) {   // 돌아가는 중: 분홍 에너지 링 + 스파크
    ctx.save(); ctx.translate(x, y - 70); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) { ctx.save(); ctx.scale(1, 0.4); ctx.rotate(t * (k ? -1.6 : 2.2)); ctx.setLineDash([18, 12]); ctx.lineWidth = 3; ctx.strokeStyle = k ? '#ffb6e0aa' : '#ff7ad9cc'; ctx.beginPath(); ctx.arc(0, 0, 56 + k * 12, 0, TAU); ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < 6; i++) { const a = t * 3 + i * TAU / 6, f = (t * 2 + i / 6) % 1; ctx.globalAlpha = 1 - f; star(ctx, Math.cos(a) * (30 + f * 40), Math.sin(a) * (14 + f * 16) - f * 20, 3, '#ffffff'); }
    ctx.restore();
  }
  if (hot || ready || eventOn('traitluck')) glow(ctx, x, y - 70, 110, ready ? '#ffe14a' : '#ff7ad9', 0.4 + (ready ? Math.sin(t * 5) * 0.15 : 0));
  drawBuilding('traitmachine', x + (run && !ready && !calmMotion ? Math.sin(t * 30) * 0.6 : calmMotion ? 0 : Math.sin(t * 2) * 0.4), y, k);
  if (run && !ready) {
    const g = ctx.createLinearGradient(x - 38, 0, x + 38, 0); g.addColorStop(0, '#8a5a12'); g.addColorStop(0.5, '#ffe9a8'); g.addColorStop(1, '#8a5a12');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - 38, y - 34, 76, 12, 6); ctx.fill();
    ctx.fillStyle = '#1a1038'; ctx.beginPath(); ctx.roundRect(x - 36, y - 32, 72, 8, 4); ctx.fill();
    const pg = ctx.createLinearGradient(x - 35, 0, x + 35, 0); pg.addColorStop(0, '#ff7ad9'); pg.addColorStop(1, '#ffb6e0');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(x - 35, y - 31, 70 * Math.max(0.03, f), 6, 3); ctx.fill();
  }
  if (ready) { star(ctx, x, y - 80, 16 + Math.sin(t * 6) * 2, '#fff3a0'); label('?', x, y - 79, 20, '#ffffff'); }
  if (eventOn('traitluck')) label(`특성럭 ${clockText(eventLeft('traitluck'))}`, x, y - 150, 11, '#3a0d2c', '#ff9ad0ee');
  if (ready) goldLabel('완료! 눌러서 받기', x, y + 18, 13, '#ffe9a8');
  else if (run) goldLabel(fuseTime(left), x, y + 18, 13, '#ffe0f4', '#3a1c4aee');
  else goldLabel(hot ? '눌러서 트레이트' : '트레이트 머신', x, y + 18, 13, hot ? '#ffb6e0' : '#fff6d8');
}
// 맵 위 럭키블럭 (관리자 스폰)
function drawGift(g, t) {
  const fall = Math.max(0, g.fall), y = g.y - fall * fall * 900, bob = fall > 0 || calmMotion ? 0 : Math.sin(t * 3 + g.x) * 5;
  shadow(ctx, g.x, g.y + 26, 22 * (1 - Math.min(0.6, fall)), 0.6);
  glow(ctx, g.x, y - 4 + bob, 52, '#ffd23f', 0.45 + Math.sin(t * 4) * 0.1);
  if (g.life - (R.time - g.born) < 10 && !calmMotion && Math.sin(t * 14) > 0) ctx.globalAlpha = 0.4;
  ctx.drawImage(icon(blockIcon(g.key)), g.x - 36, y - 40 + bob, 72, 72);
  ctx.globalAlpha = 1;
  if (fall > 0) return;
  if (!calmMotion) for (let n = 0; n < 3; n++) { const a = t * 2 + n * TAU / 3 + g.x; star(ctx, g.x + Math.cos(a) * 34, y - 6 + bob + Math.sin(a) * 18, 3.5 + Math.sin(t * 6 + n) * 1.5, '#fff3a0'); }
  label('럭키블럭', g.x, g.y + 44, 13, '#fff3c0', '#3a1c4ae6');
}
function drawOwner(o, t) {
  const art = OWNER_ART[o.zone], conf = ZONES[o.zone].owner, frozen = on('freeze') && o.state !== 'instant';
  const asleep = o.state === 'sleep', chasing = o.state === 'chase' || o.state === 'instant', tt = frozen ? 0 : t;
  if (asleep) {
    ctx.save(); ctx.translate(o.x, o.y);
    baked('sleep' + o.zone, -60, -70, 120, 100, p => p.move(0, 6, () => art.head(p, 'sleep', 0)));
    ctx.translate(0, 50); ctx.scale(1, 1 + Math.sin(t * 1.8) * 0.035); ctx.translate(0, -50);
    baked('blanket' + o.zone, -54, -24, 108, 90, p => drawBlanket(p, o.zone, 0));
    ctx.restore();
    const b = (Math.sin(t * 1.8) + 1) / 2; ctx.globalAlpha = 0.7; pen.circ(o.x + 15, o.y - 10, 3 + b * 6, '#c8f2ff', 1.4); ctx.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { const f = (t * 0.45 + k / 3) % 1; ctx.globalAlpha = Math.sin(f * Math.PI); label('Z', o.x + 34 + f * 26, o.y - 34 - f * 48, 14 + f * 12, '#ffffff'); } ctx.globalAlpha = 1;
    label(conf.name, o.x, o.y + 66, 13, '#ffffff', '#140d2ccc');
    return;
  }
  const mood = o.state === 'alert' ? 'alert' : chasing ? 'chase' : 'walk', run = o.state === 'sleep' || o.state === 'alert' ? 0 : Math.sin(tt * (chasing ? 17 : 9));
  const hop = o.state === 'alert' ? Math.abs(Math.sin(o.timer * 8)) * 14 : Math.abs(run) * 5, sc = 1.06;
  shadow(ctx, o.x, o.y + 34, 34, 0.65);
  pen.move(o.x, o.y - hop, () => { art.body(pen, run, mood, tt); art.head(pen, mood, tt); }, chasing ? o.face * 0.08 : 0, sc);
  if (chasing && !frozen && !calmMotion) for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.5; ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; const yy = o.y - 24 + k * 22; ctx.beginPath(); ctx.moveTo(o.x - o.face * 38, yy); ctx.lineTo(o.x - o.face * (56 + Math.sin(t * 30 + k) * 8), yy); ctx.stroke(); ctx.globalAlpha = 1; }
  if (frozen) { ctx.globalAlpha = 0.55; pen.rect(o.x - 42, o.y - 62, 84, 104, '#9fe6ff', 14, 2.4); ctx.globalAlpha = 1; pen.line([o.x - 28, o.y - 48, o.x - 28, o.y + 10], '#ffffff', 5); }
  if (o.state === 'alert') { const s = 1 + Math.sin(t * 20) * 0.1; pen.move(o.x, o.y - 88, () => label('!', 0, 0, 46, '#ff3b5c'), 0, s); }
  else label(chasing ? '거기 서!' : conf.name, o.x, o.y - 80, 14, chasing ? '#ff8a9c' : '#fff', '#140d2ce6');
}
function drawPlayer(p, t) {
  shadow(ctx, p.x, p.y + 29, 22, 0.65);
  if (on('speed')) { glow(ctx, p.x, p.y, 56, '#ffe14a', 0.35); if (p.moving) for (let k = 1; k < 4; k++) { ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.ellipse(p.x - p.vx * 0.02 * k, p.y - p.vy * 0.02 * k, 18, 26, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }
  if (p.inv > 0 && Math.floor(t * 12) % 2) ctx.globalAlpha = 0.5;
  const down = R.knock > R.time;
  if (down) { pen.move(p.x, p.y + 14, () => drawPlayerArt(pen, { t, dir: 'down', face: p.face, moving: false, walk: 0, stunned: true, carrying: false, boost: false }), (p.face < 0 ? -1 : 1) * Math.PI / 2); dizzy(p.x, p.y - 30, t); }
  else pen.move(p.x, p.y, () => drawPlayerArt(pen, { t, dir: p.dir, face: p.face, moving: p.moving, walk: p.walk, stunned: p.stun > 0 || p.scared, carrying: !!p.carry || !!p.block, boost: on('speed') }));
  // 장착한 무기 (업데이트 3 무기고): 들고 있는 게 없을 때 옆 손에
  if (S.weapon && typeof weaponImg === 'function' && !p.carry && !p.block && !down) {
    const f = p.face < 0 ? -1 : 1, sw = swingAngle(R.time - (R.swing || -9));
    ctx.save(); ctx.translate(p.x + 20 * f, p.y + 6); ctx.scale(f, 1); ctx.rotate(0.25 + sw + (calmMotion ? 0 : Math.sin(t * 3 + p.walk) * 0.06)); ctx.drawImage(weaponImg(S.weapon), -22, -40, 44, 44); ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (emoteOn() && !p.carry && !p.block) drawEmoteBubble(p, t);
  if (p.block) { const y = p.y - 80 + Math.sin(t * 3) * 3; glow(ctx, p.x, y, 50, '#9f8cff', 0.55 + Math.sin(t * 5) * 0.12); ctx.drawImage(icon(blockIcon(p.block)), p.x - 38, y - 38, 76, 76); }
  if (p.carry) { const y = p.y - 74 + Math.sin(p.walk * 2) * 2.4; drawAura(ctx, defOf(p.carry).rarity, p.x, y, t); drawItem(ctx, p.carry.id, lookOf(p.carry), p.x, y, 72, t, p.carry.uid); drawTraits(ctx, pen, p.carry, p.x, y, 72, t); }
}
// 휘두르기: 0.3초 동안 뒤로 젖혔다가 앞으로 크게
const swingAngle = a => (a < 0 || a > 0.3 ? 0 : a < 0.08 ? -1.1 * (a / 0.08) : -1.1 + 2.9 * ((a - 0.08) / 0.22));
function dizzy(x, y, t) { for (let k = 0; k < 3; k++) { const a = t * 5 + k * TAU / 3; star(ctx, x + Math.cos(a) * 18, y - 22 + Math.sin(a) * 6, 6, '#ffe14a'); } }
// 같은 서버 친구: 위치를 받아 그림 (색은 사람마다 조금씩 다르게, 머리 위 닉네임)
function drawPeer(o, t, now, aimed) {
  const down = o.k > now;
  shadow(ctx, o.x, o.y + 29, 22, 0.55);
  if (aimed) glow(ctx, o.x, o.y, 60, '#ff5a7a', 0.35 + Math.sin(t * 8) * 0.1);
  ctx.save(); ctx.filter = `hue-rotate(${o.hue}deg)`;
  if (down) pen.move(o.x, o.y + 14, () => drawPlayerArt(pen, { t, dir: 'down', face: o.f, moving: false, walk: 0, stunned: true, carrying: false, boost: false }), o.f * Math.PI / 2);
  else pen.move(o.x, o.y, () => drawPlayerArt(pen, { t, dir: o.d, face: o.f, moving: o.m, walk: o.walk, stunned: false, carrying: !!o.c, boost: false }));
  ctx.restore();
  if (o.w && !o.c && !down && typeof weaponImg === 'function' && WEAPONS[o.w]) {
    const sw = swingAngle((now - o.s) / 1000);
    ctx.save(); ctx.translate(o.x + 20 * o.f, o.y + 6); ctx.scale(o.f, 1); ctx.rotate(0.25 + sw); ctx.drawImage(weaponImg(o.w), -22, -40, 44, 44); ctx.restore();
  }
  if (down) dizzy(o.x, o.y - 30, t);
  if (o.c && !down) { const y = o.y - 74 + Math.sin(o.walk * 2) * 2.4; if (o.c === 'block') ctx.drawImage(icon('block'), o.x - 30, y - 30, 60, 60); else if (ITEM_BY_ID[o.c]) ctx.drawImage(sprite(o.c), o.x - 32, y - 32, 64, 64); }
  label(o.n, o.x, o.y - (o.c && !down ? 122 : 56), 14, '#8dffb0', '#0b2a18ee');
}
function drawEmoteBubble(p, t) {
  const f = (R.time - R.emote.at) / EMOTE_SEC, pop = Math.min(1, f * 8), y = p.y - 84 - (calmMotion ? 0 : Math.sin(t * 4) * 2);
  ctx.save(); ctx.globalAlpha = Math.min(1, (1 - f) * 5); ctx.translate(p.x, y); ctx.scale(pop, pop);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#120a24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-26, -24, 52, 44, 16); ctx.moveTo(-6, 20); ctx.lineTo(0, 30); ctx.lineTo(6, 20); ctx.fill(); ctx.stroke();
  ctx.drawImage(icon('emote_' + R.emote.id), -20, -22, 40, 40);
  ctx.restore();
}
let vignette, vigKey = '';
function drawOverlay(t) {
  const key = view.w + 'x' + Math.round(view.h);
  if (key !== vigKey) { vigKey = key; vignette = layer(150, 225, c => { const g = c.createRadialGradient(75, 105, 60, 75, 112, 160); g.addColorStop(0, '#0a042000'); g.addColorStop(1, '#0a042066'); c.fillStyle = g; c.fillRect(0, 0, 150, 225); }); }
  const tint = c => { ctx.fillStyle = c; ctx.fillRect(0, 0, view.w, view.h); }, z = zoneAt(R.player.y, R.player.x);
  if (z >= 0) { const k = { lava: '#ff3a1a14', hell: '#ff1a3a1c', void: '#5a2fd01c', ice: '#8fd8ff12', sand: '#ffb84a10', trees: '#00402a1c', none: '#fff6a00c', core: '#00ffd210', space: '#3a2fff18', heaven: '#fff6c014' }[ZONES[z].terrain]; tint(k); }
  ctx.drawImage(vignette, 0, 0, view.w, view.h);
  if (on('gold')) tint('#ffc4001f');
  if (on('luck')) tint('#48ff8a16');
}
function drawMinimap() {
  const h = Math.min(250, view.h * 0.28), x = view.w - 19, y0 = view.h * 0.4, top = worldTop(), sy = y => y0 + clamp((y - top) / (WORLD.h - top), 0, 1) * h;
  ctx.fillStyle = '#140d2ccc'; ctx.beginPath(); ctx.roundRect(x - 5, y0 - 5, 18, h + 10, 9); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y0, 8, h, 4); ctx.clip();
  ZONES.forEach((z, i) => { ctx.fillStyle = z.color; ctx.fillRect(x, sy(zoneTop(i)), 8, sy(zoneBottom(i)) - sy(zoneTop(i)) - 1); });
  ctx.fillStyle = '#6d7bbd'; ctx.fillRect(x, sy(WORLD.baseTop), 8, h); ctx.restore();
  const y = sy(R.player.y); ctx.lineWidth = 2; ctx.strokeStyle = '#120a24'; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x - 13, y - 7); ctx.lineTo(x - 13, y + 7); ctx.closePath(); ctx.stroke(); ctx.fill();
}
