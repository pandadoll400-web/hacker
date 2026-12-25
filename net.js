'use strict';
// 온라인: Firebase 로그인(닉네임+비밀번호), 계정 저장, 접속 표시
// Firebase는 일반 스크립트에서 동적 import로 불러옴 (file://로 열어도 동작). 실패해도 게임은 기기 저장으로 계속 돔.
const FB_VERSION = '13.4.0';
const FB_CONFIG = {
  apiKey: 'AIzaSyBgwKhRJPrfY6SKQm8PEFMicgCQ0ytJXRU',
  authDomain: 'hacker-5ef09.firebaseapp.com',
  databaseURL: 'https://hacker-5ef09-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'hacker-5ef09',
  storageBucket: 'hacker-5ef09.firebasestorage.app',
  messagingSenderId: '30254817230',
  appId: '1:30254817230:web:8e3f53d8570cea4f83559f',
};
const ADMIN_NICK = 'weqwxe3';                         // 이 닉네임 계정이 로그인하면 자동으로 관리자 (규칙에서도 이 닉네임 주인만 허용)
const NICK_RE = /^[가-힣a-zA-Z0-9_]{2,12}$/;
const ACCT_KEY = SAVE_KEY + '-acct';                  // 이 기기 저장이 어느 계정의 어느 계정 저장(at)에서 이어졌는지 {uid, at}
// 예전 형식(uid 문자열)은 at을 모름 -> 계정 저장을 믿음
function readAcct() {
  let v = null;
  try { v = localStorage.getItem(ACCT_KEY); } catch { /* 저장 불가 */ }
  if (!v) return null;
  try { const o = JSON.parse(v); if (o && typeof o.uid === 'string') return { uid: o.uid, at: Number(o.at) || 0 }; } catch { /* 예전 형식 */ }
  return { uid: v, at: -1 };
}
const writeAcct = (uid, at) => { try { if (uid) localStorage.setItem(ACCT_KEY, JSON.stringify({ uid, at })); else localStorage.removeItem(ACCT_KEY); } catch { /* 저장 불가 */ } };
const DEVICE = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// 닉네임 -> 내부용 이메일 (소문자 base32, 대소문자 구분 없이 같은 닉네임은 같은 주소)
function nickEmail(name) {
  const bytes = new TextEncoder().encode(name.toLowerCase()), A = 'abcdefghijklmnopqrstuvwxyz234567';
  let bits = 0, v = 0, out = '';
  for (const b of bytes) { v = (v << 8) | b; bits += 8; while (bits >= 5) { out += A[(v >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += A[(v << (5 - bits)) & 31];
  return 'n' + out + '@bugthief.game';
}
const nickKey = name => name.toLowerCase();
const AUTH_ERR = {
  'auth/email-already-in-use': '이미 있는 닉네임이에요',
  'auth/invalid-credential': '로그인 실패! 처음이면 아래 [회원가입]을 눌러 주세요. 이미 가입했다면 비밀번호를 확인하세요', 'auth/wrong-password': '로그인 실패! 처음이면 아래 [회원가입]을 눌러 주세요. 이미 가입했다면 비밀번호를 확인하세요', 'auth/user-not-found': '로그인 실패! 처음이면 아래 [회원가입]을 눌러 주세요. 이미 가입했다면 비밀번호를 확인하세요', 'auth/invalid-login-credentials': '로그인 실패! 처음이면 아래 [회원가입]을 눌러 주세요. 이미 가입했다면 비밀번호를 확인하세요',
  'auth/weak-password': '비밀번호는 6자 이상이어야 해요',
  'auth/network-request-failed': '인터넷 연결을 확인해 주세요',
  'auth/too-many-requests': '너무 많이 시도했어요. 잠시 뒤에 다시 해 주세요',
  'auth/configuration-not-found': '서버에서 로그인이 아직 꺼져 있어요 (firebase/설정방법.txt 참고)', 'auth/operation-not-allowed': '서버에서 로그인이 아직 꺼져 있어요 (firebase/설정방법.txt 참고)',
};
const authMsg = e => AUTH_ERR[e && e.code] || '잠시 뒤에 다시 해 주세요';
const withTimeout = (p, ms, msg = 'timeout') => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error(msg), { code: msg })), ms))]);

// Firebase를 감싼 작은 백엔드. 테스트는 같은 모양의 가짜 백엔드를 넣음.
async function firebaseBackend() {
  const V = `https://www.gstatic.com/firebasejs/${FB_VERSION}/`;
  const [A, U, D] = await Promise.all(['firebase-app', 'firebase-auth', 'firebase-database'].map(m => import(V + m + '.js')));
  const app = A.initializeApp(FB_CONFIG), auth = U.getAuth(app), db = D.getDatabase(app), ref = p => D.ref(db, p);
  let offset = 0;
  D.onValue(ref('.info/serverTimeOffset'), s => { offset = s.val() || 0; });
  return {
    TS: D.serverTimestamp(),
    now: () => Date.now() + offset,
    signUp: async (email, pw, name) => { const c = await U.createUserWithEmailAndPassword(auth, email, pw); try { await U.updateProfile(c.user, { displayName: name }); } catch { /* 이름은 DB에도 있음 */ } return c.user; },
    signIn: async (email, pw) => (await U.signInWithEmailAndPassword(auth, email, pw)).user,
    signOut: () => U.signOut(auth),
    onAuth: cb => U.onAuthStateChanged(auth, cb),
    get: async p => (await withTimeout(D.get(ref(p)), 12000)).val(),
    set: (p, v) => D.set(ref(p), v),
    update: (p, v) => D.update(ref(p), v),
    remove: p => D.remove(ref(p)),
    on: (p, cb, err) => D.onValue(ref(p), s => cb(s.val()), e => err && err(e)),
    tx: async (p, fn) => { const r = await D.runTransaction(ref(p), fn, { applyLocally: false }); return { committed: r.committed, val: r.snapshot.val() }; },
    onDisc: (p, v) => (v === null ? D.onDisconnect(ref(p)).remove() : D.onDisconnect(ref(p)).set(v)),
    cancelDisc: p => D.onDisconnect(ref(p)).cancel(),
    onConn: cb => D.onValue(ref('.info/connected'), s => cb(!!s.val())),
  };
}

