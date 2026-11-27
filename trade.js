'use strict';
// 플레이어 간 거래 (Realtime Database)
// 맡겨 두기: 물건을 올리면 바로 내 보관함에서 빠져 S.trade(저장)와 서버 칸에 같이 적힘.
// 끝나면 서버 상태로 마무리: 완료면 상대 칸을 받고, 취소/없음이면 내 것을 돌려받음. 받기는 저장과 함께 한 번만.
const TRADE_REQ_MS = 30000, TRADE_AWAY_MS = 60000, TRADE_READY_MS = 3000;
const emptyOffer = () => ({ items: [], blocks: {} });
const listOf = v => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : []);
const normOffer = o => ({ items: cleanList(listOf(o && o.items).map(it => (it && typeof it === "object" ? { ...it, traits: listOf(it.traits) } : it)), TRADE_SLOTS), blocks: cleanBlocks(o && o.blocks) });
const offerSlots = o => o.items.length + Object.keys(o.blocks).length;
const offerCount = o => o.items.length + Object.values(o.blocks).reduce((a, n) => a + n, 0);
// 두 사람 칸 내용으로 만든 열쇠. 준비, 확정은 이 열쇠로 적어서 칸이 바뀌면 저절로 풀림.
function offerKey(tr) {
  const s = JSON.stringify([tr.a, normOffer(tr.o && tr.o[tr.a]), normOffer(tr.o && tr.o[tr.b])]);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0;
  return 'k' + (h >>> 0).toString(36) + s.length.toString(36);
}
const itemSig = it => JSON.stringify(cleanItem(it));
function minusItems(a, b) {
  const left = b.map(itemSig), out = [];
  for (const it of a) { const k = left.indexOf(itemSig(it)); if (k >= 0) left.splice(k, 1); else out.push(it); }
  return out;
}
const isDenied = e => /permission/i.test(String(e && (e.code || e.message)));
const quiet = p => { Promise.resolve(p).catch(() => {}); };

