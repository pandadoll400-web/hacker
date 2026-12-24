'use strict';
// 크리스마스 관리자 이벤트: 루돌프 레이스 / 선물 도둑 고블린 / 자정 종소리 (관리자 패널 🎄 크리스마스 칸)
Object.assign(ICON_ART, { rudolph: p => rudolphArt(p), goblin: p => goblinArt(p), bell: p => bellArt(p) });

const inMainGame = () => !(typeof inTB === 'function' && inTB()) && !(typeof inVillage === 'function' && inVillage());

// ---------- 루돌프 레이스 ----------
// 플레이어가 있는 지형에 1마리. 도망치고 가끔 순간이동. 닿으면 빛코 루돌프(비밀)
function rudolphSpeed() { return Math.max(260, BALANCE.px(speedStat()) * XMAS_EV.rudolphRun); }
function spawnRudolph(z) {
  const p = R.player, top = zoneTop(z);
  let x = 0, y = 0;
  for (let k = 0; k < 12; k++) { x = 60 + Math.random() * (WORLD.w - 120); y = top + 90 + Math.random() * (WORLD.zoneH - 200); if (Math.hypot(x - p.x, y - p.y) > 260) break; }
  if (Math.hypot(x - p.x, y - p.y) <= 260) { x = p.x < WORLD.w / 2 ? WORLD.w - 70 : 70; y = clamp(p.y + (p.y - top < WORLD.zoneH / 2 ? 240 : -240), top + 90, top + WORLD.zoneH - 110); }
  R.rudolph = { x, y, vx: 0, vy: 0, zone: z, t: 0, hop: 3 + Math.random() * 2, face: 1 };
  burst(x, y, '#ff2a3c', 18); burst(x, y, '#ffffff', 10);
}
function updateRudolph(dt) {
  if (!eventOn('rudolph') || !inMainGame()) { R.rudolph = null; R.rudolphNext = 0; return; }
  const p = R.player, z = zoneAt(p.y, p.x);
  let r = R.rudolph;
  if (r && r.zone !== z) r = R.rudolph = null;
  if (!r) {
    if (z < 0) return;
    if ((R.rudolphNext || 0) > R.time) return;
    spawnRudolph(z); r = R.rudolph;
  }
  r.t += dt;
  const dx = r.x - p.x, dy = r.y - p.y, d = Math.hypot(dx, dy) || 1, sp = rudolphSpeed();
  // 가까우면 반대쪽으로 도망, 멀면 어슬렁
  const want = d < 320 ? { x: dx / d * sp, y: dy / d * sp } : { x: Math.cos(r.t * 0.9) * sp * 0.35, y: Math.sin(r.t * 1.3) * sp * 0.35 };
  const k = 1 - Math.exp(-5 * dt);
  r.vx += (want.x - r.vx) * k; r.vy += (want.y - r.vy) * k;
  r.x += r.vx * dt; r.y += r.vy * dt;
  const top = zoneTop(r.zone), lo = top + 70, hi = top + WORLD.zoneH - 90;
  if (r.x < 40 || r.x > WORLD.w - 40) { r.x = clamp(r.x, 40, WORLD.w - 40); r.vx *= -0.8; }
  if (r.y < lo || r.y > hi) { r.y = clamp(r.y, lo, hi); r.vy *= -0.8; }
  if (Math.abs(r.vx) > 20) r.face = Math.sign(r.vx);
  if ((r.hop -= dt) <= 0) {   // 짧은 순간이동 (플레이어 반대쪽으로)
    r.hop = 3 + Math.random() * 2;
    burst(r.x, r.y, '#ffd23f', 14);
    r.x = clamp(r.x + (dx / d) * 160 + (Math.random() - 0.5) * 120, 40, WORLD.w - 40);
    r.y = clamp(r.y + (dy / d) * 160 + (Math.random() - 0.5) * 120, lo, hi);
    burst(r.x, r.y, '#ff2a3c', 14);
  }
  if (!R.snap && Math.hypot(r.x - p.x, r.y - p.y) < XMAS_EV.catchR) catchRudolph();
}
function catchRudolph() {
  const r = R.rudolph;
  if (!r) return false;
  if (S.inv.length >= BALANCE.invSlots) {
    if ((R.rudolphFull || 0) < R.time) { R.rudolphFull = R.time + 3; toast('인벤토리 자리가 필요해요! 루돌프가 도망갔어요'); sfx('bad'); }
    r.hop = 0; return false;
  }
  const it = { id: 'xr_rudolph', gold: false }, first = !S.dex[it.id];
  S.inv.push(it); S.dex[it.id] = (S.dex[it.id] || 0) + 1;
  burst(r.x, r.y, '#ff2a3c', 30); burst(r.x, r.y, '#ffd23f', 20); float(r.x, r.y - 50, '빛코 루돌프!', '#ff5a6e');
  toast(`${first ? '첫 수집! ' : ''}루돌프를 잡았다! 빛코 루돌프(비밀)가 인벤토리로`); sfx('win');
  R.rudolph = null; R.rudolphNext = R.time + XMAS_EV.rudolphGap;
  writeSave();
  return true;
}
function drawRudolph(t) {
  const r = R.rudolph;
  shadow(ctx, r.x, r.y + 30, 26, 0.5);
  ctx.save(); ctx.translate(r.x, r.y + (calmMotion ? 0 : Math.abs(Math.sin(r.t * 10)) * -6)); ctx.scale(r.face * 1.7, 1.7);
  rudolphArt(mkPen(ctx), t);
  ctx.restore();
  label('루돌프를 잡아라!', r.x, r.y - 70, 13, '#ff5a6e', '#140d2ce6');
}