// 관리자 페이지에서 보내는 실시간 서버 메시지와 이벤트 (로그인 안 해도 받음)
const LIVE_IDS = ['fuseluck', 'fire', 'ufo', 'luck2', 'storm', 'rainbow', 'blizzard', 'blackhole', 'triobeam', 'luck4', 'santa', 'village', 'snowball', 'rudolph', 'goblin', 'bell', 'svcout', 'treebuster', 'traitluck', 'tbspeed', 'concert', 'eclipse', 'wing', 'snowy', 'candy', 'eggs', 'u5stop', 'limegg', 'luck8', 'luck12', 'tbfluck', 'xtree', 'crowd'];
const LIVE = { events: {}, said: new Set(), raw: {}, zone: 0, zone9: 0, zone10: 0, trio: 0, holy: 0, traitm: 0, bmarket: 0, tbfuse: 0, tbfon: 0, traitAdd: [], fuseAdd: [], poll: null, votes: {} };
// 투표 표 세기: 사람들이 누른 것(votes/{투표id}) + 관리자가 조종한 수(live/poll의 w, l)
const pollCount = side => { const p = LIVE.poll; if (!p) return 0; return Math.max(0, Object.values(LIVE.votes || {}).filter(v => v === side).length + (Number(p[side]) || 0)); };
let pollOff = null, pollWatch = '';
// 관리자가 고른 장소: 'main'(일반 게임) 또는 'tb'(트리버스터 콜라보 지형). 메시지/투표/스폰/스냅은 그 장소에 있는 사람에게만
const LIVE_WHERE = ['main', 'tb'];
const hereWhere = () => (typeof inTB === 'function' && inTB() ? 'tb' : 'main');
const forHere = o => !!o && (o.where === 'all' || (o.where === 'tb' ? 'tb' : 'main') === hereWhere());
const adminWhereNow = () => (typeof adminWhere !== 'undefined' && adminWhere === 'tb' ? 'tb' : 'main');
function watchPoll(p) {
  const id = p && typeof p.id === 'string' ? p.id : '';
  LIVE.poll = id && typeof p.topic === 'string' ? p : null;
  if (id === pollWatch) return;
  if (pollOff) pollOff(); pollOff = null; pollWatch = id; LIVE.votes = {};
  if (id && NET.b) pollOff = NET.b.on('votes/' + id, v => { LIVE.votes = v && typeof v === 'object' ? v : {}; NET.changed(); }, () => {});
}
// 숨겨진 지형 생성 표시 (world/z8 또는 예전 규칙용 live/msg의 zone8). 받으면 영구로 열림, 15초 안이면 알림
function gotZone(at) {
  at = Number(at) || 1;
  if (LIVE.zone) return;
  LIVE.zone = at;
  if (typeof openZone === 'function') openZone(NET.now() - at < 15000);
}
// 천상 서버 (world/z9 또는 msg.zone9)
function gotZone9(at) {
  at = Number(at) || 1;
  if (LIVE.zone9) return;
  LIVE.zone9 = at;
  if (typeof openZone9 === 'function') openZone9(NET.now() - at < 15000);
}
// 악마 서버 (world/z10 또는 msg.zone10)
function gotZone10(at) {
  at = Number(at) || 1;
  if (LIVE.zone10) return;
  LIVE.zone10 = at;
  if (typeof openZone10 === 'function') openZone10(NET.now() - at < 15000);
}
// 트리오 머신 출시 (world/trio 또는 msg.trio)
function gotTrio(at) {
  at = Number(at) || 1;
  if (LIVE.trio) return;
  LIVE.trio = at;
  if (typeof openTrio === 'function') openTrio(NET.now() - at < 15000);
}
// 홀리 퓨즈 공개 (world/holy 또는 msg.holy)
function gotHoly(at) {
  at = Number(at) || 1;
  if (LIVE.holy) return;
  LIVE.holy = at;
  if (typeof openHoly === 'function') openHoly(NET.now() - at < 15000);
}
// 트레이트 머신 공개 (world/traitm 또는 msg.traitm)
// 트리버스터 숲 퓨즈 실루엣 (world/tbfuse 또는 msg.tbfuse)
function gotTbFuse(at) {
  at = Number(at) || 1;
  if (LIVE.tbfuse) return;
  LIVE.tbfuse = at;
  if (typeof openTbFuse === 'function') openTbFuse();
}
// 트리버스터 숲 퓨즈 공개 (world/tbfon 또는 msg.tbfon). 15초 안에 받은 것이면 큰 알림
function gotTbFuseOn(at) {
  at = Number(at) || 1;
  if (LIVE.tbfon) return;
  LIVE.tbfon = at;
  if (typeof openTbFuseOn === 'function') openTbFuseOn(NET.now() - at < 15000);
}
// 크리스마스 블랙마켓 공개 (world/bmarket 또는 msg.bmarket). 15초 안에 받은 것이면 큰 알림
function gotBMarket(at) {
  at = Number(at) || 1;
  if (LIVE.bmarket) return;
  LIVE.bmarket = at;
  if (typeof openBMarket === 'function') openBMarket(NET.now() - at < 15000);
}
function gotTraitM(at) {
  at = Number(at) || 1;
  if (LIVE.traitm) return;
  LIVE.traitm = at;
  if (typeof openTraitM === 'function') openTraitM(NET.now() - at < 15000);
}
function onWorld(v) {
  if (!v) return;
  if (v.z8) gotZone(v.z8.at);
  if (v.z9) gotZone9(v.z9.at);
  if (v.z10) gotZone10(v.z10.at);
  if (v.trio) gotTrio(v.trio.at);
  if (v.holy) gotHoly(v.holy.at);
  if (v.traitm) gotTraitM(v.traitm.at);
  if (v.bmarket) gotBMarket(v.bmarket.at);
  if (v.tbfuse) gotTbFuse(v.tbfuse.at);
  if (v.tbfon) gotTbFuseOn(v.tbfon.at);
}
function onLive(v) {
  v = v && typeof v === 'object' ? v : {};
  LIVE.raw = v;
  // 이벤트: live/events + 예전 규칙용으로 live/msg 안에 담아 둔 것(ev)
  const ev = {}, mev = v.msg && v.msg.ev && typeof v.msg.ev === 'object' ? v.msg.ev : {};
  for (const id of LIVE_IDS) { const t = Math.max(Number(v.events && v.events[id]) || 0, Number(mev[id]) || 0); if (t > 0) ev[id] = t; }
  LIVE.events = ev;
  LIVE.fuseAdd = v.fuseadd && typeof v.fuseadd === 'object' ? Object.keys(v.fuseadd).filter(id => v.fuseadd[id] && Object.hasOwn(ITEM_BY_ID, id)) : [];
  watchPoll(v.poll);
  LIVE.traitAdd = v.traitadd && typeof v.traitadd === 'object' ? Object.keys(v.traitadd).filter(id => v.traitadd[id] && Object.hasOwn(TRAITS, id)) : [];
  if (v.msg && v.msg.zone8) gotZone(v.msg.zone8);
  if (v.msg && v.msg.zone9) gotZone9(v.msg.zone9);
  if (v.msg && v.msg.zone10) gotZone10(v.msg.zone10);
  if (v.msg && v.msg.trio) gotTrio(v.msg.trio);
  if (v.msg && v.msg.holy) gotHoly(v.msg.holy);
  if (v.msg && v.msg.traitm) gotTraitM(v.msg.traitm);
  if (v.msg && v.msg.bmarket) gotBMarket(v.msg.bmarket);
  // 관리자 스냅: 10초 안의 것만, 같은 것은 한 번만 (live/snap 또는 예전 규칙용 live/msg의 snap 표시)
  const trySnap = sn => {
    if (!sn || !sn.id || LIVE.said.has('s' + sn.id)) return;
    LIVE.said.add('s' + sn.id);
    if (forHere(sn) && NET.now() - (Number(sn.at) || 0) < 10000 && typeof startSnap === 'function' && typeof R !== 'undefined' && !R.snap) startSnap([1, 2, 3, 4, 5, 6].includes(Number(sn.kind)) ? Number(sn.kind) : 1, sn.ev);
  };
  trySnap(v.snap);
  if (v.msg && v.msg.snap) trySnap(v.msg);
  // 라이브 스폰: 고른 캐릭터가 모든 플레이어 맵에 떨어짐 (10초 안의 것만, 한 번만)
  const trySpawn = sp => {
    if (!sp || !sp.id || typeof sp.item !== 'string' || LIVE.said.has('p' + sp.id)) return;
    LIVE.said.add('p' + sp.id);
    if (forHere(sp) && NET.now() - (Number(sp.at) || 0) < 10000 && typeof liveSpawn === 'function') liveSpawn(sp.item);
  };
  trySpawn(v.spawn);
  // 퓨즈 스킵: 누른 순간 퓨즈 중인 사람만 (10초 안, 한 번만)
  const trySkip = sk => {
    if (!sk || !sk.id || LIVE.said.has('k' + sk.id)) return;
    LIVE.said.add('k' + sk.id);
    if (NET.now() - (Number(sk.at) || 0) < 10000) { if (sk.kind === 'trait') { if (typeof skipTrait === 'function') skipTrait(); } else if (sk.kind === 'tbf') { if (typeof skipTbFuse === 'function') skipTbFuse(); } else if (typeof skipFuse === 'function') skipFuse(); }
  };
  trySkip(v.skip);
  // 오프닝 컷신: 접속한 모두에게 (10초 안의 것만, 한 번만)
  const tryCut = ct => {
    if (!ct || !ct.id || LIVE.said.has('c' + ct.id)) return;
    LIVE.said.add('c' + ct.id);
    if (NET.now() - (Number(ct.at) || 0) < 10000 && typeof playCutscene === 'function') playCutscene();
  };
  tryCut(v.cut);
  // 인첸트 수량 추가: 10초 안의 것만, 한 번만. 받은 순간부터 1초 동안 열림
  const tryEnch = en => {
    if (!en || !en.id || LIVE.said.has('e' + en.id)) return;
    LIVE.said.add('e' + en.id);
    const at = Number(en.at) || 0, n = Math.max(1, Math.min(10, Math.floor(Number(en.n) || 0)));
    if (NET.now() - at < 10000) { LIVE.ench = { id: String(en.id), at: Math.floor(at), n, t0: Date.now() }; if (typeof NET.changed === 'function') NET.changed(); }
  };
  tryEnch(v.ench);
  // 한정 트럭: at 기준 6분 동안 (늦게 들어와도 보임)
  { const tk = v.truck && v.truck.id ? v.truck : v.msg && v.msg.truck && v.msg.truck.id ? v.msg.truck : null;
    if (tk && (!LIVE.truck || LIVE.truck.id !== String(tk.id))) { LIVE.truck = { id: String(tk.id), at: Math.floor(Number(tk.at) || 0) }; if (typeof NET.changed === 'function') NET.changed(); } }
  if (v.msg && v.msg.ench) tryEnch({ id: v.msg.id, at: v.msg.at, n: v.msg.ench });
  // 업데이트 5: 관리자가 모두에게 준 이클립스 룰렛 1회 (id가 바뀔 때마다 1회, 늦게 들어와도 받음)
  LIVE.spin = v.spin && typeof v.spin.id === 'string' ? { id: v.spin.id } : v.msg && typeof v.msg.spin === 'string' ? { id: v.msg.spin } : LIVE.spin || null;
  if (v.msg && v.msg.cut) tryCut(v.msg);
  if (v.msg && v.msg.tbfuse) gotTbFuse(v.msg.tbfuse);
  if (v.msg && v.msg.tbfon) gotTbFuseOn(v.msg.tbfon);
  if (v.msg && v.msg.skip) trySkip(v.msg);
  if (v.msg && typeof v.msg.spawn === 'string') trySpawn({ id: v.msg.id, item: v.msg.spawn, at: v.msg.at, where: v.msg.where });
  const m = v.msg;
  if (!m || typeof m.text !== 'string' || !m.text.trim() || !m.id || LIVE.said.has(String(m.id))) return;
  LIVE.said.add(String(m.id));
  if (!forHere(m)) return;
  const wait = (Number(m.at) || 0) - NET.now();
  if (wait < -30000) return;                          // 늦게 들어온 사람에게 지난 메시지는 안 띄움
  setTimeout(() => { if (typeof serverMessage === 'function') serverMessage(m.text.trim().slice(0, 200), m.who, Math.min(60, Math.max(0, Number(m.sec) || 0)), !!m.warn); }, Math.max(0, wait));
}

