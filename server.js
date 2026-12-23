'use strict';
// 공개 서버: 친구랑 같은 서버에 들어가 서로의 위치·방향·든 물건·무기를 실시간으로 봄 (각자 세상은 따로)
// servers/{sid} = { name, host, hn, at, s: { 0~3: uid (자리 4칸 = 정원) }, p: { uid: 상태 }, hit: { 맞은uid: { by, at } } }
// 무기를 장착하고 친구 옆에서 때리면 친구가 넘어지고 들고 있던 캐릭터를 떨어뜨림
const SERVER_MAX = 4, SV_SEND_MS = 120, HIT_RANGE = 80, HIT_CD = 0.8, KNOCK_MS = 1500, SV_KEY = 'bugthief-server';
const svDenied = e => /permission/i.test(String(e && (e.code || e.message)));

// net: { b, me:{uid,name}, now() }  game: { player(), where(), weapon(), knock(name), swing(), changed() }
function makeServer(net, game) {
  const V = { sid: '', uid: '', list: {}, room: null, peers: {}, msg: '', busy: false, online: 0, ver: 0, knockEnd: 0, swingAt: 0 };
  let listOff = null, onlineOff = null, roomOff = null, lastKey = '', sentAt = 0, cd = 0, seenHit = 0, rejoining = false, slot = '';
  const b = () => net.b, me = () => net.me && net.me.uid;
  const changed = () => { V.ver++; if (game.changed) game.changed(); };
  const say = m => { V.msg = m; changed(); };
  const count = s => (s && s.p && typeof s.p === 'object' ? Object.keys(s.p).length : 0);
  const seats = s => (s && s.s && typeof s.s === 'object' ? s.s : {});
  const taken = s => Object.values(seats(s)).filter(v => typeof v === 'string').length;
  const SLOTS = [...Array(SERVER_MAX).keys()].map(String);
  const quietly = p => { Promise.resolve(p).catch(() => {}); };
  V.count = count;
  V.max = SERVER_MAX;

  // 목록: 사람이 있는 서버만, 최근에 만든 순
  V.servers = () => Object.entries(V.list || {})
    .filter(([, s]) => s && typeof s.name === 'string' && count(s) > 0)
    .sort((x, y) => (Number(y[1].at) || 0) - (Number(x[1].at) || 0))
    .map(([id, s]) => ({ id, name: s.name, hn: String(s.hn || ''), host: s.host, n: count(s), mine: id === V.sid, full: taken(s) >= SERVER_MAX && !Object.values(seats(s)).includes(me()) }));
  V.members = () => {
    const p = (V.room && V.room.p) || {};
    return Object.entries(p).map(([uid, x]) => ({ uid, n: String((x && x.n) || '플레이어').slice(0, 12), host: V.room && V.room.host === uid, me: uid === V.uid }));
  };
  V.size = () => count(V.room);

  // 서버 패널이 열려 있을 때만 목록과 접속자 수를 받음
  V.watch = on => {
    on = !!(on && b() && me());
    if (on && !listOff) {
      listOff = b().on('servers', v => { V.list = v && typeof v === 'object' ? v : {}; cleanup(); changed(); }, () => { V.list = {}; changed(); });
      onlineOff = b().on('presence', v => { V.online = v && typeof v === 'object' ? Object.keys(v).length : 0; changed(); }, () => { V.online = 0; });
    } else if (!on && listOff) { listOff(); onlineOff(); listOff = onlineOff = null; }
  };
  // 아무도 없이 1분 넘게 남은 서버는 지움 (규칙: 사람이 없으면 누구나 지울 수 있음)
  function cleanup() {
    const now = net.now();
    for (const [id, s] of Object.entries(V.list)) if (s && !count(s) && !taken(s) && id !== V.sid && now - (Number(s.at) || 0) > 60000) quietly(b().remove('servers/' + id));
  }

  // 내 상태 (보낼 것)
  V.state = () => {
    const p = game.player();
    return { n: String((net.me && net.me.name) || '플레이어').slice(0, 12), x: Math.round(p.x), y: Math.round(p.y), d: p.dir || 'down', f: p.face < 0 ? -1 : 1, m: p.moving ? 1 : 0,
      w: game.weapon() || '', c: p.carry ? p.carry.id : p.block ? 'block' : '', z: game.where(), k: V.knockEnd || 0, s: V.swingAt || 0 };
  };
  const keyOf = st => JSON.stringify(st);
  function send(force) {
    if (!V.sid || !b()) return;
    const st = V.state(), k = keyOf(st), now = Date.now();
    if (!force && (k === lastKey || now - sentAt < SV_SEND_MS)) return;
    lastKey = k; sentAt = now;
    quietly(b().set(`servers/${V.sid}/p/${V.uid}`, { ...st, t: b().TS }));
  }

  // 빈 자리(0~3) 하나를 차지. 규칙이 빈 칸에만 쓰게 해서 동시에 눌러도 4명까지만 들어감
  async function seat(sid, s, uid) {
    const mine = SLOTS.find(k => seats(s)[k] === uid);
    if (mine) return mine;
    for (const k of SLOTS) {
      if (seats(s)[k]) continue;
      try { await b().set(`servers/${sid}/s/${k}`, uid); return k; } catch (e) { if (!svDenied(e)) throw e; }
    }
    return '';
  }
  async function sitDown(sid, s, uid) {
    const k = await seat(sid, s, uid);
    if (!k) return false;
    slot = k;
    await b().set(`servers/${sid}/p/${uid}`, { ...V.state(), t: b().TS });
    quietly(b().onDisc(`servers/${sid}/s/${k}`, null)); quietly(b().onDisc(`servers/${sid}/p/${uid}`, null));
    return true;
  }
  function attach(sid) {
    if (roomOff) roomOff();
    V.room = null; V.peers = {}; seenHit = 0;
    roomOff = b().on('servers/' + sid, v => onRoom(sid, v), () => {});
  }
  function onRoom(sid, v) {
    if (sid !== V.sid) return;
    if (!v || typeof v.name !== 'string') { local(); say('서버가 닫혔어요'); return; }
    V.room = v;
    const p = v.p && typeof v.p === 'object' ? v.p : {};
    // 끊겼다가 다시 연결돼서 내 자리가 사라졌으면 다시 앉음
    if (!p[V.uid] && !rejoining) {
      rejoining = true; lastKey = '';
      sitDown(sid, v, V.uid).then(ok => { if (!ok && V.sid === sid) { local(); say('서버가 꽉 차서 나왔어요'); } }, () => {}).finally(() => { rejoining = false; });
    }
    for (const id of Object.keys(V.peers)) if (!p[id] || id === V.uid) delete V.peers[id];
    for (const [id, x] of Object.entries(p)) {
      if (id === V.uid || !x || typeof x !== 'object') continue;
      const tx = Number(x.x) || 0, ty = Number(x.y) || 0, o = V.peers[id];
      const base = { n: String(x.n || '플레이어').slice(0, 12), tx, ty, d: x.d || 'down', f: x.f < 0 ? -1 : 1, m: !!x.m, w: typeof x.w === 'string' ? x.w : '', c: typeof x.c === 'string' ? x.c : '', z: x.z || 'main', k: Number(x.k) || 0, s: Number(x.s) || 0 };
      V.peers[id] = o ? Object.assign(o, base) : { ...base, x: tx, y: ty, walk: 0, hue: hueOf(id) };
    }
    // 내가 맞았는지
    const h = v.hit && v.hit[V.uid];
    if (h && typeof h === 'object' && Number(h.at) !== seenHit) {
      seenHit = Number(h.at) || 1;
      quietly(b().remove(`servers/${sid}/hit/${V.uid}`));
      const who = p[h.by] ? String(p[h.by].n || '친구') : '친구';
      if (game.knock(who)) { V.knockEnd = net.now() + KNOCK_MS; send(true); }
    }
    changed();
  }
  const hueOf = id => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 360; return 40 + (h % 280); };

  // 이 기기에서만 나가기 (서버에는 안 씀)
  function local() {
    if (roomOff) roomOff();
    roomOff = null; V.sid = ''; V.room = null; V.peers = {}; V.knockEnd = 0; slot = '';
    try { localStorage.removeItem(SV_KEY); } catch { /* 저장 못 해도 됨 */ }
    changed();
  }

  V.create = async () => {
    if (!me()) return '로그인하면 서버를 만들 수 있어요';
    if (V.busy) return '';
    V.busy = true; changed();
    try {
      if (V.sid) await V.leave();
      const sid = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name = `${net.me.name}의 서버`.slice(0, 16), uid = me();
      await b().set('servers/' + sid, { name, host: uid, hn: String(net.me.name).slice(0, 12), at: b().TS, s: { 0: uid }, p: { [uid]: { ...V.state(), t: b().TS } } });
      quietly(b().onDisc(`servers/${sid}/s/0`, null)); quietly(b().onDisc(`servers/${sid}/p/${uid}`, null));
      V.sid = sid; slot = '0'; V.uid = uid; lastKey = '';
      try { localStorage.setItem(SV_KEY, sid); } catch { /* 저장 못 해도 됨 */ }
      attach(sid); say(`${name}를 열었어요! 친구가 [참가!]를 누르면 같이 놀 수 있어요`);
      return '';
    } catch (e) { const m = svDenied(e) ? '서버가 거부했어요. firebase/database.rules.json을 콘솔 규칙에 다시 붙여 넣어 주세요' : '서버를 만들지 못했어요. 인터넷 연결을 확인해 주세요'; say(m); return m; }
    finally { V.busy = false; changed(); }
  };

  V.join = async (sid, silent) => {
    if (!me()) return '로그인하면 참가할 수 있어요';
    if (V.sid === sid) return '';
    if (V.busy) return '';
    V.busy = true; changed();
    try {
      if (V.sid) await V.leave();
      const s = (V.list && V.list[sid]) || await b().get('servers/' + sid).catch(() => null);
      if (!s || typeof s.name !== 'string') { if (!silent) say('없어진 서버예요'); return '없어진 서버예요'; }
      const uid = me();
      const full = `서버가 꽉 찼어요 (${SERVER_MAX}/${SERVER_MAX})`;
      if (taken(s) >= SERVER_MAX && !Object.values(seats(s)).includes(uid)) { if (!silent) say(full); return full; }
      let ok = false;
      try { ok = await sitDown(sid, s, uid); }
      catch (e) { const m = svDenied(e) ? '서버가 거부했어요. firebase/database.rules.json을 콘솔 규칙에 다시 붙여 넣어 주세요' : '참가하지 못했어요. 인터넷 연결을 확인해 주세요'; if (!silent) say(m); return m; }
      if (!ok) { if (!silent) say(full); return full; }
      V.sid = sid; V.uid = uid; lastKey = '';
      try { localStorage.setItem(SV_KEY, sid); } catch { /* 저장 못 해도 됨 */ }
      attach(sid); say(`${s.name}에 참가했어요!`);
      return '';
    } finally { V.busy = false; changed(); }
  };

  V.leave = async () => {
    const sid = V.sid, uid = V.uid, k = slot;
    if (!sid) return;
    local();
    if (!b() || !uid) return;
    for (const path of [`servers/${sid}/p/${uid}`, ...(k ? [`servers/${sid}/s/${k}`] : [])]) {
      try { await b().cancelDisc(path); } catch { /* 괜찮음 */ }
      try { await b().remove(path); } catch { /* 끊김: onDisconnect가 지움 */ }
    }
    try { const left = await b().get(`servers/${sid}/s`); if (!left) await b().remove('servers/' + sid); } catch { /* 남아도 목록에서 1분 뒤 지움 */ }
    say('서버에서 나왔어요');
  };
  // 새로고침/로그인 뒤 전에 있던 서버로 다시
  V.resume = () => {
    let sid = ''; try { sid = localStorage.getItem(SV_KEY) || ''; } catch { /* 없음 */ }
    if (sid && !V.sid && me()) V.join(sid, true).then(e => { if (e) try { localStorage.removeItem(SV_KEY); } catch { /* 없음 */ } });
  };

  // 같은 곳(z)에 있는, 넘어지지 않은 가장 가까운 친구
  V.target = () => {
    if (!V.sid || !game.weapon() || game.where() === 'tb') return null;
    const p = game.player(), z = game.where(), now = net.now();
    let best = null, bd = HIT_RANGE;
    for (const [uid, o] of Object.entries(V.peers)) {
      if (o.z !== z || o.k > now) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d <= bd) { bd = d; best = uid; }
    }
    return best;
  };
  V.canHit = () => !!V.target();
  V.hit = () => {
    if (cd > 0) return false;
    const uid = V.target();
    if (!uid) return false;
    cd = HIT_CD; V.swingAt = net.now();
    game.swing(V.peers[uid]);
    quietly(b().set(`servers/${V.sid}/hit/${uid}`, { by: V.uid, at: b().TS }));
    send(true);
    return true;
  };

  // 매 프레임: 친구 위치를 부드럽게 따라가고, 내 상태를 0.12초마다 보냄
  V.tick = dt => {
    cd = Math.max(0, cd - dt);
    if (!V.sid) return;
    const a = Math.min(1, dt * 12);
    for (const o of Object.values(V.peers)) {
      const dx = o.tx - o.x, dy = o.ty - o.y;
      if (Math.abs(dx) > 600 || Math.abs(dy) > 600) { o.x = o.tx; o.y = o.ty; } else { o.x += dx * a; o.y += dy * a; }
      if (o.m) o.walk += dt * 10;
    }
    send(false);
  };
  return V;
}