// ---------- 선물 도둑 고블린 ----------
// 우리에서 비밀이 아닌 캐릭터를 하나 집어 들고 도망. 닿거나 무기로 때리면 되찾고 코인, 놓치면 1분 동안 빼앗김
const goblinTargets = () => S.pen.map((it, n) => [it, n]).filter(([it]) => it && defOf(it).rarity !== 'secret' && !(it.gob > R.time));
function spawnGoblin() {
  const list = goblinTargets();
  if (!list.length) return false;
  const [it, n] = list[Math.floor(Math.random() * list.length)], side = Math.random() < 0.5 ? -1 : 1;
  R.goblin = { x: side < 0 ? -30 : WORLD.w + 30, y: PEN.y + 84, it, n, state: 'walk', t: 0, side, face: -side };
  toast('🎁 선물 도둑 고블린이 우리에 나타났어요! 잡아서 막아요');
  sfx('alert');
  return true;
}
function updateGoblin(dt) {
  if (!eventOn('goblin')) { if (R.goblin) R.goblin = null; R.goblinNext = 0; return; }
  if (!R.goblinNext) R.goblinNext = R.time + 4;
  let g = R.goblin;
  if (!g) { if (R.time >= R.goblinNext) { R.goblinNext = R.time + XMAS_EV.goblinGap[0] + Math.random() * (XMAS_EV.goblinGap[1] - XMAS_EV.goblinGap[0]); spawnGoblin(); } return; }
  g.t += dt;
  if (g.state === 'walk') {
    if (!S.pen.includes(g.it)) { R.goblin = null; return; }   // 그 사이 우리에서 뺌
    const to = penPos(g.n), dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
    const sp = Math.max(160, d / Math.max(0.2, XMAS_EV.goblinWalk - g.t));
    if (d < 12) { g.state = 'run'; g.t = 0; g.it.gob = R.time + XMAS_EV.goblinHold; g.face = g.side; burst(g.x, g.y, '#6fc24a', 16); sfx('grab'); }
    else { g.x += dx / d * Math.min(d, sp * dt); g.y += dy / d * Math.min(d, sp * dt); g.face = Math.sign(dx) || g.face; }
  } else {
    g.x += g.side * XMAS_EV.goblinRun * dt; g.y = PEN.y + 84 + Math.sin(g.t * 9) * 6;
    if (g.x < -60 || g.x > WORLD.w + 60) { toast(`고블린이 ${itemName(g.it)}을(를) 1분 동안 가져갔어요...`); sfx('caught'); R.goblin = null; return; }
  }
  if (!R.snap && Math.hypot(g.x - R.player.x, g.y - R.player.y) < XMAS_EV.catchR) catchGoblin();
}
function catchGoblin() {
  const g = R.goblin;
  if (!g) return false;
  delete g.it.gob;
  const c = Math.max(XMAS_EV.goblinFloor, Math.floor(totalIncome() * XMAS_EV.goblinMin * 60));
  S.coins += c;
  burst(g.x, g.y, '#6fc24a', 26); burst(g.x, g.y, '#ffd23f', 16); float(g.x, g.y - 50, `+${fmt(c)}`, '#ffe14a');
  toast(`고블린을 잡았다! ${g.state === 'run' ? itemName(g.it) + ' 되찾음 ' : ''}+${fmt(c)} 코인`); sfx('win');
  R.goblin = null; writeSave();
  return true;
}
// 무기를 들고 F/[때리기]: 가까운 고블린을 때려서 잡음
const goblinHittable = () => !!(R.goblin && S.weapon && Math.hypot(R.goblin.x - R.player.x, R.goblin.y - R.player.y) < XMAS_EV.hitR);
function goblinSwing() {
  if (!goblinHittable()) return false;
  if (typeof swingHit === 'function') { try { swingHit(R.goblin); } catch { /* 연출만 */ } }
  return catchGoblin();
}
function drawGoblin(t) {
  const g = R.goblin;
  shadow(ctx, g.x, g.y + 28, 22, 0.5);
  ctx.save(); ctx.translate(g.x, g.y); ctx.scale(g.face * 1.6, 1.6);
  goblinArt(mkPen(ctx), t, true);
  ctx.restore();
  if (g.state === 'run') drawItem(ctx, g.it.id, lookOf(g.it), g.x - g.face * 16, g.y - 34, 44, t, 0);
  label(g.state === 'run' ? '도둑이야! 잡아!' : '고블린!', g.x, g.y - 70, 13, '#8aff6a', '#140d2ce6');
}
// 빼앗긴 우리 칸: 수익 0 + 빈자리 표시
const penGone = it => !!(it && it.gob > R.time);
function restoreGoblinLoot() { for (const it of S.pen) if (it && it.gob && it.gob <= R.time) { delete it.gob; toast(`${itemName(it)}이(가) 우리로 돌아왔어요`); } }