const NET = {
  state: 'idle',            // idle, loading, ready, fail
  b: null, user: null, conn: false, busy: false,
  choice: null,             // 계정 저장과 기기 저장이 달라서 고르는 중
  kicked: false,            // 다른 기기에서 같은 계정으로 들어옴
  synced: false,            // 계정 저장 쓰기가 켜짐
  ver: 0,                   // 화면 갱신용
  admin: false,             // 이 계정이 관리자 (admins/{uid} === true)
  hasAdmin: true,           // 관리자가 이미 있음 (모르면 true로 둬서 등록 버튼을 숨김)
  online: 0,                // 접속 중인 플레이어 수 (관리자만 받음)
  aoffs: [],
  offs: [],
  changed() { this.ver++; },
  now() { return this.b ? this.b.now() : Date.now(); },
  async load(make = firebaseBackend) {
    if (this.state === 'loading' || this.state === 'ready') return;
    this.state = 'loading'; this.changed();
    try { this.use(await withTimeout(make(), 15000)); } catch { this.state = 'fail'; this.changed(); }
  },
  use(b) {
    this.b = b; this.state = 'ready';
    b.on('live', onLive, () => {});
    b.on('world', onWorld, () => {});
    b.onConn(c => { this.conn = c; if (c && this.user) this.presence(); this.changed(); });
    b.onAuth(u => { if (u) this.afterLogin(u); else if (this.user) this.afterLogout(); });
    this.changed();
  },
  async signUp(name, pw) { return this.auth(name, pw, true); },
  async signIn(name, pw) { return this.auth(name, pw, false); },
  async auth(name, pw, isNew) {
    name = String(name || '').trim();
    if (!NICK_RE.test(name)) return '닉네임은 2~12자, 한글/영문/숫자/_ 만 쓸 수 있어요';
    if (String(pw || '').length < 6) return '비밀번호는 6자 이상이어야 해요';
    if (this.state !== 'ready') return '온라인에 연결되지 않았어요';
    this.busy = true; this.pendingName = name; this.changed();
    try {
      const u = isNew ? await this.b.signUp(nickEmail(name), pw, name) : await this.b.signIn(nickEmail(name), pw);
      if (isNew) await Promise.all([this.b.set('names/' + nickKey(name), u.uid).catch(() => {}), this.b.set(`users/${u.uid}/name`, name)]);
      await this.afterLogin(u);
      return '';
    } catch (e) { return authMsg(e); } finally { this.busy = false; this.changed(); }
  },
  async signOut() {
    if (S.trade) return '진행 중인 거래를 먼저 끝내 주세요';
    if (typeof SV !== 'undefined') await SV.leave();
    if (this.b) { this.flush(); try { await this.b.remove('presence/' + this.user.uid); } catch { /* 끊김 */ } await this.b.signOut(); }
    this.afterLogout();
    return '';
  },
  // 로그인 직후: 이름, 접속 표시, 계정 저장 맞추기, 거래 시작
  async afterLogin(u) {
    if (this.user && this.user.uid === u.uid) return this.loginP;
    this.user = { uid: u.uid, name: u.displayName || this.pendingName || '' };
    this.kicked = false; this.synced = false; this.choice = null;
    this.watchAdmin(u.uid);
    this.loginP = (async () => {
      try {
        if (!this.user.name) this.user.name = (await this.b.get(`users/${u.uid}/name`)) || '플레이어';
        if (this.pendingName && nickKey(this.pendingName) === nickKey(this.user.name)) this.b.get('names/' + nickKey(this.user.name)).then(v => { if (!v) this.b.set('names/' + nickKey(this.user.name), u.uid).catch(() => {}); }).catch(() => {});
        this.presence();
        await this.syncSave();
      } catch { /* 끊겼다가 다시 연결되면 Firebase가 이어 줌 */ }
      this.changed();
    })();
    this.changed();
    return this.loginP;
  },
  afterLogout() {
    const was = !!this.user;
    for (const off of this.offs) off();
    this.offs = []; this.user = null; this.synced = false; this.choice = null; this.kicked = false;
    for (const off of this.aoffs) off();
    this.aoffs = []; this.admin = false; this.hasAdmin = true; this.online = 0; this.autoClaim = false;
    if (typeof TR !== 'undefined') TR.stop();
    if (typeof SV !== 'undefined' && SV.sid) SV.leave();
    // 로그아웃하면 이 기기는 손님으로 새로 시작 (다음 계정에 앞 계정 진행이 넘어가지 않게)
    if (was && !S.trade) { clearTimeout(this.saveT); this.saveT = 0; writeAcct(null); S = freshSave(); writeSave(); if (typeof resetRuntime === 'function') { resetRuntime(); panelSig = ''; } }
    this.changed();
  },
  // ---------- 관리자 ----------
  watchAdmin(uid) {
    for (const off of this.aoffs) off();
    let onlineOff = null;
    this.aoffs = [
      this.b.on('admins', v => {
        this.hasAdmin = !!v; this.admin = !!(v && v[uid] === true);
        if (!this.admin && !this.autoClaim && this.user && this.user.uid === uid && nickKey(this.user.name) === ADMIN_NICK) { this.autoClaim = true; this.claimAdmin(); }
        if (this.admin && !onlineOff) onlineOff = this.b.on('presence', p => { this.online = p ? Object.keys(p).length : 0; this.changed(); }, () => {});
        this.changed();
      }, () => { this.admin = false; this.changed(); }),
      () => { if (onlineOff) onlineOff(); onlineOff = null; },
    ];
  },
  async claimAdmin() {
    if (!this.user) return '먼저 로그인해 주세요';
    if (nickKey(this.user.name) !== ADMIN_NICK) return '관리자 계정이 아니에요';
    try { if (!(await this.b.get('names/' + ADMIN_NICK))) await this.b.set('names/' + ADMIN_NICK, this.user.uid).catch(() => {}); await this.b.set('admins/' + this.user.uid, true); return ''; } catch { this.autoClaim = false; return '관리자로 등록하지 못했어요'; }
  },
  // 서버 전체 메시지: 보내는 즉시 모두에게 "대장장이 : 내용"
  // who: 말하는 캐릭터 (smith 대장장이 / cyber 사이버). 비우면 관리자 패널에서 고른 것
  // opt.sec: 떠 있는 시간(초), opt.where: 'all'이면 일반 게임 + 트리버스터 모두, opt.warn: 빨간 경고 스타일
  async sendMsg(text, who, opt = {}) {
    text = String(text || '').trim().slice(0, 200);
    if (!text) return '메시지를 입력해 주세요';
    if (!this.admin) return '관리자만 보낼 수 있어요';
    try { await this.writeMsg({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, at: this.b.TS, where: opt.where || adminWhereNow(), who: who || (typeof liveWho !== 'undefined' ? liveWho : 'smith'), ...(opt.sec ? { sec: opt.sec } : {}), ...(opt.warn ? { warn: true } : {}) }); return ''; } catch (e) { return writeFail(e); }
  },
  // kind 1~3 일반 스냅, 4 비밀!(마법사), 5 트리버스터 스냅(ev: 켤 특성 이벤트 3개), 6 산타 스냅. opt.where로 장소를 정할 수 있음
  async sendSnap(kind = 1, opt = {}) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    kind = [1, 2, 3, 4, 5, 6].includes(kind) ? kind : 1;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), where = opt.where || adminWhereNow(), extra = kind === 5 ? { ev: opt.ev || pickTBSnapEvents() } : {};
    try { await this.b.set('live/snap', { id, at: this.b.TS, kind, where, ...extra }); return ''; } catch {
      // 콘솔 규칙이 예전 것이면 live/snap이 막힘 -> 이미 허용된 메시지 경로로 보냄
      try { await this.writeMsg({ id: 'snap' + id, text: '', at: this.b.TS, snap: true, kind, where, ...extra }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  // 라이브 스폰: 고른 캐릭터를 모든 플레이어 맵에
  async sendSpawn(item) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    // 캐릭터 id 또는 럭키블럭 "@종류:개수"
    const blk = /^@(\w+):(\d+)$/.exec(String(item));
    if (item !== '!clear' && !Object.hasOwn(ITEM_BY_ID, item) && !(blk && Object.hasOwn(LUCKY_BLOCKS, blk[1]) && blk[2] >= 1 && blk[2] <= 10)) return '없는 캐릭터예요';
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { await this.b.set('live/spawn', { id, item, at: this.b.TS, where: adminWhereNow() }); return ''; } catch {
      try { await this.writeMsg({ id: 'spawn' + id, text: '', at: this.b.TS, spawn: item, where: adminWhereNow() }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  async sendSkipFuse(kind = 'fuse') {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { await this.b.set('live/skip', { id, at: this.b.TS, kind }); return ''; } catch {
      try { await this.writeMsg({ id: 'skip' + id, text: '', at: this.b.TS, skip: true, kind }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  // ---------- 업데이트 3 관리자 패널 ----------
  // 투표: 주제를 보내면 모두의 화면에 W / L 투표창. 관리자는 W, L 수를 직접 더하고 뺄 수 있음
  async sendPoll(topic) {
    topic = String(topic || '').trim().slice(0, 80);
    if (!topic) return '투표 주제를 입력해 주세요';
    if (!this.admin) return '관리자만 쓸 수 있어요';
    try { await this.b.set('live/poll', { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), topic, at: this.b.TS, w: 0, l: 0, where: adminWhereNow() }); return ''; } catch (e) { return writeFail(e); }
  },
  // 투표 수를 정한 값으로 (같이 올리기용). 그사이 다른 투표가 시작됐으면 안 씀
  async setPollSide(side, value, id) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (!LIVE.poll || LIVE.poll.id !== id || (side !== 'w' && side !== 'l')) return '';
    try { await this.b.set('live/poll/' + side, Math.max(0, Math.floor(value))); return ''; } catch (e) { return writeFail(e); }
  },
  async adjPoll(side, d) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (!LIVE.poll || (side !== 'w' && side !== 'l')) return '진행 중인 투표가 없어요';
    const cur = Number(LIVE.poll[side]) || 0, real = pollCount(side) - cur, next = Math.max(-real, cur + d);
    try { await this.b.set('live/poll/' + side, next); return ''; } catch (e) { return writeFail(e); }
  },
  async closePoll() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    try { await this.b.remove('live/poll'); return ''; } catch (e) { return writeFail(e); }
  },
  async vote(side) {
    if (!LIVE.poll || (side !== 'w' && side !== 'l')) return '진행 중인 투표가 없어요';
    if (!this.user) return '로그인하면 투표할 수 있어요';
    try { await this.b.set(`votes/${LIVE.poll.id}/${this.user.uid}`, side); return ''; } catch (e) { return writeFail(e); }
  },
  // 인첸트 머신 수량 추가 (모두에게, 받은 순간부터 1초 동안만)
  async sendTruck() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { await this.b.set('live/truck', { id, at: this.b.TS }); return ''; } catch {
      try { await this.writeMsg({ id: 'truck' + id, text: '', at: this.b.TS, truck: { id, at: this.b.TS } }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  async sendEnchant(n) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    n = Math.max(1, Math.min(10, Math.floor(Number(n) || 0)));
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { await this.b.set('live/ench', { id, at: this.b.TS, n }); return ''; } catch {
      try { await this.writeMsg({ id: 'ench' + id, text: '', at: this.b.TS, ench: n }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  myVote() { return this.user && LIVE.votes ? LIVE.votes[this.user.uid] || '' : ''; },
  // 퓨즈에 도감 캐릭터 추가 / 빼기 (모두에게)
  async setFuseAdd(id, on) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (!Object.hasOwn(ITEM_BY_ID, id)) return '없는 캐릭터예요';
    try { if (on) await this.b.set('live/fuseadd/' + id, true); else await this.b.remove('live/fuseadd/' + id); return ''; } catch (e) { return writeFail(e); }
  },
  // 코드 만들기: 영문 대문자/숫자 2~20자, 보상 코인. 계정마다 한 번씩 (지우거나 이미 쓰면 sold out!)
  async makeCode(code, coins, item = '') {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    code = String(code || '').replace(/s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{2,20}$/.test(code)) return '코드는 영문/숫자 2~20자로 적어 주세요';
    if (Object.hasOwn(CODES, code) || Object.hasOwn(USER_CODES, code) || SOLD_OUT_CODES.includes(code)) return '이미 있는 코드예요';
    coins = Math.floor(num(Number(coins), 1e15));
    item = item && Object.hasOwn(ITEM_BY_ID, item) ? item : '';
    if (!coins && !item) return '보상 코인이나 캐릭터를 골라 주세요';
    try { await this.b.set('live/codes/' + code, item ? { coins, item, at: this.b.TS } : { coins, at: this.b.TS }); return ''; } catch (e) { return writeFail(e); }
  },
  async delCode(code) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    try { await this.b.set('live/codes/' + code, { gone: true, at: this.b.TS }); return ''; } catch (e) { return writeFail(e); }   // 지운 코드는 sold out!으로 남김
  },
  // live/msg에 쓸 때 그 안에 담아 둔 이벤트(ev)가 지워지지 않게 붙여서 씀
  msgEv() { const m = LIVE.raw && LIVE.raw.msg; return m && m.ev && typeof m.ev === 'object' ? { ...m.ev } : {}; },
  writeMsg(o) {
    const m = LIVE.raw && LIVE.raw.msg, ev = this.msgEv(), out = Object.keys(ev).length ? { ...o, ev } : { ...o };
    for (const k of ['zone8', 'zone9', 'zone10', 'trio', 'holy', 'traitm', 'tbfuse', 'tbfon', 'truck', 'bmarket']) if (m && m[k] && !out[k]) out[k] = m[k];     // 생성된 지형, 피닉스 표시도 계속 이어 담음
    return this.b.set('live/msg', out);
  },
  // 숨겨진 지형 영구 생성 (한 번만, 지울 수 없음). 예전 콘솔 규칙이면 live/msg 안에 zone8로 담음
  // n = 8(버그 우주) 또는 9(천상 서버, 버그 우주가 먼저 있어야 함)
  async createZone(n = 8) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (n === 10) {
      if (LIVE.zone10 || (typeof zone10Opened === 'function' && zone10Opened())) return '이미 생성됐어요';
      if (!(LIVE.zone9 || (typeof zone9Opened === 'function' && zone9Opened()))) return '천상 서버를 먼저 생성하세요';
      return this.worldOnce('z10', 'zone10');
    }
    const nine = n === 9, done = nine ? LIVE.zone9 || (typeof zone9Opened === 'function' && zone9Opened()) : LIVE.zone || (typeof zoneOpened === 'function' && zoneOpened());
    if (done) return '이미 생성됐어요';
    if (nine && !(LIVE.zone || (typeof zoneOpened === 'function' && zoneOpened()))) return '버그 우주를 먼저 생성하세요';
    return this.worldOnce(nine ? 'z9' : 'z8', nine ? 'zone9' : 'zone8');
  },
  // 트리오 머신 출시 (한 번만, 되돌릴 수 없음): 모두에게서 퓨즈가 사라짐
  async releaseTrio() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (LIVE.trio || (typeof trioReleased === 'function' && trioReleased())) return '이미 출시됐어요';
    return this.worldOnce('trio', 'trio');
  },
  // 홀리 퓨즈 공개 (한 번만, 트리오 출시 뒤)
  async releaseHoly() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (LIVE.holy || (typeof holyReleased === 'function' && holyReleased())) return '이미 공개됐어요';
    if (!(LIVE.trio || (typeof trioReleased === 'function' && trioReleased()))) return '트리오 머신을 먼저 출시하세요';
    return this.worldOnce('holy', 'holy');
  },
  // 트레이트 머신 공개 (한 번만, 되돌릴 수 없음)
  // 오프닝 컷신을 모두에게 재생 + 트리버스터 숲 퓨즈 실루엣 (처음 한 번 world/tbfuse)
  async sendCutscene() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (!LIVE.tbfuse && !(typeof tbFuseShown === 'function' && tbFuseShown())) { const e = await this.worldOnce('tbfuse', 'tbfuse'); if (e) return e; }
    try { await this.b.set('live/cut', { id, at: this.b.TS }); return ''; } catch {
      try { await this.writeMsg({ id: 'cut' + id, text: '', at: this.b.TS, cut: true }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  // 업데이트 5: 모든 유저에게 이클립스 룰렛 1회
  async sendSpin() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { await this.b.set('live/spin', { id, at: this.b.TS }); return ''; } catch {
      try { await this.writeMsg({ id: 'spin' + id, text: '', at: this.b.TS, spin: id }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  // 트리버스터 숲 퓨즈 즉시 공개 (한 번만, 되돌릴 수 없음). 실루엣이 없었으면 같이 생김
  async releaseTbFuse() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (LIVE.tbfon || (typeof tbFuseOpen === 'function' && tbFuseOpen())) return '이미 공개됐어요';
    if (!LIVE.tbfuse && !(typeof tbFuseShown === 'function' && tbFuseShown())) { const e = await this.worldOnce('tbfuse', 'tbfuse'); if (e) return e; }
    return this.worldOnce('tbfon', 'tbfon');
  },
  async releaseBMarket() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (LIVE.bmarket || (typeof bmReleased === 'function' && bmReleased())) return '이미 공개됐어요';
    return this.worldOnce('bmarket', 'bmarket');
  },
  async releaseTrait() {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (LIVE.traitm || (typeof traitReleased === 'function' && traitReleased())) return '이미 공개됐어요';
    return this.worldOnce('traitm', 'traitm');
  },
  // 트레이트 머신에 특성 추가 / 빼기 (모두에게)
  async setTraitAdd(id, on) {
    if (!this.admin) return '관리자만 쓸 수 있어요';
    if (!Object.hasOwn(TRAITS, id)) return '없는 특성이에요';
    try { if (on) await this.b.set('live/traitadd/' + id, true); else await this.b.remove('live/traitadd/' + id); return ''; } catch (e) { return writeFail(e); }
  },
  // world/<key>에 한 번만 씀 (지울 수 없음). 예전 콘솔 규칙이면 live/msg 안에 field로 담음
  async worldOnce(key, field) {
    const at = Math.round(this.now());
    try { await this.b.set('world/' + key, { at, by: (this.user && this.user.name) || '' }); return ''; } catch {
      try { await this.writeMsg({ id: key + at.toString(36), text: '', at: this.b.TS, [field]: at }); return ''; } catch (e) { return writeFail(e); }
    }
  },
  // 이벤트 켜기(분) / 끄기(0). id 없으면 전부 끄기
  // 콘솔 규칙이 예전 것이라 새 이벤트(번개, 무지개)가 막히면 live/msg 안(ev)에 담아서 보냄
  async setEvent(id, minutes) {
    if (!this.admin) return '관리자만 켤 수 있어요';
    const end = Math.round(this.now() + minutes * 60000);
    const viaMsg = async ev => {
      const m = LIVE.raw && LIVE.raw.msg && LIVE.raw.msg.id ? { ...LIVE.raw.msg } : { id: 'ev' + Date.now().toString(36), text: '', at: this.b.TS };
      delete m.ev;
      await this.b.set('live/msg', Object.keys(ev).length ? { ...m, ev } : m);
    };
    try {
      if (!id) { await this.b.remove('live/events'); if (Object.keys(this.msgEv()).length) await viaMsg({}); }
      else if (minutes > 0) await this.b.set('live/events/' + id, end);
      else {
        let err = null;
        try { await this.b.remove('live/events/' + id); } catch (e) { err = e; }
        const ev = this.msgEv();
        if (id in ev) { delete ev[id]; await viaMsg(ev); } else if (err) throw err;
      }
      return '';
    } catch (e) {
      if (!id || !(minutes > 0)) return writeFail(e);
      try { const ev = this.msgEv(); ev[id] = end; await viaMsg(ev); return ''; } catch (e2) { return writeFail(e2); }
    }
  },
  presence() {
    const p = 'presence/' + this.user.uid;
    this.b.set(p, { n: this.user.name, t: this.b.TS }).catch(() => {});
    this.b.onDisc(p, null);
  },
  // ---------- 계정 저장 ----------
  async syncSave() {
    const uid = this.user.uid, cloud = (await this.b.get('users/' + uid)) || {};
    await this.b.set(`users/${uid}/session`, DEVICE);
    this.offs.push(this.b.on(`users/${uid}/session`, v => { if (v && v !== DEVICE && this.user && this.user.uid === uid) { this.kicked = true; this.synced = false; this.changed(); if (typeof TR !== 'undefined') TR.stop(); if (typeof SV !== 'undefined') SV.leave(); } }));
    const local = S, acct = readAcct();
    // 계정 저장이 없음: 손님 진행이면 계정으로 올리고, 다른 계정 진행이면 새로 시작
    if (!cloud.save) return this.useSave(acct && acct.uid !== uid ? freshSave() : local, 0);
    const remote = parseSave(cloud.save), rat = Number(cloud.at) || 0;
    // 같은 계정: 그 뒤로 다른 기기가 안 썼으면 이 기기 것을 이어 씀, 썼으면 계정 저장
    if (acct && acct.uid === uid) return this.useSave(acct.at === rat ? local : remote, rat);
    // 다른 계정의 진행은 절대 가져오지 않음
    if (acct || isEmptySave(local) || sameSave(local, remote)) return this.useSave(remote, rat);
    this.choice = { local, remote, at: rat }; this.changed();
    if (typeof openPanel === 'function' && panel !== 'savepick') openPanel('savepick');
  },
  useSave(s, base = 0) {
    if (s !== S) { S = s; if (typeof resetRuntime === 'function') { resetRuntime(); panelSig = ''; } }
    this.choice = null; this.synced = true;
    if (typeof userGifts === 'function') try { userGifts(); } catch { /* 선물 실패해도 저장은 계속 */ }
    writeAcct(this.user.uid, base);
    writeSave(); this.flush();
    if (typeof TR !== 'undefined') TR.start();
    if (typeof SV !== 'undefined') SV.resume();
    this.changed();
  },
  pick(which) { if (this.choice) this.useSave(this.choice[which], this.choice.at || 0); },
  // 다른 기기에 밀려난 뒤 "이 기기에서 계속"
  async retake() { if (!this.user) return; this.kicked = false; for (const off of this.offs) off(); this.offs = []; this.changed(); await this.syncSave(); },
  // writeSave가 부를 때마다 3초에 한 번 올림. 거래 중 저장은 바로 올림.
  saveT: 0,
  mark(now) {
    if (!this.synced || this.kicked || !this.user) return;
    if (now) { this.flush(); return; }
    if (!this.saveT) this.saveT = setTimeout(() => this.flush(), 3000);
  },
  flush() {
    clearTimeout(this.saveT); this.saveT = 0;
    if (!this.synced || this.kicked || !this.user || !this.b) return;
    const uid = this.user.uid, at = S.at || Date.now();
    // 올라간 뒤 "이 기기 저장 = 계정 저장(at)"으로 표시
    this.b.update('users/' + uid, { save: JSON.stringify(S), at }).then(() => { if (this.user && this.user.uid === uid && this.synced) writeAcct(uid, at); }, () => {});
  },
};
// 서버가 쓰기를 거부했을 때 원인이 보이게
const writeFail = e => (/permission/i.test(String(e && (e.code || e.message))) ? '서버가 거부했어요. firebase/database.rules.json을 콘솔 규칙에 다시 붙여 넣어 주세요' : '보내지 못했어요. 인터넷 연결을 확인해 주세요');
const isEmptySave = s => !s.steals && !s.inv.length && !s.pen.length && s.coins < 1000 && !Object.keys(s.blocks).length && !s.fuse;
const sameSave = (a, b) => { const k = s => JSON.stringify({ ...s, at: 0, sound: 0 }); return k(a) === k(b); };
const saveSummary = s => ({ coins: s.coins, items: s.inv.length + s.pen.length, steals: s.steals, at: s.at });
