'use strict';
// ---------- 좌표 / 지형 ----------
const TILE_W = 75, TILE_H = 80;                       // 보이드 발판
const PEN = { x: 36, y: WORLD.baseTop + 232, w: 528, h: 150 };
const SHOP = { x: 474, y: WORLD.baseTop + 128, w: 130, h: 150 };  // y는 건물 바닥
const FUSE = { x: 112, y: WORLD.baseTop + 128, w: 160, h: 160 };
const TRIO = { x: 300, y: WORLD.baseTop + 128, w: 130, h: 120 };   // 트리오 머신이 있던 자리 (업데이트 3: 트레이트 머신 실루엣, 아직 못 씀)
const BUILDINGS = { speed: SHOP, fuse: FUSE, enchant: FUSE };   // 업데이트 6: 퓨즈 머신 자리에 인첸트 머신 (퓨즈는 삭제)
// 관리자가 [트리오 머신 출시]를 누르면 모두에게서 로얄 퓨즈가 사라지고 트리오 머신이 열림. 돌리던 퓨즈가 있으면 결과를 받을 때까지 퓨즈가 남음
// 관리자(weqwxe3)는 출시 전에도 트리오 머신을 먼저 쓸 수 있음 (퓨즈는 그대로)
const trioReleased = () => trioSaved || !!(typeof LIVE !== 'undefined' && LIVE.trio);
// 홀리 퓨즈: 트리오 출시 뒤 관리자가 공개하면 같은 자리에 생김. 돌리던 로얄 퓨즈가 있으면 그 결과를 받을 때까지 로얄
const holyReleased = () => holySaved || !!(typeof LIVE !== 'undefined' && LIVE.holy);
const fuseVisible = () => !trioReleased() || holyReleased() || !!(typeof S !== 'undefined' && S.fuse);
const fuseKind = () => (typeof S !== 'undefined' && S.fuse ? (S.fuse.holy ? 'holy' : 'royal') : holyReleased() ? 'holy' : 'royal');
const fuseName = () => (fuseKind() === 'holy' ? '홀리 퓨즈' : '로얄 퓨즈');
const TB_BUILDINGS = ['axe', 'spin', 'eggtower', 'incub'];   // 트리버스터 안에서만 보이는 건물
const buildingOn = k => (k === 'truck' ? typeof truckOn === 'function' && truckOn() && !(typeof inTB === 'function' && inTB()) : k === 'bmarket' ? !(typeof inTB === 'function' && inTB()) && bmOpen() : k === 'tbfuse' ? typeof inTB === 'function' && inTB() && (tbFuseOpen() || !!(typeof S !== 'undefined' && S.tbfuse)) : k === 'fuse' ? false : k === 'trait' ? typeof traitOpen === 'function' && traitOpen() : TB_BUILDINGS.includes(k) ? typeof inTB === 'function' && inTB() : true);
const liveBuildings = () => Object.keys(BUILDINGS).filter(buildingOn);
const SPAWN = { x: 300, y: WORLD.baseTop + 180 };
const zoneTop = i => (VAREAS[i] ? VILLAGE_TOP + WORLD.zoneH * VAREAS[i].row : TB_AREAS[i] ? TB_TOP + WORLD.zoneH * TB_AREAS[i].row : WORLD.baseTop - WORLD.zoneH * (i + 1));
const zoneBottom = i => zoneTop(i) + WORLD.zoneH;
const zoneLeft = i => (VAREAS[i] ? WORLD.w * VAREAS[i].col : 0);
// 마을 칸 찾기: (col,row) -> 지형 번호. 십자 밖이면 null
const villageCell = (x, y) => { const col = Math.floor(x / WORLD.w), row = Math.floor((y - VILLAGE_TOP) / WORLD.zoneH); return VIL_IDS.find(k => VAREAS[k].col === col && VAREAS[k].row === row) ?? null; };
// x를 안 주면 가운데 줄(광장, 위, 아래)로 봄. 십자 밖이면 광장
// 트리버스터 영역: 세로 6칸 (row 0 = 얼음 ... 5 = 트리버스터 마을)
const tbCell = y => { const row = clamp(Math.floor((y - TB_TOP) / WORLD.zoneH), 0, TB_ROWS - 1); return TB_IDS.find(k => TB_AREAS[k].row === row); };
const zoneAt = (y, x = WORLD.w / 2) => (y >= TB_TOP - 400 ? tbCell(y) : y >= VILLAGE_TOP ? villageCell(x, y) ?? villageCell(WORLD.w / 2, clamp(y, VILLAGE_TOP, VILLAGE_BOTTOM - 1)) ?? VZ : y >= WORLD.baseTop ? -1 : Math.min(ZONES.length - 1, Math.floor((WORLD.baseTop - y) / WORLD.zoneH)));
const bedOf = i => ({ x: zoneLeft(i) + WORLD.w / 2, y: zoneTop(i) + 220 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
// 숫자 표기: 999, 5.8k, 5.2m, 1.2b, 3.4t, 2.5Qa, 1.2Qi, Sx, Sp, Oc, No (소수점 한 자리까지, 버림)
const NUM_UNITS = [['No', 1e30], ['Oc', 1e27], ['Sp', 1e24], ['Sx', 1e21], ['Qi', 1e18], ['Qa', 1e15], ['t', 1e12], ['b', 1e9], ['m', 1e6], ['k', 1e3]];
const fmt = n => {
  for (const [u, v] of NUM_UNITS) if (n >= v) { const x = n / v; return (x >= 100 ? Math.floor(x) : Math.floor(x * 10 + 1e-9) / 10) + u; }
  return String(Math.floor(n));
};
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// 모래 웅덩이, 나무, 용암 위치 (항상 같은 자리). 사이 간격 75 이상이라 항상 지나갈 수 있음
function makeFeatures(z, i) {
  if (z.terrain === 'core') return [[95, 0, 350, 0], [352, 250, 600, 1.2], [462, 0, 350, 2.4], [566, 250, 600, 0.6]].map(([y, x0, x1, ph]) => ({ y: zoneTop(i) + y, x0, x1, ph }));   // 레이저
  const cfg = { sand: [5, 46, 66], trees: [9, 24, 32], lava: [6, 34, 50], hell: [6, 30, 46] }[z.terrain];
  if (!cfg) return [];
  const rnd = seeded(140 + i), out = [];
  for (let tries = 0; out.length < cfg[0] && tries < 1500; tries++) {
    const r = cfg[1] + rnd() * (cfg[2] - cfg[1]);
    const f = { x: r + 14 + rnd() * (WORLD.w - 2 * r - 28), y: zoneTop(i) + r + 60 + rnd() * (WORLD.zoneH - 2 * r - 170), r };
    if (dist(f, bedOf(i)) < r + 100 || out.some(o => dist(o, f) < o.r + r + 75)) continue;
    out.push(f);
  }
  return out;
}
const FEATURES = ZONES.map(makeFeatures);
for (const k of VIL_IDS) FEATURES[k] = makeFeatures(ZONES[k], k);
for (const k of TB_IDS) FEATURES[k] = [];
// 맨 위 지형의 위쪽 끝 (숨겨진 지형이 생성되면 y가 음수까지 올라감)
const worldTop = () => zoneTop(ZONES.length - 1);

// 레이저 상태: on(맞으면 기절), warn(곧 켜짐), off. 한쪽은 항상 비어 있어 돌아갈 수 있음
function laserState(f) {
  const len = BALANCE.laserOn + BALANCE.laserOff, t = (R.time + f.ph) % len;
  return t < BALANCE.laserOn ? 'on' : t > len - BALANCE.laserWarn ? 'warn' : 'off';
}

// ---------- 실행 중 상태 ----------
const R = {
  time: 0, shake: 0, saveTimer: 0, rainTimer: 0, coinTimer: 0, stepTimer: 0,
  effects: {}, rainZone: 0, items: [], floaters: [], particles: [], passes: [], passTimers: {}, live: {}, tiles: new Map(),
  snap: null, hammer: null, opening: null, gifts: [], input: { x: 0, y: 0 }, player: null, owners: [], nearest: null, nearBuild: null, fuseSaid: false, seq: 0, camY: null,
};
function resetRuntime() {
  Object.assign(R, { snap: null, hammer: null, opening: null, gifts: [], effects: {}, items: [], floaters: [], particles: [], passes: [], passTimers: {}, shake: 0, seq: 0, nearest: null, camY: null });
  R.tiles.clear();
  R.player = { ...SPAWN, vx: 0, vy: 0, carry: null, block: null, stun: 0, inv: 0, scared: false, dir: 'down', face: 1, moving: false, walk: 0 };
  R.owners = ZONES.map((z, i) => ({ zone: i, ...bedOf(i), state: 'sleep', timer: 0, cycle: 0, face: 1 }));
  for (const k of VIL_IDS) R.owners[k] = { zone: k, ...bedOf(k), state: 'sleep', timer: 0, cycle: 0, face: 1 };
  for (const k of TB_IDS) R.owners[k] = { zone: k, ...bedOf(k), state: 'sleep', timer: 0, cycle: 0, face: 1 };   // 주인 없음 (calm용 자리만)
  R.tbShake = null; R.tbCd = {};
  ZONES.forEach((_, i) => refill(i, 0));
  for (const k of VIL_IDS) refill(k, 0);
  R.portalCd = 0;
  for (const f of S.field || []) spawnPinned(f, 0);
}

// ---------- 능력치 ----------
const on = cmd => (R.effects[cmd] || 0) > 0;
const speedStat = () => (BALANCE.baseSpeed + S.speedLv) * (on('speed') ? BALANCE.speedCmd : 1) * (bmSpeedOn() ? BM_SPEED.mul : 1);
const defOf = it => ITEM_BY_ID[it.id];
const rarOf = it => RARITY[ITEM_BY_ID[it.id].rarity];
const itemIncome = it => defOf(it).income * (it.gold ? BALANCE.goldMul : 1) * traitMul(it);
const sellPrice = it => itemIncome(it) * rarOf(it).sell;
// 장착한 펫 효과: shake(흔드는 시간 배수) / shard(알 조각 +%p) / money(돈 배수)
const petFx = (k, none) => { const d = typeof S !== 'undefined' && S.pet && PETS[S.pet]; return d && d.fx[k] !== undefined ? d.fx[k] : none; };
const totalIncome = () => S.pen.reduce((a, it) => a + (it && it.gob > R.time ? 0 : itemIncome(it)), 0) * petFx('money', 1);   // 썰매 요정 x1.5, 오로라 여우 x1.8 ...
const itemName = it => (it.gold ? '황금 ' : '') + traitsOf(it).map(k => TRAITS[k].name + ' ').join('') + defOf(it).name;

// ---------- 물건 ----------
// 지금 적용되는 실제 확률(%). 행운 어뷰즈 중에는 RARITY의 luck 배수만큼 커짐
function spawnWeight(d) {
  return d.chance * (on('luck') ? RARITY[d.rarity].luck : 1) * (LUCK2_RARITIES.includes(d.rarity) ? (eventOn('luck12') ? 12 : eventOn('luck8') ? 8 : eventOn('luck4') ? 4 : eventOn('luck2') ? 2 : 1) : 1);
}
function spawnChance(d) {
  const sum = ITEMS.reduce((a, o) => a + (o.zone === d.zone ? spawnWeight(o) : 0), 0);
  return sum ? spawnWeight(d) / sum * 100 : 0;
}
function rollItem(i) {
  const pool = ITEMS.filter(d => d.zone === zonePool(i) && d.chance > 0);   // 산타 마을 귀퉁이 칸은 옆 칸 캐릭터
  let n = Math.random() * pool.reduce((a, d) => a + spawnWeight(d), 0);
  for (const d of pool) if ((n -= spawnWeight(d)) < 0) return d.id;
  return pool[0].id;
}
// 맵에 놓인 캐릭터는 50~60초 뒤 사라지고, 빈자리는 바로 새로 생김
const itemLife = () => BALANCE.itemLife[0] + Math.random() * (BALANCE.itemLife[1] - BALANCE.itemLife[0]);
function ageItems() {
  const gone = R.items.filter(o => o !== R.player.carry && o.fall <= 0 && R.time - o.born > o.life);
  if (!gone.length) return;
  for (const o of gone) if (Math.abs(o.y - R.player.y) < 1200) burst(o.x, o.y, '#ffffff', 12);
  R.items = R.items.filter(o => !gone.includes(o));
  for (const q of R.passes) if (q.targets) q.targets = q.targets.filter(o => !gone.includes(o));
  for (const z of new Set(gone.map(o => o.zone))) refill(z);
}
function freeSpot(i) {
  let p;
  for (let k = 0; k < 80; k++) {
    p = { x: zoneLeft(i) + 52 + Math.random() * (WORLD.w - 104), y: zoneTop(i) + 70 + Math.random() * (WORLD.zoneH - 190) };
    if ((!isVil(i) || i === VZ) && dist(p, bedOf(i)) < 115) continue;
    if (i === FIELD_ZONE && typeof BMARKET_AT !== 'undefined' && ((bmOpen() && dist(p, BMARKET_AT) < 110) || (xtOn() && dist(p, XT_TREE) < 140) || dist(p, TRUCK_AT) < 120)) continue;
    if (i === VZ && dist(p, VILLAGE_PORTAL) < 90) continue;
    if (ZONES[i].terrain === 'core') { if (FEATURES[i].some(f => Math.abs(f.y - p.y) < 34)) continue; }
    else if (ZONES[i].terrain !== 'sand' && FEATURES[i].some(f => dist(f, p) < f.r + 40)) continue;
    if (k < 60 && R.items.some(o => dist(o, p) < 78)) continue;
    break;
  }
  return p;
}
// 퓨즈 결과 캐릭터가 일반 지형(1~9)에 아주 드물게 떨어짐: 가져갈 때까지 안 사라짐, 지형마다 1개까지
const WILD_FUSE_ROW = i => (i <= 1 ? 'common' : i <= 3 ? 'uncommon' : i <= 5 ? 'rare' : 'epic');
function rollWildFuse(i) {
  if (i < 0 || isVil(i) || isTB(i) || Math.random() >= BALANCE.wildFuse || R.items.some(o => o.wild && o.zone === i)) return null;
  const row = FUSE_TABLE[WILD_FUSE_ROW(i)];
  let n = Math.random() * row.reduce((a, q) => a + q[1], 0);
  for (const [id, w] of row) if ((n -= w) < 0) return id;
  return row[0][0];
}
const keepsForever = it => !!(it.pin || it.wild);
function spawnItem(i, id, fall = 0, rain = false) {
  const wild = id === undefined && !rain ? rollWildFuse(i) : null;
  if (id === undefined) id = wild || rollItem(i);
  const pos = freeSpot(i);
  const it = { uid: ++R.seq, id, gold: on('gold'), zone: i, x: pos.x, y: pos.y, home: pos, fall, rain, away: false, left: false, born: R.time, life: wild ? Infinity : itemLife() };
  if (wild) it.wild = true;
  R.items.push(it);
  return it;
}
// 지형에 있는 기본 물건 (들고 있거나 빼낸 것, 비로 내린 것 제외)
const basics = i => R.items.filter(o => o.zone === i && !o.away && !o.left && !o.rain && !o.pin);
// 1번 지형에 놓이는 내 캐릭터: 가져갈 때까지 사라지지 않음 (계정 저장 S.field)
function spawnPinned(src, fall = 0.9) {
  const it = spawnItem(FIELD_ZONE, src.id, fall, false);
  Object.assign(it, { gold: !!src.gold, pin: src.pin, life: Infinity });
  if (src.traits && src.traits.length) it.traits = [...src.traits];
  return it;
}
const newPin = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function addField(src) {
  const f = { ...cleanItem(src), pin: newPin() };
  S.field = [...(S.field || []), f];
  const it = spawnPinned(f);
  writeSave();
  return it;
}
function fieldTraits(it) {
  const f = (S.field || []).find(o => o.pin === it.pin);
  if (f) { const t = capTraits(traitsOf(it), maxTraitsOf(it)); if (t.length) f.traits = t; else delete f.traits; writeSave(); }
}
const allInZone = i => R.items.filter(o => o.zone === i && !o.away && !o.left).length;
function refill(i, fall = 0.3) { if (isTB(i)) return; while (basics(i).length < BALANCE.itemsPerZone) spawnItem(i, undefined, fall); }
function rerollItems() {
  R.items = R.items.filter(o => o === R.player.carry || o.away || o.left || o.pin || o.wild);
  ZONES.forEach((_, i) => refill(i, 0.5));
  for (const k of VIL_IDS) refill(k, 0.5);
}
// 관리자 라이브 스폰: 플레이어가 있는 지형(기지면 1지형)에 하늘에서 떨어짐, 2분 동안 있음
function liveSpawn(id) {
  if (id === '!clear') return clearLiveSpawns();
  if (typeof id === 'string' && id[0] === '@') { const [key, n] = id.slice(1).split(':'); return spawnBlocks(key, Number(n) || 1); }
  if (!Object.hasOwn(ITEM_BY_ID, id) || !R.player) return null;
  const pz = zoneAt(R.player.y, R.player.x), it = spawnItem(isVil(pz) || isTB(pz) ? pz : Math.max(0, pz), id, 0.9, true);
  it.life = 120; it.live = true;
  burst(it.x, it.y - 80, '#ffe14a', 24); burst(it.x, it.y - 80, rarOf(it).color, 18);
  feed(`Forge가 ${josa(defOf(it).name)} 스폰했다!`); toast(`라이브 스폰! ${iga(defOf(it).name)} ${ZONES[it.zone].name}에 떨어졌어요`); sfx('trait');
  return it;
}
// 관리자 스폰 지우기: 라이브 스폰한 캐릭터(들고 있는 것 포함)와 안 주운 럭키블럭을 지움
function clearLiveSpawns() {
  if (!R.player) return 0;
  const p = R.player, gone = R.items.filter(o => o.live), blocks = R.gifts.filter(g => !g.got);
  if (p.carry && p.carry.live) { const it = p.carry; p.carry = null; p.scared = false; calm(R.owners[it.zone]); }
  for (const o of [...gone, ...blocks]) if (Math.abs(o.y - p.y) < 1200) burst(o.x, o.y, '#ffffff', 14);
  R.items = R.items.filter(o => !o.live);
  for (const q of R.passes) if (q.targets) q.targets = q.targets.filter(o => !gone.includes(o));
  R.gifts = [];
  const n = gone.length + blocks.length;
  if (n) { feed('Forge가 스폰을 지웠다!'); sfx('drop'); }
  return n;
}
// 관리자 럭키블럭 스폰: 플레이어 근처에 n개가 떨어짐, 닿으면 바로 주움 (2분)
const SPAWN_BLOCK_COUNTS = [1, 5, 7];
function spawnBlocks(key, n = 1) {
  if (!Object.hasOwn(LUCKY_BLOCKS, key) || !R.player) return null;
  n = Math.max(1, Math.min(10, Math.floor(n)));
  const p = R.player, z = zoneAt(p.y, p.x), vil = isVil(z) || isTB(z), out = [];
  const x0 = vil ? zoneLeft(z) : 0, y0 = vil ? zoneTop(z) + 60 : worldTop() + 60, y1 = vil ? zoneBottom(z) - 40 : WORLD.h - 40;
  for (let i = 0; i < n; i++) {
    let pos = null;
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * TAU, r = 110 + Math.random() * 130;
      const q = { x: clamp(p.x + Math.cos(a) * r, x0 + 50, x0 + WORLD.w - 50), y: clamp(p.y + Math.sin(a) * r * 0.7, y0, y1) };
      pos = q;
      if (zoneAt(q.y, q.x) === z && !R.gifts.some(g => dist(g, q) < 60)) break;
    }
    const g = { key, x: pos.x, y: pos.y, fall: 0.8 + i * 0.12, born: R.time, life: 120 };
    R.gifts.push(g); out.push(g);
  }
  feed(`Forge가 ${LUCKY_BLOCKS[key].name} ${n}개를 스폰했다!`); toast(`럭키블럭 ${n}개가 근처에 떨어져요! 닿으면 주워요`); sfx('trait');
  return out;
}
function updateGifts(dt) {
  for (const g of R.gifts) {
    if (g.fall > 0) { if ((g.fall -= dt) <= 0) { burst(g.x, g.y + 20, '#ffe14a', 10); sfx('drop'); } continue; }
    if (!R.snap && dist(g, R.player) < 46) {
      g.got = true; S.blocks[g.key] = blocksOf(g.key) + 1; writeSave();
      burst(g.x, g.y, '#ffd23f', 24); burst(g.x, g.y, '#ffffff', 12); float(g.x, g.y - 50, '+1 럭키블럭', '#ffe14a'); sfx('win');
      toast(`럭키블럭을 주웠어요! (${blocksOf(g.key)}개) 인벤토리에서 깔 수 있어요`);
    }
  }
  R.gifts = R.gifts.filter(g => !g.got && R.time - g.born < g.life);
}
// 관리자 퓨즈 스킵: 지금 퓨즈 중이면 바로 획득 가능 (다음 퓨즈는 다시 원래 시간)
function skipFuse() {
  const tb = !!S.tbfuse && tbFuseLeft() > 0;
  if (tb) S.tbfuse.end = Date.now();   // 트리버스터 숲 퓨즈도 같이 스킵
  if (!S.fuse || fuseLeft() <= 0) { if (tb) { writeSave(true); toast('대장장이가 숲 퓨즈를 스킵했어요! 트리버스터 마을에서 바로 획득하세요'); sfx('win'); } return tb; }
  S.fuse.end = Date.now(); R.fuseSaid = true; writeSave(true);
  burst(FUSE.x, FUSE.y - 60, '#ffcf33', 30);
  toast('대장장이가 퓨즈를 스킵했어요! 퓨즈 머신에서 바로 획득하세요'); sfx('win');
  return true;
}
// 트리오 머신 출시 (관리자 버튼, 한 번만). announce면 큰 글씨 알림
function openTrio(announce) {
  const was = trioSaved;
  trioSaved = true;
  try { localStorage.setItem(TRIO_KEY, '1'); } catch { /* 저장소 막힘 */ }
  if (typeof panelSig !== 'undefined') panelSig = '';
  if (was || !announce) return false;
  const line = 'Forge가 트리오 머신을 출시했다!';
  feed(line); showForgeTitle(line, 'royaltrio'); R.shake = 0.5; sfx('abuse');
  toast(S.fuse ? '트리오 머신 출시! 돌리던 퓨즈는 결과를 받으면 사라져요' : '트리오 머신 출시! 로얄 퓨즈는 사라졌어요');
  burst(TRIO.x, TRIO.y - 60, '#48ffd2', 30);
  return true;
}
// 홀리 퓨즈 공개 (관리자 버튼, 한 번만). announce면 큰 글씨 알림
function openHoly(announce) {
  const was = holySaved;
  holySaved = true;
  try { localStorage.setItem(HOLY_KEY, '1'); } catch { /* 저장소 막힘 */ }
  if (typeof panelSig !== 'undefined') panelSig = '';
  if (was || !announce) return false;
  const line = 'Forge가 홀리 퓨즈를 공개했다!';
  feed(line); showForgeTitle(line, 'hs_santa'); R.shake = 0.5; sfx('abuse');
  toast(S.fuse && !S.fuse.holy ? '홀리 퓨즈 공개! 돌리던 로얄 퓨즈 결과를 받으면 홀리 퓨즈를 쓸 수 있어요' : '홀리 퓨즈 공개! 트리오 머신 옆에서 돌려 보세요');
  burst(FUSE.x, FUSE.y - 60, '#ff5a6a', 30); burst(FUSE.x, FUSE.y - 60, '#7dff9a', 24);
  return true;
}
// ---------- 산타 마을 포탈 ----------
const villageOpen = () => eventOn('village');
const BASE_PORTAL = { x: 476, y: WORLD.baseTop + 196 };
const VILLAGE_PORTAL = { x: WORLD.w / 2, y: zoneTop(VZ) + 480 };
const inVillage = () => !!R.player && R.player.y >= VILLAGE_TOP && R.player.y < TB_TOP - 400;
// 화면 왼쪽 끝 x (산타 마을에서만 카메라가 좌우로 움직임)
const camLeft = () => (typeof view !== 'undefined' && view.camX) || 0;
function goVillage(into) {
  const p = R.player;
  if (into) { p.x = VILLAGE_PORTAL.x; p.y = VILLAGE_PORTAL.y - 90; } else { p.x = BASE_PORTAL.x - 70; p.y = BASE_PORTAL.y + 40; }
  p.vx = p.vy = 0; R.portalCd = 1; R.camY = null; R.camX = null;
  burst(p.x, p.y, '#ff5a6a', 24); burst(p.x, p.y, '#7dff9a', 18); sfx('trait');
  if (into) toast('산타 마을! 위·아래·양옆 지형도 돌아보고, 훔친 캐릭터는 광장 포탈로 가져가세요'); else if (!villageOpen()) toast('산타 마을이 닫혔어요. 기지로 돌아왔어요');
}
// ---------- 트리버스터 콜라보 (나무 포탈) ----------
const tbOpen = () => eventOn('treebuster');
// 트리버스터 숲 퓨즈 (업데이트 4 예정): 관리자가 오프닝 컷신을 재생하면 world/tbfuse가 생기고 트리버스터 마을에 실루엣만 나타남
const TBFUSE_KEY = 'abuse_tbfuse';
let tbFuseSaved = false;
try { tbFuseSaved = localStorage.getItem(TBFUSE_KEY) === '1'; } catch { /* 저장소 막힘 */ }
const tbFuseShown = () => tbFuseSaved || !!(typeof LIVE !== 'undefined' && LIVE.tbfuse);
const TBFUSE_AT = { x: 130, y: zoneTop(TB_HUB) + 330 };
function openTbFuse() { tbFuseSaved = true; try { localStorage.setItem(TBFUSE_KEY, '1'); } catch { /* 저장소 막힘 */ } }
// 관리자 [숲 퓨즈 즉시 공개] (world/tbfon, 한 번만): 실루엣이 진짜 트리버스터 숲 퓨즈로. 돌리던 것이 있으면 공개 전이라도 받을 수 있음
const TBFON_KEY = 'abuse_tbfon';
let tbFuseOnSaved = false;
try { tbFuseOnSaved = localStorage.getItem(TBFON_KEY) === '1'; } catch { /* 저장소 막힘 */ }
const tbFuseOpen = () => tbFuseOnSaved || !!(typeof LIVE !== 'undefined' && LIVE.tbfon);
function openTbFuseOn(announce) {
  const was = tbFuseOnSaved;
  tbFuseOnSaved = true; openTbFuse();
  try { localStorage.setItem(TBFON_KEY, '1'); } catch { /* 저장소 막힘 */ }
  if (typeof panelSig !== 'undefined') panelSig = '';
  if (was || !announce) return false;
  const line = 'Forge가 트리버스터 숲 퓨즈를 공개했다!';
  feed(line); showForgeTitle(line, 'tfs_world'); R.shake = 0.5; sfx('abuse');
  toast('트리버스터 숲 퓨즈 공개! 트리버스터 마을에서 돌려 보세요');
  burst(TBFUSE_AT.x, TBFUSE_AT.y - 80, '#9cff7a', 30); burst(TBFUSE_AT.x, TBFUSE_AT.y - 80, '#ffe14a', 24);
  return true;
}
const BASE_TB_PORTAL = { x: 214, y: WORLD.baseTop + 206 };   // 홀리 퓨즈와 트레이트 머신 사이 (작게 그림)
const TB_PORTAL = { x: WORLD.w / 2, y: zoneTop(TB_HUB) + 540 };
const AXE_SHOP = { x: 470, y: zoneTop(TB_HUB) + 330, w: 140, h: 150 };
BUILDINGS.axe = AXE_SHOP;
const inTB = () => !!R.player && R.player.y >= TB_TOP - 400;
function goTB(into) {
  const p = R.player;
  R.tbShake = null;
  if (into) { p.x = TB_PORTAL.x; p.y = TB_PORTAL.y - 100; } else { p.x = BASE_TB_PORTAL.x + 60; p.y = BASE_TB_PORTAL.y + 44; }
  p.vx = p.vy = 0; R.portalCd = 1; R.camY = null; R.camX = null;
  burst(p.x, p.y, '#7dff6a', 26); burst(p.x, p.y, '#c98a4c', 18); sfx('trait');
  if (into) toast('트리버스터 콜라보! 도끼를 사서 나무를 흔들고, 떨어진 캐릭터는 로비로 가져오면 인벤토리로 들어가요'); else if (!tbOpen()) toast('트리버스터 지역이 닫혔어요. 기지로 돌아왔어요');
}
// 나무: 지형마다 3그루. 쉬는 중이면 R.tbCd[key] > R.time
const tbTrees = () => TB_FORESTS.flatMap(k => TB_TREE_POS.map(([x, y], n) => ({ k, n, x, y: zoneTop(k) + y, key: k + ':' + n, lv: TB_AREAS[k].lv })));
function nearTree() {
  if (!inTB()) return null;
  const p = R.player;
  return tbTrees().find(tr => Math.abs(p.x - tr.x) < 70 && p.y - tr.y > -40 && p.y - tr.y < 90) || null;
}
const treeRest = tr => Math.max(0, ((R.tbCd || {})[tr.key] || 0) - R.time);
function startShake(tr) {
  if (S.axeLv < tr.lv) { toast(`${AXE_NAMES[tr.lv - 1]}(도끼 ${tr.lv}단계)가 필요해요. 트리버스터 마을 도끼 상점에서 강화하세요`); sfx('bad'); return false; }
  if (treeRest(tr) > 0) { toast(`나무가 쉬는 중이에요 (${Math.ceil(treeRest(tr))}초)`); return false; }
  R.tbShake = { tr, t: 0, need: shakeTime(S.axeLv, tr.lv) * petFx('shake', 1), x: R.player.x, y: R.player.y };
  sfx('grab');
  return true;
}
function updateShake(dt) {
  const q = R.tbShake, p = R.player;
  if (!q) return;
  if (dist(p, q) > 30 || p.carry || R.snap) { R.tbShake = null; toast('흔들기를 멈췄어요'); return; }
  q.t += dt;
  if (Math.random() < dt * 10) burst(q.tr.x + (Math.random() - 0.5) * 80, q.tr.y - 90 - Math.random() * 40, ['#4fae4a', '#ff8a3a', '#9a6ac8', '#ffe14a', '#bfe6f5', '#9cff3a', '#4ad8ff', '#b07aff', '#ff5a6a'][q.tr.lv - 1], 2);
  if (q.t < q.need) return;
  R.tbShake = null;
  const tr = q.tr, id = weighted(TB_AREAS[tr.k].drops), it = spawnItem(tr.k, id, 0.6);
  const spot = { x: clamp(tr.x + (Math.random() < 0.5 ? -1 : 1) * (44 + Math.random() * 30), 40, WORLD.w - 40), y: tr.y + 50 + Math.random() * 40 };
  Object.assign(it, { x: spot.x, y: spot.y, home: spot });
  for (const [ev, trait] of Object.entries(TB_TRAIT_EVENTS)) if (eventOn(ev)) rollTrait(it, trait);   // 트리버스터 스냅 특성
  for (const [ev, trait] of Object.entries(U5_TRAIT_EVENTS)) if (eventOn(ev)) rollTrait(it, trait);    // 업데이트 5: 날개 / 눈 특성
  rollEclipse(it, true);
  if (eventOn('eggs') && Math.random() * 100 < SHARD_CHANCE + petFx('shard', 0)) { S.shards = (S.shards || 0) + 1; float(tr.x, tr.y - 150, `알 조각 +1 (${S.shards}/${SHARD_PER_EGG})`, '#ffe9a8'); }
  R.tbCd[tr.key] = R.time + TB_COOLDOWN;
  R.shake = 0.25; burst(tr.x, tr.y - 80, rarOf(it).color, 26); sfx('win');
  toast(`${TB_AREAS[tr.k].tree}에서 ${iga(defOf(it).name)} 떨어졌어요! 들고 나무 포탈로 가져가세요`);
  return it;
}
// ---------- 업데이트 5: 트리버스터 겨울 ----------
// 이클립스 변이: 켜진 동안 새로 생긴 캐릭터에 15% (특성 최대 개수 안에서). onMap이면 맵 위 연출
function rollEclipse(it, onMap = false) {
  if (!eventOn('eclipse') || Math.random() * 100 >= ECLIPSE_CHANCE) return false;
  if (onMap) return addTrait(it, 'eclipse');
  if (traitsOf(it).includes('eclipse') || traitsOf(it).length >= maxTraitsOf(it)) return false;
  it.traits = [...traitsOf(it), 'eclipse'];
  return true;
}
// 자동 시간표: 서버 시각 기준. 관리자가 끄면(live/events/u5stop) 멈춤. 트리버스터가 열려 있을 때만
function autoLeft(id) {
  const a = U5_AUTO[id];
  if (!a || typeof LIVE === 'undefined' || !(LIVE.events.treebuster > NET.now()) || LIVE.events.u5stop > NET.now()) return 0;
  const P = a.period * 60000, t = ((NET.now() - a.offset * 60000) % P + P) % P;
  return t < a.len * 60000 ? a.len * 60000 - t : 0;
}
// 지금 자동 이클립스 몇 번째 시간인지 (룰렛 1회를 한 번만 주려고)
const eclipseHour = () => Math.floor((NET.now() - U5_AUTO.eclipse.offset * 60000) / (U5_AUTO.eclipse.period * 60000));
const SPIN_AT = { x: 110, y: zoneTop(TB_HUB) + 525, w: 120, h: 130 };
const EGG_TOWER = { x: 525, y: zoneTop(-11) + 590, w: 110, h: 140 };
const INCUB = { x: 300, y: zoneTop(-15) + 190, w: 130, h: 140 };
Object.assign(BUILDINGS, { spin: SPIN_AT, eggtower: EGG_TOWER, incub: INCUB, tbfuse: Object.assign(TBFUSE_AT, { w: 150, h: 170 }) });
function updateWinter(dt) {
  // 장착한 펫: 플레이어 뒤를 따라옴 (멀리 떨어지면 바로 옆으로)
  if (S.pet) { const p = R.player, tx = p.x - (p.face < 0 ? -1 : 1) * 46, ty = p.y + 8; let q = R.petPos; if (!q || Math.hypot(q.x - tx, q.y - ty) > 500) q = R.petPos = { x: tx, y: ty, face: 1, moving: false }; const k = 1 - Math.exp(-dt * 6), dx = (tx - q.x) * k; q.x += dx; q.y += (ty - q.y) * k; q.moving = Math.abs(dx) + Math.abs(ty - q.y) > 0.6; if (Math.abs(dx) > 0.2) q.face = Math.sign(dx); }
  // 룰렛: 자동 이클립스가 열린 시간마다 1회 (안 쌓임), 관리자 선물(live/spin)도 1회
  if (autoLeft('eclipse') > 0 && S.spinHour !== eclipseHour()) { S.spinHour = eclipseHour(); if (!S.spins) { S.spins = 1; if (inTB()) toast('이클립스! 트리버스터 마을의 이클립스 룰렛을 1번 돌릴 수 있어요'); } writeSave(); }
  const g = typeof LIVE !== 'undefined' && LIVE.spin;
  if (g && g.id && g.id !== S.spinGift) { S.spinGift = g.id; S.spins = 1; toast('관리자가 이클립스 룰렛 1회를 줬어요! 트리버스터 마을에서 돌리세요'); sfx('win'); writeSave(); }
  // 캔디 케인: 트리버스터 안 + 이벤트 중이면 지금 있는 숲(또는 마을)에 1분에 15개씩 떨어짐
  R.canes = R.canes || [];
  if (inTB() && eventOn('candy')) {
    R.caneT = (R.caneT || 0) + dt;
    if (R.caneT >= 60 / CANE_PER_MIN) {
      R.caneT = 0;
      const z = zoneAt(R.player.y), here = R.canes.filter(c => c.zone === z);
      if (z !== null && here.length < CANE_MAX) R.canes.push({ zone: z, x: 40 + Math.random() * (WORLD.w - 80), y: zoneTop(z) + 70 + Math.random() * (WORLD.zoneH - 120), fall: 0.8, rot: (Math.random() - 0.5) * 1.2 });
    }
  } else if (R.canes.length && !eventOn('candy')) R.canes = [];
  const p = R.player;
  for (const c of R.canes) if (c.fall > 0) c.fall -= dt;
  const got = R.canes.filter(c => c.fall <= 0 && dist(c, p) < BALANCE.pickRange);
  if (got.length) {
    R.canes = R.canes.filter(c => !got.includes(c));
    const x2 = cane2xOn() ? 2 : 1;   // 업데이트 6: 트리버스터 상점의 캔디 케인 2배
    S.canes = (S.canes || 0) + got.length * x2;
    for (const c of got) { burst(c.x, c.y, '#ff5a6a', 10); float(c.x, c.y - 30, `캔디 케인 +${x2}`, '#ffd0d8'); }
    sfx('coin'); writeSave();
  }
}
// 캔디 케인으로 캔디 산타 럭키블럭 사기
function buyCaneBlock() {
  if ((S.canes || 0) < CANE_BLOCK_COST) return `캔디 케인이 ${CANE_BLOCK_COST}개 필요해요 (지금 ${S.canes || 0}개)`;
  S.canes -= CANE_BLOCK_COST; S.blocks.candy = blocksOf('candy') + 1; sfx('buy'); writeSave();
  return '';
}
// 알 조각 50개 -> 크리스마스 알 1개
const eggsOf = id => (S.eggs && S.eggs[id]) || 0;
const totalEggs = () => Object.keys(EGGS).reduce((a, id) => a + eggsOf(id), 0);
const eggOpen = id => !!EGGS[id] && (!EGGS[id].limited || eventOn('limegg'));   // 한정판 알은 관리자가 켠 10분 동안만
function makeEgg(id = 'xmas') {
  const e = EGGS[id];
  if (!e) return '없는 알이에요';
  if (!eggOpen(id)) return '한정판 알은 지금 만들 수 없어요';
  if ((S.shards || 0) < e.cost) return `알 조각이 ${e.cost}개 필요해요 (지금 ${S.shards || 0}개)`;
  S.shards -= e.cost; S.eggs = { ...(S.eggs || {}), [id]: eggsOf(id) + 1 };
  burst(EGG_TOWER.x, EGG_TOWER.y - 100, '#ffe9a8', 30); sfx('win'); writeSave();
  return '';
}
// 펫 부화기: 알 1개를 넣으면 5분. 다 되면 펫 3종 중 하나
const hatchLeft = () => (S.hatch ? Math.max(0, S.hatch - Date.now()) : 0);
function startHatch(id = Object.keys(EGGS).find(k => eggsOf(k))) {
  if (S.hatch) return '이미 부화 중이에요';
  if (!id || !eggsOf(id)) return '알이 없어요. 알 조각을 모아 알 제작 타워에서 만드세요';
  S.eggs = { ...S.eggs, [id]: eggsOf(id) - 1 }; S.hatch = Date.now() + HATCH_MS; S.hatchEgg = id;
  burst(INCUB.x, INCUB.y - 70, '#ffb04a', 26); sfx('grab'); writeSave();
  return '';
}
const rollPet = (egg = 'xmas') => weighted((EGGS[egg] || EGGS.xmas).pets.map(id => [id, PETS[id].pct]));
function collectHatch() {
  if (!S.hatch || hatchLeft() > 0) return null;
  const id = rollPet(S.hatchEgg);
  S.hatch = 0; S.hatchEgg = null; S.pets = { ...(S.pets || {}), [id]: ((S.pets || {})[id] || 0) + 1 };
  if (!S.pet) S.pet = id;
  burst(INCUB.x, INCUB.y - 70, '#ffd23f', 40); R.shake = 0.3; sfx('win'); writeSave();
  return id;
}
function equipPet(id) { S.pet = S.pet === id || !(S.pets || {})[id] ? null : id; writeSave(); }
// 크리스마스 우리 스킨: 캔디 케인으로 사면 바로 장착. 같은 것을 다시 누르면 기본 울타리
function buyPenSkin(id) {
  const k = PEN_SKINS[id];
  if (!k) return '없는 스킨이에요';
  if ((S.skins || {})[id]) return '이미 가지고 있어요';
  if ((S.canes || 0) < k.cost) return `캔디 케인이 ${k.cost}개 필요해요 (지금 ${S.canes || 0}개)`;
  S.canes -= k.cost; S.skins = { ...(S.skins || {}), [id]: true }; S.penSkin = id; sfx('buy'); writeSave();
  return '';
}
function equipPenSkin(id) { if (id && !(S.skins || {})[id]) return; S.penSkin = !id || S.penSkin === id ? null : id; writeSave(); }
// 이클립스 룰렛 1회: 결과 칸 번호를 돌려줌
function spinWheel() {
  if (!S.spins) return null;
  const k = weighted(WHEEL.map((w, i) => [i, w.pct])), w = WHEEL[k];
  S.spins = 0;
  if (w.coins) S.coins += w.coins; else S.blocks[w.block] = blocksOf(w.block) + 1;
  writeSave();
  return k;
}
// 도끼 강화 (하나를 단계별로)
const axeCost = () => (S.axeLv < AXE_COSTS.length ? AXE_COSTS[S.axeLv] : null);
function buyAxe() {
  const c = axeCost();
  if (c === null) return '이미 최고 단계예요';
  if (S.coins < c) return '코인이 부족해요';
  S.coins -= c; S.axeLv++;
  burst(R.player.x, R.player.y - 10, '#c98a4c', 28); sfx('buy'); writeSave();
  return '';
}
function updatePortals(dt) {
  if (!R.player || R.snap) return;
  R.portalCd = Math.max(0, (R.portalCd || 0) - dt);
  const p = R.player;
  if (inTB()) {
    if (!tbOpen()) { goTB(false); return; }
    if (!R.portalCd && dist(p, TB_PORTAL) < 40) goTB(false);
    return;
  }
  if (tbOpen() && !R.portalCd && dist(p, BASE_TB_PORTAL) < 40) { goTB(true); return; }
  if (inVillage()) {
    if (!villageOpen()) { goVillage(false); return; }
    if (!R.portalCd && dist(p, VILLAGE_PORTAL) < 40) { goVillage(false); }
  } else if (villageOpen() && !R.portalCd && dist(p, BASE_PORTAL) < 40) goVillage(true);
}
// 숨겨진 지형 생성: 관리자가 [생성!]을 누르면 모두에게 영구로 생김 (한 번만, 되돌릴 수 없음)
const zoneOpened = () => ZONES.includes(NEW_ZONE);
const zone9Opened = () => ZONES.includes(NEW_ZONE2);
const zone10Opened = () => ZONES.includes(NEW_ZONE3);
// 악마 서버: 천상 서버(와 버그 우주)가 없으면 먼저 열기
function openZone10(announce) {
  try { localStorage.setItem(ZONE_KEY3, '1'); } catch { /* 저장소 막힘 */ }
  if (!zone9Opened()) openZone9(false);
  return openZone(announce, NEW_ZONE3, ZONE_KEY3);
}
// 천상 서버: 버그 우주가 없으면 먼저 열기
function openZone9(announce) {
  try { localStorage.setItem(ZONE_KEY2, '1'); } catch { /* 저장소 막힘 */ }
  if (!zoneOpened()) openZone(false);
  return openZone(announce, NEW_ZONE2, ZONE_KEY2);
}
function openZone(announce, Z = NEW_ZONE, key = ZONE_KEY) {
  try { localStorage.setItem(key, '1'); } catch { /* 저장소 막힘 */ }
  if (ZONES.includes(Z)) return false;
  const i = ZONES.length;
  ZONES.push(Z); FEATURES.push(makeFeatures(Z, i));
  if (typeof groundCache !== 'undefined') delete groundCache[i - 1];   // 아래 지형의 꼭대기 그림자 다시 그림
  R.passTimers = {};
  if (R.player) { R.owners.push({ zone: i, ...bedOf(i), state: 'sleep', timer: 0, cycle: 0, face: 1 }); refill(i, 0); }
  if (typeof panelSig !== 'undefined') panelSig = '';
  if (announce) {
    feed(`Forge가 ${josa(Z.name)} 생성했다!`);
    toast(`새 지형 ${Z.name} 생성! 맨 위로 올라가 보세요 (스피드 ${Z.owner.req} 필요)`);
    R.shake = Math.max(R.shake, 0.5); sfx('win');
  }
  return true;
}
function removeItem(it) { R.items = R.items.filter(o => o !== it); }
function sendHome(it) {
  Object.assign(it, { x: it.home.x, y: it.home.y, away: false, left: false, born: R.time, life: keepsForever(it) ? Infinity : itemLife() });
  // 이미 충당된 자리가 있으면 가장 최근 것을 빼서 항상 5개 유지
  const list = basics(it.zone).filter(o => o !== it && o !== R.player.carry);
  while (basics(it.zone).length > BALANCE.itemsPerZone && list.length) removeItem(list.pop());
  return true;
}
function nearestItem() {
  let best = null, bd = BALANCE.pickRange;
  for (const it of R.items) {
    if (it === R.player.carry || it.fall > 0) continue;
    const d = dist(it, R.player);
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}
function tryGrab() {
  const p = R.player;
  if (p.stun > 0 || p.scared || R.snap || R.opening) return;
  if (p.block) { openBlock(); return; }
  if (p.carry) { dropCarry(); return; }
  const it = nearestItem();
  if (!it) { const tr = nearTree(); if (tr) { startShake(tr); return; } if (R.nearBuild) openBuilding(R.nearBuild); return; }
  if (S.inv.length >= BALANCE.invSlots) { toast('인벤토리가 꽉 찼어요. 물건을 팔아 주세요'); return; }
  p.carry = it;
  sfx('grab');
  burst(it.x, it.y, rarOf(it).color, 10);
  // 어느 지형에 놓여 있든 주우면 그 물건 지형의 주인이 쫓아옴
  const o = R.owners[it.zone], need = ZONES[it.zone].owner.req;
  if (ZONES[it.zone].owner.calm) return;     // 산타 마을: 산타는 계속 자고 안 쫓아옴
  if (speedStat() < need) {                  // 스피드 부족: 바로 잡힘
    p.scared = true; o.state = 'instant'; R.shake = 0.3;
    toast(`스피드 부족! ${need} 필요 (지금 ${Math.floor(speedStat())})`);
  } else if (o.state === 'chase' || o.state === 'return') o.state = 'chase';   // 이미 깨어 있으면 바로 추격
  else if (o.state !== 'alert') { o.state = 'alert'; o.timer = BALANCE.alertDelay; o.cycle = 0; }
  sfx('alert');
}
// 같은 지형에서 놓으면 원래 자리로, 다른 지형이면 그 자리에 남음
function dropCarry() {
  const p = R.player, it = p.carry;
  p.carry = null;
  if (zoneAt(p.y, p.x) === it.zone) { sendHome(it); toast('같은 지형이라 원래 자리로 돌아갔어요'); }
  else { layDown(it); toast('여기에 내려놨어요'); }
  calm(R.owners[it.zone]);
  sfx('drop');
}
function layDown(it) {
  Object.assign(it, { x: R.player.x, y: R.player.y, away: true });
  const dropped = R.items.filter(o => o.away && o !== it && !o.pin);
  if (dropped.length >= BALANCE.maxDropped) removeItem(dropped[0]);
}
function calm(o) { if (o.state !== 'sleep') o.state = 'return'; }
// 잡히면 들고 있던 물건을 그 자리에 떨어뜨리고 잠깐 기절
function dropHere(it) {
  const p = R.player;
  if (zoneAt(p.y, p.x) === it.zone) {
    const spot = { x: p.x, y: p.y };
    Object.assign(it, { x: spot.x, y: spot.y, home: spot, away: false, left: false, born: R.time, life: keepsForever(it) ? Infinity : itemLife() });
    const list = basics(it.zone).filter(o => o !== it);
    while (basics(it.zone).length > BALANCE.itemsPerZone && list.length) removeItem(list.pop());
  } else { layDown(it); Object.assign(it, { born: R.time, life: keepsForever(it) ? Infinity : itemLife() }); }
}
// 공개 서버: 친구가 무기로 때려서 넘어짐 (주인한테 잡혔을 때처럼 들고 있던 캐릭터를 떨어뜨림). 일어난 뒤 2초 무적
function knockDown(name) {
  const p = R.player;
  if (p.inv > 0 || R.snap || R.opening) return false;
  const it = p.carry;
  p.carry = null; p.scared = false;
  if (it) dropHere(it);
  burst(p.x, p.y - 10, '#ffe14a', 26); float(p.x, p.y - 70, '꽈당!', '#ffe14a');
  Object.assign(p, { vx: 0, vy: 0, stun: KNOCK_MS / 1000, inv: KNOCK_MS / 1000 + 2 });
  R.knock = R.time + KNOCK_MS / 1000; R.shake = 0.45;
  sfx('caught'); toast(`${name}님한테 맞아 넘어졌어요!${it ? ' 들고 있던 캐릭터를 떨어뜨렸어요' : ''}`);
  return true;
}
// 내가 휘두를 때 연출
function swingHit(o) {
  const p = R.player;
  R.swing = R.time;
  if (o) { p.face = o.x < p.x ? -1 : 1; burst(o.x, o.y - 10, '#fff6c0', 18); float(o.x, o.y - 70, '퍽!', '#ff8a9c'); }
  R.shake = 0.15; sfx('grab');
}
function caught(o) {
  const p = R.player, it = p.carry;
  p.carry = null; p.scared = false;
  if (it) dropHere(it);
  burst(p.x, p.y, '#ff5a7a', 22);
  Object.assign(p, { vx: 0, vy: 0, stun: 1, inv: 1.5 });
  o.state = 'return'; R.shake = 0.4;
  sfx('caught');
}
// 일반 지형 라인을 넘으면 인벤토리로
function deposit() {
  const p = R.player, it = p.carry, d = defOf(it), r = rarOf(it), first = !S.dex[d.id];
  p.carry = null; removeItem(it); if (R.owners[it.zone]) calm(R.owners[it.zone]);
  const ap = (r.ap + Math.max(0, d.zone) + (first ? r.first : 0)) * (on('flip') ? 2 : 1);
  if (it.pin) S.field = (S.field || []).filter(f => f.pin !== it.pin);
  S.ap += ap; S.steals++; S.dex[d.id] = (S.dex[d.id] || 0) + 1;
  S.inv.push(cleanItem(it));
  float(p.x, p.y - 60, `+${ap} AP`, '#ff9dcd');
  burst(p.x, p.y - 20, r.color, 28);
  toast(`${first ? '첫 수집! ' : ''}${itemName(it)}이(가) 인벤토리로 (+${ap} AP)`);
  flyToInv(it); sfx('win');
  writeSave();
}

// ---------- 인벤토리 / 우리 ----------
function equip(k) {
  if (!S.inv[k] || S.pen.length >= BALANCE.penSlots) return false;
  S.pen.push(S.inv.splice(k, 1)[0]); writeSave();
  return true;
}
function unequip(k) {
  if (!S.pen[k] || S.inv.length >= BALANCE.invSlots) return false;
  S.inv.push(S.pen.splice(k, 1)[0]); writeSave();
  return true;
}
// 우리 + 보관함에서 초당 수익이 가장 높은 캐릭터를 우리에 (같으면 지금 우리에 있던 쪽 우선)
function bestSplit() {
  const all = [...S.pen.map((it, k) => ({ it, k })), ...S.inv.map((it, k) => ({ it, k: S.pen.length + k }))];
  all.sort((a, b) => itemIncome(b.it) - itemIncome(a.it) || a.k - b.k);
  const pen = all.slice(0, BALANCE.penSlots), rest = all.slice(BALANCE.penSlots);
  return { pen: pen.map(o => o.it), inv: rest.sort((a, b) => a.k - b.k).map(o => o.it) };
}
function penIsBest() {
  const best = bestSplit().pen;
  return best.length === S.pen.length && best.reduce((a, it) => a + itemIncome(it), 0) <= S.pen.reduce((a, it) => a + itemIncome(it), 0);
}
function bestPen() {
  if (penIsBest()) return false;
  const { pen, inv } = bestSplit();
  S.pen = pen; S.inv = inv; writeSave();
  return true;
}
function sellInv(indexes) {
  const set = new Set(indexes);
  let sum = 0;
  S.inv = S.inv.filter((it, k) => { if (!set.has(k)) return true; sum += sellPrice(it); return false; });
  S.coins += sum; writeSave();
  return sum;
}

// ---------- 럭키블럭 ----------
// 사면 개수만 늘고, 인벤토리에서 "럭블 까기"로 머리 위에 든 뒤 화면을 누르면 까짐
const blocksOf = id => (S.blocks && S.blocks[id]) || 0;
function buyBlocks(id, k) {
  const pack = LUCKY_BLOCKS[id] && LUCKY_BLOCKS[id].packs[k];
  if (!pack || S.coins < pack.cost) return false;
  S.coins -= pack.cost; S.blocks[id] = blocksOf(id) + pack.n; writeSave();
  return true;
}
function holdBlock(id) {
  const p = R.player;
  if (!blocksOf(id) || S.inv.length >= BALANCE.invSlots || p.carry || R.opening || R.snap) return false;
  p.block = id;
  return true;
}
const rollBlock = id => weighted(LUCKY_BLOCKS[id].drops.map(([i, w]) => [ITEM_BY_ID[i], w])).id;
// 까는 순간 결과를 정해 보관함에 넣고 저장 (연출 중에 꺼도 손해 없음)
function openBlock() {
  const p = R.player, id = p.block;
  if (!id || R.opening) return false;
  p.block = null;
  if (!blocksOf(id) || S.inv.length >= BALANCE.invSlots) return false;
  S.blocks[id]--;
  const it = { id: rollBlock(id), gold: false }, first = !S.dex[it.id];
  rollEclipse(it);
  S.inv.push(it); S.dex[it.id] = (S.dex[it.id] || 0) + 1; writeSave();
  const y = Math.min(p.y + 80, WORLD.h + 200);
  R.opening = { t: 0, it, first, block: id, x0: p.x, y0: p.y - 78, x: clamp(p.x, camLeft() + 60, camLeft() + WORLD.w - 60), y, popped: false };
  sfx('grab');
  return true;
}
// 한 번에 여러 개 까기: 연출 없이 결과만 (보관함 남은 칸까지)
function openBlocks(id, n) {
  const p = R.player;
  if (!LUCKY_BLOCKS[id] || p.block || R.opening || R.snap) return null;
  const k = Math.min(n, blocksOf(id), BALANCE.invSlots - S.inv.length);
  if (k <= 0) return null;
  const got = [];
  for (let i = 0; i < k; i++) {
    S.blocks[id]--;
    const it = { id: rollBlock(id), gold: false }, first = !S.dex[it.id];
    rollEclipse(it);
    S.inv.push(it); S.dex[it.id] = (S.dex[it.id] || 0) + 1;
    got.push({ it, first });
  }
  writeSave();
  return got;
}
const OPEN_T = { land: 0.5, shake: 1.1, done: 2.4 };
function updateOpening(dt) {
  const o = R.opening;
  if (!o) return;
  const was = o.t;
  o.t += dt;
  if (was < OPEN_T.land && o.t >= OPEN_T.land) { burst(o.x, o.y + 20, '#fff1c9', 12); sfx('drop'); }
  if (!o.popped && o.t >= OPEN_T.shake) {
    o.popped = true;
    const d = defOf(o.it), color = RARITY[d.rarity].color, big = d.rarity === 'secret';
    burst(o.x, o.y, color, big ? 60 : 34); burst(o.x, o.y, '#ffffff', 20);
    R.shake = big ? 0.9 : 0.3; sfx('win'); if (big) sfx('abuse');
  }
  if (o.t >= OPEN_T.done) {
    R.opening = null;
    flyToInv(o.it);
    toast(`${o.first ? '새로운 캐릭터! ' : ''}${itemName(o.it)}이(가) 나왔어요`);
  }
}

// ---------- 로얄 퓨즈 ----------
const fuseable = it => defOf(it).zone >= 0 || isVil(defOf(it).zone);
const allSecret = mats => mats.length === BALANCE.fuseSlots && mats.every(it => defOf(it).rarity === 'secret');
// 재료 하나의 확률 줄. 퓨즈럭이면 FUSE_LUCK_TABLE의 같은 줄
// holy: true(홀리) / false(로얄) / 'tb'(트리버스터 숲 퓨즈: 퓨즈럭·관리자 추가 없음)
function fuseRow(it, all4, luck, holy = fuseKind() === 'holy') {
  const r = defOf(it).rarity, key = r === 'secret' && all4 ? 'secret4' : r, table = holy === 'tb' ? (luck ? TBF_LUCK_TABLE : TBF_TABLE) : holy ? (luck ? HOLY_LUCK_TABLE : HOLY_TABLE) : luck ? FUSE_LUCK_TABLE : FUSE_TABLE;
  const row = (table[key] || table.common).map(([id, w]) => [ITEM_BY_ID[id], w]);
  if (holy === 'tb') return row;
  // 관리자가 추가한 캐릭터 (live/fuseadd): 기본 수익으로 정한 확률만큼 끼고 나머지는 그만큼 줄어듦
  const extra = fuseExtras().filter(d => !row.some(e => e[0].id === d.id));
  if (!extra.length) return row;
  const sum = row.reduce((a, e) => a + e[1], 0), ex = Math.min(50, extra.reduce((a, d) => a + fuseAddPct(d.income), 0)), k = ex / extra.reduce((a, d) => a + fuseAddPct(d.income), 0);
  return [...row.map(([d, w]) => [d, w * (100 - ex) / sum]), ...extra.map(d => [d, fuseAddPct(d.income) * k])];
}
// 관리자가 퓨즈에 추가한 캐릭터 목록 (모두에게 같음)
const fuseExtras = () => (typeof LIVE !== 'undefined' && Array.isArray(LIVE.fuseAdd) ? LIVE.fuseAdd : []).filter(id => Object.hasOwn(ITEM_BY_ID, id)).map(id => ITEM_BY_ID[id]);
// 결과 id -> 나올 확률(%). 재료마다 25%씩
function fuseOdds(mats, luck = eventOn('fuseluck'), holy = fuseKind() === 'holy') {
  const out = {}, all4 = allSecret(mats);
  for (const it of mats) {
    const row = fuseRow(it, all4, luck, holy), sum = row.reduce((a, e) => a + e[1], 0);
    for (const [d, w] of row) out[d.id] = (out[d.id] || 0) + w * 100 / sum / mats.length;
  }
  return out;
}
const weighted = list => { let n = Math.random() * list.reduce((a, e) => a + e[1], 0); for (const e of list) if ((n -= e[1]) < 0) return e[0]; return list[0][0]; };
const rollFuse = (mats, luck = false, holy = false) => weighted(fuseRow(pick(mats), allSecret(mats), luck, holy)).id;
const fuseLeft = () => (S.fuse ? Math.max(0, S.fuse.end - Date.now()) : 0);
function startFuse(indexes) {
  const set = new Set(indexes), mats = [...set].map(k => S.inv[k]);
  if (S.fuse || (trioReleased() && !holyReleased()) || set.size !== BALANCE.fuseSlots || !mats.every(it => it && fuseable(it))) return false;
  // 결과는 지금 정해서 저장 (새로고침으로 다시 뽑기 방지)
  const luck = eventOn('fuseluck'), holy = holyReleased();
  S.fuse = { end: Date.now() + BALANCE.fuseMs, id: rollFuse(mats, luck, holy), gold: mats.every(it => it.gold), luck, bonus: null, mats: mats.map(cleanItem), holy };
  S.inv = S.inv.filter((it, k) => !set.has(k));
  R.fuseSaid = false;
  burst(FUSE.x, FUSE.y - 60, '#ffcf33', 34); R.shake = 0.3; sfx('abuse'); writeSave();
  return true;
}
// ---------- 트리버스터 숲 퓨즈 (S.tbfuse: 로얄/홀리 퓨즈와 따로 돌아감) ----------
const tbFuseLeft = () => (S.tbfuse ? Math.max(0, S.tbfuse.end - Date.now()) : 0);
function startTbFuse(indexes) {
  const set = new Set(indexes), mats = [...set].map(k => S.inv[k]);
  if (S.tbfuse || !tbFuseOpen() || set.size !== BALANCE.fuseSlots || !mats.every(it => it && fuseable(it))) return false;
  S.tbfuse = { end: Date.now() + BALANCE.fuseMs, id: rollFuse(mats, eventOn('tbfluck'), 'tb'), gold: mats.every(it => it.gold), luck: eventOn('tbfluck'), mats: mats.map(cleanItem) };
  S.inv = S.inv.filter((it, k) => !set.has(k));
  burst(TBFUSE_AT.x, TBFUSE_AT.y - 80, '#9cff7a', 34); R.shake = 0.3; sfx('abuse'); writeSave();
  return true;
}
// 관리자 나무(숲) 퓨즈 스킵: 트리버스터 숲 퓨즈만 바로 받을 수 있게
function skipTbFuse() {
  if (!S.tbfuse || tbFuseLeft() <= 0) return false;
  S.tbfuse.end = Date.now(); writeSave(true);
  toast('대장장이가 나무 퓨즈를 스킵했어요! 트리버스터 마을에서 바로 획득하세요'); sfx('win');
  return true;
}
function collectTbFuse() {
  if (!S.tbfuse || tbFuseLeft() > 0) return null;
  if (S.inv.length + 1 > BALANCE.invSlots) { toast('인벤토리 자리가 1칸 필요해요. 물건을 팔아 주세요'); return null; }
  const it = { id: S.tbfuse.id, gold: S.tbfuse.gold }, first = !S.dex[it.id];
  rollEclipse(it);
  S.inv.push(it); S.dex[it.id] = (S.dex[it.id] || 0) + 1;
  S.tbfuse = null;
  burst(TBFUSE_AT.x, TBFUSE_AT.y - 80, rarOf(it).color, 40); writeSave();
  return { it, first, bonus: null };
}
function collectFuse() {
  if (!S.fuse || fuseLeft() > 0) return null;
  const need = S.fuse.bonus ? 2 : 1;
  if (S.inv.length + need > BALANCE.invSlots) { toast(`인벤토리 자리가 ${need}칸 필요해요. 물건을 팔아 주세요`); return null; }
  const it = { id: S.fuse.id, gold: S.fuse.gold }, first = !S.dex[it.id], bonus = S.fuse.bonus ? { id: S.fuse.bonus, gold: false } : null;
  rollEclipse(it);
  for (const o of bonus ? [it, bonus] : [it]) { S.inv.push(o); S.dex[o.id] = (S.dex[o.id] || 0) + 1; }
  S.fuse = null;
  burst(FUSE.x, FUSE.y - 60, rarOf(it).color, 40); writeSave();
  return { it, first, bonus };
}

// ---------- 스피드 상점 / 코드 ----------
// packs묶음(1묶음 = 5레벨) 가격. 최대 레벨을 넘으면 null
function speedPackCost(packs) {
  const to = S.speedLv + packs * BALANCE.speedStep;
  if (to > BALANCE.maxSpeedLv) return null;
  let sum = 0;
  for (let lv = S.speedLv; lv < to; lv++) sum += BALANCE.speedCost(lv);
  return sum;
}
function buySpeed(packs) {
  const cost = speedPackCost(packs);
  if (cost === null || S.coins < cost) return false;
  S.coins -= cost; S.speedLv += packs * BALANCE.speedStep;
  burst(R.player.x, R.player.y - 10, '#48ffd2', 24);
  sfx('buy'); writeSave();
  return true;
}
// 특정 계정 전용 선물 (USER_GIFTS): 계정 저장을 받은 뒤 net.js useSave에서 부름
function userGifts() {
  const me = typeof NET !== 'undefined' && NET.user && nickKey(NET.user.name || '');
  if (!me) return 0;
  let n = 0;
  for (const [key, g] of Object.entries(USER_GIFTS)) {
    if (g.user !== me || S.codes.includes(key)) continue;
    if (S.inv.length + g.items.length > BALANCE.invSlots) { toast(`인벤토리 ${g.items.length}칸을 비우면 선물을 받아요`); continue; }
    for (const src of g.items) { const it = cleanItem(src); S.inv.push(it); S.dex[it.id] = (S.dex[it.id] || 0) + 1; }
    S.coins = Math.min(1e30, S.coins + (g.coins || 0));
    S.codes.push(key); n++;
    toast(`선물 도착! ${g.items.map(o => ITEM_BY_ID[o.id].name).join(', ')}${g.coins ? ` + ${fmt(g.coins)} 코인` : ''} (인벤토리)`); sfx('win');
  }
  if (n) writeSave();
  return n;
}
function redeem(text) {
  const key = text.replace(/\s+/g, '').toUpperCase();
  if (Object.hasOwn(USER_CODES, key)) {
    const c = USER_CODES[key], me = typeof NET !== 'undefined' && NET.user && nickKey(NET.user.name || '');
    if (me !== c.user) return 'sold out!';
    if (S.codes.includes(key)) return '이미 사용한 코드예요';
    S.codes.push(key);
    const it = addField({ id: c.item, gold: false });
    burst(it.x, it.y - 80, rarOf(it).color, 30);
    toast(`${ZONES[FIELD_ZONE].name}에 ${iga(defOf(it).name)} 떨어졌어요! 가져가세요`); sfx('win');
    return 'succeeded!';
  }
  if (SOLD_OUT_CODES.includes(key)) return 'sold out!';
  // 관리자가 패널에서 만든 코드 (live/codes)
  const lc = typeof LIVE !== 'undefined' && LIVE.raw && LIVE.raw.codes && Object.hasOwn(LIVE.raw.codes, key) ? LIVE.raw.codes[key] : null;
  if (lc && !Object.hasOwn(CODES, key)) {
    if (lc.gone || S.codes.includes(key)) return 'sold out!';   // 지운 코드, 이미 쓴 코드
    const coins = num(Number(lc.coins), 1e15), item = typeof lc.item === 'string' && Object.hasOwn(ITEM_BY_ID, lc.item) ? lc.item : '';
    if (item && S.inv.length >= BALANCE.invSlots) return '인벤토리가 꽉 찼어요. 1칸 비우고 다시 써 주세요';
    S.codes.push(key); S.coins += coins;
    if (item) { S.inv.push({ id: item, gold: false }); S.dex[item] = (S.dex[item] || 0) + 1; }
    sfx('win'); writeSave();
    return `보상 획득! ${[item && `${ITEM_BY_ID[item].name} (인벤토리)`, coins && `${fmt(coins)} 코인`].filter(Boolean).join(', ')}`;
  }
  if (!Object.hasOwn(CODES, key)) return '없는 코드예요';
  if (S.codes.includes(key)) return '이미 사용한 코드예요';
  const c = CODES[key];
  S.codes.push(key); S.coins += c.coins; S.ap += c.ap;
  sfx('win'); writeSave();
  return `보상 획득! ${[c.coins && `${fmt(c.coins)} 코인`, c.ap && `${c.ap} AP`].filter(Boolean).join(', ')}`;
}

// ---------- 트레이트 머신 ----------
// 관리자가 [트레이트 머신 공개]를 누르면 world/traitm에 영구로 써짐. 그 전에는 트리오 자리에 실루엣만
let traitSaved = false;
try { traitSaved = localStorage.getItem(TRAIT_KEY) === '1'; } catch { /* 저장소 막힘 */ }
const traitReleased = () => traitSaved || !!(typeof LIVE !== 'undefined' && LIVE.traitm);
BUILDINGS.trait = TRIO;
function openTraitM(announce) {
  const was = traitSaved;
  traitSaved = true;
  try { localStorage.setItem(TRAIT_KEY, '1'); } catch { /* 저장소 막힘 */ }
  if (typeof panelSig !== 'undefined') panelSig = '';
  if (was || !announce) return false;
  const line = 'Forge가 트레이트 머신을 공개했다!';
  feed(line); showForgeTitle(line, 'clover'); R.shake = 0.5; sfx('abuse');
  toast('트레이트 머신 공개! 기지 가운데에서 캐릭터에 특성을 더 붙일 수 있어요');
  burst(TRIO.x, TRIO.y - 60, '#ff7ad9', 30);
  return true;
}
// 관리자(weqwxe3)는 공개 전에도 트레이트 머신을 먼저 쓸 수 있음
const traitOpen = () => traitReleased() || !!(typeof NET !== 'undefined' && NET.admin);
// 관리자가 추가한 특성 (live/traitadd, 모두에게 같음)
const traitExtras = () => (typeof LIVE !== 'undefined' && Array.isArray(LIVE.traitAdd) ? LIVE.traitAdd : []).filter(k => Object.hasOwn(TRAITS, k));
// 오른쪽 칸에 넣을 수 있는 캐릭터: 비밀 또는 퓨즈 결과, 기본 수익 100K 이상
const traitRightOk = it => { const d = defOf(it); return ((d.rarity === 'secret' || ['fuse', 'royal', 'holy', 'tbf'].includes(d.kind)) && d.income >= TRAIT_MIN); };
const traitTier = it => (defOf(it).income > TRAIT_HIGH ? 'high' : 'mid');
function traitRow(right, luck = eventOn('traitluck')) {
  const row = (luck ? TRAIT_LUCK_TABLE : TRAIT_TABLE)[typeof right === 'string' ? right : traitTier(right)], extra = traitExtras().filter(k => !row.some(e => e[0] === k));
  if (!extra.length) return row;
  const sum = row.reduce((a, e) => a + e[1], 0), ex = Math.min(50, extra.reduce((a, k) => a + traitAddPct(TRAITS[k].mul), 0)), f = ex / extra.reduce((a, k) => a + traitAddPct(TRAITS[k].mul), 0);
  return [...row.map(([k, w]) => [k, w * (100 - ex) / sum]), ...extra.map(k => [k, traitAddPct(TRAITS[k].mul) * f])];
}
const traitLeft = () => (S.trait ? Math.max(0, S.trait.end - Date.now()) : 0);
// 왼쪽(받는 캐릭터) 번호 li, 오른쪽(재료) 번호 ri. 결과 특성은 지금 정해서 저장 (이미 가진 특성은 빼고 뽑음)
function startTrait(li, ri) {
  const L = S.inv[li], Rt = S.inv[ri];
  if (!traitOpen() || S.trait || li === ri || !L || !Rt || !traitRightOk(Rt)) return '';
  if (traitsOf(L).length >= TRAIT_MAX) return '특성이 이미 최대예요';
  const luck = eventOn('traitluck'), row = traitRow(Rt, luck).filter(([k]) => !traitsOf(L).includes(k));
  if (!row.length) return '더 붙일 수 있는 특성이 없어요';
  S.trait = { end: Date.now() + TRAIT_MS, left: cleanItem(L), trait: weighted(row), luck };
  S.inv = S.inv.filter((o, k) => k !== li && k !== ri);
  burst(TRIO.x, TRIO.y - 60, '#ff7ad9', 34); R.shake = 0.3; sfx('abuse'); writeSave();
  return 'ok';
}
function collectTrait() {
  if (!S.trait || traitLeft() > 0) return null;
  if (S.inv.length >= BALANCE.invSlots) { toast('인벤토리가 꽉 찼어요. 물건을 팔아 주세요'); return null; }
  const it = { ...S.trait.left, xt: true }, trait = S.trait.trait;
  it.traits = [...traitsOf(it).filter(k => k !== trait), trait];
  S.inv.push(cleanItem(it)); S.trait = null;
  burst(TRIO.x, TRIO.y - 60, TRAITS[trait].color, 40); sfx('win'); writeSave();
  return { it: S.inv[S.inv.length - 1], trait };
}
// 관리자 트레이트 스킵: 돌리는 중이면 바로 받을 수 있게
function skipTrait() {
  if (!S.trait || traitLeft() <= 0) return false;
  S.trait.end = Date.now(); writeSave(true);
  toast('대장장이가 트레이트 머신을 스킵했어요! 바로 받으세요'); sfx('win');
  return true;
}

// ---------- 업데이트 3 상점: 클로버, 무기고 ----------
// 클로버: 사면 1번 지형에 떨어짐 (가져갈 때까지 사라지지 않음)
function buyClover() {
  if (S.clover) return '클로버는 계정당 한 개만 소환할 수 있어요';
  if (S.coins < CLOVER_COST) return '코인이 부족해요';
  if ((S.field || []).length >= 20) return '1번 지형에 놓인 내 캐릭터를 먼저 가져가 주세요';
  S.coins -= CLOVER_COST; S.clover = true;
  const it = addField({ id: 'clover', gold: false });
  burst(it.x, it.y - 80, rarOf(it).color, 30); sfx('buy');
  return '';
}
// ---------- 업데이트 6 ----------
// 상점 소환 (밀키, 쿠키): 클로버처럼 1번 지형에 떨어지고 가져갈 때까지 안 사라짐, 계정당 1개씩
function buySummon(id) {
  const k = SUMMONS[id];
  if (!k) return '없는 캐릭터예요';
  if ((S.summons || {})[id]) return `${ITEM_BY_ID[id].name}은(는) 계정당 한 개만 소환할 수 있어요`;
  if (S.coins < k.cost) return '코인이 부족해요';
  if ((S.field || []).length >= 20) return '1번 지형에 놓인 내 캐릭터를 먼저 가져가 주세요';
  S.coins -= k.cost; S.summons = { ...(S.summons || {}), [id]: true };
  const it = addField({ id, gold: false });
  burst(it.x, it.y - 80, rarOf(it).color, 30); sfx('buy'); writeSave();
  return '';
}
// 이모트: 캔디 케인으로 사고, 고르면 로봇 머리 위에 EMOTE_SEC초 동안 말풍선
function buyEmote(id) {
  const e = EMOTES[id];
  if (!e) return '없는 이모트예요';
  if ((S.emotes || {})[id]) return '이미 가지고 있어요';
  if ((S.canes || 0) < e.cost) return `캔디 케인이 ${e.cost}개 필요해요 (지금 ${S.canes || 0}개)`;
  S.canes -= e.cost; S.emotes = { ...(S.emotes || {}), [id]: true }; sfx('buy'); writeSave();
  return '';
}
function playEmote(id) {
  if (!(S.emotes || {})[id]) return false;
  R.emote = { id, at: R.time }; sfx('click');
  return true;
}
const emoteOn = () => !!(R.emote && R.time - R.emote.at < EMOTE_SEC);
// 인첸트 머신: 정각마다 줄마다 ENCHANT_STOCK개, 정각에서 1초 지나면 SOLD OUT!! (모두 같은 시계)
const enchantHour = (now = Date.now()) => Math.floor(now / HOUR_MS);
const enchantOpenNow = (now = Date.now()) => now % HOUR_MS < ENCHANT_OPEN_MS;
const enchantNext = (now = Date.now()) => HOUR_MS - (now % HOUR_MS);
// 관리자가 추가한 수량(LIVE.ench): 받은 순간부터 1초 동안만. 기록 키는 음수(-at)라 정각 기록과 안 겹침
const enchantDrop = (now = Date.now()) => { const d = typeof LIVE !== 'undefined' && LIVE.ench; return d && now >= d.t0 && now - d.t0 < ENCHANT_OPEN_MS ? d : null; };
function enchantSlot(now = Date.now()) {
  const d = enchantDrop(now);
  if (d) return { h: -d.at, cap: d.n };
  return enchantOpenNow(now) ? { h: enchantHour(now), cap: ENCHANT_STOCK } : null;
}
function enchantStock(k, now = Date.now()) {
  const sl = enchantSlot(now);
  if (!sl) return 0;
  const b = S.enchantBuy || {};
  return Math.max(0, sl.cap - (b.h === sl.h ? b[k] || 0 : 0));
}
// 성공하면 { msg }, 아니면 { err }
function buyEnchant(k, now = Date.now()) {
  const e = ENCHANT[k];
  if (!e) return { err: '없는 상품이에요' };
  // 정각 충전이든 관리자 추가든 절대 못 삼: 누르면 항상 바로 SOLD OUT!!
  if (!ENCHANT_BUYABLE) return { err: 'SOLD OUT!!' };
  const sl = enchantSlot(now);
  if (enchantStock(k, now) <= 0) return { err: 'SOLD OUT!!' };
  if (S.coins < e.cost) return { err: '코인이 부족해요' };
  let msg;
  if (k === 'box') {
    const id = pick(Object.keys(LUCKY_BLOCKS).filter(id => !LUCKY_BLOCKS[id].admin));
    S.blocks[id] = blocksOf(id) + 1; msg = `${LUCKY_BLOCKS[id].name} 1개! 인벤토리에서 깔 수 있어요`;
  } else if (k === 'book') {
    const can = S.inv.filter(it => traitsOf(it).length < maxTraitsOf(it) && TRAIT_TABLE.high.some(([t]) => !traitsOf(it).includes(t)));
    if (!can.length) return { err: '특성을 더 붙일 캐릭터가 없어요' };
    const it = pick(can), tr = weighted(TRAIT_TABLE.high.filter(([t]) => !traitsOf(it).includes(t)));
    it.traits = [...traitsOf(it), tr]; msg = `${defOf(it).name}에 ${TRAITS[tr].name} 특성!`;
  } else {
    const can = S.inv.filter(it => !it.gold);
    if (!can.length) return { err: '황금으로 만들 캐릭터가 없어요' };
    const it = pick(can); it.gold = true; msg = `${defOf(it).name}이(가) 황금이 됐어요!`;
  }
  S.coins -= e.cost;
  if (!S.enchantBuy || S.enchantBuy.h !== sl.h) S.enchantBuy = { h: sl.h };
  S.enchantBuy[k] = (S.enchantBuy[k] || 0) + 1;
  burst(FUSE.x, FUSE.y - 90, '#b98aff', 30); sfx('win'); writeSave();
  return { msg };
}
// ---------- 크리스마스 블랙마켓 (1번 지형 왼쪽) ----------
const BMARKET_AT = { x: 96, y: zoneTop(FIELD_ZONE) + 470, w: 150, h: 150 };
// 관리자가 [블랙마켓 공개]를 누르면 world/bmarket에 영구로 써짐. 그 전에는 관리자에게만 보임
const BM_KEY = 'abuse_bmarket';
let bmSaved = false;
try { bmSaved = localStorage.getItem(BM_KEY) === '1'; } catch { /* 저장소 막힘 */ }
const bmReleased = () => bmSaved || !!(typeof LIVE !== 'undefined' && LIVE.bmarket);
const bmOpen = () => bmReleased() || !!(typeof NET !== 'undefined' && NET.admin);
function openBMarket(announce) {
  const was = bmSaved;
  bmSaved = true;
  try { localStorage.setItem(BM_KEY, '1'); } catch { /* 저장소 막힘 */ }
  if (typeof panelSig !== 'undefined') panelSig = '';
  if (was || !announce) return false;
  const line = 'Forge가 크리스마스 블랙마켓을 공개했다!';
  feed(line); showForgeTitle(line, 'bm_ghost'); R.shake = 0.5; sfx('abuse');
  toast('크리스마스 블랙마켓 공개! 1번 지형 왼쪽에 생겼어요');
  burst(BMARKET_AT.x, BMARKET_AT.y - 60, '#b06bff', 30);
  return true;
}
BUILDINGS.bmarket = BMARKET_AT;
const bmSpeedOn = () => typeof S !== 'undefined' && (S.bmSpeed || 0) > Date.now();
function buyBmSpeed() {
  if (S.coins < BM_SPEED.cost) return '코인이 부족해요';
  S.coins -= BM_SPEED.cost; S.bmSpeed = Math.max(Date.now(), S.bmSpeed || 0) + BM_SPEED.ms; sfx('buy'); writeSave();
  return '';
}
// ---------- 트리 채우기 미니게임 (관리자 패널, 5분) ----------
const XT_TREE = { x: 300, y: zoneTop(FIELD_ZONE) + 485, k: 0.8 };   // k: 그림 크기 (주인 침대와 안 겹치게)
const xtKey = () => (typeof LIVE !== 'undefined' && LIVE.events && LIVE.events.xtree) || 0;   // 켤 때마다 끝나는 시각이 달라서 판마다 다른 키
const xtOn = () => eventOn('xtree') && !!xtKey();
const xtLeft = () => (xtOn() ? Math.max(0, xtKey() - NET.now()) : 0);
const xtState = () => (S.xt && S.xt.k === xtKey() ? S.xt : null);
// 이번 판의 재료 자리 (모두 같은 자리, 1~7번 지형마다 perZone개)
let xtOrbCache = { k: -1, list: [] };
function xtOrbs() {
  const k = xtKey();
  if (xtOrbCache.k !== k) {
    const rnd = seeded(Math.floor(k / 1000) | 0), list = [];
    ZONES.forEach((z, i) => { for (let n = 0; n < XTREE.perZone; n++) { let p; for (let a = 0; a < 30; a++) { p = { n: list.length, zone: i, x: 60 + rnd() * (WORLD.w - 120), y: zoneTop(i) + 90 + rnd() * (WORLD.zoneH - 200) }; if (dist(p, bedOf(i)) > 120 && list.every(q => q.zone !== i || dist(p, q) > 110) && (i !== FIELD_ZONE || (dist(p, XT_TREE) > 150 && dist(p, BMARKET_AT) > 110 && dist(p, TRUCK_AT) > 120))) break; } list.push(p); } });
    xtOrbCache = { k, list };
  }
  return xtOrbCache.list;
}
function updateXTree(dt) {
  if (!xtOn()) { R.xtSaid = 0; return; }
  const k = xtKey();
  if (!xtState()) {
    S.xt = { k, got: [], held: 0, put: 0, done: false }; writeSave();
    if (R.xtSaid !== k && NET.now() - (k - XTREE.min * 60000) < 15000) { const line = 'Forge가 트리 채우기 미니게임을 시작했다!'; feed(line); showForgeTitle(line, XTREE.reward); sfx('abuse'); toast('지형마다 빛나는 재료를 주워 1번 지형의 큰 트리에 넣어요! 20개면 500K 캐릭터'); }
  }
  R.xtSaid = k;
  const st = S.xt, p = R.player;
  if (inTB() || inVillage()) return;
  // 줍기
  const got = xtOrbs().filter(o => !st.got.includes(o.n) && dist(o, p) < BALANCE.pickRange);
  if (got.length) {
    for (const o of got) { st.got.push(o.n); st.held++; burst(o.x, o.y, '#ffe14a', 12); float(o.x, o.y - 30, '빛나는 재료 +1', '#fff3b0'); }
    sfx('coin'); writeSave();
  }
  // 트리에 넣기 (가까이 가면 자동)
  if (st.held > 0 && !st.done && dist(p, XT_TREE) < XTREE.reach) {
    const n = Math.min(st.held, XTREE.need - st.put);
    st.put += n; st.held -= n;
    burst(XT_TREE.x, XT_TREE.y - 90, '#ffe14a', 10 + n * 3); float(XT_TREE.x, XT_TREE.y - 170, `트리에 ${n}개 넣음! ${st.put}/${XTREE.need}`, '#ffe14a'); sfx('drop');
    if (st.put >= XTREE.need) xtComplete();
    writeSave();
  }
}
// 20개 다 넣음: 트리 앞(가운데)에 보상 캐릭터. 1번 지형에 무한히 놓임 (S.field)
function xtComplete() {
  const st = S.xt; if (!st || st.done) return null;
  st.done = true;
  const it = addField({ id: XTREE.reward, gold: false });
  Object.assign(it, { x: XT_TREE.x, y: XT_TREE.y + 60, fall: 0.9 }); it.home = { x: it.x, y: it.y };
  burst(XT_TREE.x, XT_TREE.y - 120, '#ffe14a', 50); R.shake = 0.5; sfx('win');
  const line = `트리가 다 찼어요! ${ITEM_BY_ID[XTREE.reward].name}(500K)가 나타났어요`;
  feed(line); toast(line + ' 들고 기지로 가져가세요');
  return it;
}
// ---------- 한정 트럭 (관리자가 부름, 1번 지형 오른쪽) ----------
const TRUCK_AT = { x: 470, y: zoneTop(FIELD_ZONE) + 470, w: 190, h: 120 };
BUILDINGS.truck = TRUCK_AT;
const truckNow = () => (typeof NET !== 'undefined' && NET.now ? NET.now() : Date.now());
const truckAge = (now = truckNow()) => (typeof LIVE !== 'undefined' && LIVE.truck ? now - LIVE.truck.at : Infinity);
const truckOn = (now = truckNow()) => { const a = truckAge(now); return a >= 0 && a < TRUCK.ms; };
// 1초마다 1~5개씩 랜덤으로 줄어듦 (트럭 id + 초로 정해서 모두에게 같은 수량)
function truckStock(now = truckNow()) {
  if (!truckOn(now)) return 0;
  const secs = Math.floor(truckAge(now) / 1000), id = String(LIVE.truck.id || '');
  let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  let left = TRUCK.stock;
  for (let k = 1; k <= secs && left > 0; k++) left -= TRUCK.perSecMin + Math.floor(seeded(h + k * 7919)() * (TRUCK.perSecMax - TRUCK.perSecMin + 1));
  return Math.max(0, left);
}
// 재료 고르기: 특성이 적은 것부터
const truckMat = id => S.inv.map((it, k) => [it, k]).filter(([it]) => it.id === id).sort((a, b) => traitsOf(a[0]).length - traitsOf(b[0]).length || (a[0].gold - b[0].gold))[0];
function craftTruck() {
  if (!truckOn()) return { err: '트럭이 떠났어요' };
  if (truckStock() <= 0) return { err: 'SOLD OUT!!' };
  const a = truckMat(TRUCK.recipe[0]), b = truckMat(TRUCK.recipe[1]);
  if (!a || !b) return { err: '재료가 부족해요' };
  const set = new Set([a[1], b[1]]);
  S.inv = S.inv.filter((o, k) => !set.has(k));
  const it = { id: TRUCK.out, gold: false }, first = !S.dex[it.id];
  S.inv.push(it); S.dex[it.id] = (S.dex[it.id] || 0) + 1;
  burst(TRUCK_AT.x, TRUCK_AT.y - 60, '#ffd23f', 36); R.shake = 0.3; sfx('win'); writeSave();
  return { it, first };
}
// 캔디 케인 2배 (트리버스터 상점)
const cane2xOn = () => (S.cane2x || 0) > Date.now();
function buyCane2x() {
  if (cane2xOn()) return '캔디 케인 2배가 이미 켜져 있어요';
  if (S.coins < CANE2X_COST) return '코인이 부족해요';
  S.coins -= CANE2X_COST; S.cane2x = Date.now() + CANE2X_MS; sfx('buy'); writeSave();
  return '';
}
// 무기고: 3개 묶음 한 번에. 인벤토리에서 하나를 장착
function buyWeapons() {
  if (S.weapons) return '이미 가지고 있어요';
  if (S.coins < WEAPON_BUNDLE_COST) return '코인이 부족해요';
  S.coins -= WEAPON_BUNDLE_COST; S.weapons = true;
  burst(R.player.x, R.player.y - 10, '#b06bff', 30); sfx('buy'); writeSave();
  return '';
}
function equipWeapon(id) {
  if (!S.weapons || (id !== null && !Object.hasOwn(WEAPONS, id))) return false;
  S.weapon = S.weapon === id ? null : id;
  writeSave();
  return true;
}

// ---------- 업데이트 ----------
function update(dt) {
  R.time += dt;
  S.coins += totalIncome() * dt;
  updateEffects(dt);
  updateEvents(dt);
  updateSnap(dt);
  updateOpening(dt);
  ageItems();
  updatePlayer(dt);
  if (!R.snap) { for (const o of R.owners) updateOwner(o, dt); updateOwner(R.owners[VZ], dt); }
  updatePortals(dt);
  updateShake(dt);
  updateWinter(dt);
  updateXTree(dt);
  if (typeof SV !== 'undefined') SV.tick(dt);
  for (const it of R.items) if (it.fall > 0 && (it.fall -= dt) <= 0) burst(it.x, it.y + 20, '#ffffff', 5);
  updateGifts(dt);
  if (typeof updateXmasEv === 'function') updateXmasEv(dt);
  for (const f of R.floaters) { f.life -= dt; f.y -= 40 * dt; }
  R.floaters = R.floaters.filter(f => f.life > 0);
  for (const q of R.particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 2.5 * dt; q.vy *= 1 - 2.5 * dt; }
  R.particles = R.particles.filter(q => q.life > 0);
  R.shake = Math.max(0, R.shake - dt);
  if (S.fuse && !R.fuseSaid && fuseLeft() <= 0) { R.fuseSaid = true; if (panel !== 'fuse') toast(`퓨즈 완료! ${fuseName()}에서 획득하세요`); sfx('win'); }
  if ((R.coinTimer += dt) >= 1.5) {
    R.coinTimer = 0;
    S.pen.forEach((it, k) => { const c = penPos(k); float(c.x, c.y - 46, '+' + fmt(itemIncome(it) * 1.5), '#ffe14a'); });
  }
  if ((R.saveTimer += dt) >= 5) { R.saveTimer = 0; writeSave(); }
}
// 우리 안에서 어슬렁거리는 위치
function penPos(k) {
  const t = R.time, cx = PEN.x + PEN.w * (k + 0.5) / BALANCE.penSlots;
  return { x: cx + Math.sin(t * 0.55 + k * 2.1) * 20, y: PEN.y + 84 + Math.sin(t * 0.8 + k * 1.3) * 10 };
}
function updatePlayer(dt) {
  const p = R.player, z = zoneAt(p.y, p.x), terr = z < 0 ? 'none' : ZONES[z].terrain;
  p.stun = Math.max(0, p.stun - dt); p.inv = Math.max(0, p.inv - dt);
  const stuck = p.stun > 0 || p.scared || !!R.snap;
  let ix = stuck ? 0 : R.input.x, iy = stuck ? 0 : R.input.y;
  const len = Math.hypot(ix, iy);
  if (len > 1) { ix /= len; iy /= len; }
  let sp = BALANCE.px(speedStat()) * (p.carry ? BALANCE.carrySlow : 1);
  if (terr === 'sand' && FEATURES[z].some(f => dist(f, p) < f.r)) sp *= 0.65;
  const k = 1 - Math.exp(-(terr === 'ice' ? 2.4 : terr === 'space' ? 6 : 18) * dt);
  p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k;
  if (stuck) p.vx = p.vy = 0;
  if (inVillage()) villageMove(p, p.vx * dt, p.vy * dt);
  else if (inTB()) { p.x = clamp(p.x + p.vx * dt, 22, WORLD.w - 22); p.y = clamp(p.y + p.vy * dt, TB_TOP + 40, TB_BOTTOM - 30); }
  else {
    p.x = clamp(p.x + p.vx * dt, 22, WORLD.w - 22);
    p.y = clamp(p.y + p.vy * dt, worldTop() + 40, WORLD.h - 30);
  }
  const v = Math.hypot(p.vx, p.vy);
  p.moving = v > 20;
  if (p.moving) {
    p.walk += v * dt / 26;
    if (Math.abs(p.vx) > Math.abs(p.vy) * 1.1) { p.dir = 'side'; p.face = Math.sign(p.vx); } else p.dir = p.vy < 0 ? 'up' : 'down';
    if ((R.stepTimer += dt) > 0.13) { R.stepTimer = 0; dust(p.x, p.y + 24, terr); }
  }

  const nz = zoneAt(p.y, p.x), nt = nz < 0 ? 'none' : ZONES[nz].terrain;
  if (nt === 'trees') for (const f of FEATURES[nz]) pushOut(p, f, f.r + 12);
  if ((nt === 'lava' || nt === 'hell') && p.inv <= 0) {
    const f = FEATURES[nz].find(q => dist(q, p) < q.r - 4);
    if (f) {
      pushOut(p, f, f.r + 14);
      p.vx = p.vy = 0; p.stun = 1; p.inv = 2;
      burst(p.x, p.y, '#ff7a3a', 18); toast('앗 뜨거워! 1초 기절'); sfx('caught');
    }
  }
  if (nt === 'core' && p.inv <= 0) {
    const f = FEATURES[nz].find(q => Math.abs(p.y + 14 - q.y) < 15 && p.x > q.x0 && p.x < q.x1 && laserState(q) === 'on');
    if (f) {
      p.y += p.y + 14 < f.y ? -16 : 16;
      p.vx = p.vy = 0; p.stun = 1; p.inv = 2; R.shake = 0.25;
      burst(p.x, p.y, '#ff3b6a', 18); toast('레이저! 1초 기절'); sfx('caught');
    }
  }
  updateTiles(dt, nt === 'void');
  const it = p.carry;
  if (it) {
    it.x = p.x; it.y = p.y;
    // 자기 지형 밖으로 나간 순간 빈자리를 바로 채움
    if (!it.left && !it.away && zoneAt(p.y, p.x) !== it.zone) { it.left = true; if (!it.rain) refill(it.zone); }
    if (p.y >= WORLD.baseTop && !inVillage() && !inTB()) deposit();
    else if (inTB() && it.zone !== TB_HUB && zoneAt(p.y, p.x) === TB_HUB) deposit();   // 트리버스터 로비에 들어오면 바로 인벤토리로   // 트리버스터 영역도 기지가 아님   // 산타 마을(기지 아래)은 기지가 아님
  }
  R.nearest = p.carry ? null : nearestItem();
  R.nearBuild = liveBuildings().find(k => Math.abs(p.x - BUILDINGS[k].x) < 95 && Math.abs(p.y - BUILDINGS[k].y) < 70) || null;
}
// 산타 마을 이동: 십자 모양 안에서만. 몸 둘레(가로 22, 위 40, 아래 30)가 전부 마을 칸 안이어야 함. 축마다 따로 막아서 벽을 따라 미끄러짐
const villageFree = (x, y) => villageCell(x - 22, y - 40) !== null && villageCell(x + 22, y - 40) !== null && villageCell(x - 22, y + 30) !== null && villageCell(x + 22, y + 30) !== null;
function villageMove(p, dx, dy) {
  if (villageFree(p.x + dx, p.y)) p.x += dx; else p.vx = 0;
  if (villageFree(p.x, p.y + dy)) p.y += dy; else p.vy = 0;
}
function pushOut(a, f, r) {
  const dx = a.x - f.x, dy = a.y - f.y, d = Math.hypot(dx, dy) || 1;
  if (d >= r) return false;
  a.x = f.x + (dx / d) * r; a.y = f.y + (dy / d) * r;
  return true;
}
// 보이드: 밟은 타일은 0.9초 뒤 3초 동안 사라짐
function updateTiles(dt, inVoid) {
  for (const [k, t] of R.tiles) {
    t.t -= dt;
    if (t.t > 0) continue;
    if (t.hole) R.tiles.delete(k); else { t.hole = true; t.t = 3; }
  }
  const p = R.player;
  if (!inVoid || p.scared) return;
  const key = Math.floor(p.x / TILE_W) + ',' + Math.floor(p.y / TILE_H), t = R.tiles.get(key);
  if (!t) R.tiles.set(key, { t: 0.9, hole: false });
  else if (t.hole && p.inv <= 0) {
    const z = zoneAt(p.y, p.x), it = p.carry;
    p.carry = null;
    if (it) { if (it.zone === z) { sendHome(it); calm(R.owners[z]); } else layDown(it); }
    Object.assign(p, { x: WORLD.w / 2, y: zoneBottom(z) + 40, vx: 0, vy: 0, stun: 1, inv: 2 });
    R.shake = 0.3; toast('발판이 꺼졌다!'); sfx('caught');
  }
}
function moveTo(a, b, step) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 4) a.face = Math.sign(dx);
  if (d <= step || d === 0) { a.x = b.x; a.y = b.y; } else { a.x += dx / d * step; a.y += dy / d * step; }
}
function updateOwner(o, dt) {
  const p = R.player, conf = ZONES[o.zone].owner, bed = bedOf(o.zone);
  const mine = p.carry && p.carry.zone === o.zone;
  if (o.state === 'sleep') return;
  if (o.state === 'instant') {               // 스피드 부족일 때. 주인 정지도 통하지 않음
    if (!mine) { o.state = 'return'; return; }
    moveTo(o, p, BALANCE.instantSpeed * dt);
    if (dist(o, p) < BALANCE.catchRange) caught(o);
    return;
  }
  if (on('freeze')) return;
  if (o.state === 'return') {
    moveTo(o, bed, 260 * dt);
    if (dist(o, bed) < 3) o.state = 'sleep';
    return;
  }
  if (o.state === 'alert') {
    if (!mine) o.state = 'return';
    else if ((o.timer -= dt) <= 0) o.state = 'chase';
    return;
  }
  // 추격: 기지 라인까지 끝까지 쫓아옴
  if (!mine || p.y >= WORLD.baseTop) { o.state = 'return'; return; }
  const sp = BALANCE.px(conf.req) * BALANCE.ownerRatio;
  o.cycle += dt;
  if (conf.ai === 'lag') {
    if (o.cycle >= 0.7) { o.cycle -= 0.7; burst(o.x, o.y, '#fff1c9', 8); moveTo(o, p, sp * 0.7); }
  } else if (conf.ai === 'dash') {
    if (o.cycle > 1.1) o.cycle -= 1.1;
    moveTo(o, p, sp * (o.cycle < 0.5 ? 0.4 : 1.4) * dt);
  } else if (conf.ai === 'blink') {
    moveTo(o, p, sp * 0.85 * dt);
    if (o.cycle >= 2) { o.cycle -= 2; burst(o.x, o.y, '#b9a8ff', 12); moveTo(o, p, 80); }
  } else moveTo(o, p, sp * dt);
  const oz = zoneAt(o.y, o.x);
  if (oz >= 0 && ZONES[oz].terrain === 'trees') {
    for (const f of FEATURES[oz]) if (pushOut(o, f, f.r + 12)) o.x += (o.x < p.x ? 1 : -1) * 60 * dt;
  }
  if (p.inv <= 0 && dist(o, p) < BALANCE.catchRange) caught(o);
}

// ---------- 연출 ----------
function float(x, y, text, color) { if (R.floaters.length < 80) R.floaters.push({ x, y, text, color, life: 1.1 }); }
function burst(x, y, color, n) {
  for (let i = 0; i < n && R.particles.length < 300; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 220;
    R.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, color, life: 0.35 + Math.random() * 0.45, s: 3 + Math.random() * 5 });
  }
}
function dust(x, y, terr) {
  if (R.particles.length > 280) return;
  const color = { none: '#e8f7c8', sand: '#fff0c4', trees: '#b6e0bf', ice: '#ffffff', lava: '#ff9a5a', void: '#b9a8ff', core: '#7dffe8', space: '#c9d0ff', heaven: '#ffffff', hell: '#ff6a5a' }[terr];
  R.particles.push({ x: x + Math.random() * 12 - 6, y, vx: Math.random() * 40 - 20, vy: -20 - Math.random() * 20, color, life: 0.4, s: 5 });
}