// ---------- 자정 종소리 ----------
// bell 이벤트(1분) 시작부터 2초마다 댕 x12, 12번째에 선물 (이벤트 하나당 한 번)
function bellState(now = NET.now()) {
  const end = LIVE.events.bell;
  if (!end || !eventOn('bell')) return null;
  const el = now - (end - XMAS_EV.bellMs);
  if (el < 0) return null;
  return { end, el, ring: Math.min(XMAS_EV.bellRings, Math.floor(el / (XMAS_EV.bellGap * 1000)) + 1) };
}
function updateBell() {
  const b = bellState();
  if (!b) { R.bellRing = 0; return; }
  if (b.ring !== R.bellRing) { R.bellRing = b.ring; R.bellAt = R.time; R.shake = Math.max(R.shake, 0.25); sfx('alert'); }
  if (b.el >= XMAS_EV.bellRings * XMAS_EV.bellGap * 1000 && S.bellGot !== b.end) {
    S.bellGot = b.end;
    const c = Math.max(XMAS_EV.bellFloor, Math.floor(totalIncome() * XMAS_EV.bellMin * 60));
    S.coins += c; S.blocks.santa = blocksOf('santa') + XMAS_EV.bellBlocks;
    burst(R.player.x, R.player.y - 30, '#ffd23f', 40); burst(R.player.x, R.player.y - 30, '#ff3b4a', 24);
    toast(`🎁 메리 크리스마스! 산타 럭키블럭 ${XMAS_EV.bellBlocks}개 + ${fmt(c)} 코인`); sfx('win');
    writeSave();
  }
}
// 화면 위 가운데 큰 금종 (화면 좌표)
function drawBell(t) {
  const b = bellState();
  if (!b) return;
  const since = R.time - (R.bellAt || 0), swing = calmMotion ? 0 : Math.sin(since * 14) * Math.exp(-since * 2.2) * 0.5;
  const x = view.w / 2, y = 330, done = b.el >= XMAS_EV.bellRings * XMAS_EV.bellGap * 1000;
  ctx.save(); ctx.translate(x, y - 40); ctx.rotate(swing); ctx.translate(0, 40); ctx.scale(2.6, 2.6);
  bellArt(mkPen(ctx));
  ctx.restore();
  label(done ? '🎄 메리 크리스마스!' : `댕! ${b.ring} / ${XMAS_EV.bellRings}`, x, y + 70, 18, '#ffe14a', '#140d2ce6');
}

function updateXmasEv(dt) {
  updateRudolph(dt);
  updateGoblin(dt);
  restoreGoblinLoot();
  updateBell();
}