// net: { b, me:{uid,name}, conn, now() }  store: { s(저장 상태), save(), give(items, blocks, fromOther), changed(), opened(), finished(result) }
function makeTrader(net, store) {
  const T = { ver: 0, out: null, inbox: [], tr: null, msg: '', awaySince: 0, readyAt: 0, readyKey: '', live: false, busy: false, result: null, why: '' };
  let offs = [], trOff = null, pushAt = -1e9, doneWait = 0;
  const s = () => store.s, b = () => net.b, me = () => net.me && net.me.uid;
  const changed = () => { T.ver++; if (store.changed) store.changed(); };
  const say = m => { T.msg = m; changed(); };
  const otherOf = v => (v.a === me() ? v.b : v.a);
  const nameOf = v => String((v.a === me() ? v.nb : v.na) || '상대').slice(0, 12);
  const reply = (to, extra) => b().set(`requests/${to}/${me()}`, { n: net.me.name, t: b().TS, ...extra });
  const dropReq = from => quiet(b().remove(`requests/${me()}/${from}`));

  function onInbox(v) {
    v = v && typeof v === 'object' ? v : {};
    for (const [from, e] of Object.entries(v)) {
      if (!e || typeof e !== 'object') { dropReq(from); continue; }
      const name = String(e.n || '상대').slice(0, 12), age = net.now() - (Number(e.t) || 0);
      if (e.trade) {                                  // 내가 보낸 요청을 상대가 수락함
        dropReq(from);
        if (!s().trade && ((T.out && T.out.uid === from) || age < TRADE_REQ_MS)) { T.out = null; join(String(e.trade)); }
        continue;
      }
      if (e.no) {
        if (T.out && T.out.uid === from) { T.out = null; say(e.busy ? `${name}님은 지금 거래 중이에요` : `${name}님이 거래를 거절했어요`); }
        dropReq(from); continue;
      }
      if (age > TRADE_REQ_MS) { dropReq(from); continue; }
      if (s().trade) { quiet(reply(from, { no: true, busy: true })); dropReq(from); continue; }
      if (!T.inbox.some(q => q.uid === from)) T.inbox.push({ uid: from, name, t: net.now() });
    }
    T.inbox = T.inbox.filter(q => v[q.uid] && !v[q.uid].trade && !v[q.uid].no);
    changed();
  }

  function join(id) {
    if (!s().trade || s().trade.id !== id) {
      if (s().trade) return;                          // 다른 거래가 남아 있음
      s().trade = { id, items: [], blocks: {} }; store.save();
    }
    if (T.out) { quiet(b().remove(`requests/${T.out.uid}/${me()}`)); T.out = null; }
    T.result = null; T.msg = '';
    watch(id);
    if (store.opened) store.opened();
  }
  function watch(id) {
    if (trOff) trOff();
    T.awaySince = 0; T.readyAt = 0; T.readyKey = ''; T.tr = null; T.why = '';
    const onPath = `trades/${id}/on/${me()}`;
    const mark = () => { quiet(b().set(onPath, true)); quiet(b().onDisc(onPath, null)); };
    mark();
    const offConn = b().onConn(c => { if (c) mark(); });
    const offTr = b().on('trades/' + id, v => seen(id, v), e => { if (isDenied(e)) seen(id, null); });
    trOff = () => { offConn(); offTr(); quiet(b().cancelDisc(onPath)); trOff = null; };
  }
  function seen(id, v) {
    const t = s().trade;
    if (!t || t.id !== id) { if (trOff) trOff(); T.tr = null; changed(); return; }
    if (v && v.st === 'done' && !(v.c && v.c[v.a] && v.c[v.a] === v.c[v.b] && v.c[v.a] === offerKey(v))) {
      // 완료됐는데 칸이 확정한 내용과 다름: 서버에서 거절될 내 쓰기가 아직 화면에 섞여 있음.
      // Firebase가 되돌린 값을 다시 보내 주니 기다리고, 혹시 몰라 5초 뒤 서버 값을 직접 읽음.
      if (!doneWait) doneWait = setTimeout(() => { doneWait = 0; b().get('trades/' + id).then(x => { if (x && x.st === 'done') finish(id, x); }).catch(() => {}); }, 5000);
      return;
    }
    if (!v || v.st !== 'open') { finish(id, v); return; }
    T.tr = { ...v, id };
    // 끊긴 사이에 못 보낸 내 칸은 다시 보냄 (기기 저장이 기준)
    if (JSON.stringify(normOffer(v.o && v.o[me()])) !== JSON.stringify(normOffer(t)) && net.now() - pushAt > 2000) push();
    const k = offerKey(T.tr);
    if (v.c && v.c[v.a] === k && v.c[v.b] === k) quiet(b().tx(`trades/${id}/st`, cur => (cur === null ? null : cur === 'open' ? 'done' : undefined)));
    const both = !!(v.r && v.r[v.a] === k && v.r[v.b] === k);
    if (both && T.readyKey !== k) { T.readyKey = k; T.readyAt = net.now(); } else if (!both) T.readyKey = '';
    changed();
  }
  function finish(id, v) {
    const t = s().trade;
    if (!t || t.id !== id) return;
    clearTimeout(doneWait); doneWait = 0;
    const done = !!v && v.st === 'done', other = v ? otherOf(v) : null;
    const gave = done ? normOffer(v.o && v.o[me()]) : emptyOffer(), got = done ? normOffer(v.o && v.o[other]) : emptyOffer();
    const back = minusItems(t.items, gave.items), backBlocks = {};
    for (const k of Object.keys(t.blocks)) { const n = t.blocks[k] - (gave.blocks[k] || 0); if (n > 0) backBlocks[k] = n; }
    store.give(back, backBlocks, false);
    store.give(got.items, got.blocks, true);
    s().trade = null; store.save();
    if (trOff) trOff();
    const name = v ? nameOf(v) : '상대';
    T.tr = null; T.readyKey = '';
    T.result = { done, got, gave, name };
    if (v) quiet(b().set(`trades/${id}/g/${me()}`, true).then(() => b().get(`trades/${id}/g`)).then(g => { if (g && g[v.a] && g[v.b]) return b().remove('trades/' + id); }));
    say(done ? `${name}님과 거래 완료!` : T.why === 'me' ? '거래를 취소했어요' : T.why === 'away' ? `${name}님 연결이 끊겨 거래가 취소됐어요` : v ? `${name}님이 거래를 취소했어요` : '거래가 끝났어요. 올린 물건은 돌려받았어요');
    if (store.finished) store.finished(T.result);
  }
  function push() {
    const t = s().trade;
    if (!t || !T.tr) return;
    pushAt = net.now();
    const o = normOffer(t);
    quiet(b().update('trades/' + t.id, { ['o/' + me()]: o.items.length || Object.keys(o.blocks).length ? o : null, r: null, c: null }));
  }
  const incoming = () => (T.tr ? normOffer(T.tr.o && T.tr.o[otherOf(T.tr)]) : emptyOffer());
  const roomOk = () => s().inv.length + incoming().items.length <= BALANCE.invSlots;

  Object.assign(T, {
    start() {
      if (T.live || !b() || !me()) return;
      T.live = true;
      offs.push(b().on('requests/' + me(), onInbox));
      if (s().trade) watch(s().trade.id);
      changed();
    },
    stop() {
      if (T.out && b() && me()) quiet(b().remove(`requests/${T.out.uid}/${me()}`));
      for (const off of offs) off();
      offs = []; if (trOff) trOff();
      Object.assign(T, { live: false, out: null, inbox: [], tr: null, msg: '' });
      changed();
    },
    state() { return s().trade ? (T.tr ? 'trading' : 'joining') : T.out ? 'asking' : 'idle'; },
    partner() { return T.tr ? nameOf(T.tr) : ''; },
    async request(name) {
      name = String(name || '').trim();
      if (T.busy || !T.live) return;
      if (!NICK_RE.test(name)) return say('닉네임을 확인해 주세요');
      if (nickKey(name) === nickKey(net.me.name)) return say('자기 자신과는 거래할 수 없어요');
      if (s().trade) return say('이미 거래 중이에요');
      T.busy = true; say('찾는 중...');
      try {
        const uid = await b().get('names/' + nickKey(name));
        if (!uid) return say('없는 닉네임이에요');
        const pr = await b().get('presence/' + uid);
        if (!pr) return say(`${name}님은 지금 접속 중이 아니에요`);
        if (T.out) quiet(b().remove(`requests/${T.out.uid}/${me()}`));
        T.out = { uid, name: String(pr.n || name).slice(0, 12), t: net.now() };
        await b().set(`requests/${uid}/${me()}`, { n: net.me.name, t: b().TS });
        if (T.out && T.out.uid === uid) say(`${T.out.name}님에게 거래를 요청했어요. 기다리는 중...`);
      } catch (e) { T.err = e; T.out = null; say('연결이 불안정해요. 다시 시도해 주세요'); } finally { T.busy = false; changed(); }
    },
    cancelRequest() { if (!T.out) return; quiet(b().remove(`requests/${T.out.uid}/${me()}`)); T.out = null; say('요청을 취소했어요'); },
    async accept(from) {
      const q = T.inbox.find(x => x.uid === from);
      if (!q) return false;
      T.inbox = T.inbox.filter(x => x !== q); changed();
      if (s().trade) { quiet(reply(from, { no: true, busy: true })); dropReq(from); return false; }
      const id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try {
        await b().set('trades/' + id, { a: from, b: me(), na: q.name, nb: net.me.name, st: 'open', t: b().TS });
        await reply(from, { trade: id });
        dropReq(from);
        join(id);
        return true;
      } catch { say('거래를 시작하지 못했어요. 상대가 요청을 취소했을 수 있어요'); return false; }
    },
    decline(from) {
      T.inbox = T.inbox.filter(x => x.uid !== from);
      quiet(reply(from, { no: true })); dropReq(from); changed();
    },
    add(k) {
      const t = s().trade, it = s().inv[k];
      if (!T.tr || !it) return false;
      if (offerSlots(normOffer(t)) >= TRADE_SLOTS) { say(`${TRADE_SLOTS}칸까지 올릴 수 있어요`); return false; }
      s().inv.splice(k, 1); t.items.push(cleanItem(it)); store.save(); push(); changed();
      return true;
    },
    take(k) {
      const t = s().trade;
      if (!T.tr || !t.items[k]) return false;
      s().inv.push(t.items.splice(k, 1)[0]); store.save(); push(); changed();
      return true;
    },
    block(id, d) {
      const t = s().trade, have = (s().blocks[id] || 0), on = t ? t.blocks[id] || 0 : 0;
      if (!T.tr || !LUCKY_BLOCKS[id]) return false;
      if (d > 0) {
        if (!have) return false;
        if (!on && offerSlots(normOffer(t)) >= TRADE_SLOTS) { say(`${TRADE_SLOTS}칸까지 올릴 수 있어요`); return false; }
        s().blocks[id] = have - 1; if (!s().blocks[id]) delete s().blocks[id];
        t.blocks[id] = on + 1;
      } else {
        if (!on) return false;
        s().blocks[id] = have + 1; t.blocks[id] = on - 1; if (!t.blocks[id]) delete t.blocks[id];
      }
      store.save(); push(); changed();
      return true;
    },
    mine() { return T.tr ? normOffer(s().trade) : emptyOffer(); },
    theirs: incoming,
    roomOk,
    isReady(who) { const v = T.tr; return !!(v && v.r && v.r[who === 'me' ? me() : otherOf(v)] === offerKey(v)); },
    isConfirmed(who) { const v = T.tr; return !!(v && v.c && v.c[who === 'me' ? me() : otherOf(v)] === offerKey(v)); },
    bothReady() { return !!T.readyKey && T.tr && T.readyKey === offerKey(T.tr); },
    confirmLeft() { return T.bothReady() ? Math.max(0, TRADE_READY_MS - (net.now() - T.readyAt)) : TRADE_READY_MS; },
    otherHere() { const v = T.tr; return !v || !!(v.on && v.on[otherOf(v)]); },
    awayLeft() { return T.awaySince ? Math.max(0, TRADE_AWAY_MS - (net.now() - T.awaySince)) : TRADE_AWAY_MS; },
    ready() {
      const v = T.tr;
      if (!v) return false;
      if (T.isReady('me')) { quiet(b().set(`trades/${v.id}/r/${me()}`, null)); return true; }
      if (!offerCount(T.mine()) && !offerCount(incoming())) { say('아직 아무것도 올리지 않았어요'); return false; }
      if (!roomOk()) { say('보관함 자리가 모자라요. 몇 개 팔거나 장착해 주세요'); return false; }
      quiet(b().set(`trades/${v.id}/r/${me()}`, offerKey(v)));
      return true;
    },
    confirm() {
      const v = T.tr;
      if (!v || !T.bothReady() || T.confirmLeft() > 0 || T.isConfirmed('me')) return false;
      if (!roomOk()) { say('보관함 자리가 모자라요. 몇 개 팔거나 장착해 주세요'); return false; }
      quiet(b().set(`trades/${v.id}/c/${me()}`, offerKey(v)));
      return true;
    },
    cancel(why = 'me') {
      const t = s().trade;
      if (!t) return;
      T.why = why;
      b().tx(`trades/${t.id}/st`, cur => (cur === null ? null : cur === 'open' ? 'cancel' : undefined)).catch(e => { if (isDenied(e)) finish(t.id, null); });
    },
    tick(now = net.now()) {
      if (T.out && now - T.out.t > TRADE_REQ_MS) { quiet(b().remove(`requests/${T.out.uid}/${me()}`)); say(`${T.out.name}님이 응답하지 않았어요`); T.out = null; }
      const n = T.inbox.length;
      T.inbox = T.inbox.filter(q => now - q.t <= TRADE_REQ_MS);
      if (n !== T.inbox.length) changed();
      if (T.tr && net.conn) {
        if (T.otherHere()) { if (T.awaySince) { T.awaySince = 0; changed(); } } else if (!T.awaySince) { T.awaySince = now; changed(); } else if (now - T.awaySince >= TRADE_AWAY_MS) { T.awaySince = 0; T.cancel('away'); }
      }
    },
  });
  return T;
}

// 게임에 붙은 거래
const TR = makeTrader(
  { get b() { return NET.b; }, get me() { return NET.user; }, get conn() { return NET.conn; }, now: () => NET.now() },
  {
    get s() { return S; },
    save: () => writeSave(true),
    give(items, blocks, fromOther) {
      for (const it of items) { S.inv.push(it); if (fromOther) S.dex[it.id] = (S.dex[it.id] || 0) + 1; }
      for (const [id, n] of Object.entries(blocks)) S.blocks[id] = Math.min(9999, (S.blocks[id] || 0) + n);
    },
    changed: () => { if (typeof onTradeChange === 'function') onTradeChange(); },
    opened: () => { if (typeof onTradeOpen === 'function') onTradeOpen(); },
    finished: r => { if (typeof onTradeDone === 'function') onTradeDone(r); },
  });
setInterval(() => { if (TR.live) TR.tick(); }, 500);
