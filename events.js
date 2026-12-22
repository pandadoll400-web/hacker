'use strict';
// 이벤트(퓨즈럭, 불 레이저, UFO 습격, 2배럭)와 캐릭터 특성
// 켜는 방법: data.js의 EVENT_SCHEDULE에 시작 시각과 시간을 적어 예약, 또는 관리자 페이지(admin/)에서 바로 켜기

// ---------- 예약 / 남은 시간 ----------
function eventLeft(id) {
  const now = Date.now();
  let left = SNAP_EVENTS.includes(id) && S.snapEnd > now ? S.snapEnd - now : 0;
  if (SNAP2_EVENTS.includes(id) && S.snap2End > now) left = Math.max(left, S.snap2End - now);
  if (SNAP3_EVENTS.includes(id) && S.snap3End > now) left = Math.max(left, S.snap3End - now);
  if (SANTA_SNAP_EVENTS.includes(id) && S.snap6End > now) left = Math.max(left, S.snap6End - now);
  if (WIZ_EVENTS.includes(id) && S.wizEnd > now) left = Math.max(left, S.wizEnd - now);
  if (S.tbSnapEvents && S.tbSnapEvents.includes(id) && S.tbSnapEnd > now) left = Math.max(left, S.tbSnapEnd - now);
  const live = typeof LIVE !== 'undefined' && LIVE.events[id];
  if (live) left = Math.max(left, live - NET.now());
  if (Object.hasOwn(U5_AUTO, id) && typeof autoLeft === 'function') left = Math.max(left, autoLeft(id));   // 업데이트 5 자동 시간표
  for (const e of EVENT_SCHEDULE) {
    const a = e.id === id ? Date.parse(e.start) : NaN, b = a + e.minutes * 60000;
    if (now >= a && now < b) left = Math.max(left, b - now);
  }
  return left;
}
const eventOn = id => eventLeft(id) > 0;
const clockText = ms => {
  const s = Math.ceil(ms / 1000), two = v => String(v).padStart(2, '0'), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${two(m)}:${two(s % 60)}`;
};

// 시각이 된 서버 메시지를 한 번씩 보여 줌
const saidMessages = new Set();
function updateMessages() {
  const now = Date.now();
  for (const m of SERVER_MESSAGES) {
    const a = Date.parse(m.start);
    if (saidMessages.has(m) || !m.text || !(now >= a && now < a + m.minutes * 60000)) continue;
    saidMessages.add(m);
    serverMessage(String(m.text));
  }
}

// ---------- 특성 ----------
const traitsOf = it => it.traits || [];
const traitMul = it => traitsOf(it).reduce((a, id) => a * TRAITS[id].mul, 1);
function addTrait(it, id) {
  if (traitsOf(it).includes(id) || traitsOf(it).length >= maxTraitsOf(it)) return false;
  it.traits = [...traitsOf(it), id];
  if (it.pin && typeof fieldTraits === 'function') fieldTraits(it);
  burst(it.x, it.y, TRAITS[id].color, 22);
  float(it.x, it.y - 56, `${TRAITS[id].name} x${TRAITS[id].mul}`, TRAITS[id].color);
  if (Math.abs(it.y - R.player.y) < 600) sfx('trait');
  return true;
}
const rollTrait = (it, id) => Math.random() * 100 < TRAITS[id].chance && addTrait(it, id);

// ---------- 지나다니는 레이저 / UFO ----------
// 들고 있거나 떨어지는 중인 것은 제외
const reachable = i => R.items.filter(o => o !== R.player.carry && o.fall <= 0 && zoneAt(o.y, o.x) === i);
// 지나다니며 특성을 붙이는 이벤트: 이벤트 id -> 지나가는 것
// 지나가는 이벤트가 생기는 지형: 일반 지형 + (트리버스터 안이면) 숲 5칸
// 산타 마을 안이면 마을 9칸도 (칸마다 x가 col * 600만큼 옆으로 밀려 있어서 q.ox로 맞춤)
const passZones = () => [...ZONES.keys(), ...(typeof inTB === 'function' && inTB() ? TB_FORESTS : []), ...(typeof inVillage === 'function' && inVillage() ? VIL_IDS : [])];
const passOx = i => (VAREAS[i] ? VAREAS[i].col * WORLD.w : 0);
const passOut = (q, m) => q.x < (q.ox || 0) - m || q.x > (q.ox || 0) + WORLD.w + m;
const PASS_IDS = ['fire', 'ufo', 'storm', 'rainbow', 'blizzard', 'blackhole', 'triobeam', 'santa', 'snowball'];
const pickTargets = (i, trait, n) => reachable(i).filter(o => !traitsOf(o).includes(trait)).sort(() => Math.random() - 0.5).slice(0, n);
function newPass(id, i) {
  const dir = Math.random() < 0.5 ? 1 : -1, ox = passOx(i), q = { id, zone: i, dir, ox, x: ox + (dir > 0 ? -70 : WORLD.w + 70) };
  if (id === 'fire') q.hit = new Set();
  else if (id === 'storm') { q.hit = new Set(); q.bolts = []; q.x = ox + (dir > 0 ? -110 : WORLD.w + 110); q.y = zoneTop(i) + 44; }
  else if (id === 'blizzard') { q.hit = new Set(); q.x = ox + (dir > 0 ? -90 : WORLD.w + 90); }
  else if (id === 'santa') { q.hit = new Set(); q.x = ox + (dir > 0 ? -100 : WORLD.w + 100); q.y = zoneTop(i) + 62; q.drops = santaDrops().map(x => x + ox); }
  else if (id === 'snowball') { q.x = ox + (dir > 0 ? 48 : WORLD.w - 48); q.y = zoneTop(i) + 96; q.t = 0; q.next = 0.6; q.balls = []; q.targets = pickTargets(i, 'snow', 6); }
  else if (id === 'triobeam') { q.hit = new Set(); q.x = ox + (dir > 0 ? -80 : WORLD.w + 80); q.y = zoneTop(i) + 58; }
  else if (id === 'blackhole') { q.x = ox + 130 + Math.random() * (WORLD.w - 260); q.y = zoneTop(i) + 170 + Math.random() * 300; q.t = 0; q.next = 1; q.pull = null; q.targets = pickTargets(i, 'hole', 4); }
  else if (id === 'rainbow') { q.targets = pickTargets(i, 'rainbow', 3); q.trail = []; q.booms = []; q.wait = 0; meteorFrom(q); }
  else { q.y = zoneTop(i) + 200 + Math.random() * 260; q.beam = 0; q.targets = pickTargets(i, 'alien', 5); }
  return q;
}
function updateEvents(dt) {
  const begun = [], ended = [];
  for (const id of Object.keys(EVENTS)) {
    const live = eventOn(id);
    if (live && !R.live[id]) begun.push(id);
    if (!live && R.live[id]) ended.push(EVENTS[id].name);
    R.live[id] = live;
  }
  if (begun.length) { for (const id of begun) feed(forgeLine(id)); sfx('trait'); }
  if (ended.length) toast(`${ended.join(', ')} 종료`);
  updateMessages();
  for (const id of PASS_IDS) {
    if (!R.live[id]) { R.passTimers[id] = null; continue; }
    const here = zoneAt(R.player.y, R.player.x), list = R.passTimers[id] || (R.passTimers[id] = {});
    for (const i of passZones()) {
      if (list[i] === undefined) list[i] = i === here ? 0.6 : 1 + Math.random() * 6;   // 처음 보는 지형: 지금 있는 곳은 바로
      if ((list[i] -= dt) > 0) continue;
      list[i] = BALANCE.passEvery * (0.8 + Math.random() * 0.4);
      if (!R.passes.some(q => q.id === id && q.zone === i)) R.passes.push(newPass(id, i));
    }
  }
  for (const q of R.passes) PASS_STEP[q.id](q, dt);
  R.passes = R.passes.filter(q => !q.done);
}
function stepFire(q, dt) {
  const x0 = q.x;
  q.x += q.dir * 150 * dt;
  const lo = Math.min(x0, q.x) - 10, hi = Math.max(x0, q.x) + 10;
  for (const it of reachable(q.zone)) if (it.x > lo && it.x < hi && !q.hit.has(it.uid)) { q.hit.add(it.uid); rollTrait(it, 'fire'); }
  if (passOut(q, 80)) q.done = true;
}
// 먹구름: 지나가면서 아래 캐릭터마다 번개를 내리꽂음
function stepStorm(q, dt) {
  const x0 = q.x;
  q.x += q.dir * 110 * dt;
  const lo = Math.min(x0, q.x) - 12, hi = Math.max(x0, q.x) + 12;
  for (const it of reachable(q.zone)) if (it.x > lo && it.x < hi && !q.hit.has(it.uid)) {
    q.hit.add(it.uid);
    q.bolts.push({ x0: q.x, y0: q.y + 22, x1: it.x, y1: it.y - 8, life: 0.4, seed: Math.random() * 100 });
    burst(it.x, it.y - 8, '#fff6a0', 12);
    if (Math.abs(it.y - R.player.y) < 500) { R.shake = Math.max(R.shake, 0.22); sfx('trait'); }
    rollTrait(it, 'bolt');
  }
  for (const b of q.bolts) b.life -= dt;
  q.bolts = q.bolts.filter(b => b.life > 0);
  if ((passOut(q, 120)) && !q.bolts.length) q.done = true;
}
// 무지개 유성: 하늘에서 대각선으로 떨어져 캐릭터 하나에 닿음 (한 번에 최대 3개, 하나씩)
function meteorFrom(q) {
  const it = q.targets[0], ox = q.ox || 0, tx = it ? it.x : ox + WORLD.w / 2;
  q.dir = tx > ox + WORLD.w / 2 ? -1 : 1;
  q.x = tx - q.dir * 260; q.y = zoneTop(q.zone) - 120; q.trail = [];
}
function stepRainbow(q, dt) {
  for (const b of q.booms) b.t += dt;
  q.booms = q.booms.filter(b => b.t < 0.9);
  if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) meteorFrom(q); return; }
  const gone = o => !R.items.includes(o) || o === R.player.carry || zoneAt(o.y, o.x) !== q.zone;
  while (q.targets.length && gone(q.targets[0])) q.targets.shift();
  const it = q.targets[0];
  if (!it) { if (!q.booms.length) q.done = true; q.trail = []; q.x = -999; return; }
  q.trail.unshift({ x: q.x, y: q.y });
  if (q.trail.length > 16) q.trail.length = 16;
  const spot = { x: it.x, y: it.y - 6 };
  moveTo(q, spot, 560 * dt);
  if (dist(q, spot) > 4) return;
  q.booms.push({ x: spot.x, y: spot.y, t: 0 });
  for (const col of RAINBOW) burst(spot.x, spot.y, col, 5);
  if (Math.abs(it.y - R.player.y) < 500) R.shake = Math.max(R.shake, 0.3);
  rollTrait(it, 'rainbow');
  q.targets.shift(); q.trail = []; q.x = -999; q.wait = 0.7;
}
function stepUfo(q, dt) {
  const gone = o => !R.items.includes(o) || o === R.player.carry || zoneAt(o.y, o.x) !== q.zone;
  while (q.targets.length && gone(q.targets[0])) { q.targets.shift(); q.beam = 0; }
  const it = q.targets[0];
  if (!it) {
    q.x += q.dir * 260 * dt;
    if (passOut(q, 80)) q.done = true;
    return;
  }
  const spot = { x: it.x, y: it.y - 100 };
  moveTo(q, spot, 250 * dt);
  if (dist(q, spot) > 4) { q.beam = 0; return; }
  q.beam += dt;
  if (q.beam >= 0.9) { rollTrait(it, 'alien'); q.targets.shift(); q.beam = 0; }
}

// 눈보라: 넓은 눈 띠가 지형을 가로질러 지나가며 닿은 캐릭터를 얼림
function stepBlizzard(q, dt) {
  const x0 = q.x;
  q.x += q.dir * 120 * dt;
  const lo = Math.min(x0, q.x) - 40, hi = Math.max(x0, q.x) + 40;
  for (const it of reachable(q.zone)) if (it.x > lo && it.x < hi && !q.hit.has(it.uid)) {
    q.hit.add(it.uid);
    burst(it.x, it.y - 8, '#e6fbff', 10);
    rollTrait(it, 'frost');
  }
  if (passOut(q, 140)) q.done = true;
}
// 블랙홀: 지형에 5초 동안 열려서 주변 캐릭터를 하나씩 빨아들이듯 감쌈
const HOLE_T = { open: 0.8, close: 4.4, end: 5.2 };
function stepHole(q, dt) {
  q.t += dt;
  if (q.pull) { q.pull.t += dt; if (q.pull.t >= 0.5) q.pull = null; }
  if (q.t > HOLE_T.open && q.t < HOLE_T.close && (q.next -= dt) <= 0) {
    q.next = 0.7;
    const gone = o => !R.items.includes(o) || o === R.player.carry || zoneAt(o.y, o.x) !== q.zone;
    while (q.targets.length && gone(q.targets[0])) q.targets.shift();
    const it = q.targets.shift();
    if (it) {
      q.pull = { x: it.x, y: it.y - 8, t: 0 };
      burst(it.x, it.y - 8, '#b06bff', 12);
      if (Math.abs(it.y - R.player.y) < 500) R.shake = Math.max(R.shake, 0.18);
      rollTrait(it, 'hole');
    }
  }
  if (q.t >= HOLE_T.end) q.done = true;
}
// 트리오 빔: 날개 단 네모 3개가 지형 위쪽을 날며 세 줄 빛을 쏨
function stepTrio(q, dt) {
  const x0 = q.x;
  q.x += q.dir * 130 * dt;
  const lo = Math.min(x0, q.x) - 26, hi = Math.max(x0, q.x) + 26;
  for (const it of reachable(q.zone)) if (it.x > lo && it.x < hi && !q.hit.has(it.uid)) {
    q.hit.add(it.uid);
    for (const col of TRIO_COLORS) burst(it.x, it.y - 8, col, 5);
    rollTrait(it, 'trio');
  }
  if (passOut(q, 120)) q.done = true;
}
const TRIO_COLORS = ['#3fd8c8', '#ff6fae', '#ffd23f'];
const holeSize = q => (q.t < HOLE_T.open ? q.t / HOLE_T.open : q.t > HOLE_T.close ? Math.max(0, 1 - (q.t - HOLE_T.close) / (HOLE_T.end - HOLE_T.close)) : 1);

// 산타 썰매: 지형 위쪽을 날며 눈가루를 뿌림 -> 크리스마스 특성. 플레이어가 있는 지형이면 산타 럭키블럭 4~5개를 떨어뜨림 (2분 안에 닿으면 주움)
// 지나갈 때마다 산타 럭키블럭 4~5개를 길을 따라 떨어뜨림 (x 위치 목록)
const santaDrops = () => { const n = 4 + Math.floor(Math.random() * 2), out = []; for (let k = 0; k < n; k++) out.push(80 + (WORLD.w - 160) * (k + 0.2 + Math.random() * 0.6) / n); return out; };
function stepSanta(q, dt) {
  const x0 = q.x;
  q.x += q.dir * 125 * dt;
  const lo = Math.min(x0, q.x) - 30, hi = Math.max(x0, q.x) + 30;
  for (const it of reachable(q.zone)) if (it.x > lo && it.x < hi && !q.hit.has(it.uid)) {
    q.hit.add(it.uid);
    burst(it.x, it.y - 8, '#ffffff', 8); burst(it.x, it.y - 8, '#ff4a5a', 5);
    rollTrait(it, 'xmas');
  }
  if (zoneAt(R.player.y, R.player.x) === q.zone) for (const gx of q.drops.filter(gx => (q.dir > 0 ? q.x >= gx : q.x <= gx))) {
    R.gifts.push({ key: 'santa', x: gx, y: zoneTop(q.zone) + 160 + Math.random() * 320, fall: 0.9, born: R.time, life: 120, santa: true });
    if (!q.said) { q.said = true; toast('산타가 산타 럭키블럭을 떨어뜨려요! 2분 안에 닿으면 주워요'); sfx('trait'); }
  }
  q.drops = q.drops.filter(gx => !(q.dir > 0 ? q.x >= gx : q.x <= gx));
  if (passOut(q, 140)) q.done = true;
}
// 눈싸움: 지형 한쪽 눈 요새에서 눈사람이 캐릭터에게 눈덩이를 하나씩 포물선으로 던짐 -> 맞으면 눈싸움 특성 (최대 6개)
const SNOW_FLY = 0.75;
function stepSnowball(q, dt) {
  q.t += dt;
  const gone = o => !R.items.includes(o) || o === R.player.carry || zoneAt(o.y, o.x) !== q.zone;
  for (const b of q.balls) {
    if ((b.f += dt / SNOW_FLY) < 1) continue;
    b.done = true;
    burst(b.x1, b.y1, '#ffffff', 14); burst(b.x1, b.y1, '#9fdcff', 6);
    if (Math.abs(b.y1 - R.player.y) < 500) R.shake = Math.max(R.shake, 0.12);
    if (!gone(b.it)) rollTrait(b.it, 'snow');
  }
  q.balls = q.balls.filter(b => !b.done);
  while (q.targets.length && gone(q.targets[0])) q.targets.shift();
  if ((q.next -= dt) <= 0 && q.targets.length) {
    q.next = 0.55;
    const it = q.targets.shift();
    q.balls.push({ it, f: 0, x0: q.x + q.dir * 18, y0: q.y - 20, x1: it.x, y1: it.y - 10 });
  }
  if ((!q.targets.length && !q.balls.length && q.t > 1.2) || q.t > 12) q.done = true;
}
const PASS_STEP = { fire: stepFire, ufo: stepUfo, storm: stepStorm, rainbow: stepRainbow, blizzard: stepBlizzard, blackhole: stepHole, triobeam: stepTrio, santa: stepSanta, snowball: stepSnowball };
const RAINBOW = ['#ff4a5a', '#ff9a2e', '#ffe14a', '#5dff7a', '#48b8ff', '#a26bff'];

// "Forge가 2배럭을 활성화 했다!" (받침이 있으면 을, 없으면 를)
const josa = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 === 0 ? '를' : '을'); };
const forgeLine = id => `Forge가 ${josa(EVENTS[id].short)} 활성화 했다!`;

// ---------- 타이탄 포지 스냅 ----------
// 0~5초: 대장장이가 2지형에서 1지형으로 걸어 내려옴 (카메라가 따라감, 조작과 주인은 멈춤)
// 5~5.6초: 망치를 들었다가 바닥에 꽂음 / 5.6~6.6초: 해골 + TITAN FORGE SNAP / 6.6초: 이벤트 4개 5분
const SNAP_T = { walk: 5, hit: 5.45, show: 5.6, end: 6.6 };
// 업데이트 5: 산타 마을에서 스냅하면 가운데 칸(광장)에 나타나 광장 안을 걸어 내려옴
const snapVil = () => !!(R.snap ? R.snap.vil : typeof inVillage === 'function' && inVillage());
const snapFrom = () => (snapVil() ? { x: WORLD.w / 2 - 120, y: zoneTop(VZ) + 150 } : { x: WORLD.w / 2, y: zoneTop(1) + WORLD.zoneH * 0.45 });
const snapTo = () => (snapVil() ? { x: WORLD.w / 2, y: zoneTop(VZ) + 380 } : { x: WORLD.w / 2, y: zoneTop(0) + WORLD.zoneH * 0.5 });
const VIL_MID = () => ({ x: WORLD.w / 2, y: zoneTop(VZ) + 380 });
// 스냅2(포위 스냅): 0~1.8초 지형 주인들이 뛰어와 플레이어를 둘러쌈 / 2.1~3.3초 하늘에서 대장장이가 떨어짐
// 3.3초 망치를 찍음(괴물들이 튕겨 나감) / 3.5~4.6초 해골 + TITAN FORGE SNAP 2 / 5초 이벤트 6개 5분
const SNAP2_T = { gather: 1.8, fall: 2.1, hit: 3.3, show: 3.5, end: 5 };
// 스냅3(트리버스터 스냅): 0~0.7초 나무꾼이 하늘에서 플레이어 옆으로 떨어짐 / 0.7~1.6초 도끼를 높이 듦
// 1.75초 도끼로 땅을 찍음(나무 조각, 흔들림) / 1.9~3초 TREE BUSTER SNAP / 3.3초 이벤트 5개 5분
const SNAP3_T = { fall: 0.7, lift: 1.6, hit: 1.75, show: 1.9, end: 3.3 };
// 트리버스터 스냅(kind 5): 대장장이가 불꽃 숲에서 일반 숲으로 걸어 내려와 찍음 (스냅1 타임라인). ev: 켤 특성 이벤트 3개
const tbSnapFrom = () => ({ x: WORLD.w / 2, y: zoneTop(-12) + WORLD.zoneH * 0.45 });
const tbSnapTo = () => ({ x: WORLD.w / 2, y: zoneTop(-11) + WORLD.zoneH * 0.5 });
// 비밀!(kind 4): 마법사가 일반 숲 위에 나타나 0.9~2.7초 빔을 쏨, 2.2초 MAGIC SNAP, 3.6초 끝 (40% 단축 + 2배럭 5분)
const WIZ_T = { appear: 0.9, beam: 2.7, show: 2.2, end: 3.6 };
const pickTBSnapEvents = () => Object.keys(TB_TRAIT_EVENTS).sort(() => Math.random() - 0.5).slice(0, 3);
function startSnap(kind = 1, ev) {
  if (kind === 4) {
    const p = R.player;
    R.snap = { kind: 4, t: 0, x: WORLD.w / 2, y: zoneTop(-11) + 300, tx: p.x, ty: p.y, shown: false, zaps: 0 };
    R.hammer = null; sfx('abuse');
    return;
  }
  if (kind === 5) {
    const a = tbSnapFrom(), raw = Array.isArray(ev) ? ev : ev && typeof ev === 'object' ? Object.values(ev) : [], list = raw.filter(k => typeof k === 'string' && Object.hasOwn(TB_TRAIT_EVENTS, k)).slice(0, 3);   // Firebase는 배열을 객체로 줄 수 있음
    R.snap = { kind: 5, t: 0, x: a.x, y: a.y, walk: 0, hit: false, shown: false, ev: list.length ? list : pickTBSnapEvents() };
    R.hammer = null; sfx('abuse');
    return;
  }
  const vil = typeof inVillage === 'function' && inVillage();   // 산타 마을이면 광장 가운데에서
  if (kind === 6) {
    const p = vil ? VIL_MID() : R.player, side = p.x > WORLD.w / 2 ? -1 : 1;
    R.snap = { kind: 6, t: 0, x: p.x, y: p.y, px: p.x, py: p.y, side, hit: false, shown: false, vil, gifts: [] };
    R.hammer = null; sfx('abuse');
    return;
  }
  if (kind === 3) {
    const p = vil ? VIL_MID() : R.player, side = p.x > WORLD.w / 2 ? -1 : 1;
    R.snap = { kind: 3, t: 0, x: p.x + side * 70, y: p.y + 4, side, hit: false, shown: false, vil };
    R.hammer = null; sfx('abuse');
    return;
  }
  if (kind === 2) {
    const p = vil ? VIL_MID() : R.player, side = p.x > WORLD.w / 2 ? -1 : 1;
    R.snap = { kind: 2, t: 0, x: p.x, y: p.y, side, lx: p.x + side * 74, ly: p.y + 4, hit: false, shown: false, walk: 0, vil };
    R.hammer = null; sfx('abuse');
    return;
  }
  const a = snapFrom();
  R.snap = { t: 0, x: a.x, y: a.y, walk: 0, hit: false, shown: false, vil };
  R.hammer = null; sfx('abuse');
}
function updateSnap(dt) {
  const q = R.snap;
  if (!q) return;
  q.t += dt;
  if (q.kind === 2) { updateSnap2(q); return; }
  if (q.kind === 3) { updateSnap3(q); return; }
  if (q.kind === 4) { updateWizard(q, dt); return; }
  if (q.kind === 6) { updateSantaSnap(q, dt); return; }
  const tb = q.kind === 5, a = tb ? tbSnapFrom() : snapFrom(), b = tb ? tbSnapTo() : snapTo(), k = Math.min(1, q.t / SNAP_T.walk);
  q.x = a.x + (b.x - a.x) * k; q.y = a.y + (b.y - a.y) * k;
  if (k < 1) { q.walk += dt * 9; if (Math.random() < dt * 8) dust(q.x + (Math.random() - 0.5) * 30, q.y, 'none'); }
  if (!q.hit && q.t >= SNAP_T.hit) {
    q.hit = true; R.hammer = { x: q.x + 30, y: q.y + 8 };
    burst(R.hammer.x, R.hammer.y, '#ffb84a', 30); burst(R.hammer.x, R.hammer.y, '#fff1c9', 20); burst(R.hammer.x, R.hammer.y, '#8a6a4a', 16);
    R.shake = 0.9; sfx('caught'); sfx('abuse');
  }
  if (!q.shown && q.t >= SNAP_T.show) { q.shown = true; showSnapTitle(tb ? 'FORGE TREE SNAP' : undefined); }
  if (q.t >= SNAP_T.end) {
    R.snap = null; R.effects.snap = 0;
    $('snap').hidden = true; $('snap').classList.remove('show');
    burst(q.x, q.y - 50, '#ffd23f', 26);
    if (tb) { S.tbSnapEnd = Date.now() + BALANCE.snapMinutes * 60000; S.tbSnapEvents = q.ev; for (const id of q.ev) if (R.live[id]) feed(forgeLine(id)); writeSave(); return; }
    S.snapEnd = Date.now() + BALANCE.snapMinutes * 60000;
    // 이미 켜져 있던 것도 알림은 다시 보여 줌 (새로 켜진 것은 updateEvents가 알림)
    for (const id of SNAP_EVENTS) if (R.live[id]) feed(forgeLine(id));
    writeSave();
  }
}
function updateSnap2(q) {
  if (!q.hit && q.t >= SNAP2_T.hit) {
    q.hit = true; R.hammer = { x: q.lx - q.side * 34, y: q.ly + 8 };
    const h = R.hammer;
    burst(h.x, h.y, '#ffb84a', 40); burst(h.x, h.y, '#fff1c9', 26); burst(h.x, h.y, '#8a6a4a', 20); burst(q.x, q.y, '#ff5a4a', 18);
    R.shake = 1.2; sfx('caught'); sfx('abuse');
  }
  if (!q.shown && q.t >= SNAP2_T.show) { q.shown = true; showSnapTitle('TITAN FORGE SNAP 2'); }
  if (q.t >= SNAP2_T.end) {
    R.snap = null; R.effects.snap = 0;
    $('snap').hidden = true; $('snap').classList.remove('show');
    burst(q.lx, q.ly - 50, '#ffd23f', 30);
    S.snap2End = Date.now() + BALANCE.snapMinutes * 60000;
    for (const id of SNAP2_EVENTS) if (R.live[id]) feed(forgeLine(id));
    writeSave();
  }
}
function updateWizard(q, dt) {
  const p = R.player;
  q.tx = p.x; q.ty = p.y;
  if (q.t >= WIZ_T.appear && q.t < WIZ_T.beam && (q.zaps += dt * 10) >= 1) {
    q.zaps = 0;
    const a = Math.random() * TAU, x = clamp(q.x + Math.cos(a) * 240, 30, WORLD.w - 30), y = q.y + 40 + Math.sin(a) * 200;
    burst(x, y, ['#ff7ad9', '#7ad8ff', '#ffe14a', '#9cff7a'][Math.floor(Math.random() * 4)], 8);
  }
  if (q.t >= WIZ_T.appear && !q.boom) { q.boom = true; R.shake = 0.6; sfx('abuse'); }
  if (!q.shown && q.t >= WIZ_T.show) { q.shown = true; showSnapTitle('MAGIC SNAP'); burst(p.x, p.y - 20, '#ff7ad9', 30); R.shake = 0.8; sfx('caught'); }
  if (q.t >= WIZ_T.end) {
    R.snap = null; R.effects.snap = 0;
    $('snap').hidden = true; $('snap').classList.remove('show');
    burst(q.x, q.y - 60, '#b07aff', 30);
    S.wizEnd = Date.now() + BALANCE.snapMinutes * 60000;
    toast('비밀! 마법사의 빔으로 나무 캐기 40% 단축 + 2배럭 5분!');
    writeSave();
  }
}
// 산타 스냅(kind 6): 0~1.6초 썰매가 하늘 구석에서 플레이어 위로 내려옴(선물을 뿌림) / 1.7초 "HO HO HO" 눈 폭발
// 1.9~3.2초 SANTA SNAP / 3.4초 크리스마스 특성 이벤트 4개 5분
const SANTA_T = { fly: 1.6, hit: 1.7, show: 1.9, end: 3.4 };
function santaSled(q) {
  const u = Math.min(1, q.t / SANTA_T.fly), e = 1 - (1 - u) * (1 - u);
  if (q.t < SANTA_T.fly) return { x: q.px - q.side * 520 * (1 - e), y: q.py - 130 - 520 * (1 - e) + Math.sin(e * Math.PI) * 60, dir: q.side };
  const v = Math.max(0, q.t - SANTA_T.hit);   // 찍고 나면 반대쪽 하늘로 떠남
  return { x: q.px + q.side * v * 520, y: q.py - 130 - v * v * 260, dir: q.side };
}
function updateSantaSnap(q, dt) {
  const s = santaSled(q);
  q.x = s.x; q.y = q.py;
  if (q.t < SANTA_T.fly && Math.random() < dt * 9) q.gifts.push({ x: s.x, y: s.y + 30, vy: -60, tx: q.px + (Math.random() - 0.5) * 260, ty: q.py + (Math.random() - 0.3) * 120, f: 0, col: ['#ff4a5a', '#2f9a58', '#ffd23f', '#7ad8ff'][Math.floor(Math.random() * 4)] });
  for (const g of q.gifts) g.f = Math.min(1, g.f + dt / 0.7);
  if (!q.hit && q.t >= SANTA_T.hit) {
    q.hit = true;
    burst(q.px, q.py - 10, '#ffffff', 40); burst(q.px, q.py - 10, '#ff4a5a', 24); burst(q.px, q.py - 10, '#7dff9a', 18); burst(q.px, q.py - 10, '#ffd23f', 14);
    for (const g of q.gifts) burst(g.tx, g.ty, g.col, 6);
    R.shake = 1; sfx('caught'); sfx('abuse');
  }
  if (!q.shown && q.t >= SANTA_T.show) { q.shown = true; showSnapTitle('SANTA SNAP', 'santa'); }
  if (q.t >= SANTA_T.end) {
    R.snap = null; R.effects.snap = 0;
    $('snap').hidden = true; $('snap').classList.remove('show');
    burst(q.px, q.py - 50, '#ff4a5a', 30);
    S.snap6End = Date.now() + BALANCE.snapMinutes * 60000;
    for (const id of SANTA_SNAP_EVENTS) if (R.live[id]) feed(forgeLine(id).replace('Forge', '산타'));
    writeSave();
  }
}
// 산타 썰매 + 눈가루 꼬리 + 떨어지는 선물 + 찍은 자리 눈 고리
function drawSantaSnap(c, p, t, q) {
  const s = santaSled(q);
  if (q.hit && q.t < SANTA_T.hit + 0.9 && !calmMotion) {
    const k = (q.t - SANTA_T.hit) / 0.9;
    c.save(); c.translate(q.px, q.py + 6); c.scale(1, 0.4); c.globalAlpha = 1 - k;
    for (const [col, m] of [['#ffffff', 1], ['#ff4a5a', 0.8], ['#7dff9a', 0.6]]) { c.lineWidth = 10 * (1 - k) + 2; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, (30 + k * 320) * m, 0, TAU); c.stroke(); }
    c.restore(); c.globalAlpha = 1;
  }
  for (const g of q.gifts) {
    const x = g.x + (g.tx - g.x) * g.f, y = g.y + (g.ty - g.y) * g.f - Math.sin(g.f * Math.PI) * 50;
    c.save(); c.translate(x, y); c.rotate((1 - g.f) * 3);
    c.fillStyle = INK; c.fillRect(-10, -10, 20, 20); c.fillStyle = g.col; c.fillRect(-8, -8, 16, 16);
    c.fillStyle = '#fff6c0'; c.fillRect(-2, -8, 4, 16); c.fillRect(-8, -2, 16, 4); c.restore();
  }
  if (s.y > q.py - 900) {
    for (let n = 0; n < 18; n++) { const f = (t * 1.2 + n / 18) % 1; c.globalAlpha = (1 - f) * 0.9; star(c, s.x - s.dir * (40 + f * 200) + Math.sin(n * 7) * 12, s.y + 10 - f * 40 + Math.cos(n * 5) * 10, 3 + (n % 3), n % 3 ? '#ffffff' : n % 2 ? '#ff4a5a' : '#ffd23f'); }
    c.globalAlpha = 1;
    glow(c, s.x, s.y, 90, '#ff5a6a', 0.4);
    c.save(); c.translate(s.x, s.y + (calmMotion ? 0 : Math.sin(t * 6) * 4)); if (s.dir < 0) c.scale(-1, 1); c.drawImage(icon('santa'), -80, -80, 160, 160); c.restore();
    label('산타 Santa', s.x, s.y + 70, 14, '#fff3f3', '#7a0c18e6');
  }
}
// 마법사: 떠서 빙글, 지팡이 끝에서 무지개 빔
function drawWizardSnap(c, p, t, q) {
  const u = Math.min(1, q.t / WIZ_T.appear), y = q.y - 40 + Math.sin(t * 3) * 8, a = u;
  c.globalAlpha = a;
  glow(c, q.x, y - 60, 120, '#b07aff', 0.45);
  shadow(c, q.x, q.y + 70, 40 * u, 0.4);
  if (q.t >= WIZ_T.appear && q.t < WIZ_T.beam) {
    const sx = q.x + 34, sy = y - 112, cols = ['#ff5a6a', '#ffb04a', '#ffe14a', '#7dff6a', '#7ad8ff', '#b07aff'];
    for (let k = 0; k < 6; k++) {
      const ang = t * 2.4 + k * TAU / 6, ex = k === 0 ? q.tx : sx + Math.cos(ang) * 340, ey = k === 0 ? q.ty - 20 : sy + 120 + Math.sin(ang) * 260;
      c.save(); c.globalAlpha = 0.85; c.lineCap = 'round'; c.strokeStyle = cols[k]; c.lineWidth = k === 0 ? 12 : 7; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = k === 0 ? 4 : 2; c.stroke(); c.restore();
      star(c, ex, ey, 7, '#ffffff');
    }
  }
  p.move(q.x, y, () => wizardArt(p, t), 0, 1.15);
  c.globalAlpha = 1;
  label('마법사 (비밀!)', q.x, y + 34, 14, '#f0e0ff', '#3a1c6ae6');
}
function updateSnap3(q) {
  if (!q.hit && q.t >= SNAP3_T.hit) {
    q.hit = true;
    const x = q.x - q.side * 40, y = q.y + 6;
    burst(x, y, '#c98a4c', 34); burst(x, y, '#7dff6a', 22); burst(x, y, '#8a5a30', 20); burst(x, y, '#4a9aff', 14);
    R.shake = 1.1; sfx('caught'); sfx('abuse');
  }
  if (!q.shown && q.t >= SNAP3_T.show) { q.shown = true; showSnapTitle('TREE BUSTER SNAP'); }
  if (q.t >= SNAP3_T.end) {
    R.snap = null; R.effects.snap = 0;
    $('snap').hidden = true; $('snap').classList.remove('show');
    burst(q.x, q.y - 50, '#7dff6a', 30);
    S.snap3End = Date.now() + BALANCE.snapMinutes * 60000;
    for (const id of SNAP3_EVENTS) if (R.live[id]) feed(forgeLine(id));
    writeSave();
  }
}
// 나무꾼: 떨어짐 -> 도끼 듦 -> 찍음. 찍은 자리에 금 + 도끼가 박힘
function drawSnap3(c, p, t, q) {
  const f = Math.min(1, q.t / SNAP3_T.fall), y = q.y - 760 * (1 - f * f), landed = f >= 1;
  shadow(c, q.x, q.y + 4, 10 + f * 30, 0.2 + f * 0.45);
  if (!landed) { glow(c, q.x, y - 60, 70, '#7dff6a', 0.35); if (!calmMotion) for (let k = 1; k < 5; k++) { c.globalAlpha = 0.16; c.fillStyle = '#e8ffd8'; c.fillRect(q.x - 18 + k * 7, y - 150 - k * 30, 5, 70); } c.globalAlpha = 1; }
  let ang = -0.4, hx = 18, hy = -58;
  if (landed && !q.hit) { const u = Math.min(1, (q.t - SNAP3_T.fall) / (SNAP3_T.lift - SNAP3_T.fall)); ang = -0.4 - u * 2.4; hy = -58 - u * 46; hx = 18 - u * 22; if (q.t > SNAP3_T.lift) { const v = Math.min(1, (q.t - SNAP3_T.lift) / (SNAP3_T.hit - SNAP3_T.lift)); ang = -2.8 + v * 4.6; hy = -104 + v * 70; hx = -4 + v * 34; } }
  if (q.hit) {
    const gx = q.x - q.side * 40, gy = q.y + 6;
    if (q.t < SNAP3_T.hit + 0.8 && !calmMotion) { const k = (q.t - SNAP3_T.hit) / 0.8; c.save(); c.translate(gx, gy); c.scale(1, 0.4); c.globalAlpha = 1 - k; c.lineWidth = 10 * (1 - k) + 2; c.strokeStyle = '#7dff6a'; c.beginPath(); c.arc(0, 0, 30 + k * 300, 0, TAU); c.stroke(); c.restore(); c.globalAlpha = 1; }
    c.save(); c.translate(gx, gy); c.scale(1, 0.38); c.lineWidth = 3; c.strokeStyle = '#3a2410';
    for (let n = 0; n < 6; n++) { const a = n * 1.05 + 0.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); c.lineTo(Math.cos(a + 0.25) * 52, Math.sin(a + 0.25) * 52); c.stroke(); }
    c.restore();
    p.move(gx, gy + 2, () => blueAxeArt(p), Math.PI * 0.85 * -q.side, 1.1);
  }
  c.save(); c.translate(q.x, landed ? q.y : y); if (q.side > 0) c.scale(-1, 1);
  p.move(0, 0, () => {
    lumberjackArt(p, landed ? 0 : t * 5);
    if (!q.hit) p.move(hx, hy, () => blueAxeArt(p), ang, 1);
    p.move(hx, hy, () => p.circ(0, 0, 6, '#f5c8a0', 2.2), 0, 1);
  }, 0, 1.2);
  c.restore();
  label('나무꾼 (트리버스터)', q.x, (landed ? q.y : y) + 28, 14, '#eaffd8', '#1f4a1ce6');
}
// 둘러싼 괴물 위치: 멀리서 뛰어와 원을 만들고, 망치가 찍히면 빙글빙글 튕겨 나감
function snapMob(q, i) {
  const a = -Math.PI / 2 + (i + 0.5) * TAU / ZONES.length;
  let r, spin = 0, alpha = 1;
  if (q.t < SNAP2_T.gather) { const u = q.t / SNAP2_T.gather; r = 560 - (560 - 138) * (1 - (1 - u) * (1 - u)); }
  else if (q.t < SNAP2_T.hit) r = 138;
  else { const v = Math.min(1, (q.t - SNAP2_T.hit) / 0.9); r = 138 + v * 520; spin = v * 9; alpha = 1 - v; }
  return { x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r * 0.78, face: Math.cos(a) > 0 ? -1 : 1, spin, alpha };
}
function drawSnap2(c, p, t, q) {
  const mobs = ZONES.map((_, i) => ({ i, ...snapMob(q, i) })).filter(m => m.alpha > 0.02).sort((a, b) => a.y - b.y);
  const gather = q.t < SNAP2_T.gather, hit = q.t >= SNAP2_T.hit;
  for (const m of mobs) {
    const art = OWNER_ART[m.i], run = gather ? Math.sin(t * 17 + m.i) : 0, mood = gather ? 'chase' : 'alert';
    const hop = hit ? 0 : gather ? Math.abs(run) * 6 : Math.abs(Math.sin(t * 9 + m.i * 0.9)) * 16;
    c.globalAlpha = m.alpha;
    if (!hit) shadow(c, m.x, m.y + 34, 30, 0.55);
    p.move(m.x, m.y - hop, () => { art.body(p, run, mood, t); art.head(p, mood, t); }, hit ? m.spin * m.face : m.face * 0.06, 0.92);
    if (!gather && !hit) label('!', m.x, m.y - 84 - hop, 30, '#ff3b5c');
    c.globalAlpha = 1;
  }
  // 하늘에서 대장장이가 떨어짐
  if (q.t < SNAP2_T.fall) return;
  const f = Math.min(1, (q.t - SNAP2_T.fall) / (SNAP2_T.hit - SNAP2_T.fall)), y = q.ly - 820 * (1 - f * f);
  if (!hit) { shadow(c, q.lx, q.ly + 4, 12 + f * 34, 0.25 + f * 0.45); glow(c, q.lx, y - 60, 70, '#ffb84a', 0.35); if (!calmMotion) for (let k = 1; k < 5; k++) { c.globalAlpha = 0.16; c.fillStyle = '#fff3c0'; c.fillRect(q.lx - 22 + k * 8, y - 160 - k * 60, 4, 70); } c.globalAlpha = 1; }
  else shadow(c, q.lx, q.ly + 4, 40, 0.6);
  // 떨어지는 동안 망치를 머리 위로, 땅에 닿기 직전 내리찍기
  const sw = Math.max(0, (f - 0.75) / 0.25);
  const ang = 0.2 + sw * (Math.PI - 0.2), hx = 14 + sw * 16, hy = -104 + sw * 70;
  c.save(); c.translate(q.lx, y); if (q.side > 0) c.scale(-1, 1);
  p.move(0, 0, () => {
    smithBodyArt(p, hit ? 0 : t * 4);
    if (!q.hit) p.move(hx, hy, () => hammerArt(p), ang, 1);
    p.move(hx, hy, () => p.circ(0, 0, 7, '#f5bd8c', 2.2), 0, 1);
  }, 0, 1.15);
  c.restore();
  label('대장장이 Forge', q.lx, y + 28, 14, '#fff3c0', '#3a1c08e6');
}
// 바닥 충격파 + 대장장이 + 망치
function drawSnap(c, p, t) {
  const h = R.hammer, q = R.snap, hitT = q && q.kind === 2 ? SNAP2_T.hit : SNAP_T.hit, big = q && q.kind === 2 ? 1.6 : 1;
  if (h && (q || S.snapEnd > Date.now() || S.snap2End > Date.now() || S.tbSnapEnd > Date.now())) {
    if (q && q.t < hitT + 0.8 && !calmMotion) {
      const f = (q.t - hitT) / 0.8;
      c.save(); c.translate(h.x, h.y); c.scale(1, 0.4); c.globalAlpha = 1 - f; c.lineWidth = 10 * (1 - f) + 2; c.strokeStyle = '#ffd23f';
      c.beginPath(); c.arc(0, 0, 30 + f * 220 * big, 0, TAU); c.stroke(); c.restore(); c.globalAlpha = 1;
    }
    glow(c, h.x, h.y, 50, '#ff8a2e', 0.45 + Math.sin(t * 4) * 0.12, 20);
    c.save(); c.translate(h.x, h.y); c.scale(1, 0.38); c.lineWidth = 3; c.strokeStyle = '#3a2410';
    for (let n = 0; n < 6; n++) { const a = n * 1.05 + 0.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); c.lineTo(Math.cos(a + 0.25) * 44, Math.sin(a + 0.25) * 44); c.stroke(); }
    c.restore();
    p.move(h.x, h.y + 4, () => hammerArt(p), Math.PI, 1.05);   // 머리가 바닥에 박힘
  }
  if (!q) return;
  if (q.kind === 2) { drawSnap2(c, p, t, q); return; }
  if (q.kind === 3) { drawSnap3(c, p, t, q); return; }
  if (q.kind === 4) { drawWizardSnap(c, p, t, q); return; }
  if (q.kind === 6) { drawSantaSnap(c, p, t, q); return; }
  let ang = -0.55, hx = 22, hy = -60;
  if (q.t >= SNAP_T.walk) {
    const u = Math.min(1, (q.t - SNAP_T.walk) / (SNAP_T.hit - SNAP_T.walk));
    if (u < 0.6) { const v = u / 0.6; ang = -0.55 + v * 0.75; hy = -60 - v * 44; hx = 22 - v * 8; }
    else { const v = (u - 0.6) / 0.4; ang = 0.2 + v * (Math.PI - 0.2); hy = -104 + v * 70; hx = 14 + v * 16; }
  }
  shadow(c, q.x, q.y + 4, 40, 0.6);
  p.move(q.x, q.y, () => {
    smithBodyArt(p, q.walk);
    if (!q.hit) p.move(hx, hy, () => hammerArt(p), ang, 1);
    p.move(hx, hy, () => p.circ(0, 0, 7, '#f5bd8c', 2.2), 0, 1);   // 망치를 쥔 손
  }, 0, 1.15);
  label('대장장이 Forge', q.x, q.y + 28, 14, '#fff3c0', '#3a1c08e6');
}
function hammerArt(p) {
  p.rect(-4, -54, 8, 62, '#8a5a30', 3, 2.2); p.rect(-4.5, -6, 9, 10, '#4a2c14', 2, 1.6);
  p.rect(-23, -74, 46, 26, '#5f6680', 6, 2.8); p.rect(-23, -66, 46, 6, '#ffd23f', 1, 0);
  p.rect(-27, -77, 8, 32, '#4a5068', 3, 2); p.rect(19, -77, 8, 32, '#4a5068', 3, 2);
  p.circ(0, -61, 5, '#ff8a2e', 1.6); p.gloss(-14, -70, 6, 2);
}
// 대장장이 전신 (발이 0,0)
function smithBodyArt(p, walk) {
  const s = Math.sin(walk);
  for (const k of [-1, 1]) { const lift = Math.max(0, s * k) * 7; p.rect(k * 10 - 7, -30 - lift, 14, 26, '#4a3a5a', 5, 2.2); p.oval(k * 10, -4 - lift, 10, 6, '#2a1a14', 2); }
  p.tube([-22, -62, -31, -40 + s * 5], '#f5bd8c', 10); p.circ(-31, -38 + s * 5, 6.5, '#f5bd8c', 2);
  p.path(c => c.roundRect(-26, -72, 52, 48, 16), '#a8502a', 2.6, [-26, -72, 52, 48]);
  p.path(c => { c.moveTo(-17, -64); c.lineTo(17, -64); c.lineTo(21, -24); c.lineTo(-21, -24); c.closePath(); }, '#6b4630', 2.2, [-21, -64, 42, 40]);
  p.rect(-7, -52, 14, 10, '#c08a58', 2, 1.6);
  p.rect(-26, -38, 52, 7, '#3a2a20', 2, 1.8); p.rect(-5, -39, 10, 9, '#ffd23f', 2, 1.6);
  p.tube([22, -62, 22, -58], '#f5bd8c', 10);
  p.move(0, -90, () => smithArt(p), 0, 0.72);
}
// 해골 + TITAN FORGE SNAP (1초)
function showSnapTitle(text = 'TITAN FORGE SNAP', ic = 'skull') {
  const box = $('snap'), img = el('img');
  img.src = iconURL(ic); img.alt = '';
  box.replaceChildren(img, el('b', '', text));
  box.hidden = false; box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
}
// 한정 트리오 알림: 캐릭터 그림 + 큰 글씨 2.6초 (스냅 중이면 글씨는 생략)
let forgeT = 0;
function showForgeTitle(text, itemId) {
  if (R.snap) return;
  const box = $('snap'), img = el('img');
  img.src = spriteURL(itemId, 'main', 256); img.alt = '';
  box.replaceChildren(img, el('b', 'long', text));
  box.hidden = false; box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
  clearTimeout(forgeT);
  forgeT = setTimeout(() => { if (!R.snap) { box.hidden = true; box.classList.remove('show'); } }, 2600);
}
function skullArt(p) {
  for (const s of [-1, 1]) p.move(0, 4, () => { p.rect(-3, -34, 6, 64, '#8a5a30', 2, 2); p.rect(-12, -42, 24, 14, '#5f6680', 4, 2.2); }, s * 0.75, 0.9);
  p.path(c => { c.moveTo(-23, 8); c.bezierCurveTo(-31, -32, 31, -32, 23, 8); c.lineTo(17, 15); c.lineTo(-17, 15); c.closePath(); }, '#f4efe2', 2.6, [-31, -32, 62, 47]);
  p.rect(-13, 12, 26, 13, '#f4efe2', 4, 2.4);
  for (const x of [-6, 0, 6]) p.line([x, 14, x, 24], INK, 1.8);
  for (const s of [-1, 1]) { p.oval(s * 9.5, -3, 7, 8, '#1a0a14', 1.6); glow(p.c, s * 9.5, -2, 7, '#ff3a4a', 0.9); p.circ(s * 9.5, -2, 2.4, '#ffb0a0', 0); }
  p.poly([0, 5, -4, 11, 4, 11], '#1a0a14', 1.4);
  p.line([6, -21, 2, -14, 7, -9], '#8a7a6a', 1.6); p.gloss(-13, -18, 5, 2.4);
}

// ---------- 그림 ----------
function cloverArt(p, leaf = '#ff8a2e') {
  p.line([2, 4, 8, 20, 5, 31], shade(leaf, -0.72), 7); p.line([2, 4, 8, 20, 5, 31], shade(leaf, -0.25), 3.4);
  for (let k = 0; k < 4; k++) p.move(0, 0, () => {
    p.path(c => { c.moveTo(0, -1); c.bezierCurveTo(-6, -7, -18, -11, -15, -21); c.bezierCurveTo(-13, -28, -3, -28, 0, -20); c.bezierCurveTo(3, -28, 13, -28, 15, -21); c.bezierCurveTo(18, -11, 6, -7, 0, -1); c.closePath(); }, leaf, 2.4, [-15, -26, 30, 26]);
    p.line([0, -5, 0, -13], shade(leaf, 0.45), 2); p.gloss(-6, -19, 3, 1.8);
  }, Math.PI / 4 + k * Math.PI / 2);
  p.circ(0, 0, 3.4, '#ffd23f', 1.4);
}
function flameArt(p, x, y, s, t, hot = '#ff6a22') {
  const w = Math.sin(t) * s * 0.18;
  p.flat(c => { c.moveTo(x - s * 0.55, y); c.quadraticCurveTo(x - s * 0.75, y - s * 0.8, x + w, y - s * 1.7); c.quadraticCurveTo(x + s * 0.75, y - s * 0.8, x + s * 0.55, y); c.quadraticCurveTo(x, y + s * 0.45, x - s * 0.55, y); }, hot);
  p.flat(c => { c.moveTo(x - s * 0.28, y); c.quadraticCurveTo(x - s * 0.36, y - s * 0.5, x + w * 0.6, y - s * 0.95); c.quadraticCurveTo(x + s * 0.36, y - s * 0.5, x + s * 0.28, y); c.quadraticCurveTo(x, y + s * 0.25, x - s * 0.28, y); }, '#ffe14a');
}
function ufoArt(p) {
  p.path(c => { c.moveTo(-17, -4); c.quadraticCurveTo(-16, -26, 0, -26); c.quadraticCurveTo(16, -26, 17, -4); c.closePath(); }, '#a8f0ff', 2.4, [-17, -26, 34, 22]);
  p.oval(0, -10, 9, 10, '#7dff5a', 2); for (const s of [-1, 1]) p.oval(s * 4, -11, 2.7, 4, INK, 0, s * 0.3); arc(p, 0, -6, 2.6, 0.3, 2.8, INK, 1.6);
  p.oval(0, 2, 33, 11, '#8f9ad8', 2.6); p.oval(0, -2, 24, 5.4, '#c4ccf6', 1.6);
  for (let i = -2; i <= 2; i++) p.circ(i * 11, 6 - Math.abs(i) * 1.6, 3, ['#ffe14a', '#48ffd2', '#ff5fae'][Math.abs(i)], 1.4);
  p.gloss(-9, -20, 3.4, 2, -0.5, 0.8);
}
function droneArt(p) {
  p.rect(-24, -14, 48, 24, '#4a4258', 8, 2.6); p.rect(-30, -8, 10, 12, '#c8482f', 3, 2); p.rect(20, -8, 10, 12, '#c8482f', 3, 2);
  p.circ(0, -2, 8, '#2a1420', 2); p.circ(0, -2, 5, '#ff8a2e', 0); p.circ(-2, -4, 1.8, '#fff6d0', 0); p.poly([-9, 10, 9, 10, 5, 18, -5, 18], '#8a8296', 2);
  flameArt(p, -14, -14, 7, 0.6); flameArt(p, 14, -14, 7, 2); flameArt(p, 0, -14, 9, 1);
}
// 대장장이 머리 (서버 메시지를 말하는 캐릭터)
function smithArt(p) {
  p.circ(-23, -3, 5.4, '#e8a878', 2.2); p.circ(23, -3, 5.4, '#e8a878', 2.2); p.circ(24, 3.4, 2.6, '#ffd23f', 1.4);
  p.path(c => c.roundRect(-22, -24, 44, 40, 17), '#f5bd8c', 2.4, [-22, -24, 44, 40]);
  // 수염
  p.path(c => { c.moveTo(-23, -4); c.quadraticCurveTo(-30, 14, -21, 22); c.quadraticCurveTo(-18, 30, -10, 27); c.quadraticCurveTo(-5, 35, 0, 31); c.quadraticCurveTo(5, 35, 10, 27); c.quadraticCurveTo(18, 30, 21, 22); c.quadraticCurveTo(30, 14, 23, -4); c.quadraticCurveTo(19, 8, 10, 6); c.quadraticCurveTo(0, 2, -10, 6); c.quadraticCurveTo(-19, 8, -23, -4); c.closePath(); }, '#d8622a', 2.4, [-28, -4, 56, 38]);
  for (const [x, y, x2, y2] of [[-19, 12, -15, 23], [-9, 18, -7, 27], [9, 18, 7, 27], [19, 12, 15, 23], [0, 20, 0, 29]]) p.line([x, y, x2, y2], '#a03f16', 2);
  p.rect(-4, 25, 8, 6, '#c8d0e0', 1.5, 1.8);
  p.oval(0, 13, 6.4, 4.6, '#5c1636', 1.8); p.rect(-4, 9.6, 8, 2.8, '#ffffff', 1, 0);
  // 콧수염과 코
  for (const s of [-1, 1]) p.path(c => { c.moveTo(0, 3); c.quadraticCurveTo(s * 9, 0, s * 17, 9); c.quadraticCurveTo(s * 9, 13, 0, 8); c.closePath(); }, '#f0803a', 2, [s < 0 ? -17 : 0, 0, 17, 12]);
  p.oval(0, 1, 6, 5, '#f29a6c', 2); p.gloss(-2, -1, 1.8, 1.2);
  // 눈, 눈썹, 그을음
  p.eyes(0, -7, 9, 3); for (const s of [-1, 1]) p.poly([s * 3, -14, s * 16, -17, s * 17, -12, s * 4, -10.6], '#a03f16', 1.6);
  p.alpha(0.45, () => { p.oval(14, -1, 4.4, 2.4, '#4a3a4a', 0, 0.4); p.oval(-15, -2, 3, 1.8, '#4a3a4a', 0, -0.3); });
  // 가죽 두건과 용접 고글
  p.path(c => { c.moveTo(-25, -13); c.quadraticCurveTo(-27, -35, 0, -35); c.quadraticCurveTo(27, -35, 25, -13); c.quadraticCurveTo(0, -23, -25, -13); c.closePath(); }, '#6b4630', 2.4, [-25, -35, 50, 22]);
  p.c.setLineDash([3, 3]); p.line([-21, -18, -10, -22, 0, -23, 10, -22, 21, -18], '#c08a58', 1.6); p.c.setLineDash([]);
  p.rect(-27, -29, 54, 6, '#2f2a3c', 2, 2);
  for (const s of [-1, 1]) { p.circ(s * 10, -27, 8, '#c8a23a', 2.2); p.circ(s * 10, -27, 5.2, '#3fd8f0', 1.6); p.gloss(s * 10 - 2, -29, 2, 1.2); }
  star(p.c, 28, -25, 5, '#ffe14a'); star(p.c, -29, 10, 3.6, '#ff8a2e');
}
// 화면 아이콘: 대장장이, 오른쪽 아래 이벤트 HUD 3개, 특성 배지 2개
const ICON_ART = {
  smith: smithArt,
  skull: skullArt,
  block: p => luckyBlockArt(p),
  trioblock: p => trioBlockArt(p),
  adminblock: p => adminBlockArt(p),
  santablock: p => santaBlockArt(p),
  triobeam(p) {
    glow(p.c, 0, 8, 34, '#48ffd2', 0.45);
    TRIO_COLORS.forEach((col, k) => p.poly([-16 + k * 16 - 3, -4, -16 + k * 16 + 3, -4, -16 + k * 16 + 7, 34, -16 + k * 16 - 7, 34], col + 'cc', 0));
    p.move(0, -8, () => trioBlockArt(p), 0, 0.7);
  },
  t_trio(p) {
    [[-13, 10, '#ff6fae'], [13, 10, '#ffd23f'], [0, -11, '#3fd8c8']].forEach(([x, y, col]) => { p.rect(x - 11, y - 11, 22, 22, col, 6, 2.4); p.eyes(x, y - 1, 4.4, 2); p.smile(x, y + 4, 2); p.gloss(x - 5, y - 6, 3, 1.6); });
  },
  // 크리스마스 네잎클로버: 눈 덮인 잎 + 빨간 리본 + 금종 + x4
  luck4(p) {
    glow(p.c, 0, 0, 36, '#ff5a6a', 0.35); glow(p.c, 0, 0, 30, '#5dff7a', 0.4);
    p.move(0, -3, () => {
      cloverArt(p, '#2fae58');
      for (let k = 0; k < 4; k++) p.move(0, 0, () => p.path(c => { c.moveTo(-13, -22); c.bezierCurveTo(-12, -28, -3, -28, 0, -21); c.bezierCurveTo(3, -28, 12, -28, 13, -22); c.quadraticCurveTo(8, -19, 4, -22); c.quadraticCurveTo(0, -18, -4, -22); c.quadraticCurveTo(-8, -19, -13, -22); c.closePath(); }, '#ffffff', 1.4, [-13, -28, 26, 10]), Math.PI / 4 + k * Math.PI / 2);
      p.circ(0, 0, 4.4, '#ffd23f', 1.6);
    }, 0.15, 1.02);
    p.path(c => { c.moveTo(4, 16); c.bezierCurveTo(-10, 6, -14, 22, 4, 16); c.moveTo(4, 16); c.bezierCurveTo(18, 6, 22, 22, 4, 16); }, '#e8283a', 2, [-14, 6, 36, 16]);
    p.line([4, 16, -2, 28], '#e8283a', 3); p.line([4, 16, 10, 28], '#e8283a', 3); p.circ(4, 16, 3, '#c81e2e', 1.4);
    star(p.c, -24, -22, 4, '#ffffff'); star(p.c, 25, -20, 3.4, '#fff6c0'); star(p.c, -26, 14, 3, '#ffffff');
    p.text('x4', 20, 24, 14, '#ffe14a');
  },
  // 크리스마스 8배 클로버: 금빛 잎 + 눈 + 호랑가시 + 빨간 리본 + 금종 + x8
  luck12: p => ICON_ART.luck8(p, 'x12'),
  luck8(p, tag = 'x8') {
    glow(p.c, 0, 0, 40, '#ffd23f', 0.45); glow(p.c, 0, 0, 30, '#ff5a6a', 0.35);
    p.move(0, -3, () => {
      cloverArt(p, '#f2b818');
      for (let k = 0; k < 4; k++) p.move(0, 0, () => p.path(c => { c.moveTo(-13, -22); c.bezierCurveTo(-12, -28, -3, -28, 0, -21); c.bezierCurveTo(3, -28, 12, -28, 13, -22); c.quadraticCurveTo(8, -19, 4, -22); c.quadraticCurveTo(0, -18, -4, -22); c.quadraticCurveTo(-8, -19, -13, -22); c.closePath(); }, '#ffffff', 1.4, [-13, -28, 26, 10]), Math.PI / 4 + k * Math.PI / 2);
      p.circ(0, 0, 4.6, '#e8283a', 1.6);
    }, 0.15, 1.02);
    for (const s of [-1, 1]) p.move(-18, 18, () => p.path(c => { c.moveTo(0, 0); c.quadraticCurveTo(s * 6, -4, s * 12, -2); c.lineTo(s * 9, 1); c.lineTo(s * 12, 4); c.quadraticCurveTo(s * 6, 5, 0, 0); c.closePath(); }, '#2f9a58', 1.6, [-12, -4, 24, 9]));
    p.circ(-18, 17, 2.6, '#e8283a', 1.2); p.circ(-15, 20, 2.4, '#e8283a', 1.2);
    p.path(c => { c.moveTo(4, 16); c.bezierCurveTo(-10, 6, -14, 22, 4, 16); c.moveTo(4, 16); c.bezierCurveTo(18, 6, 22, 22, 4, 16); }, '#e8283a', 2, [-14, 6, 36, 16]);
    p.circ(4, 18, 4, '#ffd23f', 1.6);
    star(p.c, -25, -22, 4.4, '#fff6c0'); star(p.c, 26, -20, 3.6, '#ffffff'); star(p.c, -27, 6, 3, '#ffe14a');
    p.text(tag, tag.length > 2 ? 17 : 20, 24, tag.length > 2 ? 13 : 15, '#ffe14a');
  },
  // 숲 퓨즈럭: 숲 퓨즈 + 크리스마스 리본 + 클로버 + 눈송이
  tbfluck(p) {
    glow(p.c, 0, 0, 38, '#9cff7a', 0.35); glow(p.c, 6, 8, 26, '#ff5a6a', 0.3);
    p.move(-6, 30, () => BUILD_ART.tbfuse.draw(p), 0, 0.2);
    p.path(c => { c.moveTo(-6, -4); c.bezierCurveTo(-18, -14, -22, 2, -6, -4); c.moveTo(-6, -4); c.bezierCurveTo(6, -14, 10, 2, -6, -4); }, '#e8283a', 2, [-22, -14, 32, 16]);
    p.circ(-6, -4, 2.8, '#c81e2e', 1.2);
    p.move(18, 14, () => cloverArt(p, '#3fd46a'), 0.15, 0.5);
    star(p.c, -24, -20, 4, '#ffffff'); star(p.c, 22, -22, 3.4, '#dff4ff');
  },
  // 산타 썰매 (이벤트 아이콘, 지나가는 그림)
  santa(p) {
    p.move(-2, 8, () => ITEM_ART.h_sled(p), 0, 1.05);
    p.move(-4, -12, () => ITEM_ART.hs_santa(p), 0, 0.52);
    star(p.c, 28, -26, 4, '#ffffff');
  },
  t_xmas(p) {
    p.move(0, 4, () => ITEM_ART.h_ornament(p), 0, 0.95);
    p.oval(-8, -24, 8, 4, '#2f9a58', 1.6, -0.4); p.oval(8, -24, 8, 4, '#2f9a58', 1.6, 0.4); p.circ(0, -23, 3, '#e8283a', 1.2);
  },
  // 눈싸움: 눈 요새 + 눈사람이 눈덩이를 던지는 자세 (이벤트 아이콘, 지나가는 그림)
  snowball(p) {
    glow(p.c, 0, 6, 34, '#9fdcff', 0.4);
    p.path(c => { c.moveTo(-34, 30); c.lineTo(-34, 14); c.quadraticCurveTo(-30, 8, -24, 12); c.quadraticCurveTo(-18, 6, -12, 12); c.quadraticCurveTo(-6, 6, 0, 12); c.lineTo(0, 30); c.closePath(); }, '#eaf6ff', 2.4, [-34, 6, 34, 24]);
    for (const [x, y] of [[-26, 22], [-14, 24], [-20, 16], [-6, 22]]) p.circ(x, y, 4.2, '#ffffff', 1.4);
    p.circ(8, 14, 13, '#ffffff', 2.4); p.circ(8, -8, 10, '#ffffff', 2.4);
    p.eyes(8, -10, 4, 1.8); p.poly([8, -6, 18, -4, 8, -3], '#ff8a2e', 1.2);
    p.rect(-1, -2, 18, 5, '#e8283a', 2, 1.4); p.rect(10, 1, 5, 10, '#e8283a', 2, 1.2);
    p.line([18, 10, 26, -4], '#7a4a2a', 3); p.circ(28, -8, 6.5, '#ffffff', 2); p.circ(29.5, -6.5, 2.6, '#cfe8ff', 0);
    p.line([-1, 10, -8, 2], '#7a4a2a', 3);
    for (const [x, y] of [[20, -24], [-18, -14], [30, 18]]) flakeArt(p.c, x, y, 3.4, '#ffffff', 1.4);
  },
  t_snow(p) {
    p.circ(0, 4, 24, '#ffffff', 2.6); p.circ(7, 11, 10, '#e2f2ff', 0); p.gloss(-9, -8, 6, 3);
    p.eyes(0, 0, 6, 2.6); p.grin(0, 9, 3.4);
    p.oval(-25, 10, 8, 10, '#e8283a', 2.2, -0.3); p.oval(25, 10, 8, 10, '#2f9a58', 2.2, 0.3);
    flakeArt(p.c, 22, -24, 6, '#ffffff', 2);
  },
  luck2(p) { glow(p.c, 0, 0, 34, '#5dff7a', 0.5); p.move(0, -2, () => cloverArt(p, '#3fd46a'), 0.15, 1.05); p.text('x2', 18, 22, 14, '#eaffd8'); },
  fuseluck: p => holyLuckArt(p),   // 홀리 퓨즈 + 호랑가시 잎 (예전: 로얄 퓨즈 + 클로버)
  fire(p) { p.move(0, -12, () => droneArt(p), 0, 0.8); p.poly([-4, 2, 4, 2, 9, 33, -9, 33], '#ff5a22', 0); p.poly([-1.8, 2, 1.8, 2, 4, 33, -4, 33], '#fff3a0', 0); flameArt(p, -14, 32, 9, 1); flameArt(p, 14, 32, 9, 2); },
  ufo(p) { p.poly([-12, 0, 12, 0, 24, 33, -24, 33], '#a8ff7a', 0); p.move(0, -4, () => ufoArt(p), 0, 0.95); },
  storm(p) {
    glow(p.c, 0, 10, 34, '#ffe14a', 0.45);
    p.move(4, 22, () => boltArt(p), 0.12, 0.9);
    p.move(0, -14, () => cloudArt(p), 0, 0.95);
  },
  rainbow(p) {
    for (let k = 0; k < 6; k++) { const o = (k - 2.5) * 4.2; p.line([-34 + o, -22 - o, 4 + o * 0.3, 16 - o * 0.3], INK, 7.4); }
    for (let k = 0; k < 6; k++) { const o = (k - 2.5) * 4.2; p.line([-34 + o, -22 - o, 4 + o * 0.3, 16 - o * 0.3], RAINBOW[k], 4.2); }
    glow(p.c, 10, 20, 26, '#ffffff', 0.8); star(p.c, 10, 20, 15, '#fffbe0'); star(p.c, 10, 20, 8, '#ffffff');
  },
  t_bolt(p) { glow(p.c, 0, 0, 30, '#ffe14a', 0.5); p.move(0, 0, () => boltArt(p), 0.08, 1.25); p.eyes(-1, -4, 6, 2.6); p.grin(-1, 3, 3); },
  t_rainbow(p) {
    arc(p, 0, 16, 19, Math.PI, TAU, INK, 29);
    for (let k = 0; k < 6; k++) arc(p, 0, 16, 30 - k * 4, Math.PI + 0.02, TAU - 0.02, RAINBOW[k], 4.3);
    for (const s of [-1, 1]) { p.circ(s * 22, 18, 8, '#ffffff', 2); p.circ(s * 14, 21, 7, '#ffffff', 2); p.circ(s * 28, 21, 6, '#ffffff', 2); }
    p.eyes(0, 6, 6, 2.4); p.grin(0, 12, 3);
  },
  blizzard(p) {
    glow(p.c, 0, 10, 34, '#8fe6ff', 0.5);
    for (const [x, y, s] of [[-14, 18, 9], [12, 26, 7], [20, 8, 6], [-2, 32, 5]]) flakeArt(p.c, x, y, s, '#ffffff', 2.4);
    p.move(0, -14, () => cloudArt(p, '#cfe8ff'), 0, 0.95);
  },
  blackhole(p) { holeArt(p.c, 0, 0, 30, 0); },
  t_frost(p) {
    p.poly([0, -30, 22, -6, 14, 26, -14, 26, -22, -6], '#9fe8ff', 2.6);
    p.poly([0, -24, 8, -6, -8, -6], '#e6fbff', 0);
    p.eyes(0, 4, 6, 2.6); p.smile(0, 10, 3); flakeArt(p.c, 20, -22, 7, '#ffffff', 2.2);
  },
  t_hole(p) { holeArt(p.c, 0, 2, 26, 0.6); p.eyes(0, 2, 6, 2.4); },
  t_fire(p) { flameArt(p, 0, 19, 27, 0.5); p.eyes(0, 8, 7, 3); p.grin(0, 13, 4); },
  t_alien(p) {
    for (const s of [-1, 1]) { p.line([s * 8, -18, s * 14, -29], '#3a8a2a', 3); p.circ(s * 14, -29, 4, '#b8ff9a', 1.8); }
    p.path(c => { c.moveTo(0, 30); c.bezierCurveTo(-16, 24, -27, 2, -23, -10); c.quadraticCurveTo(-16, -25, 0, -25); c.quadraticCurveTo(16, -25, 23, -10); c.bezierCurveTo(27, 2, 16, 24, 0, 30); c.closePath(); }, '#7dff5a', 2.4, [-25, -25, 50, 55]);
    for (const s of [-1, 1]) { p.oval(s * 10, -2, 6, 9, INK, 0, s * 0.4); p.circ(s * 8, -6, 2, '#ffffff', 0); }
    arc(p, 0, 12, 5, 0.3, 2.8, INK, 2); p.gloss(-9, -17, 5, 2.4);
  },
};
// 눈송이 (선 3개)
function flakeArt(c, x, y, s, color, lw = 2) {
  c.save(); c.lineCap = 'round'; c.lineWidth = lw + 2; c.strokeStyle = INK;
  for (const pass of [0, 1]) { if (pass) { c.lineWidth = lw; c.strokeStyle = color; } for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); c.stroke(); } }
  c.restore();
}
// 블랙홀 (가운데 검은 원 + 보라 고리 + 빛)
function holeArt(c, x, y, r, rot) {
  glow(c, x, y, r * 1.9, '#b06bff', 0.55);
  c.save(); c.translate(x, y); c.rotate(rot);
  for (const [k, col, lw] of [[1.25, '#24104e', r * 0.36], [1.25, '#b06bff', r * 0.2], [1.25, '#ffd0ff', r * 0.06]]) { c.beginPath(); c.ellipse(0, 0, r * k, r * k * 0.36, 0, 0, TAU); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
  c.restore();
  c.beginPath(); c.arc(x, y, r * 0.62, 0, TAU); c.fillStyle = '#05010e'; c.fill(); c.lineWidth = Math.max(1.5, r * 0.08); c.strokeStyle = '#e0b8ff'; c.stroke();
}
// 번개 모양 (가운데가 0,0, 높이 약 60)
function boltArt(p) { p.poly([5, -30, -13, 3, -2, 3, -8, 30, 14, -6, 3, -6, 11, -30], '#ffe14a', 2.6); p.poly([4, -24, -7, 1, 0, 1], '#fffbe0', 0); }
// 먹구름 (가운데가 0,0, 폭 약 90)
function cloudArt(p, col = '#6a6a8e') {
  const puffs = [[-28, 6, 17], [-10, -6, 22], [14, -9, 21], [32, 5, 16], [2, 9, 18]];
  for (const [x, y, r] of puffs) p.circ(x, y, r + 2.6, INK, 0);
  for (const [x, y, r] of puffs) p.circ(x, y, r, col, 0);
  for (const [x, y, r] of puffs.slice(1, 3)) p.circ(x - r * 0.25, y - r * 0.3, r * 0.45, shade(col, 0.35), 0);
  p.rect(-30, 10, 60, 10, shade(col, -0.25), 5, 0);
}
// 업데이트 5 아이콘 (그림은 art-winter.js)
Object.assign(ICON_ART, {
  eclipse: p => WINTER_ART.ic_eclipse(p), wing: p => WINTER_ART.ic_wing(p), snowy: p => WINTER_ART.ic_snow(p), candy: p => WINTER_ART.ic_candy(p), eggs: p => WINTER_ART.ic_egg(p),
  candyblock: candyBlockArt, eclipseblock: eclipseBlockArt, cane: p => WINTER_ART.candycane(p), shard: p => WINTER_ART.shard(p), egg: p => WINTER_ART.egg(p), axe7: p => WINTER_ART.axe7(p),
  pet_rudolph: p => WINTER_ART.pet_rudolph(p), pet_snowpet: p => WINTER_ART.pet_snowman(p), pet_sledelf: p => WINTER_ART.pet_sled(p), spinner: p => WINTER_ART.ic_spin(p),
  // 인벤토리 특성 배지 (없어서 인벤토리가 안 열리던 버그)
  xmasblock: xmasBlockArt, enchant: p => p.move(0, 10, () => enchantMachineArt(p), 0, 0.85), emote: p => p.move(0, 0, () => EMOTE_ART.heart(p), 0, 1.4),
  ...Object.fromEntries(Object.keys(EMOTE_ART).map(k => ['emote_' + k, p => p.move(0, 0, () => EMOTE_ART[k](p), 0, 1.6)])),
  t_eclipse: p => WINTER_ART.ic_eclipse(p), t_wing: p => WINTER_ART.ic_wing(p), t_snowy: p => WINTER_ART.ic_snow(p),
  limegg: p => { glow(p.c, 0, 0, 40, '#ffb02a', 0.5); eggArt(p, 1.25, EGGS.limited.look); p.text('10', 20, 24, 12, '#ffd23f'); },
});
for (const [id, d] of Object.entries(EGGS)) ICON_ART['egg_' + id] = p => eggArt(p, 1.25, d.look);
for (const id of Object.keys(PETS)) if (!ICON_ART['pet_' + id]) ICON_ART['pet_' + id] = p => PET_ART[id](p);
const iconCache = {}, iconURLs = {};
const icon = id => iconCache[id] || (iconCache[id] = finish(layer(192, 192, c => { c.translate(96, 96); c.scale(2.5, 2.5); const p = mkPen(c); if (typeof ICON_ART[id] === 'function') ICON_ART[id](p); else { p.circ(0, 0, 22, '#3d3270', 2.4); p.text('?', 0, 8, 26, '#ffffff'); } }), 5));
const iconURL = id => iconURLs[id] || (iconURLs[id] = icon(id).toDataURL());

// 특성이 붙은 캐릭터 둘레 효과
function drawTraits(c, p, it, x, y, size, t) {
  const list = traitsOf(it);
  if (!list.length) return;
  const r = size * 0.42;
  if (list.includes('fire')) {
    glow(c, x, y + r * 0.5, r * 1.5, '#ff6a22', 0.35);
    for (let k = 0; k < 5; k++) { const f = (t * 0.9 + k * 0.37) % 1; c.globalAlpha = 1 - f; flameArt(p, x + (k - 2) * r * 0.46 + Math.sin(t * 5 + k * 2) * 3, y + r * 0.95 - f * r * 1.1, size * (0.17 - f * 0.08), t * 8 + k); }
    c.globalAlpha = 1;
  }
  if (list.includes('bolt')) {
    glow(c, x, y, r * 1.45, '#ffe14a', 0.26 + (Math.floor(t * 10) % 3 === 0 ? 0.16 : 0));
    c.save(); c.lineWidth = 2.6; c.strokeStyle = '#fff6a0'; c.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      const ph = Math.floor(t * 11 + k * 7);
      if (ph % 3 === 0) continue;
      const a = (ph * 2.39 + k * 2.1) % TAU;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
      for (let s = 1; s <= 3; s++) { const rr = r * (0.62 + s * 0.2), aa = a + (((ph * 7 + s * 13) % 10) / 10 - 0.5) * 0.6; c.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
      c.stroke();
    }
    c.restore();
  }
  if (list.includes('rainbow')) {
    c.save(); c.translate(x, y + r * 0.85); c.scale(1, 0.32); c.lineWidth = 4;
    for (let k = 0; k < 6; k++) { const a0 = t * 2.2 + k * TAU / 6; c.strokeStyle = RAINBOW[k]; c.beginPath(); c.arc(0, 0, r * 1.05, a0, a0 + TAU / 6 * 0.85); c.stroke(); }
    c.restore();
    const a = t * 1.6;
    star(c, x + Math.cos(a) * r * 0.95, y - r * 0.5 + Math.sin(a * 2) * 5, 5, RAINBOW[Math.floor(t * 4) % 6]);
  }
  if (list.includes('frost')) {
    glow(c, x, y, r * 1.4, '#8fe6ff', 0.3);
    c.save(); c.globalAlpha = 0.55; c.lineWidth = 2.4; c.strokeStyle = '#e6fbff'; c.fillStyle = '#bff0ff22';
    c.beginPath(); c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 0.95, y - r * 0.2); c.lineTo(x + r * 0.7, y + r * 0.95); c.lineTo(x - r * 0.7, y + r * 0.95); c.lineTo(x - r * 0.95, y - r * 0.2); c.closePath(); c.fill(); c.stroke();
    c.restore();
    for (let k = 0; k < 3; k++) { const a = t * 1.2 + k * TAU / 3; flakeArt(c, x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 0.5, size * 0.06, '#ffffff', 1.6); }
  }
  if (list.includes('hole')) {
    c.save(); c.translate(x, y + r * 0.2); c.rotate(-0.3); c.scale(1, 0.34); c.lineWidth = 5;
    for (let k = 0; k < 3; k++) { const a0 = -t * 3 + k * TAU / 3; c.strokeStyle = k % 2 ? '#b06bff' : '#ffd0ff'; c.beginPath(); c.arc(0, 0, r * 1.15, a0, a0 + TAU / 3 * 0.7); c.stroke(); }
    c.restore();
    const a = -t * 1.5, hx = x + Math.cos(a) * r * 1.0, hy = y - r * 0.6 + Math.sin(a) * r * 0.3;
    holeArt(c, hx, hy, size * 0.08, t);
  }
  if (list.includes('xmas')) {
    glow(c, x, y, r * 1.4, '#ff4a5a', 0.24);
    ['#ff4a5a', '#7dff9a', '#ffd23f'].forEach((col, k) => { const a = -t * 1.4 + k * TAU / 3, cx = x + Math.cos(a) * r * 1.05, cy = y + Math.sin(a) * r * 0.45, s = size * 0.06; c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, s + 1.6, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(cx, cy, s, 0, TAU); c.fill(); c.fillStyle = '#ffffffaa'; c.beginPath(); c.arc(cx - s * 0.35, cy - s * 0.35, s * 0.3, 0, TAU); c.fill(); });
    for (let k = 0; k < 3; k++) { const f = (t * 0.6 + k / 3) % 1; c.globalAlpha = 1 - f; star(c, x + Math.sin(k * 2.1 + t) * r * 0.8, y - r * 1.1 + f * r * 1.6, size * 0.035, '#ffffff'); }
    c.globalAlpha = 1;
  }
  if (list.includes('santa')) {   // 산타 특성: 빨간 빛 + 머리 위 산타 모자들이 빙글
    glow(c, x, y, r * 1.45, '#ff4a5a', 0.28);
    for (let k = 0; k < 3; k++) { const a = t * 1.5 + k * TAU / 3, cx = x + Math.cos(a) * r * 1.05, cy = y - r * 0.2 + Math.sin(a) * r * 0.42, s = size * 0.07; c.fillStyle = '#e8283a'; c.beginPath(); c.moveTo(cx - s, cy + s * 0.5); c.lineTo(cx + s * 0.2, cy - s * 1.2); c.lineTo(cx + s, cy + s * 0.5); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(cx - s * 1.1, cy + s * 0.3, s * 2.2, s * 0.6); c.beginPath(); c.arc(cx + s * 0.2, cy - s * 1.2, s * 0.35, 0, TAU); c.fill(); }
  }
  if (list.includes('snow')) {
    glow(c, x, y, r * 1.35, '#9fdcff', 0.24);
    for (let k = 0; k < 3; k++) { const a = t * 1.9 + k * TAU / 3, cx = x + Math.cos(a) * r * 1.05, cy = y + Math.sin(a) * r * 0.45, s = size * 0.065; c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, s + 1.6, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, s, 0, TAU); c.fill(); c.fillStyle = '#cfe8ff'; c.beginPath(); c.arc(cx + s * 0.3, cy + s * 0.3, s * 0.45, 0, TAU); c.fill(); }
    const f = (t * 0.8) % 1; c.globalAlpha = 1 - f; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + Math.cos(a) * r * (0.5 + f * 0.7), y - r * 0.9 + Math.sin(a) * r * 0.25 * (0.5 + f), size * 0.025, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  if (list.includes('eclipse')) {   // 업데이트 5 이클립스 변이: 금빛 고리 + 도는 작은 달 (그림 자체도 행성 모습)
    glow(c, x, y, r * 1.5, '#ffb02a', 0.22);
    const a = t * 1.3, mx = x + Math.cos(a) * r * 1.15, my = y + Math.sin(a) * r * 0.32;
    c.fillStyle = INK; c.beginPath(); c.arc(mx, my, size * 0.05 + 1.6, 0, TAU); c.fill(); c.fillStyle = '#dfe6ff'; c.beginPath(); c.arc(mx, my, size * 0.05, 0, TAU); c.fill();
    for (let k = 0; k < 3; k++) { const f = (t * 0.5 + k / 3) % 1; c.globalAlpha = 1 - f; star(c, x + Math.sin(k * 2.3 + t) * r, y - r * 0.9 - f * r * 0.8, size * 0.03, k % 2 ? '#ffd23f' : '#ffffff'); }
    c.globalAlpha = 1;
  }
  if (list.includes('wing')) {   // 날개 특성: 양쪽에 하얀 날개가 파닥
    const fl = Math.sin(t * 8) * 0.25;
    for (const s of [-1, 1]) { c.save(); c.translate(x + s * r * 0.55, y - r * 0.1); c.rotate(s * fl); c.scale(size / 110, size / 110); wingArt(mkPen(c), s); c.restore(); }
  }
  if (list.includes('snowy')) {   // 눈 특성: 작은 눈사람이 옆에서 따라 돎 + 눈송이
    glow(c, x, y, r * 1.35, '#dff4ff', 0.22);
    const a = t * 1.1, cx = x + Math.cos(a) * r * 1.05, cy = y + r * 0.3 + Math.sin(a) * r * 0.3, s = size * 0.05;
    c.fillStyle = INK; for (const [dy, rr] of [[s * 1.3, s * 1.2], [0, s * 0.9]]) { c.beginPath(); c.arc(cx, cy + dy - s, rr + 1.4, 0, TAU); c.fill(); }
    c.fillStyle = '#ffffff'; for (const [dy, rr] of [[s * 1.3, s * 1.2], [0, s * 0.9]]) { c.beginPath(); c.arc(cx, cy + dy - s, rr, 0, TAU); c.fill(); }
    for (let k = 0; k < 3; k++) { const f = (t * 0.4 + k / 3) % 1; c.globalAlpha = 1 - f; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + (k - 1) * r * 0.7, y - r + f * r * 1.8, size * 0.022, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  if (list.includes('trio')) {
    glow(c, x, y, r * 1.45, '#48ffd2', 0.26);
    TRIO_COLORS.forEach((col, k) => {
      const a = t * 1.7 + k * TAU / 3, cx = x + Math.cos(a) * r * 1.05, cy = y + Math.sin(a) * r * 0.42, s = size * 0.075;
      c.fillStyle = INK; c.beginPath(); c.roundRect(cx - s - 1.6, cy - s - 1.6, s * 2 + 3.2, s * 2 + 3.2, s * 0.6); c.fill();
      c.fillStyle = col; c.beginPath(); c.roundRect(cx - s, cy - s, s * 2, s * 2, s * 0.5); c.fill();
    });
  }
  if (list.includes('alien')) {
    glow(c, x, y, r * 1.5, '#7dff5a', 0.28 + Math.sin(t * 4) * 0.08);
    c.save(); c.translate(x, y); c.lineWidth = 2; c.strokeStyle = '#b8ff9a';
    for (const k of [0, 1]) { const f = (t * 0.5 + k * 0.5) % 1; c.globalAlpha = 1 - f; c.beginPath(); c.ellipse(0, r * 0.9 - f * r * 2, r * (0.9 - f * 0.4), r * 0.26, 0, 0, TAU); c.stroke(); }
    c.restore();
    const a = t * 1.8, s = size * 0.36;
    c.drawImage(icon('ufo'), x + Math.cos(a) * r * 0.95 - s / 2, y - r * 1.1 + Math.sin(a) * r * 0.22 - s / 2, s, s);
  }
}
function drawPass(c, p, q, t) {
  if (q.id === 'storm') { drawStorm(c, p, q, t); return; }
  if (q.id === 'rainbow') { drawMeteor(c, p, q, t); return; }
  if (q.id === 'blizzard') { drawBlizzard(c, p, q, t); return; }
  if (q.id === 'blackhole') { drawHole(c, p, q, t); return; }
  if (q.id === 'triobeam') { drawTrio(c, p, q, t); return; }
  if (q.id === 'santa') { drawSanta(c, p, q, t); return; }
  if (q.id === 'snowball') { drawSnowball(c, p, q, t); return; }
  if (q.id === 'fire') {
    const top = zoneTop(q.zone), y0 = top + 26, y1 = top + WORLD.zoneH - 14, k = 1 + Math.sin(t * 34) * 0.15;
    c.globalAlpha = 0.28; c.fillStyle = '#ff5a22'; c.fillRect(q.x - 15 * k, y0, 30 * k, y1 - y0); c.globalAlpha = 0.6; c.fillRect(q.x - 7 * k, y0, 14 * k, y1 - y0); c.globalAlpha = 1; c.fillStyle = '#fff3a0'; c.fillRect(q.x - 2.6, y0, 5.2, y1 - y0);
    glow(c, q.x, y1, 46, '#ff8a2e', 0.9, 24);
    for (let n = 0; n < 8; n++) { const f = (t * 1.1 + n / 8) % 1; c.globalAlpha = 1 - f; flameArt(p, q.x - q.dir * (f * 70 + 6) + Math.sin(n * 9) * 8, y0 + 40 + ((n * 131) % 8) / 8 * (y1 - y0 - 50), 9 - f * 5, t * 9 + n); }
    c.globalAlpha = 1;
    for (const s of [-1, 1]) flameArt(p, q.x + s * 15, y1 + 2, 10, t * 12 + s);
    c.save(); c.translate(q.x, y0 - 4 + Math.sin(t * 6) * 2); baked('drone', -40, -44, 80, 70, droneArt); c.restore();
    return;
  }
  const y = q.y + Math.sin(t * 4) * 4;
  if (q.beam > 0 && q.targets[0]) {
    const g = c.createLinearGradient(0, y, 0, y + 130); g.addColorStop(0, '#c8ff9acc'); g.addColorStop(1, '#7dff5a22');
    c.fillStyle = g; c.beginPath(); c.moveTo(q.x - 13, y + 6); c.lineTo(q.x + 13, y + 6); c.lineTo(q.x + 42, y + 128); c.lineTo(q.x - 42, y + 128); c.fill();
    c.lineWidth = 2.4; c.strokeStyle = '#e6ffd8';
    for (let k = 0; k < 3; k++) { const f = (t * 1.2 + k / 3) % 1; c.globalAlpha = Math.sin(f * Math.PI); c.beginPath(); c.ellipse(q.x, y + 124 - f * 110, 38 - f * 26, 9 - f * 5, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
  } else shadow(c, q.x, q.y + 128, 30, 0.4);
  glow(c, q.x, y, 58, '#7dff5a', 0.5);
  c.save(); c.translate(q.x, y); c.rotate(Math.sin(t * 3) * 0.08); c.scale(1.35, 1.35); baked('ufo', -40, -32, 80, 52, ufoArt); c.restore();
}
// 지그재그 번개 줄기 (seed로 모양 고정)
function zigzag(c, b, w, color) {
  const n = 7, dx = b.x1 - b.x0, dy = b.y1 - b.y0;
  c.beginPath(); c.moveTo(b.x0, b.y0);
  for (let k = 1; k < n; k++) { const f = k / n, j = (Math.sin(b.seed * 13.7 + k * 91.3) * 0.5) * 34; c.lineTo(b.x0 + dx * f + j, b.y0 + dy * f); }
  c.lineTo(b.x1, b.y1); c.lineWidth = w; c.strokeStyle = color; c.stroke();
}
function drawStorm(c, p, q, t) {
  const y = q.y + Math.sin(t * 3) * 3, top = zoneTop(q.zone);
  // 빗줄기
  if (!calmMotion) { c.globalAlpha = 0.35; c.strokeStyle = '#b8c8ff'; c.lineWidth = 2; for (let n = 0; n < 9; n++) { const f = (t * 2.2 + n / 9) % 1, x = q.x - 44 + n * 11; c.beginPath(); c.moveTo(x, y + 26 + f * 90); c.lineTo(x - 5, y + 40 + f * 90); c.stroke(); } c.globalAlpha = 1; }
  for (const b of q.bolts) {
    const a = Math.min(1, b.life / 0.25);
    c.save(); c.lineJoin = c.lineCap = 'round'; c.globalAlpha = a;
    glow(c, b.x1, b.y1, 60, '#ffe14a', 0.8 * a);
    zigzag(c, b, 12, '#ffe14a55'); zigzag(c, b, 6, '#ffe14a'); zigzag(c, b, 2.4, '#ffffff');
    c.restore();
    if (b.life > 0.3) { c.globalAlpha = 0.18; c.fillStyle = '#fffbe0'; c.fillRect(q.ox || 0, top, WORLD.w, WORLD.zoneH); c.globalAlpha = 1; }
  }
  glow(c, q.x, y, 70, '#3a3a6a', 0.5);
  c.save(); c.translate(q.x, y); c.scale(1.5, 1.5); baked('cloud', -50, -36, 100, 62, cloudArt); c.restore();
  if (Math.floor(t * 5) % 3 === 0) glow(c, q.x, y, 40, '#ffe14a', 0.35);
}
function drawBlizzard(c, p, q, t) {
  const top = zoneTop(q.zone), h = WORLD.zoneH;
  const g = c.createLinearGradient(q.x - 70, 0, q.x + 70, 0); g.addColorStop(0, '#e6fbff00'); g.addColorStop(0.5, '#e6fbff55'); g.addColorStop(1, '#e6fbff00');
  c.fillStyle = g; c.fillRect(q.x - 70, top + 20, 140, h - 30);
  for (let n = 0; n < 22; n++) {
    const f = ((calmMotion ? 0 : t) * (0.5 + (n % 5) * 0.08) + n / 22) % 1;
    const x = q.x - 60 + ((n * 53) % 120) + Math.sin(t * 3 + n) * 8, y = top + 30 + f * (h - 50);
    c.globalAlpha = Math.sin(f * Math.PI); flakeArt(c, x, y, 3 + (n % 3) * 1.6, '#ffffff', 1.4);
  }
  c.globalAlpha = 1;
  glow(c, q.x, top + 40, 70, '#bfe8ff', 0.5);
  c.save(); c.translate(q.x, top + 40 + Math.sin(t * 3) * 3); c.scale(1.5, 1.5); baked('snowcloud', -50, -36, 100, 62, k => cloudArt(k, '#cfe8ff')); c.restore();
}
function drawSanta(c, p, q, t) {
  const bob = calmMotion ? 0 : Math.sin(t * 5) * 5;
  for (let n = 0; n < 14; n++) { const f = (t * 0.9 + n / 14) % 1; c.globalAlpha = (1 - f) * 0.9; star(c, q.x - q.dir * (30 + f * 160) + Math.sin(n * 7) * 10, q.y + 16 + f * 60 + Math.cos(n * 5) * 8, 3 + (n % 3), n % 4 ? '#ffffff' : n % 2 ? '#ff4a5a' : '#7dff9a'); }
  c.globalAlpha = 1;
  glow(c, q.x, q.y, 64, '#ff5a6a', 0.35);
  c.save(); c.translate(q.x, q.y + bob); if (q.dir < 0) c.scale(-1, 1); c.drawImage(icon('santa'), -54, -54, 108, 108); c.restore();
}
function drawSnowball(c, p, q, t) {
  c.save(); c.globalAlpha = Math.min(1, q.t / 0.4); c.translate(q.x, q.y + (calmMotion ? 0 : Math.sin(t * 4) * 2)); if (q.dir < 0) c.scale(-1, 1); c.drawImage(icon('snowball'), -50, -50, 100, 100); c.restore();
  for (const b of q.balls) {
    const gx = b.x0 + (b.x1 - b.x0) * b.f, gy = b.y0 + (b.y1 - b.y0) * b.f, x = gx, y = gy - Math.sin(b.f * Math.PI) * 120;
    shadow(c, gx, gy + 26, 8, 0.25);
    for (let n = 1; n <= 3; n++) { const g = Math.max(0, b.f - n * 0.05), tx = b.x0 + (b.x1 - b.x0) * g, ty = b.y0 + (b.y1 - b.y0) * g - Math.sin(g * Math.PI) * 120; c.globalAlpha = 0.35 / n; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(tx, ty, 8 - n, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    c.fillStyle = INK; c.beginPath(); c.arc(x, y, 10.5, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 8.5, 0, TAU); c.fill();
    c.fillStyle = '#cfe8ff'; c.beginPath(); c.arc(x + 2.5, y + 2.5, 4, 0, TAU); c.fill();
  }
}
function drawTrio(c, p, q, t) {
  const top = zoneTop(q.zone), y0 = q.y + 20, y1 = top + WORLD.zoneH - 14, f = calmMotion ? 0 : Math.sin(t * 20) * 0.12;
  TRIO_COLORS.forEach((col, k) => {
    const bx = q.x + (k - 1) * 16;
    c.globalAlpha = 0.22 + f; c.fillStyle = col; c.fillRect(bx - 8, y0, 16, y1 - y0);
    c.globalAlpha = 0.75; c.fillRect(bx - 2.4, y0, 4.8, y1 - y0);
  });
  c.globalAlpha = 1;
  glow(c, q.x, y1, 50, '#48ffd2', 0.8, 24);
  glow(c, q.x, q.y, 60, '#48ffd2', 0.45);
  c.save(); c.translate(q.x, q.y + (calmMotion ? 0 : Math.sin(t * 5) * 4)); c.drawImage(icon('trioblock'), -46, -46, 92, 92); c.restore();
}
function drawHole(c, p, q, t) {
  const k = holeSize(q);
  if (k <= 0.01) return;
  if (!calmMotion) for (let n = 0; n < 14; n++) {
    const f = (t * 0.7 + n / 14) % 1, a = n * 2.4 + f * 5, rr = (1 - f) * 120 * k;
    c.globalAlpha = f * 0.9; c.fillStyle = n % 2 ? '#d8b0ff' : '#ffffff'; c.fillRect(q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr * 0.5, 3, 3);
  }
  c.globalAlpha = 1;
  if (q.pull) {
    const f = q.pull.t / 0.5;
    c.save(); c.globalAlpha = 1 - f; c.lineCap = 'round';
    for (const [w, col] of [[12, '#b06bff55'], [5, '#b06bff'], [2, '#ffffff']]) { c.beginPath(); c.moveTo(q.pull.x, q.pull.y); c.quadraticCurveTo((q.pull.x + q.x) / 2 + 40, (q.pull.y + q.y) / 2 - 40, q.x, q.y); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    c.restore();
  }
  holeArt(c, q.x, q.y, 34 * k, t * 1.5);
}
function drawMeteor(c, p, q, t) {
  for (const b of q.booms) {
    const f = b.t / 0.9;
    c.save(); c.translate(b.x, b.y); c.scale(1, 0.5); c.globalAlpha = 1 - f;
    RAINBOW.forEach((col, k) => { c.lineWidth = 5; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, Math.max(2, 18 + f * 120 - k * 6), 0, TAU); c.stroke(); });
    c.restore(); c.globalAlpha = 1;
  }
  if (q.x < -500 || !q.trail.length) return;
  c.save(); c.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const o = (k - 2.5) * 4.4;
    c.beginPath(); q.trail.forEach((s, n) => (n ? c.lineTo(s.x + o * 0.7, s.y - o * 0.7) : c.moveTo(s.x + o * 0.7, s.y - o * 0.7)));
    c.globalAlpha = 0.85; c.lineWidth = 5; c.strokeStyle = RAINBOW[k]; c.stroke();
  }
  c.restore(); c.globalAlpha = 1;
  glow(c, q.x, q.y, 40, '#ffffff', 0.9); star(c, q.x, q.y, 16 + Math.sin(t * 20) * 2, '#fffbe0'); star(c, q.x, q.y, 8, '#ffffff');
}
// 퓨즈 머신 위 주황색 네잎클로버
function drawLuckClover(c, t) {
  if (!eventOn('fuseluck')) return;
  const x = FUSE.x, y = FUSE.y - 188 + (calmMotion ? 0 : Math.sin(t * 2.4) * 5);
  glow(c, x, y, 54, '#ff9a2e', 0.6 + Math.sin(t * 4) * 0.15);
  c.save(); c.translate(x, y); c.rotate(calmMotion ? 0 : Math.sin(t * 1.6) * 0.16); c.scale(1.05, 1.05); baked('clover', -36, -36, 72, 76, q => cloverArt(q)); c.restore();
  if (!calmMotion) for (let n = 0; n < 4; n++) { const a = t * 1.3 + n * TAU / 4; star(c, x + Math.cos(a) * 42, y + Math.sin(a) * 26, 4 + Math.sin(t * 6 + n) * 2, '#ffe9a0'); }
  label('UP', x + 36, y + 18, 16, '#fff3c0');
}
// 받침이 있으면 이, 없으면 가
const iga = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 === 0 ? '가' : '이'); };