// 게임에 붙은 서버
const SV = makeServer(
  { get b() { return NET.b; }, get me() { return NET.user; }, now: () => NET.now() },
  {
    player: () => R.player,
    where: () => (inTB() ? 'tb' : inVillage() ? 'village' : 'main'),
    weapon: () => (S.weapons && S.weapon) || '',
    knock: name => (typeof knockDown === 'function' ? knockDown(name) : false),
    swing: o => { if (typeof swingHit === 'function') swingHit(o); },
    changed: () => {},
  });

// 서버창 '전체 참여 인원': 실제 접속자 + 기본값. 모두에게 같은 숫자
// 평상시 10~50 (15분마다 바뀜), 관리자가 켜면 100~150 (30초마다 바뀜). 부드러운 곡선이라 한 번에 조금씩만 변함
const CROWD = { low: [10, 50, 15 * 60000], hot: [100, 150, 30000], span: 16 };
function crowdBase(now = NET.now()) {
  const hot = eventOn('crowd'), [lo, hi, every] = hot ? CROWD.hot : CROWD.low, step = Math.floor(now / every);
  const g = Math.floor(step / CROWD.span), f = (step % CROWD.span) / CROWD.span, sm = f * f * (3 - 2 * f), seed = hot ? 5003 : 101;
  const a = seeded(seed + g * 97)(), b = seeded(seed + (g + 1) * 97)();
  return lo + Math.round((a + (b - a) * sm) * (hi - lo));
}
// 보이는 숫자는 목표까지 한 번에 안 뛰고 0.2초마다 1씩 따라감 (관리자가 켜고 끌 때 조금씩 빠르게 올라가고 내려감)
const CROWD_RAMP_MS = 200;
let crowdShow = null, crowdAt = 0;
const crowdTarget = (now = NET.now()) => crowdBase(now) + Math.max(SV.online, NET.user ? 1 : 0);
function crowdCount(now = NET.now()) {
  const goal = crowdTarget(now), t = Date.now();
  if (crowdShow === null) { crowdShow = goal; crowdAt = t; return crowdShow; }
  const steps = Math.floor((t - crowdAt) / CROWD_RAMP_MS);
  if (steps > 0) { crowdAt += steps * CROWD_RAMP_MS; crowdShow += Math.max(-steps, Math.min(steps, goal - crowdShow)); }
  return crowdShow;
}
