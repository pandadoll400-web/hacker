'use strict';
const $ = id => document.getElementById(id);
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function btn(text, fn, off, cls = '') { const b = el('button', cls, text); b.type = 'button'; b.disabled = !!off; b.onclick = fn; return b; }

// ---------- 소리 ----------
let audio = null;
const SFX = {   // [시작 주파수, 끝 주파수, 길이, 파형, 지연]
  grab: [[420, 760, 0.1, 'square', 0]], drop: [[420, 220, 0.12, 'triangle', 0]], alert: [[880, 880, 0.07, 'square', 0.02], [1180, 1180, 0.12, 'square', 0.11]],
  caught: [[300, 70, 0.35, 'sawtooth', 0]], win: [[523, 523, 0.09, 'triangle', 0], [659, 659, 0.09, 'triangle', 0.08], [784, 784, 0.1, 'triangle', 0.16], [1046, 1046, 0.22, 'triangle', 0.24]],
  buy: [[660, 990, 0.1, 'triangle', 0], [990, 1480, 0.16, 'triangle', 0.09]], abuse: [[90, 900, 0.35, 'sawtooth', 0], [1200, 140, 0.4, 'square', 0.2]], click: [[700, 520, 0.05, 'triangle', 0]], sell: [[1180, 1180, 0.06, 'square', 0], [1570, 1570, 0.16, 'square', 0.06]], trait: [[620, 1240, 0.14, 'triangle', 0], [1240, 1860, 0.2, 'triangle', 0.1]], msg: [[240, 180, 0.1, 'square', 0], [1500, 1400, 0.25, 'triangle', 0.02], [240, 180, 0.1, 'square', 0.28], [1500, 1400, 0.3, 'triangle', 0.3]], bad: [[180, 140, 0.16, 'square', 0]],
};
function sfx(name) {
  if (!S.sound || !audio || audio.state !== 'running') return;
  for (const [f0, f1, len, type, wait] of SFX[name]) {
    const t = audio.currentTime + wait, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(type === 'triangle' ? 0.13 : 0.045, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + 0.02);
  }
}
// 브라우저 규칙상 첫 입력 뒤에만 소리를 켤 수 있음
function wakeAudio() {
  try { audio = audio || new AudioContext(); if (audio.state === 'suspended') audio.resume(); } catch { audio = null; }
}
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => setTimeout(wakeAudio));

// ---------- 메시지 ----------
let toastT, annT;
function toast(msg) { const n = $('toast'); n.textContent = msg; n.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove('show'), 2200); }
function announce(msg) { const n = $('announce'); n.textContent = msg; n.classList.add('show'); clearTimeout(annT); annT = setTimeout(() => n.classList.remove('show'), 2400); }
// 아래 작은 알림 줄 (최대 4줄, 4.5초)
function feed(text) {
  const box = $('feed'), p = el('p', '', text);
  box.append(p);
  while (box.children.length > 4) box.firstElementChild.remove();
  setTimeout(() => { p.classList.add('out'); setTimeout(() => p.remove(), 400); }, 4500);
}
// 서버 전체 메시지: 대장장이 머리 + " : 내용". 바로 뜨고 2초 뒤 사라짐. 여러 개면 아래로 쌓임
const msgLog = [];                                   // 보여 준 메시지 기록 (테스트용)
// 전체 메시지를 말하는 캐릭터 (관리자 패널 메시지 칸 밑에서 고름)
const SPEAKERS = { smith: { name: '대장장이', icon: 'smith' }, cyber: { name: '사이버', icon: 'cyber' }, lumber: { name: '나무꾼', icon: 'lumberface' } };
let liveWho = 'smith';
try { const w = localStorage.getItem('abuse_livewho'); if (Object.hasOwn(SPEAKERS, w || '')) liveWho = w; } catch { /* 저장소 막힘 */ }
function serverMessage(text, who, sec = 0, warn = false) {
  text = String(text);
  msgLog.push(text);
  const sp = SPEAKERS[Object.hasOwn(SPEAKERS, who || '') ? who : 'smith'], box = $('smsg'), row = el('div', 'sm-row' + (warn ? ' warn' : '')), img = el('img');
  img.src = iconURL(sp.icon); img.alt = sp.name;
  row.append(img, el('p', '', ': ' + text));
  box.append(row);
  while (box.children.length > 4) box.firstElementChild.remove();
  box.className = 'show'; $('app').classList.add('talking');
  sfx('msg');
  setTimeout(() => {
    row.classList.add('out');
    setTimeout(() => { row.remove(); if (!box.children.length) { box.className = ''; $('app').classList.remove('talking'); } }, 300);
  }, (sec || BALANCE.msgSeconds) * 1000);
}
// 물건이 인벤토리 버튼으로 날아가는 연출
function flyToInv(it) {
  const target = document.querySelector('[data-panel=inv]');
  const done = () => { target.classList.remove('pop'); void target.offsetWidth; target.classList.add('pop'); };
  if (calmMotion || !cv.animate) { done(); return; }
  const img = el('img', 'fly'), app = $('app').getBoundingClientRect(), b = target.getBoundingClientRect();
  let x = (R.player.x - (view.camX || 0)) * view.scale, y = (R.player.y - 70 - view.camY) * view.scale;
  if (on('flip')) { x = app.width - x; y = app.height - y; }
  img.src = spriteURL(it.id, it.gold ? 'gold' : it.traits && it.traits.includes('eclipse') ? 'ecl' : 'main'); img.alt = '';
  $('app').append(img);
  const x1 = b.left - app.left + b.width / 2 - 32, y1 = b.top - app.top + b.height / 2 - 32, at = (px, py, s) => `translate(${px}px,${py}px) scale(${s})`;
  img.style.left = img.style.top = '0';
  const a = img.animate([{ transform: at(x - 32, y - 32, 1) }, { transform: at((x + x1) / 2 - 10, Math.min(y, y1) - 60, 1.4), offset: 0.45 }, { transform: at(x1, y1, 0.35) }], { duration: 700, easing: 'ease-in-out' });
  a.onfinish = a.oncancel = () => { img.remove(); done(); };
}

// 퓨즈 결과: 기계에서 튀어나와 화면 앞에 크게 보였다가 인벤토리로 들어감 (물건은 이미 지급, 저장된 상태)
function reveal({ it, first, bonus }, from = FUSE, title = '퓨즈 성공!') {
  const box = $('reveal'), img = el('img', 'r-img'), info = el('div', 'r-info'), target = document.querySelector('[data-panel=inv]'), timers = [];
  img.src = spriteURL(it.id, it.gold ? 'gold' : it.traits && it.traits.includes('eclipse') ? 'ecl' : 'main', 256); img.alt = '';
  box.style.setProperty('--r', it.gold ? '#ffd23f' : rarOf(it).color);
  info.append(el('span', '', first ? '새로운 캐릭터!' : title), el('b', '', itemName(it)), nameTag(defOf(it)), el('small', '', `초당 ${fmt(itemIncome(it))} 코인`));
  if (bonus) { const b = el('div', 'r-bonus'); b.append(pic(bonus), el('span', '', `덤! ${itemName(bonus)}`)); info.append(b); }
  box.replaceChildren(el('i', 'r-rays'), img, info);
  box.className = ''; box.hidden = false;
  sfx('abuse'); timers.push(setTimeout(() => sfx('win'), 420));
  let closed = false, leaving = false;
  const close = () => {
    if (closed) return;
    closed = true; timers.forEach(clearTimeout);
    box.hidden = true; box.onclick = null; box.replaceChildren();
    target.classList.remove('pop'); void target.offsetWidth; target.classList.add('pop');
    sfx('sell'); cv.focus();
  };
  if (calmMotion || !img.animate) { box.onclick = close; timers.push(setTimeout(close, 2000)); return; }
  const a = $('app').getBoundingClientRect(), b = target.getBoundingClientRect(), cx = a.width / 2, cy = a.height * 0.4;
  let x0 = (from.x - (view.camX || 0)) * view.scale, y0 = (from.y - 60 - view.camY) * view.scale;
  if (on('flip')) { x0 = a.width - x0; y0 = a.height - y0; }
  if (y0 < -100 || y0 > a.height + 100) { x0 = cx; y0 = a.height; }
  const at = (x, y, s, turn = 0) => `translate(${x - cx}px,${y - cy}px) scale(${s}) rotate(${turn}deg)`;
  img.animate([{ transform: at(x0, y0, 0.15, -200) }, { transform: at(cx, cy - 26, 1.22, 8), offset: 0.7 }, { transform: at(cx, cy, 1) }], { duration: 750, easing: 'cubic-bezier(.2,.8,.3,1)' });
  const leave = () => {
    if (leaving) return;
    leaving = true; box.classList.add('out');
    const out = img.animate([{ transform: at(cx, cy, 1) }, { transform: at(cx, cy - 40, 1.12), offset: 0.25 }, { transform: at(b.left - a.left + b.width / 2, b.top - a.top + b.height / 2, 0.16, 360) }], { duration: 800, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' });
    out.onfinish = out.oncancel = close;
    timers.push(setTimeout(close, 1200));
  };
  timers.push(setTimeout(leave, 2400));
  box.onclick = leave;                               // 누르면 바로 인벤토리로
}

// ---------- 패널 ----------
let panel = null, panelSig = '', sortBy = 'rarity', selecting = false, codeMsg = null;
const picked = new Set();
let fusePick = [];
let traitPick = { l: null, r: null }, traitSel = null;   // 트레이트 머신: 왼쪽/오른쪽에 넣은 보관함 번호, 지금 고르는 칸                                   // 퓨즈 머신에 올려 둔 보관함 번호
let bulkGot = [];                                    // 한 번에 까기 결과 [{it, first}]
const GIFT = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9C9 9 7 2 11 2s5 4 5 7c0-3 1-7 5-7s2 7-5 7z" fill="#ff5fae" stroke="#4a1404" stroke-width="2" stroke-linejoin="round"/><rect x="3" y="9" width="26" height="7" rx="2" fill="#fff0c0" stroke="#4a1404" stroke-width="2"/><rect x="5" y="16" width="22" height="13" rx="2" fill="#ffd05a" stroke="#4a1404" stroke-width="2"/><path d="M13 9h6v20h-6z" fill="#ff5fae" stroke="#4a1404" stroke-width="1.800"/></svg>';
const TITLES = { live: '관리자 패널', spawnpick: '라이브 스폰 (관리자)', fusepick: '퓨즈에 추가 (관리자)', login: '계정', savepick: '저장 고르기', shop: '상점', inv: '인벤토리', trade: '거래', code: '코드 입력', speed: '스피드 상점', axe: '도끼 상점', tbfuse: '트리버스터 숲 퓨즈', spin: '이클립스 룰렛', eggtower: '알 제작 타워', incub: '펫 부화기', trait: '트레이트 머신', enchant: '인첸트 머신', emote: '이모트', traitpick: '트레이트 특성 추가', fuse: '로얄 퓨즈', bulk: '럭키블럭 결과', admin: '어드민 명령', dex: '버그 도감', set: '설정', bmarket: '크리스마스 블랙마켓', truck: '한정 트럭', server: '공개 서버' };
function openPanel(name) {
  panel = panel === name ? null : name;
  panelSig = ''; selecting = false; picked.clear(); fusePick = []; codeMsg = null; traitPick = { l: null, r: null }; traitSel = null;
  sfx('click');
  refreshPanel();
  $('p-body').scrollTop = 0;
  if (!panel) cv.focus();
  else if (panel === 'code' && $('code')) $('code').focus();
}
function openBuilding(name) { if (panel !== name) openPanel(name); }
// 내용이 달라질 때만 패널을 다시 그림
function signature() {
  if (panel === 'server') return JSON.stringify([NET.state, NET.user && NET.user.uid, SV.sid, SV.busy, SV.msg, SV.servers().map(s => s.id + s.n), SV.members().map(m => m.uid), !!S.weapon]);
  if (panel === 'bmarket') return JSON.stringify([LUCKY_BLOCKS.bmarket.packs.map(k => S.coins >= k.cost), S.coins >= BM_SPEED.cost, blocksOf('bmarket'), bmSpeedOn()]);
  if (panel === 'truck') return JSON.stringify([truckOn(), truckStock() > 0, TRUCK.recipe.map(id => S.inv.filter(o => o.id === id).length), S.inv.length >= BALANCE.invSlots]);
  if (panel === 'trait') return JSON.stringify([traitOpen(), LIVE.traitAdd, S.inv, traitPick, traitSel, S.trait && S.trait.end, traitLeft() <= 0, eventOn('traitluck'), LIVE.traitAdd]);
  if (panel === 'traitpick') return JSON.stringify([NET.admin, LIVE.traitAdd]);
  if (panel === 'axe') return JSON.stringify([S.axeLv, axeCost() !== null && S.coins >= axeCost(), LUCKY_BLOCKS.eclipse.packs.map(k => S.coins >= k.cost), blocksOf('eclipse'), eventOn('eclipse'), cane2xOn(), S.coins >= CANE2X_COST]);
  if (panel === 'enchant') return JSON.stringify([enchantOpenNow(), Object.keys(ENCHANT).map(k => [enchantStock(k), S.coins >= ENCHANT[k].cost]), !!S.fuse, S.fuse && fuseLeft() <= 0, S.inv.length, !!NET.admin]);
  if (panel === 'emote') return JSON.stringify(S.emotes);
  if (panel === 'spin') return JSON.stringify([S.spins, spinning]);
  if (panel === 'eggtower') return JSON.stringify([S.shards, S.eggs, eventOn('limegg')]);
  if (panel === 'incub') return JSON.stringify([S.eggs, S.hatchEgg, !!S.hatch, S.hatch && hatchLeft() <= 0, S.pets, S.pet]);
  if (panel === 'speed') return [S.speedLv, on('speed'), ...[1, 5, 10].map(n => { const c = speedPackCost(n); return c !== null && S.coins >= c; })].join();
  if (panel === 'tbfuse') return JSON.stringify([S.inv, fusePick, S.tbfuse && S.tbfuse.id, !!S.tbfuse && tbFuseLeft() <= 0, tbFuseOpen(), eventOn('tbfluck')]);
  if (panel === 'fuse') return JSON.stringify([fuseKind(), S.inv, fusePick, S.fuse && S.fuse.id, !!S.fuse && fuseLeft() <= 0, eventOn('fuseluck')]);
  if (panel === 'admin') return S.ap + COMMANDS.map(c => [S.steals >= c.unlock, S.ap >= c.cost, on(c.id)].join()).join();
  if (panel === 'inv') return JSON.stringify([S.pen, S.inv, sortBy, selecting, [...picked], S.blocks, S.weapons, S.weapon, S.pets, S.pet, S.canes, S.shards, S.eggs]);
  if (panel === 'shop') return JSON.stringify([S.blocks, S.canes, S.skins, S.penSkin, S.weapons, S.coins >= WEAPON_BUNDLE_COST, S.coins >= CLOVER_COST, S.clover, S.emotes, S.summons, LUCKY_BLOCKS.xmas.packs.map(k => S.coins >= k.cost), Object.values(SUMMONS).map(k => S.coins >= k.cost)]);
  if (panel === 'bulk') return JSON.stringify([S.pen.length, S.inv.length, penIsBest(), bulkGot.length]);
  if (panel === 'dex') return JSON.stringify([S.dex, on('luck')]);
  if (panel === 'code') return JSON.stringify(codeMsg);
  if (panel === 'set') return JSON.stringify([S.sound, NET.state, NET.user, NET.synced, NET.kicked, NET.admin, NET.hasAdmin]);
  if (panel === 'live') return JSON.stringify([svcArm, NET.admin, NET.online, liveSent, !!R.snap, zoneOpened(), zone9Opened(), zoneArm, LIVE_IDS.map(id => [eventOn(id), LIVE.events[id] > NET.now()]), truckOn(), bmReleased(), adminTab, LIVE.poll && [LIVE.poll.id, pollCount('w'), pollCount('l')], LIVE.fuseAdd, (LIVE.raw && LIVE.raw.codes) || {}, tbOpen(), adminWhere, liveWho, tbFuseShown(), tbFuseOpen(), eventOn('tbspeed'), eventOn('concert')]);
  if (panel === 'login') return JSON.stringify([NET.state, NET.busy, NET.user, loginMsg]);
  if (panel === 'spawnpick') return String(NET.admin);
  if (panel === 'fusepick') return JSON.stringify([NET.admin, LIVE.fuseAdd]);
  if (panel === 'savepick') return String(!!NET.choice);
  if (panel === 'trade') return JSON.stringify([NET.state, NET.user, NET.conn, NET.synced, NET.kicked, NET.choice && 1, TR.ver, S.inv, S.blocks, S.trade, Math.ceil(TR.confirmLeft() / 1000), Math.ceil(TR.awayLeft() / 1000), TR.out && Math.ceil((TR.out.t + TRADE_REQ_MS - NET.now()) / 1000), tradeAll]);
  return panel;
}
function refreshPanel() {
  const p = $('panel');
  p.hidden = !panel;
  for (const b of document.querySelectorAll('#nav button,#tools button')) b.classList.toggle('sel', b.dataset.panel === panel);
  if (!panel) { SV.watch(false); return; }
  SV.watch(panel === 'server' && !!NET.user);
  const sig = panel + signature();
  if (sig === panelSig) return;
  panelSig = sig;
  p.className = panel;
  const keep = {}, focusId = document.activeElement && document.activeElement.id;
  for (const id of ['cmd', 'code', 'tnick', 'lname', 'lpw', 'lmsg', 'lpoll', 'lcode', 'lcoin', 'lap']) if ($(id)) keep[id] = $(id).value;
  const body = $('p-body'), scroll = body.scrollTop;
  if (panel === 'code') $('p-title').innerHTML = GIFT + '<span>코드 입력</span>'; else $('p-title').textContent = panel === 'admin' ? `${TITLES.admin} · ${fmt(S.ap)} AP` : panel === 'fuse' ? fuseName() : TITLES[panel];
  body.replaceChildren(...BUILD[panel]());
  body.scrollTop = scroll;
  for (const id in keep) if ($(id)) { $(id).value = keep[id]; if (focusId === id) $(id).focus(); }
}
function row(title, desc, ...buttons) { const r = el('div', 'row'), d = el('div', '', title); d.append(el('small', '', desc)); r.append(d, ...buttons); return r; }
function pic(it, kind) { const i = el('img'); i.src = spriteURL(it.id, kind || (it.gold ? 'gold' : it.traits && it.traits.includes('eclipse') ? 'ecl' : 'main')); i.alt = ''; i.draggable = false; return i; }
function badges(it) {
  const s = el('span', 'traits');
  for (const k of traitsOf(it)) { const i = el('img'); i.src = iconURL('t_' + k); i.alt = TRAITS[k].name; i.title = `${TRAITS[k].name}: 수익 ${TRAITS[k].mul}배`; s.append(i); }
  return s;
}
function card(it, lines, o = {}) {
  const c = el(o.button ? 'button' : 'div', 'card' + (o.on ? ' pickd' : '') + (o.peek ? ' peek' : '')), r = rarOf(it);
  if (!o.peek) c.style.setProperty('--r', o.hide ? '#4a4272' : it.gold ? '#ffd23f' : r.color);
  if (!o.hide) c.dataset.rar = defOf(it).rarity;
  c.append(pic(it, o.hide ? 'dark' : null));
  const tag = el('span', 'tag', (KIND_TAG[defOf(it).kind] || '') + r.name); tag.style.setProperty('--r', r.color);
  c.append(tag, el('b', '', o.hide ? '???' : itemName(it)), ...lines.map(x => el('small', '', x)));
  if (!o.hide && traitsOf(it).length) c.append(badges(it));
  if (o.acts) { const a = el('div', 'acts'); a.append(...o.acts); c.append(a); }
  if (o.button) { c.type = 'button'; c.onclick = o.button; }
  return c;
}
const pct = v => Math.round(v * 10) / 10 + '%';
function soon(svg, title, text, locked) {
  const d = el('div', 'soon' + (locked ? ' locked' : ''));
  d.append(svg.cloneNode(true), el('b', '', title), el('span', 'muted', text));
  return [d];
}
const nameTag = d => { const n = el('span', 'tag', RARITY[d.rarity].name); n.style.setProperty('--r', RARITY[d.rarity].color); return n; };
// 로얄 퓨즈 창: 재료 4칸
function fuseSlots(mats, acts) {
  const d = el('div', 'slots4');
  for (let k = 0; k < BALANCE.fuseSlots; k++) {
    const it = mats[k], b = btn('', () => acts && acts(k), !it || !acts, 'slot' + (it ? ' full' : ''));
    if (it) { b.style.setProperty('--r', it.gold ? '#ffd23f' : rarOf(it).color); b.append(pic(it)); b.title = b.ariaLabel = `${itemName(it)} 빼기`; } else { b.textContent = '+'; b.ariaLabel = '빈 재료 칸'; }
    d.append(b);
  }
  return d;
}
// 나올 수 있는 결과와 확률 (드문 것부터)
function oddsList(mats, luck, kind) {
  const odds = kind === undefined ? fuseOdds(mats, luck) : fuseOdds(mats, kind === 'tb' && !!luck, kind), box = el('div', 'odds');
  const ids = Object.keys(odds).sort((a, b) => odds[a] - odds[b]);
  for (const id of ids) {
    const d = ITEM_BY_ID[id], n = el('div', 'odd');
    n.style.setProperty('--r', RARITY[d.rarity].color);
    n.append(pic({ id }, 'main'), el('b', '', d.name), el('em', '', pct(odds[id])), nameTag(d));
    box.append(n);
  }
  return box;
}
// 결과표에서 이 캐릭터가 나올 확률
const chanceOf = (list, id) => { const e = list.find(q => q[0] === id); return e ? pct(e[1] / list.reduce((a, q) => a + q[1], 0) * 100) : '-'; };
function whereText(d) {
  const tbw = TB_FORESTS.filter(k => TB_AREAS[k].drops.some(e => e[0] === d.id)).map(k => `트리버스터 ${TB_AREAS[k].tree} ${pct(TB_AREAS[k].drops.find(e => e[0] === d.id)[1])}`);
  if (isVil(d.zone)) return `산타 마을 ${ZONES[d.zone].name}에서 훔치기 (${pct(spawnChance(d))}) · 관리자가 열었을 때 우리 위 포탈로`;
  if (d.zone >= 0) return `${d.zone + 1}. ${ZONES[d.zone].name}에서 훔치기 (${pct(spawnChance(d))})${tbw.length ? " · " + tbw.join(", ") : ""}`;   // 트리버스터 나무에서도 나오면 붙임
  if (d.kind === 'lucky') { const b = LUCKY_BLOCKS[blockOfItem(d.id)]; return b ? `${b.name}에서 (${chanceOf(b.drops, d.id)})` : '럭키블럭에서'; }
  if (d.kind === 'trio') return '트리오 머신에서 (머신은 사라졌어요)';
  if (d.kind === 'shop') return `상점에서 ${fmt(CLOVER_COST)}로 소환`;
  if (d.kind === 'event') return '루돌프 레이스 이벤트에서 잡기';
  if (d.kind === 'truck') return '한정 트럭에서 (초코칩 쿠키 대장 + 홀리 고스트)';
  if (d.kind === 'mini') return '트리 채우기 미니게임 (빛나는 재료 20개)';
  if (d.kind === 'tbf') return `트리버스터 숲 퓨즈를 통해 (${tbfLine(d)})`;
  if (d.kind === 'holy') return `홀리 퓨즈를 통해 (${d.rarity === 'secret' ? [['secret', '비밀 재료'], ['secret4', '비밀 4개']].filter(([k]) => chanceOf(HOLY_TABLE[k], d.id) !== '-').map(([k, n]) => `${n} ${chanceOf(HOLY_TABLE[k], d.id)}`).join(' · ') : `${RARITY[d.rarity].name} 재료 ${chanceOf(HOLY_TABLE[d.rarity], d.id)}`})`;
  if (d.kind === 'royal') return `로얄 퓨즈를 통해 (${[['secret', '비밀 재료'], ['secret4', '비밀 4개']].filter(([k]) => chanceOf(FUSE_TABLE[k], d.id) !== '-').map(([k, n]) => `${n} ${chanceOf(FUSE_TABLE[k], d.id)}`).join(' · ')})`;
  return `로얄 퓨즈를 통해 (${RARITY[d.rarity].name} 재료 ${chanceOf(FUSE_TABLE[d.rarity], d.id)})`;
}
// 숲 퓨즈 결과가 나오는 재료와 확률 (짧게 = 도감 카드)
const tbfLine = (d, short) => (d.rarity === 'secret' ? [['secret', short ? '비밀' : '비밀 재료'], ['secret4', short ? '비밀4' : '비밀 4개']].filter(([k]) => chanceOf(TBF_TABLE[k], d.id) !== '-').map(([k, n]) => `${n} ${chanceOf(TBF_TABLE[k], d.id)}`).join(' · ') : `${RARITY[d.rarity].name} 재료 ${chanceOf(TBF_TABLE[d.rarity], d.id)}`);
let whereT;
function showWhere(cardEl, d) {
  document.querySelectorAll('#p-body .where').forEach(n => n.remove());
  clearTimeout(whereT);
  const tip = el('span', 'where', whereText(d)); tip.setAttribute('role', 'status');
  cardEl.append(tip); sfx('click');
  // 창 밖으로 나가지 않게 옆으로 밀기
  const b = $('p-body').getBoundingClientRect(), t = tip.getBoundingClientRect(), dx = Math.max(0, b.left + 6 - t.left) - Math.max(0, t.right - (b.right - 6));
  if (dx) tip.style.marginLeft = dx + 'px';
  whereT = setTimeout(() => tip.remove(), 2500);
}
// 인벤토리 맨 위: 가진 럭키블럭과 "럭블 까기"
// 무기 (상점 무기고에서 산 3개): 하나를 장착하면 손에 듦, 다시 누르면 해제
function weaponRows() {
  if (!S.weapons) return [];
  const g = el('div', 'wp-row');
  for (const [id, w] of Object.entries(WEAPONS)) {
    const b = btn('', () => { equipWeapon(id); sfx('click'); panelSig = ''; refreshPanel(); }, false, 'wp' + (S.weapon === id ? ' eq' : ''));
    const im = el('img'); im.src = weaponURL(id); im.alt = ''; b.append(im, el('small', '', w.name), el('em', '', S.weapon === id ? '장착 중' : '장착'));
    b.setAttribute('aria-pressed', String(S.weapon === id)); g.append(b);
  }
  return [el('h3', '', `무기${S.weapon ? ' · ' + WEAPONS[S.weapon].name + ' 장착 중' : ''}`), g];
}
// 업데이트 5: 펫 장착(1마리) + 캔디 케인 / 알 조각 / 알 개수
function winterRows() {
  const out = [], owned = Object.keys(PETS).filter(id => (S.pets || {})[id]);
  if (S.canes || S.shards || totalEggs()) {
    const g = el('div', 'win-have');
    for (const [ic, n, name] of [['cane', S.canes, '캔디 케인'], ['shard', S.shards, '알 조각'], ...Object.entries(EGGS).map(([id, e]) => ['egg_' + id, eggsOf(id), e.name])]) { if (!n) continue; const d = el('span', ''), im = el('img'); im.src = iconURL(ic); im.alt = ''; d.append(im, el('b', '', `${name} ${n}`)); g.append(d); }
    out.push(g);
  }
  if (!owned.length) return out;
  const g = el('div', 'wp-row');
  for (const id of owned) {
    const b = btn('', () => { equipPet(id); sfx('click'); panelSig = ''; refreshPanel(); }, false, 'wp' + (S.pet === id ? ' eq' : ''));
    const im = el('img'); im.src = iconURL('pet_' + id); im.alt = '';
    b.append(im, el('small', '', `${PETS[id].name}${S.pets[id] > 1 ? ' x' + S.pets[id] : ''}`), el('em', '', S.pet === id ? '장착 중' : '장착'));
    b.title = PETS[id].desc; b.setAttribute('aria-pressed', String(S.pet === id)); g.append(b);
  }
  out.push(el('h3', '', `펫${S.pet ? ' · ' + PETS[S.pet].name + ' 장착 중 (' + PETS[S.pet].desc + ')' : ''}`), g);
  return out;
}
let spinning = false, wheelAngle = 0, wheelWin = '';
// 우리 스킨 미리보기 (울타리 한 줄)
const skinURLs = {};
const skinPreview = id => skinURLs[id] || (skinURLs[id] = layer(280, 40, c => { c.scale(0.5, 0.5); c.translate(-(PEN.x - 14), -(PEN.y - 34)); drawFence(c, mkPen(c), PEN.y - 10, true, id); if (id === 'lights') drawFenceBulbs(c, PEN.y - 10, 0); }).toDataURL());
function blockRows() {
  return Object.entries(LUCKY_BLOCKS).filter(([id]) => blocksOf(id) > 0).map(([id, b]) => {
    const row = el('div', 'lb-row'), img = el('img'), full = S.inv.length >= BALANCE.invSlots;
    img.src = iconURL(b.icon); img.alt = '';
    const info = el('div', '', `${b.name} x${blocksOf(id)}`);
    info.append(el('small', '', full ? '보관함이 꽉 찼어요' : '들고 화면을 누르면 까져요'));
    const acts = el('span', 'lb-acts');
    acts.append(btn('럭블 까기', () => { if (holdBlock(id)) { openPanel('inv'); sfx('grab'); } else toast(R.player.carry ? '들고 있는 물건을 먼저 내려놓으세요' : '지금은 깔 수 없어요'); }, full, 'go'));
    if (blocksOf(id) >= 2) {
      if (blocksOf(id) > 10) acts.append(btn('10개 까기', () => openMany(id, 10), full, 'go'));
      acts.append(btn('전부 까기', () => openMany(id, blocksOf(id)), full, 'go'));
    }
    row.append(img, info, acts);
    return row;
  });
}
// 럭키블럭 여러 개를 연출 없이 한 번에 까고 결과 패널을 보여 줌
function openMany(id, n) {
  const want = Math.min(n, blocksOf(id)), got = openBlocks(id, n);
  if (!got) { toast(R.player.block || R.opening ? '까는 중인 블럭을 먼저 까 주세요' : S.inv.length >= BALANCE.invSlots ? '보관함이 꽉 찼어요' : '지금은 깔 수 없어요'); sfx('bad'); return; }
  if (got.length < want) toast(`보관함 자리가 없어 ${got.length}개만 깠어요`);
  bulkGot = got;
  sfx(got.some(g => defOf(g.it).rarity === 'secret') ? 'abuse' : 'win');
  const t = document.querySelector('[data-panel=inv]'); if (t) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); }
  panel = null; openPanel('bulk');
}
function bestPenUI() {
  if (bestPen()) { toast(`최고 캐릭터를 우리에 넣었어요! 초당 ${fmt(totalIncome())} 코인`); sfx('grab'); } else toast('이미 가장 좋은 캐릭터가 우리에 있어요');
  refreshPanel();
}
// ---------- 관리자 이벤트 탭 ----------
let liveSent = '';
const LIVE_NAMES = { tbspeed: '나무 캐기 40% 단축 (트리버스터)', concert: '콘서트 (트리버스터)', traitluck: '특성 확률 UP (트레이트 머신)', fuseluck: '퓨즈 확률 UP', fire: '불 레이저 (불 특성)', ufo: 'UFO 습격 (외계인 특성)', luck2: '서버 행운 2배', storm: '번개 폭풍 (번개 특성 x3)', rainbow: '무지개 유성 (무지개 특성 x4)', blizzard: '눈보라 (얼음 특성 x4)', blackhole: '블랙홀 (블랙홀 특성 x4)', triobeam: '트리오 빔 (트리오 특성 x3)', luck4: '서버 행운 4배 (크리스마스)', luck8: '서버 행운 8배 (크리스마스)', luck12: '서버 행운 12배 (크리스마스)', xtree: '트리 채우기 미니게임', tbfluck: '숲 퓨즈 확률 UP (트리버스터)', santa: '산타 썰매 (크리스마스 특성 x3 + 선물)', snowball: '눈싸움 (눈싸움 특성 x2)' };
// 신규 지형 [생성!]: 한 번 누르면 확인, 한 번 더 누르면 영구 생성
let zoneArm = false;
function zoneRows() {
  const eight = !(zoneOpened() || LIVE.zone), nine = !eight && !(zone9Opened() || LIVE.zone9);
  if (!eight && !nine && (zone10Opened() || LIVE.zone10)) return [];
  const ten = !eight && !nine, Z = eight ? NEW_ZONE : nine ? NEW_ZONE2 : NEW_ZONE3, d = el('div', 'lv-zone');
  d.append(btn(zoneArm ? '정말 생성? 되돌릴 수 없어요 (한 번 더 누르기)' : eight ? '생성!' : `${Z.name} 생성!`, async () => {
    if (!zoneArm) { zoneArm = true; panelSig = ''; refreshPanel(); return; }
    zoneArm = false;
    const e = await NET.createZone(eight ? 8 : ten ? 10 : 9);
    toast(e || `${Z.name} 생성! 모든 플레이어에게 영구로 생겼어요`); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel();
  }, false, zoneArm ? 'sell wide' : 'snap2 wide'), el('small', '', `${Z.name} · 스피드 ${Z.owner.req} · 캐릭터 10종 (비밀 3${eight ? '' : ten ? ', 최대 500K' : ', 최대 250K'}). 누르면 모두에게 영구로 생기고 지울 수 없어요`));
  d.prepend(el('b', 'lv-sub', '신규 지형 스폰'));
  return [d];
}
// 트리오 머신 관리자 칸: 트리오 피닉스 / 녹차 트리오 5분 한정 열기
// 산타 마을 열기(30일) / 닫기
function villageRows() {
  const open = villageOpen(), d = el('div', 'lv-trio');
  d.append(btn(open ? '산타 마을 닫기' : '산타 마을 열기 (모두에게)', async () => { const e = await NET.setEvent('village', open ? 0 : 43200); toast(e || (open ? '산타 마을을 닫았어요' : '산타 마을 열림! 모두의 우리 위에 포탈이 생겼어요')); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); }, false, open ? 'on wide' : 'go wide holy-btn'), el('small', '', open ? '열려 있어요. 닫으면 포탈이 사라지고 마을에 있던 사람은 기지로 돌아와요 (훔친 캐릭터는 남아요)' : '우리 위에 포탈이 생기고 산타 마을(캐릭터 10종, 비밀 3)에서 훔칠 수 있어요'));
  d.prepend(el('b', 'lv-sub', '신규 장소 스폰 · 산타 마을'));
  return [d];
}
let holyArm = false;
// ---------- 업데이트 3 관리자 패널 ----------
let adminWhere = 'main';   // 관리자 패널 맨 위에서 고른 장소: main(일반 게임) | tb(트리버스터 콜라보 지형)
const ADMIN_TABS = [['events', '특성 럭', 'luck2'], ['snap', '스냅', 'smith'], ['spawn', '라이브 스폰', 'block'], ['blocks', '럭키블럭', 'santablock'], ['tb', '트리버스터 콜라보!', 'treebuster']];
// 트리버스터 콜라보 탭 아이콘 / 스냅3 나무꾼
Object.assign(ICON_ART, {
  tbspeed: p => { glow(p.c, 0, 0, 30, '#9cff7a', 0.5); p.move(-6, 4, () => axeIconArt(p, 1), -0.5, 0.9); p.poly([10, -26, 0, -2, 8, -2, 2, 24, 22, -6, 13, -6, 20, -26], '#ffe14a', 2.2); p.text('40%', 0, 26, 11, '#eaffd8'); },
  concert: p => { glow(p.c, 0, 0, 30, '#ffd23f', 0.5); p.move(0, 26, () => concertStageArt(p, 0), 0, 0.22); p.text('♪', -14, -10, 20, '#ff9ad0'); p.text('♫', 14, -16, 18, '#7ad8ff'); },
  // 나무꾼 얼굴 (전체 메시지용, 트리버스터 콜라보): 동그란 살구색 얼굴 + 갈색 카우보이 모자
  lumberface: p => {
    glow(p.c, 0, 2, 30, '#9cff7a', 0.3);
    p.circ(0, 6, 22, '#fbe0c4', 2.6);
    p.circ(-8, 6, 3.2, INK, 0); p.circ(8, 6, 3.2, INK, 0); p.smile(0, 15, 4); p.blush(0, 13, 14, 2);
    p.oval(0, -12, 34, 8, '#8a5226', 2.6);
    p.path(q => { q.moveTo(-19, -12); q.quadraticCurveTo(-18, -36, 0, -36); q.quadraticCurveTo(18, -36, 19, -12); q.closePath(); }, '#a8642c', 2.6, [-19, -36, 38, 24]);
    p.rect(-19, -19, 38, 6, '#5a3418', 1, 0);
    p.gloss(-8, -30, 5, 2);
  },
  // 사이버 캐릭터 (전체 메시지용): 네온 바이저 헬멧 + 안테나 + 보라 후드 + 회로 무늬
  cyber: p => {
    glow(p.c, 0, 0, 30, '#48ffd2', 0.4);
    p.path(q => { q.moveTo(-26, 30); q.quadraticCurveTo(-28, 4, -20, -6); q.lineTo(20, -6); q.quadraticCurveTo(28, 4, 26, 30); q.closePath(); }, '#5a2aa0', 2.6, [-28, -6, 56, 36]);
    p.line([-12, 14, -4, 14, -4, 24], '#48ffd2', 1.8); p.line([12, 12, 4, 12, 4, 26], '#ff4fa3', 1.8); p.circ(-4, 24, 1.8, '#48ffd2', 0); p.circ(4, 26, 1.8, '#ff4fa3', 0);
    for (const s of [-1, 1]) { p.line([s * 20, -20, s * 26, -34], '#9aa4c8', 2.4); p.circ(s * 26, -35, 3, s < 0 ? '#48ffd2' : '#ff4fa3', 1.4); }
    p.circ(0, -14, 21, '#2a3048', 2.6);
    p.rect(-17, -22, 34, 13, '#0a1220', 6, 2);
    glow(p.c, 0, -15, 16, '#48ffd2', 0.6);
    for (const x of [-9, -5, 5, 9]) p.rect(x - 1.6, -18.5, 3.2, 3.2, '#48ffd2', 0.6, 0);
    p.line([-6, -4, 6, -4], '#ff4fa3', 2);
    p.gloss(-10, -28, 5, 2);
  },
  t_santa: p => { glow(p.c, 0, 0, 30, '#ff4a5a', 0.5); p.path(q => { q.moveTo(-20, 8); q.quadraticCurveTo(-14, -20, 8, -26); q.quadraticCurveTo(24, -26, 26, -6); q.quadraticCurveTo(18, -14, 12, -10); q.quadraticCurveTo(14, -2, 18, 8); q.closePath(); }, '#e8283a', 2.4, [-20, -26, 46, 34]); p.rect(-24, 4, 48, 12, '#ffffff', 6, 2.4); p.circ(27, -4, 6, '#ffffff', 2.2); p.eyes(-2, -6, 6, 2.2); },
  traitluck: p => { glow(p.c, 0, 0, 32, '#ff7ad9', 0.45); p.move(-6, 26, () => traitMachineArt(p), 0, 0.2); p.move(14, 8, () => cloverArt(p, '#3fd46a'), 0.2, 0.55); p.text('UP', 14, 26, 11, '#fff6c0'); },
  treebuster: p => { p.move(0, 30, () => tbTreeArt(p, 1, 0, 0), 0, 0.3); p.move(14, 18, () => axeIconArt(p, 5), 0.4, 0.55); },
  lumberjack: p => { p.move(-4, 30, () => lumberjackArt(p, 0), 0, 0.5); p.move(14, 14, () => blueAxeArt(p), 0.5, 0.42); },
});
// 트레이트 머신 공개 (한 번만) + 트레이트 스킵
let traitArm = false;
function traitAdminRows() {
  const rel = traitReleased(), d = el('div', 'lv-trio');
  d.append(el('b', 'lv-sub', '트레이트 머신'), btn(rel ? '트레이트 머신 공개됨' : traitArm ? '정말 공개? 되돌릴 수 없어요 (한 번 더 누르기)' : '트레이트 머신 공개 (모두에게)', async () => {
    if (!traitArm) { traitArm = true; panelSig = ''; refreshPanel(); return; }
    traitArm = false;
    const e = await NET.releaseTrait();
    toast(e || '트레이트 머신 공개! 모든 플레이어 기지에 생겼어요'); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel();
  }, rel, traitArm ? 'sell wide' : 'go wide trait-btn'), el('small', '', rel ? '모두 트레이트 머신을 쓸 수 있어요' : '기지 가운데 실루엣이 진짜 트레이트 머신으로 바뀌어요. 되돌릴 수 없어요'),
  btn('트레이트 스킵 (돌리는 사람 모두)', async () => { const e = await NET.sendSkipFuse('trait'); toast(e || '트레이트 스킵! 돌리던 사람은 바로 받을 수 있어요'); sfx(e ? 'bad' : 'win'); }, !rel, 'go wide'), el('small', '', '누른 순간 트레이트 머신을 돌리던 접속자 모두 바로 받아요'));
  return [d];
}
// 트리버스터 콜라보 탭: 지형 생성(열기)/닫기 + 스냅3
// 트리버스터 탭: 지형 열기 / 이벤트 타일(누르면 켜짐, 다시 누르면 꺼짐) / 자동 시간표 / 룰렛 / 스냅 / 컷신
const TB_ADMIN_EVENTS = [['eclipse', 15, '이클립스 변이', 'x4 · 맵이 우주로'], ['wing', 10, '날개 특성', 'x2.5'], ['snowy', 10, '눈 특성', 'x2'], ['candy', 10, '캔디 케인', '1분에 15개'], ['eggs', 10, '알 조각', '나무에서 20%'], ['limegg', LIMEGG_MIN, '한정판 알', '이클립스 알 제작'], ['tbspeed', 10, '나무 캐기 단축', '40% 빨리'], ['concert', CONCERT_MIN, '콘서트', '일반 숲 무대']];
let tbFuseArm = false;
// 관리자 패널 크리스마스 칸: 8배 서버럭, 숲 퓨즈럭, 크리스마스 퓨즈 스킵
const XMAS_ADMIN = [['luck8', '서버 행운 8배', '희귀·영웅·비밀 x8'], ['luck12', '서버 행운 12배', '희귀·영웅·비밀 x12'], ['tbfluck', '나무 퓨즈럭', '트리버스터 숲 퓨즈 확률 UP'], ['rudolph', '루돌프 레이스', '잡으면 빛코 루돌프 (비밀 350K)'], ['goblin', '선물 도둑 고블린', '우리 캐릭터를 훔쳐 달아남 (잡으면 코인)']];
function xmasAdminCard() {
  const d = el('div', 'lv-card lv-xmas');
  d.append(el('b', 'lv-sub', '🎄 크리스마스'));
  { const rel = bmReleased(), bm = btn('', async () => { const e = await NET.releaseBMarket(); toast(e || '크리스마스 블랙마켓 공개! 모두의 1번 지형에 생겼어요'); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); }, rel, 'go wide xmas-skip lv-bm');
    const bi = el('img'); bi.src = iconURL('bmblock'); bi.alt = '';
    bm.append(bi, el('span', '', rel ? '블랙마켓 공개됨' : '블랙마켓 공개 (모두에게)'));
    d.append(bm, el('small', '', rel ? '모두 1번 지형 왼쪽에서 블랙마켓을 쓸 수 있어요' : '공개 전에는 관리자에게만 보여요. 한 번 공개하면 되돌릴 수 없어요')); }
  for (const [id, name, sub] of XMAS_ADMIN) {
    const on = LIVE.events[id] > NET.now(), row = el('div', 'lv-ev xm-ev' + (on ? ' on' : '')), ic = el('img'), info = el('div', '', name), st = el('small', '', sub);
    ic.src = iconURL(id); ic.alt = ''; info.append(st);
    const times = el('div', 'lv-times'), live = el('small', 'xm-left'); live.id = 'lv-' + id; info.append(live);
    for (const [m, label] of [[10, '10분'], [30, '30분'], [60, '1시간'], [120, '2시간']]) times.append(btn(label, () => setLive(id, m, label), false, 'go'));
    if (on) times.append(btn('끄기', () => setLive(id, 0), false, 'on'));
    row.append(ic, info, times); d.append(row);
  }
  const sk = btn('', async () => { const e = await NET.sendSkipFuse(); toast(e || '크리스마스 퓨즈 스킵! 퓨즈 중인 사람들은 바로 획득할 수 있어요'); sfx(e ? 'bad' : 'win'); }, false, 'go wide xmas-skip');
  const si = el('img'); si.src = iconURL('santa'); si.alt = '';
  sk.append(si, el('span', '', '크리스마스 퓨즈 스킵'));
  const tk = btn('', async () => { const e = await NET.sendSkipFuse('tbf'); toast(e || '나무 퓨즈 스킵! 숲 퓨즈 중인 사람들은 바로 획득할 수 있어요'); sfx(e ? 'bad' : 'win'); }, false, 'go wide xmas-skip tbf-skip');
  const ti = el('img'); ti.src = iconURL('tbfluck'); ti.alt = '';
  tk.append(ti, el('span', '', '나무 퓨즈 스킵'));
  { const on = eventOn('bell'), bb = btn('', () => setLive('bell', 1, '1분'), on, 'go wide xmas-skip lv-bell');
    const bi = el('img'); bi.src = iconURL('bell'); bi.alt = '';
    bb.append(bi, el('span', '', on ? '종소리 울리는 중...' : '🔔 자정 종소리 울리기 (모두에게 선물)'));
    d.append(bb, el('small', '', `종이 ${XMAS_EV.bellRings}번 울리면 접속한 모두에게 산타 럭키블럭 ${XMAS_EV.bellBlocks}개 + 코인 (수익 ${XMAS_EV.bellMin}분치)`)); }
  d.append(sk, el('small', '', '누른 순간 퓨즈 중인 접속자 모두 바로 획득 (로얄·홀리 + 트리버스터 숲 퓨즈)'), tk, el('small', '', '트리버스터 숲 퓨즈만 바로 획득'));
  { const on = xtOn(), xb = btn('', () => setLive('xtree', XTREE.min, XTREE.min + '분'), on, 'go wide xmas-skip lv-xtree');
    const xi = el('img'); xi.src = iconURL('xtree'); xi.alt = '';
    xb.append(xi, el('span', '', on ? '트리 채우기 진행 중' : `트리 채우기 미니게임 시작 (${XTREE.min}분)`));
    d.append(xb, el('small', '', '1번 지형 가운데 큰 트리. 지형마다 빛나는 재료 4개, 20개 넣으면 500K 캐릭터'));
    if (on) d.append(btn('미니게임 끄기', () => setLive('xtree', 0), false, 'on wide')); }
  const tr = btn('', async () => { const e = await NET.sendTruck(); toast(e || '한정 트럭 출발! 1번 지형으로 6분 동안 와요'); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); }, truckOn(), 'go wide xmas-skip lv-truck');
  const tri = el('img'); tri.src = iconURL('truck'); tri.alt = '';
  tr.append(tri, el('span', '', truckOn() ? `한정 트럭 와 있음 · 남은 수량 ${truckStock()}` : '한정 트럭 부르기 (6분)'));
  d.append(tr, el('small', '', '1번 지형 오른쪽에 트럭이 와요. 쿠키 대장 + 홀리 고스트 = 쿠키 고스트(3m). 남은 수량 500'));
  return d;
}
function tbAdminRows() {
  const open = tbOpen(), d = el('div', 'lv-card');
  d.append(el('b', 'lv-sub', '트리버스터 지형'),
    btn(open ? '트리버스터 지형 닫기' : '트리버스터 지형 생성! (모두에게)', async () => { const e = await NET.setEvent('treebuster', open ? 0 : 43200); toast(e || (open ? '트리버스터 지형을 닫았어요' : '트리버스터 지형 생성! 모두의 기지에 나무 포탈이 생겼어요')); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); }, false, open ? 'on wide' : 'go wide tb-btn'),
    el('small', '', open ? '열려 있어요. 닫으면 나무 포탈이 사라지고 안에 있던 사람은 기지로 돌아와요' : '기지 왼쪽에 나무 포탈이 생겨요'));
  // 이벤트 타일
  const ev = el('div', 'lv-card'), grid = el('div', 'tb-evs');
  for (const [id, m, name, sub] of TB_ADMIN_EVENTS) {
    const on = LIVE.events[id] > NET.now(), auto = !on && eventOn(id), t = btn('', () => (on ? setLive(id, 0) : setLive(id, m, m + '분')), false, 'tb-ev' + (on || auto ? ' on' : ''));
    const ic = el('img'); ic.src = iconURL(id); ic.alt = '';
    const st = el('small', 'tb-st', ''); st.id = 'lv-' + id;
    t.append(ic, el('b', '', name), el('em', '', `${sub} · ${m}분`), st);
    t.setAttribute('aria-pressed', String(on));
    grid.append(t);
  }
  ev.append(el('b', 'lv-sub', '이벤트 켜기'), el('small', '', '누르면 모두에게 켜지고, 켜진 것을 다시 누르면 꺼져요. 트리버스터 안에서만 효과가 있어요'), grid);
  // 자동 시간표
  const au = el('div', 'lv-card'), stop = LIVE.events.u5stop > NET.now();
  au.append(el('b', 'lv-sub', '자동 시간표 ' + (stop ? '(꺼짐)' : '(켜짐)')),
    el('small', '', '이클립스: 매시 정각부터 15분 (룰렛 1회) · 캔디 케인: 매시 30분부터 10분 · 알 조각: 2시간마다 40분부터 10분'),
    btn(stop ? '자동 시간표 켜기' : '자동 시간표 끄기', () => setLive('u5stop', stop ? 0 : 43200, '30일'), false, stop ? 'go wide' : 'on wide'));
  // 룰렛 + 스냅 + 컷신
  const ex = el('div', 'lv-card'), snaps = el('div', 'lv-times');
  snaps.append(
    btn('트리버스터 스냅', async () => { const e = await NET.sendSnap(5, { where: 'tb' }); toast(e || 'FORGE TREE SNAP! 트리버스터에 있는 사람에게 보냈어요'); if (e) sfx('bad'); refreshPanel(); }, !!R.snap, 'sell'),
    btn('비밀!', async () => { const e = await NET.sendSnap(4, { where: 'tb' }); toast(e || 'MAGIC SNAP! 트리버스터에 있는 사람에게 보냈어요'); if (e) sfx('bad'); refreshPanel(); }, !!R.snap, 'secret-btn'),
    btn('스냅3 나무꾼', () => sendSnapUI(3), !!R.snap, 'tb-btn'),
    btn('산타 스냅', () => sendSnapUI(6), !!R.snap, 'santa-snap'));
  ex.append(el('b', 'lv-sub', '룰렛 · 스냅 · 컷신'),
    btn('모든 유저에게 이클립스 룰렛 1회 주기', async () => { const e = await NET.sendSpin(); toast(e || '룰렛 1회를 모두에게 줬어요!'); sfx(e ? 'bad' : 'win'); }, false, 'go wide'),
    snaps,
    el('small', '', '트리버스터 스냅: 특성 3개 5분 · 비밀!: 나무 캐기 단축 + 2배럭 5분 · 스냅3: 모두에게 ' + SNAP3_EVENTS.map(id => EVENTS[id].short).join(', ')),
    btn('오프닝 컷신 모두에게 재생', async () => { const e = await NET.sendCutscene(); toast(e || '컷신 재생! 접속한 모두의 화면에 오프닝 영상이 떠요'); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); }, false, 'wide cut-btn'));
  // 숲 퓨즈 즉시 공개 (한 번만, 되돌릴 수 없음)
  const fz = el('div', 'lv-card'), rel = tbFuseOpen();
  fz.append(el('b', 'lv-sub', '트리버스터 숲 퓨즈'),
    btn(rel ? '숲 퓨즈 공개됨' : tbFuseArm ? '정말 공개? 되돌릴 수 없어요 (한 번 더 누르기)' : '숲 퓨즈 즉시 공개 (모두에게)', async () => {
      if (!tbFuseArm) { tbFuseArm = true; panelSig = ''; refreshPanel(); return; }
      tbFuseArm = false;
      const e = await NET.releaseTbFuse();
      toast(e || '트리버스터 숲 퓨즈 공개! 트리버스터 마을의 실루엣이 진짜 퓨즈가 됐어요'); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel();
    }, rel, tbFuseArm ? 'sell wide' : 'go wide tbfuse-btn'),
    el('small', '', rel ? '모두 트리버스터 마을에서 숲 퓨즈를 쓸 수 있어요 (재료 4개 → 1시간 30분 → 16종 중 1개)' : '컷신 없이 바로 공개해요. 트리버스터 마을(도끼 상점 왼쪽)의 검은 실루엣이 진짜 숲 퓨즈로 바뀌어요. 되돌릴 수 없어요'));
  return [d, fz, ev, au, ex];
}
let adminTab = 'events';
// "1m", "5b", "2500" -> 숫자
const parseAmount = v => { const m = /^\s*([\d.]+)\s*([kmbt]?)\s*$/i.exec(String(v || '')); return m ? Math.floor(Number(m[1]) * { '': 1, k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[m[2].toLowerCase()]) : 0; };
// 투표: 주제 보내기, W / L 수 조종, 끝내기
function pollAdminRows() {
  const out = [el('h3', '', '투표 (W / L)')], f = el('form', 'lv-form'), i = el('input');
  i.id = 'lpoll'; i.maxLength = 80; i.autocomplete = 'off'; i.placeholder = '투표 주제 (예: 불 레이저 켤까?)'; i.setAttribute('aria-label', '투표 주제');
  f.append(i, el('button', 'go', LIVE.poll ? '새 투표' : '전송'));
  f.onsubmit = async e => { e.preventDefault(); const err = await NET.sendPoll(i.value); toast(err || '투표 시작! 모두의 화면에 25초 동안 투표창이 떠요'); sfx(err ? 'bad' : 'win'); if (!err && $('lpoll')) $('lpoll').value = ''; panelSig = ''; refreshPanel(); };
  out.push(f);
  if (!LIVE.poll) { out.push(el('small', 'muted', '주제를 보내면 모두의 화면에 W / L 투표창이 25초 동안 떠요')); return out; }
  const box = el('div', 'lv-poll');
  box.append(el('b', 'lv-ptopic', LIVE.poll.topic));
  for (const [sd, n] of [['w', 'W'], ['l', 'L']]) {
    const r = el('div', 'lv-pside ' + sd);
    r.append(el('span', '', `${n} ${pollCount(sd)}명`), btn('−', async () => { const e = await NET.adjPoll(sd, -1); if (e) toast(e); }, pollCount(sd) <= 0), btn('+', async () => { const e = await NET.adjPoll(sd, 1); if (e) toast(e); }, false, 'go'));
    box.append(r);
  }
  box.append(btn('W·L 같이 올리기 (1~5)', boostPoll, false, 'go wide lv-pboth'));
  box.append(btn('투표 끝내기', async () => { const e = await NET.closePoll(); toast(e || '투표를 끝냈어요'); panelSig = ''; refreshPanel(); }, false, 'wide'));
  out.push(box, el('small', 'muted', '+/−로 W, L 수를 직접 바꿀 수 있어요. 사람들은 계정마다 1표예요'));
  return out;
}
// 투표 W·L 같이 올리기: 누를 때마다 바로 W, L에 각각 1~5씩 쌓아 두고(쿨타임 없음), 0.1초마다 W와 L이 따로 운을 뽑아 1씩 올라감
// (한 번은 W만, 한 번은 L만, 한 번은 둘 다 - 똑같이 같이 오르지 않게)
let pollBoost = false;
const pollPend = { w: 0, l: 0 }, pollLast = { w: 0, l: 0 };
function boostPoll() {
  for (const sd of ['w', 'l']) pollPend[sd] += 1 + Math.floor(Math.random() * 5);
  sfx('click');
  if (pollBoost) return;
  pollBoost = true; pollLast.w = pollLast.l = -1e9;
  (async function pump() {
    while (LIVE.poll && (pollPend.w || pollPend.l)) {
      const id = LIVE.poll.id;
      await Promise.all(['w', 'l'].filter(sd => pollPend[sd] > 0 && Math.random() < 0.6).map(async sd => {
        pollPend[sd]--;
        const next = Math.max(Number(LIVE.poll[sd]) || 0, pollLast[sd]) + 1;
        pollLast[sd] = next;
        const e = await NET.setPollSide(sd, next, id); if (e) { toast(e); pollPend.w = pollPend.l = 0; }
      }));
      await new Promise(r => setTimeout(r, 100));
    }
    pollPend.w = pollPend.l = 0; pollBoost = false; panelSig = ''; refreshPanel();
  })();
}
// 퓨즈에 [도감 선택] 추가하기 / 트레이트 머신에 (출시 후)
function fuseAddRows() {
  const out = [el('h3', '', '퓨즈 · 트레이트 머신에 추가')], r1 = el('div', 'lv-add');
  r1.append(el('span', '', '퓨즈에'), btn('도감 선택', () => openPanel('fusepick'), false, 'go'), el('span', '', '추가하기'));
  out.push(r1);
  const list = fuseExtras();
  if (list.length) {
    const g = el('div', 'lv-chips');
    for (const d of list) { const c = el('span', 'lv-chip'); c.append(pic({ id: d.id }, 'main'), el('b', '', `${d.name} ${pct(fuseAddPct(d.income))}`), btn('×', async () => { const e = await NET.setFuseAdd(d.id, false); toast(e || `${d.name} 퓨즈에서 뺐어요`); panelSig = ''; refreshPanel(); }, false, 'ghost')); g.append(c); }
    out.push(g);
  }
  out.push(el('small', 'muted', '고른 캐릭터가 모두의 퓨즈 결과에 들어가요. 확률은 기본 수익으로: 10K 이하 10%, 100K 이하 5%, 500K 이하 2%, 1M 이하 1%, 1M 초과 0.4%'));
  // 트레이트 머신에 [특성 선택] 추가하기 + 공개 버튼
  const r2 = el('div', 'lv-add');
  r2.append(el('span', '', '트레이트 머신에'), btn('특성 선택', () => openPanel('traitpick'), false, 'go'), el('span', '', '추가하기'));
  out.push(r2);
  const tl = traitExtras();
  if (tl.length) {
    const g = el('div', 'lv-chips');
    for (const k of tl) { const c = el('span', 'lv-chip'), im = el('img'); im.src = iconURL('t_' + k); im.alt = ''; c.append(im, el('b', '', `${TRAITS[k].name} x${TRAITS[k].mul} ${pct(traitAddPct(TRAITS[k].mul))}`), btn('×', async () => { const e = await NET.setTraitAdd(k, false); toast(e || `${TRAITS[k].name} 특성을 트레이트 머신에서 뺐어요`); panelSig = ''; refreshPanel(); }, false, 'ghost')); g.append(c); }
    out.push(g);
  }
  out.push(el('small', 'muted', '고른 특성이 트레이트 머신 확률에 들어가요. 확률은 배수로: x4 이상 2%, x3 이상 5%, 그 밖 10%. 나머지 특성은 그만큼 줄어요'));
  out.push(...traitAdminRows());
  if (!traitReleased()) out.push(el('small', 'muted', '공개 전에도 weqwxe3 계정은 트레이트 머신을 먼저 쓸 수 있어요'));
  return out;
}
// Code [ ] 생성하기 (보상 코인 / AP)
function codeAdminRows() {
  const out = [el('h3', '', '코드 만들기')], f = el('form', 'lv-code'), c = el('input'), co = el('input');
  c.id = 'lcode'; c.placeholder = 'CODE'; c.maxLength = 20; c.autocomplete = 'off'; c.setAttribute('aria-label', '코드');
  co.id = 'lcoin'; co.placeholder = '코인 (예: 5m)'; co.autocomplete = 'off'; co.setAttribute('aria-label', '보상 코인');
  // 캐릭터 보상 (고르면 인벤토리로 들어감). 코인과 같이 줘도 됨
  const sel = el('select'); sel.id = 'litem'; sel.setAttribute('aria-label', '보상 캐릭터');
  sel.append(new Option('캐릭터 없음', ''));
  { const groups = [['한정 트럭', d => d.kind === 'truck'], ...Object.entries(LUCKY_BLOCKS).map(([k, b]) => [b.name, d => b.drops.some(e => e[0] === d.id)]), ['퓨즈 · 트리오 · 상점', d => d.zone < 0 && !Object.values(LUCKY_BLOCKS).some(b => b.drops.some(e => e[0] === d.id)) && d.kind !== 'truck' && !isVil(d.zone)], ['지형', d => d.zone >= 0 || isVil(d.zone)]];
    for (const [name, f2] of groups) { const g = document.createElement('optgroup'); g.label = name; for (const d of ITEMS.filter(f2)) g.append(new Option(`${d.name} (${fmt(d.income)})`, d.id)); if (g.children.length) sel.append(g); } }
  f.append(el('b', '', 'Code :'), c, co, sel, el('button', 'go', '생성하기'));
  f.onsubmit = async e => {
    e.preventDefault();
    const code = c.value.replace(/\s+/g, '').toUpperCase(), err = await NET.makeCode(code, parseAmount(co.value), sel.value);
    toast(err || `코드 ${code} 생성! 코드 칸에 쓰면 계정마다 한 번씩 받아요`); sfx(err ? 'bad' : 'win');
    if (!err) { for (const id of ['lcode', 'lcoin']) if ($(id)) $(id).value = ''; sel.value = ''; }
    panelSig = ''; refreshPanel();
  };
  out.push(f);
  const codes = (LIVE.raw && LIVE.raw.codes) || {};
  for (const k of Object.keys(codes).filter(k => !codes[k].gone)) out.push(row(k, `${[codes[k].item && ITEM_BY_ID[codes[k].item] && ITEM_BY_ID[codes[k].item].name, `${fmt(codes[k].coins || 0)} 코인`].filter(Boolean).join(' + ')} · 지우면 sold out!`, btn('삭제', async () => { const e = await NET.delCode(k); toast(e || `${k} 삭제! 이제 sold out!으로 떠요`); panelSig = ''; refreshPanel(); }, false, 'ghost')));
  return out;
}
// 트리오 머신은 업데이트 3에서 삭제. 홀리 퓨즈 공개 줄만 남음
function trioAdminRows() {
  const out = [], rel = trioReleased();
  { const hrel = holyReleased(), hrow = el('div', 'lv-trio');
    hrow.append(btn(hrel ? '홀리 퓨즈 공개됨' : holyArm ? '정말 공개? 되돌릴 수 없어요 (한 번 더 누르기)' : '홀리 퓨즈 공개 (모두에게)', async () => {
      if (!holyArm) { holyArm = true; panelSig = ''; refreshPanel(); return; }
      holyArm = false;
      const e = await NET.releaseHoly();
      toast(e || '홀리 퓨즈 공개! 모든 플레이어 기지에 생겼어요'); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel();
    }, hrel || !rel, holyArm ? 'sell wide' : 'go wide holy-btn'), el('small', '', hrel ? '모두 홀리 퓨즈를 돌릴 수 있어요 (홀리 산타 3%)' : rel ? '퓨즈 자리 실루엣이 진짜 홀리 퓨즈로 바뀌어요. 크리스마스 캐릭터 16종, 비밀 4개면 홀리 산타 3%' : '트리오 머신을 먼저 출시해야 공개할 수 있어요'));
    out.push(hrow); }
  return out;
}
// 럭키블럭 스폰 줄: 1개 / 5개 / 7개
function blockSpawnRows() {
  return Object.entries(LUCKY_BLOCKS).map(([key, b]) => {
    const d = el('div', 'lv-ev lv-block'), ic = el('img'), info = el('div', '', b.name), times = el('div', 'lv-times');
    ic.src = iconURL(b.icon); ic.alt = ''; info.append(el('small', '', '플레이어 근처에 떨어져요. 닿으면 주워요 (2분)'));
    for (const n of SPAWN_BLOCK_COUNTS) times.append(btn(`${n}개`, async () => { const e = await NET.sendSpawn(`@${key}:${n}`); toast(e || `럭키블럭 ${n}개 스폰! 모두에게 보냈어요`); sfx(e ? 'bad' : 'win'); }, false, 'go'));
    d.append(ic, info, times);
    return d;
  });
}
async function sendSnapUI(kind) { const e = await NET.sendSnap(kind); toast(e || (kind === 6 ? 'SANTA SNAP! 모두에게 보냈어요' : kind === 3 ? 'TREE BUSTER SNAP! 모두에게 보냈어요' : kind === 2 ? 'TITAN FORGE SNAP 2! 모두에게 보냈어요' : 'TITAN FORGE SNAP! 모두에게 보냈어요')); if (e) sfx('bad'); refreshPanel(); }
async function setLive(id, minutes, label) {
  const err = await NET.setEvent(id, minutes);
  if (err) { toast(err); sfx('bad'); return; }
  const nm = id && ((EVENTS[id] && EVENTS[id].name) || TB_EVENT_NAMES[id] || LIVE_NAMES[id] || id);
  toast(!id ? '이벤트를 전부 껐어요' : minutes ? `${nm} ${label} 켰어요` : `${nm} 껐어요`); sfx('click');
  refreshPanel();
}
// 서버창 전체 참여 인원: 켜면 기본값 100~150 (1초마다 바뀜), 다시 누를 때까지 유지
function crowdAdminCard() {
  const on = eventOn('crowd'), d = el('div', 'lv-xmas lv-crowd-card'), n = el('small', '', `지금 전체 참여 인원 ${crowdCount()}명`);
  n.id = 'lv-crowd-n';
  d.append(el('b', '', '🌐 서버 전체 참여 인원'), n,
    btn(on ? '인원 부풀리기 끄기 (평상시 10~50)' : '인원 부풀리기 켜기 (100~150, 30초마다)', async () => { const e = await NET.setEvent('crowd', on ? 0 : 30 * 24 * 60); toast(e || (on ? '전체 참여 인원을 평상시로 돌렸어요' : '전체 참여 인원 100~150명으로 켰어요')); sfx(e ? 'bad' : 'click'); panelSig = ''; refreshPanel(); }, false, (on ? 'on' : 'go') + ' wide lv-crowd'));
  return d;
}
const TB_EVENT_NAMES = { tbspeed: '나무 캐기 40% 단축', concert: '콘서트', treebuster: '트리버스터 지형', u5stop: '자동 시간표 멈춤' };
function refreshLiveTimes() {
  for (const id of LIVE_IDS) {
    const n = $('lv-' + id);
    if (!n) continue;
    const mine = LIVE.events[id] - NET.now();
    setText('lv-' + id, mine > 0 ? `켜짐 · ${clockText(mine)} 남음` : eventOn(id) ? `${Object.hasOwn(U5_AUTO, id) ? '자동' : '예약/스냅'}으로 켜짐 · ${clockText(eventLeft(id))}` : '꺼짐');
  }
}

// ---------- 거래 ----------
let loginMsg = '', loginBack = null, tradeAll = false;
// 거래 칸 9개: 캐릭터와 럭키블럭(개수 표시). acts가 있으면 눌러서 내리기
function offerGrid(o, acts, big) {
  const g = el('div', big ? 'grid' : 'tr-slots');
  if (big) { for (const it of o.items) g.append(card(it, [`초당 ${fmt(itemIncome(it))}`])); }
  else {
    o.items.forEach((it, k) => {
      const b = btn('', () => acts && acts.item(k), !acts, 'slot full');
      b.style.setProperty('--r', it.gold ? '#ffd23f' : rarOf(it).color); b.append(pic(it), el('small', '', fmt(itemIncome(it))));
      if (traitsOf(it).length) b.append(badges(it));
      b.title = b.ariaLabel = `${itemName(it)} · ${rarOf(it).name} · 초당 ${fmt(itemIncome(it))}${acts ? ' (눌러서 내리기)' : ''}`;
      g.append(b);
    });
  }
  for (const [id, n] of Object.entries(o.blocks)) {
    const b = big ? el('div', 'card') : btn('', () => acts && acts.block(id), !acts, 'slot full lbs'), img = el('img');
    img.src = iconURL(blockIcon(id)); img.alt = '';
    b.style.setProperty('--r', '#9f8cff'); b.append(img, el(big ? 'b' : 'small', '', `${big ? LUCKY_BLOCKS[id].name + ' ' : ''}x${n}`));
    b.title = `${LUCKY_BLOCKS[id].name} ${n}개`;
    g.append(b);
  }
  if (!big) for (let k = offerSlots(o); k < TRADE_SLOTS; k++) g.append(el('span', 'slot'));
  return g;
}
function reqRow(q) {
  return row(`${q.name}님의 거래 요청`, `${Math.max(0, Math.ceil((q.t + TRADE_REQ_MS - NET.now()) / 1000))}초 안에 답해 주세요`,
    btn('수락', () => { TR.accept(q.uid); sfx('click'); }, false, 'go'), btn('거절', () => { TR.decline(q.uid); sfx('click'); }));
}
// 화면 위 거래 요청 알림 (어디서든 보임)
let reqKey = '';
function refreshReq() {
  const q = TR.inbox[0], box = $('treq'), key = q ? q.uid + (panel === 'trade') : '';
  if (key !== reqKey) {
    reqKey = key;
    box.hidden = !q || panel === 'trade';
    if (q) {
      const t = el('p'); t.append(el('b', '', q.name), '님이 거래를 요청했어요');
      box.replaceChildren(t, btn('수락', () => { TR.accept(q.uid); sfx('click'); }, false, 'go'), btn('거절', () => { TR.decline(q.uid); sfx('click'); }), el('i'));
      if (panel !== 'trade') sfx('alert');
    }
  }
  if (q && !box.hidden) box.lastElementChild.style.transform = `scaleX(${Math.max(0, 1 - (NET.now() - q.t) / TRADE_REQ_MS)})`;
}
function onTradeChange() { if (panel === 'trade' || panel === 'set') refreshPanel(); refreshReq(); }
function onTradeOpen() { tradeAll = false; openBuilding('trade'); sfx('buy'); }
function onTradeDone(r) {
  if (r.done) {
    r.got.items.slice(0, 6).forEach((it, k) => setTimeout(() => flyToInv(it), k * 120));
    toast(TR.msg); sfx('win');
  } else { toast(TR.msg); sfx('drop'); }
  refreshPanel();
}

const BUILD = {
  shop() {
    const banner = el('div', 'shop-banner');
    banner.innerHTML = '<i class="snow"></i><svg class="holly l" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 17C12 8 6 9 2 6c2 4 0 6 2 9s7 1 13 2z" fill="#1f9a4a" stroke="#0a3a1a" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 17c-2 7 1 12-1 16 3-2 6-3 7-6s-3-6-6-10z" fill="#25b057" stroke="#0a3a1a" stroke-width="1.4" stroke-linejoin="round"/><circle cx="18" cy="15" r="3.4" fill="#e3263c" stroke="#5a0610"/><circle cx="22" cy="19" r="3" fill="#ff3a50" stroke="#5a0610"/><circle cx="15" cy="20" r="2.8" fill="#e3263c" stroke="#5a0610"/></svg><svg class="holly r" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 17C12 8 6 9 2 6c2 4 0 6 2 9s7 1 13 2z" fill="#1f9a4a" stroke="#0a3a1a" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 17c-2 7 1 12-1 16 3-2 6-3 7-6s-3-6-6-10z" fill="#25b057" stroke="#0a3a1a" stroke-width="1.4" stroke-linejoin="round"/><circle cx="18" cy="15" r="3.4" fill="#e3263c" stroke="#5a0610"/><circle cx="22" cy="19" r="3" fill="#ff3a50" stroke="#5a0610"/><circle cx="15" cy="20" r="2.8" fill="#e3263c" stroke="#5a0610"/></svg><b>✦ MERRY X-MAS SHOP ✦</b><small>크리스마스 한정 상품</small>';
    const out = [banner, el('h3', 'shop-h', '럭키블럭')];
    for (const [id, b] of ['xmas', 'candy'].map(id => [id, LUCKY_BLOCKS[id]])) {   // 업데이트 6 (손그림): 크리스마스 럭키블럭(코인) + 캔디 산타 럭키블럭(캔디 케인)
      const card = el('div', 'lb'), art = el('div', 'lb-art'), img = el('img'), main = el('div', 'lb-main'), drops = el('div', 'lb-drops'), buys = el('div', 'lb-buys');
      img.src = iconURL(b.icon); img.alt = b.name;
      art.append(el('span', 'lb-new', id === 'xmas' ? 'NEW' : 'CANE'), img);
      const sum = b.drops.reduce((a, e) => a + e[1], 0);
      for (const [i, w] of b.drops) {
        const d = ITEM_BY_ID[i], t = el('div', 'lb-drop' + (d.rarity === 'secret' ? ' sec' : ''));
        t.style.setProperty('--r', RARITY[d.rarity].color); t.title = `${d.name} · ${RARITY[d.rarity].name} · 초당 ${fmt(d.income)}`;
        t.append(pic({ id: i }, 'main'), el('em', '', pct(w / sum * 100)));
        drops.append(t);
      }
      b.packs.forEach((k, n) => {
        const bt = btn('', () => {
          if (buyBlocks(id, n)) { sfx('buy'); toast(`${b.name} ${k.n}개를 샀어요. 인벤토리에서 깔 수 있어요`); const inv = document.querySelector('[data-panel=inv]'); inv.classList.remove('pop'); void inv.offsetWidth; inv.classList.add('pop'); }
          refreshPanel();
        }, S.coins < k.cost, 'lb-buy' + (n ? ' gold' : ''));
        bt.append(el('small', '', `${k.n}x 럭키블럭`));
        if (k.was) bt.append(el('s', '', fmt(k.was)));
        bt.append(el('b', '', fmt(k.cost)));
        buys.append(bt);
      });
      if (b.canes) {   // 업데이트 5: 캔디 케인으로 사기
        const bt = btn('', () => { const e = buyCaneBlock(); toast(e || `${b.name}을 샀어요! 인벤토리에서 깔 수 있어요`); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, (S.canes || 0) < b.canes, 'lb-buy cane');
        const ci = el('img'); ci.src = iconURL('cane'); ci.alt = '';
        bt.append(el('small', '', '1x 럭키블럭'), ci, el('b', '', `캔디 케인 ${b.canes}개`));
        buys.append(bt, el('small', 'muted center', `가진 캔디 케인: ${S.canes || 0}개 · 트리버스터 캔디 케인 이벤트 때 주워요`));
      }
      main.append(el('b', 'lb-title', b.title), drops);
      card.append(art, main, buys);
      out.push(card, el('p', 'muted center', `가진 ${b.name}: ${blocksOf(id)}개 · 인벤토리에서 "럭블 까기"`));
    }
    // 업데이트 3: 베이스 스킨(곧 출시), 무기고(3개 묶음), 캐릭터(클로버)
    // 크리스마스 우리 스킨 (캔디 케인)
    out.push(el('h3', 'shop-h', '크리스마스 캔디 케인 울타리'));
    { const box = el('div', 'skin-list');
      for (const [id, k] of Object.entries(PEN_SKINS)) {
        const own = !!(S.skins || {})[id], on = S.penSkin === id, d = el('div', 'skin' + (on ? ' on' : '')), im = el('img');
        im.src = skinPreview(id); im.alt = '';
        const b = own ? btn(on ? '장착 중 (누르면 해제)' : '장착', () => { equipPenSkin(id); sfx('click'); panelSig = ''; refreshPanel(); }, false, on ? 'on' : 'go')
          : btn('', () => { const e = buyPenSkin(id); toast(e || `${k.name}! 기지 우리에 장착했어요`); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, (S.canes || 0) < k.cost, 'go');
        if (!own) { const ci = el('img', 'cane-ic'); ci.src = iconURL('cane'); ci.alt = ''; b.append(ci, `캔디 케인 ${k.cost}개`); }
        d.append(im, el('b', '', k.name), b); box.append(d);
      }
      out.push(box, el('p', 'muted center', `가진 캔디 케인: ${S.canes || 0}개 · 트리버스터 캔디 케인 이벤트 때 주워요`)); }
    // 업데이트 6: 꾸미기 · 이모트 (캔디 케인)
    out.push(el('h3', 'shop-h', '꾸미기 · 이모트'));
    { const g = el('div', 'emote-grid');
      for (const [id, e] of Object.entries(EMOTES)) {
        const own = !!(S.emotes || {})[id], d = el('div', 'emote-cell' + (e.wide ? ' wide' : '') + (own ? ' own' : '')), im = el('img');
        im.src = iconURL('emote_' + id); im.alt = '';
        d.append(im, el('small', '', e.name), own ? el('em', 'ok', '보유') : btn(`Buy · 케인 ${e.cost}`, () => { const er = buyEmote(id); toast(er || `${e.name} 이모트! 오른쪽 위 말풍선 버튼으로 써요`); if (er) sfx('bad'); panelSig = ''; refreshPanel(); refreshEmoteBtn(); }, (S.canes || 0) < e.cost, 'go'));
        g.append(d);
      }
      out.push(g, el('p', 'muted center', `가진 캔디 케인: ${S.canes || 0}개`)); }
    out.push(el('h3', 'shop-h', '소환'));
    for (const [id, k] of Object.entries(SUMMONS)) {
      const d = ITEM_BY_ID[id], cl = el('div', 'sh-char'), ca = el('div', 'sh-cpic'), info = el('div', 'sh-cinfo'), own = !!(S.summons || {})[id];
      ca.style.setProperty('--r', RARITY[d.rarity].color); ca.append(pic({ id }, 'main'));
      info.append(el('b', '', d.name), el('small', '', `${RARITY[d.rarity].name} · 초당 ${fmt(d.income)}`), el('small', '', `${ZONES[FIELD_ZONE].name}에 떨어지고 가져갈 때까지 안 사라져요 · 계정당 1개`));
      cl.append(ca, info, own ? el('p', 'ok center', '소환 완료') : btn(`소환! ${fmt(k.cost)}`, () => { const e = buySummon(id); toast(e || `${ZONES[FIELD_ZONE].name}에 ${d.name}이(가) 떨어졌어요! 가져가세요`); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, S.coins < k.cost, 'go'));
      out.push(cl);
    }
    { const d = ITEM_BY_ID.clover, cl = el('div', 'sh-char'), ca = el('div', 'sh-cpic'), info = el('div', 'sh-cinfo');
      ca.style.setProperty('--r', RARITY[d.rarity].color); ca.append(pic({ id: d.id }, 'main'));
      info.append(el('b', '', d.name), el('small', '', `${RARITY[d.rarity].name} · 초당 ${fmt(d.income)} · 특성 최대 ${d.maxTraits}개`), el('small', '', `${ZONES[FIELD_ZONE].name}에 떨어지고 가져갈 때까지 안 사라져요`));
      info.append(el('small', '', '계정당 한 개만 소환할 수 있어요'));
      cl.append(ca, info, S.clover ? el('p', 'ok center', '소환 완료 (계정당 1개)') : btn(`소환! ${fmt(CLOVER_COST)}`, () => { const e = buyClover(); toast(e || `${ZONES[FIELD_ZONE].name}에 클로버가 떨어졌어요! 가져가세요`); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, S.coins < CLOVER_COST, 'go'));
      out.push(cl); }
    out.push(el('h3', 'shop-h', '무기고'));
    { const wb = el('div', 'sh-weap'), arts = el('div', 'sh-ax');
      for (const [id, w] of Object.entries(WEAPONS)) { const d = el('div'), im = el('img'); im.src = weaponURL(id); im.alt = ''; d.append(im, el('small', '', w.name)); arts.append(d); }
      wb.append(arts, S.weapons ? el('p', 'ok center', '보유 중 · 인벤토리에서 장착하세요') : btn(`3개 묶음 · ${fmt(WEAPON_BUNDLE_COST)}`, () => { const e = buyWeapons(); toast(e || '무기 3개를 샀어요! 인벤토리에서 장착하세요'); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, S.coins < WEAPON_BUNDLE_COST, 'go wide'), el('small', 'muted center', '나중에 플레이어끼리 겨룰 때 써요'));
      out.push(wb); }
    return out;
  },
  trade() {
    const ico = document.querySelector('[data-panel=trade] svg');
    if (NET.state !== 'ready') return [...soon(ico, NET.state === 'fail' ? '온라인에 연결하지 못했어요' : '온라인에 연결하는 중...', NET.state === 'fail' ? '인터넷 연결을 확인하고 다시 시도해 주세요.' : '잠시만 기다려 주세요.', NET.state === 'fail'), ...(NET.state === 'fail' ? [btn('다시 시도', () => { NET.state = 'idle'; NET.load(); refreshPanel(); }, false, 'go wide')] : [])];
    if (!NET.user) return [...soon(ico, '로그인하면 거래할 수 있어요', '닉네임으로 다른 플레이어에게 거래를 요청하고, 인벤토리의 캐릭터와 럭키블럭을 주고받아요.'), btn('로그인 / 회원가입', () => { loginBack = 'trade'; openPanel('login'); }, false, 'go wide')];
    if (NET.kicked) return [...soon(ico, '다른 기기에서 접속 중이에요', '같은 계정으로 다른 곳에서 들어와서 이 기기는 저장과 거래를 멈췄어요.', true), btn('이 기기에서 계속하기', () => NET.retake(), false, 'go wide')];
    if (!NET.synced) return [...soon(ico, NET.choice ? '저장을 먼저 골라 주세요' : '계정 저장을 불러오는 중...', ''), ...(NET.choice ? [btn('저장 고르기', () => openPanel('savepick'), false, 'go wide')] : [])];
    const head = el('div', 'tr-head'), dot = el('i', 'dot' + (NET.conn ? ' on' : ''));
    dot.title = NET.conn ? '연결됨' : '다시 연결하는 중';
    head.append(dot, el('span', '', NET.conn ? `${NET.user.name} · 연결됨` : `${NET.user.name} · 다시 연결하는 중...`));
    const st = TR.state(), msg = el('p', 'tr-msg', TR.msg); msg.setAttribute('role', 'status');
    if (st === 'joining') return [head, el('p', 'muted center', '거래 창을 여는 중...'), msg, btn('거래 취소', () => TR.cancel(), false, 'wide')];
    if (st !== 'trading') {
      const f = el('form', 'tr-ask'), i = el('input');
      i.id = 'tnick'; i.placeholder = '상대 닉네임'; i.maxLength = 12; i.autocomplete = 'off'; i.setAttribute('aria-label', '상대 닉네임');
      f.append(i, el('button', 'go', '거래 요청'));
      f.onsubmit = e => { e.preventDefault(); TR.request(i.value).then(refreshPanel); };
      const out = [head, el('p', 'muted', '닉네임으로 거래를 요청하세요. 상대가 수락하면 거래 창이 열려요.'), f, msg];
      if (TR.out) out.push(row(`${TR.out.name}님 응답 기다리는 중`, `${Math.max(0, Math.ceil((TR.out.t + TRADE_REQ_MS - NET.now()) / 1000))}초 남음`, btn('요청 취소', () => TR.cancelRequest())));
      for (const q of TR.inbox) out.push(reqRow(q));
      if (TR.result && TR.result.done) out.push(el('h3', '', `받은 것 (${TR.result.name}님)`), offerGrid(TR.result.got, null, true));
      return out;
    }
    // 거래 중
    const name = TR.partner(), mine = TR.mine(), theirs = TR.theirs(), cols = el('div', 'tr-cols');
    const side = (title, o, who, acts) => {
      const d = el('div', 'tr-side' + (TR.isConfirmed(who) ? ' conf' : TR.isReady(who) ? ' ready' : '')), h = el('b', '', title);
      h.append(el('em', '', TR.isConfirmed(who) ? '확정 ✓' : TR.isReady(who) ? '준비 ✓' : ''));
      d.append(h, offerGrid(o, acts));
      return d;
    };
    cols.append(side('내가 줄 것', mine, 'me', { item: k => { if (TR.take(k)) sfx('drop'); }, block: id => { if (TR.block(id, -1)) sfx('drop'); } }), side(`${name}님이 줄 것`, theirs, 'them'));
    const out = [head, cols];
    if (!TR.otherHere()) out.push(el('p', 'tr-away', `${name}님 연결이 끊겼어요. 기다리는 중... ${Math.ceil(TR.awayLeft() / 1000)}초`));
    const both = TR.bothReady(), left = Math.ceil(TR.confirmLeft() / 1000), bar = el('div', 'tr-btns');
    bar.append(
      btn(TR.isReady('me') ? '준비 취소' : '준비', () => { TR.ready(); sfx('click'); }, false, TR.isReady('me') ? 'on' : 'go'),
      btn(TR.isConfirmed('me') ? '상대 확정 기다리는 중' : both ? (left > 0 ? `거래 확정 (${left})` : '거래 확정') : '거래 확정', () => { if (TR.confirm()) sfx('buy'); }, !both || left > 0 || TR.isConfirmed('me'), 'sell'),
      btn('취소', () => { if (confirm('거래를 취소할까요? 올린 물건은 돌려받아요.')) TR.cancel(); }, false, 'ghost'));
    out.push(bar, msg);
    if (!TR.roomOk()) out.push(el('p', 'no center', '받으면 보관함이 100칸을 넘어요. 몇 개 팔거나 장착해 주세요'));
    out.push(el('p', 'muted', both ? '둘 다 준비됐어요. 내용을 확인하고 거래 확정을 누르세요.' : '물건을 바꾸면 두 사람의 준비가 풀려요. 둘 다 준비한 뒤 3초가 지나면 확정할 수 있어요.'));
    // 올릴 것 고르기
    const blocks = Object.entries(LUCKY_BLOCKS).filter(([id]) => blocksOf(id) > 0 || mine.blocks[id]);
    for (const [id, b] of blocks) {
      const rw = el('div', 'lb-row'), img = el('img'); img.src = iconURL(blockIcon(id)); img.alt = '';
      const info = el('div', '', b.name); info.append(el('small', '', `올림 ${mine.blocks[id] || 0}개 · 남은 것 ${blocksOf(id)}개`));
      rw.append(img, info, btn('−', () => { if (TR.block(id, -1)) sfx('drop'); }, !mine.blocks[id]), btn('+', () => { if (TR.block(id, 1)) sfx('grab'); }, !blocksOf(id), 'go'));
      out.push(rw);
    }
    out.push(el('h3', '', `보관함에서 올리기 ${S.inv.length}`));
    if (!S.inv.length) out.push(el('p', 'muted', '보관함에 캐릭터가 없어요. 우리에 장착한 캐릭터는 먼저 해제하세요.'));
    else {
      const order = S.inv.map((it, k) => k).sort((a, b) => rarOf(S.inv[b]).order - rarOf(S.inv[a]).order || itemIncome(S.inv[b]) - itemIncome(S.inv[a]));
      const g = el('div', 'grid');
      for (const k of (tradeAll ? order : order.slice(0, 30))) g.append(card(S.inv[k], [`초당 ${fmt(itemIncome(S.inv[k]))}`], { button: () => { if (TR.add(k)) sfx('grab'); } }));
      out.push(g);
      if (!tradeAll && order.length > 30) out.push(btn(`${order.length - 30}개 더 보기`, () => { tradeAll = true; refreshPanel(); }, false, 'wide'));
    }
    return out;
  },
  live() {
    if (!NET.admin) return [el('p', 'center no', '관리자만 쓸 수 있어요')];
    // 맨 위: 어디에 보낼지 (메시지, 투표, 라이브 스폰, 럭키블럭 스폰, 스냅)
    const where = el('div', 'lv-where');
    for (const [k, label] of [['main', '일반 게임'], ['tb', '트리버스터 콜라보']]) { const b = btn(label, () => { adminWhere = k; sfx('click'); panelSig = ''; refreshPanel(); }, false, 'lv-wh' + (adminWhere === k ? ' on' : '') + (k === 'tb' ? ' tb' : '')); b.setAttribute('aria-pressed', String(adminWhere === k)); where.append(b); }
    const whereNote = el('small', 'muted', adminWhere === 'tb' ? '메시지 · 투표 · 라이브 스폰 · 스냅이 트리버스터 콜라보 지형에 있는 사람에게만 가요' : '메시지 · 투표 · 라이브 스폰 · 스냅이 일반 게임(트리버스터 지형 밖)에 있는 사람에게만 가요');
    const h1 = el('h3', '', '서버 메시지'); h1.append(el('span', 'ok', `접속 중 ${NET.online}명`));
    const f = el('form', 'lv-form'), i = el('input'), pv = el('div', 'lv-prev'), img = el('img'), txt = el('span', '', ': ...');
    i.id = 'lmsg'; i.maxLength = 200; i.autocomplete = 'off'; i.placeholder = '모두에게 보낼 메시지'; i.setAttribute('aria-label', '서버 메시지');
    f.append(i, el('button', 'go', '전송'));
    img.src = iconURL(SPEAKERS[liveWho].icon); img.alt = SPEAKERS[liveWho].name; pv.append(img, txt);
    // 말하는 캐릭터 고르기 (메시지 칸 밑)
    const pick = el('div', 'lv-who');
    for (const [k, sp] of Object.entries(SPEAKERS)) { const b = btn('', () => { liveWho = k; try { localStorage.setItem('abuse_livewho', k); } catch { /* 저장소 막힘 */ } sfx('click'); panelSig = ''; refreshPanel(); }, false, 'lv-whob' + (liveWho === k ? ' on' : '')), im = el('img'); im.src = iconURL(sp.icon); im.alt = ''; b.append(im, el('span', '', sp.name)); b.setAttribute('aria-pressed', String(liveWho === k)); pick.append(b); }
    i.oninput = () => { txt.textContent = ': ' + (i.value.trim() || '...'); };
    setTimeout(() => { if ($('lmsg')) $('lmsg').oninput(); });
    f.onsubmit = async e => {
      e.preventDefault();
      const t = i.value.trim();
      if (!t) return;
      const err = await NET.sendMsg(t);
      if (err) { toast(err); sfx('bad'); return; }
      if ($('lmsg')) $('lmsg').value = '';
      liveSent = t; refreshPanel();
    };
    const out = [where, whereNote, h1, f, pv, pick, el('p', 'muted', `전송을 누르면 바로 고른 장소에 있는 플레이어 화면 위에 "${SPEAKERS[liveWho].name} : 메시지"로 떠요.`)];
    if (liveSent) out.push(el('p', 'lv-sent', `보냄: ${liveSent}`));
    out.push(btn('서버 재시작 알림 (전체 · 10초)', async () => { const e = await NET.sendMsg(RESTART_MSG, '', { sec: 10, where: 'all', warn: true }); toast(e || '모든 서버에 재시작 알림을 10초 동안 띄웠어요'); sfx(e ? 'bad' : 'win'); }, false, 'sell wide lv-restart'), el('small', 'muted', `일반 게임과 트리버스터 모두에게 "${RESTART_MSG}"가 10초 동안 떠요`));
    const spawn = el('div', 'lv-spawn');
    spawn.append(btn('도감에서 골라 스폰하기', () => openPanel('spawnpick'), false, 'go wide'), el('small', '', '고른 캐릭터가 접속한 모든 플레이어 맵(그 사람이 있는 지형)에 하늘에서 떨어져요'));
    const snap = el('div', 'lv-snap');
    snap.append(
      btn(R.snap ? '스냅 진행 중...' : '스냅1 · 타이탄 포지 (모두에게)', () => sendSnapUI(1), !!R.snap, 'sell wide'), el('small', '', '대장장이가 걸어와 망치를 꽂아요. 퓨즈럭, 불, 외계인, 2배럭 5분'),
      btn(R.snap ? '스냅 진행 중...' : '스냅2 · 포위 스냅 (모두에게)', () => sendSnapUI(2), !!R.snap, 'snap2 wide'), el('small', '', `괴물들이 플레이어를 둘러싸고 하늘에서 대장장이가 망치를 찍어요. ${SNAP2_EVENTS.map(id => EVENTS[id].short).join(', ')} 5분`),
      btn(R.snap ? '스냅 진행 중...' : '스냅3 · 트리버스터 스냅 (모두에게)', () => sendSnapUI(3), !!R.snap, 'tb-btn wide'), el('small', '', `나무꾼이 도끼로 땅을 찍어요. ${SNAP3_EVENTS.map(id => EVENTS[id].short).join(', ')} 5분`),
      btn(R.snap ? '스냅 진행 중...' : '산타 스냅 (모두에게)', () => sendSnapUI(6), !!R.snap, 'santa-snap wide'), el('small', '', `산타 썰매가 내려와 선물을 뿌려요. ${SANTA_SNAP_EVENTS.map(id => EVENTS[id].short).join(', ')} 5분`));
    const fuse = el('div', 'lv-spawn lv-fuse');
    fuse.append(btn('퓨즈 스킵 (진행 중인 사람 모두)', async () => { const e = await NET.sendSkipFuse(); toast(e || '퓨즈 스킵! 퓨즈 중인 사람들은 바로 획득할 수 있어요'); sfx(e ? 'bad' : 'win'); }, false, 'go wide'), el('small', '', '누른 순간 퓨즈 중인 접속자 모두 바로 획득. 다음 퓨즈는 다시 1시간 30분'));
    // 업데이트 3 그림대로: 메시지 -> 투표 -> 네모 4개(특성 럭 / 스냅 / 라이브 스폰 / 럭키블럭) -> 퓨즈에 추가 -> 코드 -> 신규 지형 / 장소 -> 퓨즈
    out.push(...pollAdminRows());
    const tabs = el('div', 'lv-tabs');
    for (const [k, label, ic] of ADMIN_TABS) {
      const b = btn('', () => { adminTab = k; sfx('click'); panelSig = ''; refreshPanel(); }, false, 'lv-tab' + (adminTab === k ? ' on' : ''));
      const im = el('img'); im.src = iconURL(ic); im.alt = ''; b.append(im, el('span', '', label)); b.setAttribute('aria-pressed', String(adminTab === k));
      tabs.append(b);
    }
    out.push(tabs);
    if (adminTab === 'events') {
      const ev = [svcAdminCard(), xmasAdminCard(), crowdAdminCard(), el('p', 'muted', '시간을 누르면 모든 플레이어에게 바로 켜져요.')];
      for (const id of LIVE_IDS.filter(k => EVENTS[k] && k !== 'bell' && !TB_ONLY_EVENTS.includes(k) && !XMAS_ADMIN.some(x => x[0] === k))) {
        const on = LIVE.events[id] > NET.now(), d = el('div', 'lv-ev' + (on ? ' on' : '')), ic = el('img'), info = el('div', '', LIVE_NAMES[id]), st = el('small', '', '');
        ic.src = iconURL(id); ic.alt = ''; st.id = 'lv-' + id; info.append(st);
        const times = el('div', 'lv-times');
        for (const [m, label] of [[10, '10분'], [30, '30분'], [60, '1시간'], [120, '2시간']]) times.append(btn(label, () => setLive(id, m, label), false, 'go'));
        if (on) times.append(btn('끄기', () => setLive(id, 0), false, 'on'));
        d.append(ic, info, times);
        ev.push(d);
      }
      ev.push(btn('이벤트 전부 끄기', () => setLive(null, 0), !LIVE_IDS.some(id => LIVE.events[id] > NET.now()), 'wide'));
        out.push(...ev);
    } else if (adminTab === 'snap') out.push(snap);
    else if (adminTab === 'spawn') out.push(spawn);
    else if (adminTab === 'tb') out.push(...tbAdminRows());
    else out.push(...blockSpawnRows());
    // 아래쪽: 퓨즈에 추가, 코드, 지형 · 장소 카드, 퓨즈 카드
    const place = el('div', 'lv-card'), fz = el('div', 'lv-card');
    place.append(...zoneRows(), ...villageRows(), tbAdminRows()[0]);
    fz.append(fuse, ...trioAdminRows());
    out.push(...fuseAddRows(), ...codeAdminRows(), el('h3', '', '지형 · 장소'), place, el('h3', '', '퓨즈'), fz);
    return out;
  },
  spawnpick() {
    if (!NET.admin) return [el('p', 'center no', '관리자만 쓸 수 있어요')];
    const send = d => async () => { const e = await NET.sendSpawn(d.id); toast(e || `${d.name} 스폰! 모두에게 보냈어요`); sfx(e ? 'bad' : 'win'); };
    const out = [btn('← 이벤트 탭으로', () => openPanel('live'), false, 'ghost wide'), el('p', 'muted', '캐릭터를 누르면 바로 모든 플레이어 맵에 떨어져요 (2분 동안 있어요)')];
    const group = (title, list) => { const g = el('div', 'grid'); for (const d of list) g.append(card({ id: d.id }, [`초당 ${fmt(d.income)}`], { button: send(d) })); out.push(el('h3', '', title), g); };
    out.splice(1, 0, btn('스폰 지우기 (모두에게서)', async () => { const e = await NET.sendSpawn('!clear'); toast(e || '스폰한 캐릭터와 럭키블럭을 모두에게서 지웠어요'); sfx(e ? 'bad' : 'drop'); }, false, 'sell wide spawn-clear'), el('small', 'muted', '이미 누가 가져간 것은 지워지지 않아요'));
    out.push(el('h3', '', '럭키블럭'), ...blockSpawnRows());
    ZONES.forEach((z, i) => group(`${i + 1}. ${z.name}`, ITEMS.filter(d => d.zone === i)));
    group('산타 마을 (크리스마스)', ITEMS.filter(d => isVil(d.zone)));
    for (const [kind, title] of [['event', '크리스마스 이벤트'], ['mini', '미니게임'], ['truck', '한정 트럭'], ['shop', '상점 캐릭터'], ['trio', '트리오 (머신 사라짐)'], ['holy', '홀리 퓨즈'], ['tbf', '트리버스터 숲 퓨즈'], ['fuse', '로얄 퓨즈 결과'], ['royal', '로얄 캐릭터']]) group(title, ITEMS.filter(d => d.kind === kind));
    for (const b of Object.values(LUCKY_BLOCKS)) group(b.name, b.drops.map(e => ITEM_BY_ID[e[0]]));
    return out;
  },
  // 트레이트 머신: 왼쪽 character(특성 받음) + 오른쪽 trait character(사라짐) -> 1시간 30분 뒤 특성 1개
  trait() {
    if (!traitOpen()) return [el('p', 'center muted', '트레이트 머신은 곧 출시돼요')];
    if (S.trait) {
      const left = traitLeft(), box = el('div', 'tm-run'), it = S.trait.left;
      box.append(card(it, [itemName(it), left > 0 ? '특성을 붙이는 중...' : '완성!']));
      if (left > 0) {
        const bar = el('div', 'fuse-bar'), fill = el('i'), tm = el('b', 'fuse-time', fuseTime(left)); fill.id = 'tm-fill'; tm.id = 'tm-time'; fill.style.width = `${(1 - left / TRAIT_MS) * 100}%`; bar.append(fill);
        return [box, tm, bar, el('p', 'muted center', '게임을 꺼도 시간이 흘러요. 끝나면 여기서 받을 수 있어요.')];
      }
      return [box, btn('받기', () => { const got = collectTrait(); if (got) { toast(`${TRAITS[got.trait].name} 특성(x${TRAITS[got.trait].mul})이 붙었어요! 인벤토리로 들어왔어요`); openPanel('trait'); } else refreshPanel(); }, false, 'go wide')];
    }
    for (const s of ['l', 'r']) if (traitPick[s] != null && !S.inv[traitPick[s]]) traitPick[s] = null;
    if (traitSel) {
      const other = traitPick[traitSel === 'l' ? 'r' : 'l'];
      const list = S.inv.map((o, k) => k).filter(k => k !== other && (traitSel === 'r' ? traitRightOk(S.inv[k]) : traitsOf(S.inv[k]).length < TRAIT_MAX)).sort((a, b) => itemIncome(S.inv[b]) - itemIncome(S.inv[a]));
      const out = [btn('← 트레이트 머신으로', () => { traitSel = null; sfx('click'); refreshPanel(); }, false, 'ghost wide'), el('h3', '', `${traitSel === 'l' ? '특성을 받을 캐릭터' : '재료 캐릭터 (사라짐)'} ${list.length}`)];
      if (list.length) { const g = el('div', 'grid'); for (const k of list) g.append(card(S.inv[k], [`초당 ${fmt(itemIncome(S.inv[k]))}`], { button: () => { traitPick[traitSel] = k; traitSel = null; sfx('grab'); refreshPanel(); } })); out.push(g); }
      else out.push(el('div', 'fuse-empty', traitSel === 'r' ? '넣을 수 있는 재료가 없어요. 비밀 등급이나 퓨즈 결과 중 기본 수익 100K 이상만 돼요' : '넣을 캐릭터가 없어요. 우리에 장착한 것은 먼저 해제하세요'));
      return out;
    }
    const slots = el('div', 'tm-slots');
    for (const [s, title] of [['l', 'character'], ['r', 'trait character']]) {
      const k = traitPick[s], it = k != null ? S.inv[k] : null, wrap = el('div', 'tm-slot');
      const b = btn('', () => { if (it) traitPick[s] = null; else traitSel = s; sfx('click'); refreshPanel(); }, false, 'slot' + (it ? ' full' : ' need'));
      if (it) { b.style.setProperty('--r', rarOf(it).color); b.append(pic(it)); b.title = b.ariaLabel = `${itemName(it)} 빼기`; } else { b.append(el('i', 'plus', '+')); b.ariaLabel = title + ' 넣기'; }
      wrap.append(el('small', '', title), b, el('em', '', it ? itemName(it) : s === 'l' ? '특성을 받을 캐릭터' : '비밀 · 퓨즈 결과 100K 이상'));
      slots.append(wrap);
    }
    const R2 = traitPick.r != null ? S.inv[traitPick.r] : null, luck = eventOn('traitluck'), out = [slots];
    const rowFor = tier => (luck ? TRAIT_LUCK_TABLE : TRAIT_TABLE)[tier];
    const odds = el('div', 'tm-odds'), row = traitRow(R2 || 'high', luck);
    for (const [k, w] of row) { const d = el('div', 'tm-odd'); d.style.setProperty('--r', TRAITS[k].color); const im = el('img'); im.src = iconURL('t_' + k); im.alt = ''; d.append(im, el('b', '', pct(w)), el('small', '', `${TRAITS[k].name} x${TRAITS[k].mul}`)); odds.append(d); }
    out.push(odds, el('p', 'muted center', R2 ? `재료 기본 수익 ${fmt(defOf(R2).income)} → ${traitTier(R2) === 'high' ? '700K 초과 확률표' : '100K~700K 확률표 (불, 번개)'}${luck ? ' · 특성럭!' : ''}` : `700K 넘는 재료면 이 확률, 100K~700K면 ${traitRow('mid', luck).map(([k, w]) => TRAITS[k].name + ' ' + pct(w)).join(' / ')}${luck ? ' · 특성럭!' : ''}`));
    const full = traitPick.l != null && traitPick.r != null;
    out.push(btn(full ? 'craft! (1시간 30분)' : '두 칸을 채워 주세요', () => { const e = startTrait(traitPick.l, traitPick.r); if (e === 'ok') { traitPick = { l: null, r: null }; toast('트레이트 머신 시작! 1시간 30분 뒤에 받으세요'); } else toast(e || '캐릭터를 확인해 주세요'); refreshPanel(); }, !full, 'go wide'));
    out.push(el('p', 'muted', '오른쪽에 넣은 캐릭터는 사라지고, 왼쪽 캐릭터에 특성이 하나 붙어요. 특성이 3개인 캐릭터에도 붙어요(최대 5개). 이미 가진 특성은 안 나와요.'));
    return out;
  },
  // 관리자: 트레이트 머신에 넣을 특성 고르기 (누르면 추가, 다시 누르면 빼기)
  traitpick() {
    if (!NET.admin) return [el('p', 'center no', '관리자만 쓸 수 있어요')];
    const has = new Set(LIVE.traitAdd), base = new Set([...TRAIT_TABLE.mid, ...TRAIT_TABLE.high].map(e => e[0]));
    const out = [btn('← 관리자 패널로', () => openPanel('live'), false, 'ghost wide'), el('p', 'muted', '특성을 누르면 트레이트 머신 확률에 들어가요. 다시 누르면 빠져요. 원래 들어 있는 특성(불, 번개, 산타, 무지개)은 표시만 돼요')];
    const g = el('div', 'tp-grid');
    for (const [k, T] of Object.entries(TRAITS)) {
      const on = has.has(k), fixed = base.has(k), b = btn('', async () => { const e = await NET.setTraitAdd(k, !on); toast(e || (on ? `${T.name} 특성을 뺐어요` : `${T.name} 특성 추가! (${pct(traitAddPct(T.mul))})`)); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); }, fixed, 'tp' + (on ? ' on' : ''));
      const im = el('img'); im.src = iconURL('t_' + k); im.alt = '';
      b.style.setProperty('--r', T.color); b.append(im, el('b', '', `${T.name} x${T.mul}`), el('small', '', fixed ? '원래 들어 있음' : on ? '추가됨 ✓' : `추가하면 ${pct(traitAddPct(T.mul))}`));
      g.append(b);
    }
    out.push(g);
    return out;
  },
  // 관리자: 퓨즈에 넣을 캐릭터 고르기 (누르면 추가, 다시 누르면 빼기)
  fusepick() {
    if (!NET.admin) return [el('p', 'center no', '관리자만 쓸 수 있어요')];
    const has = new Set(LIVE.fuseAdd), out = [btn('← 관리자 패널로', () => openPanel('live'), false, 'ghost wide'), el('p', 'muted', '캐릭터를 누르면 모두의 퓨즈 결과에 들어가요. 다시 누르면 빠져요. 확률은 기본 수익으로 정해져요')];
    const toggle = d => async () => { const add = !has.has(d.id), e = await NET.setFuseAdd(d.id, add); toast(e || (add ? `${d.name} 퓨즈에 추가! (${pct(fuseAddPct(d.income))})` : `${d.name} 퓨즈에서 뺐어요`)); sfx(e ? 'bad' : 'win'); panelSig = ''; refreshPanel(); };
    const group = (title, list) => { const g = el('div', 'grid'); for (const d of list) g.append(card({ id: d.id }, [`초당 ${fmt(d.income)}`, has.has(d.id) ? '퓨즈에 있음 ✓' : `추가하면 ${pct(fuseAddPct(d.income))}`], { button: toggle(d) })); out.push(el('h3', '', title), g); };
    ZONES.forEach((z, i) => group(`${i + 1}. ${z.name}`, ITEMS.filter(d => d.zone === i)));
    group('산타 마을 (크리스마스)', ITEMS.filter(d => isVil(d.zone)));
    for (const [kind, title] of [['event', '크리스마스 이벤트'], ['mini', '미니게임'], ['truck', '한정 트럭'], ['shop', '상점 캐릭터'], ['trio', '트리오'], ['holy', '홀리 퓨즈'], ['tbf', '트리버스터 숲 퓨즈'], ['fuse', '로얄 퓨즈 결과'], ['royal', '로얄 캐릭터']]) group(title, ITEMS.filter(d => d.kind === kind));
    for (const bl of Object.values(LUCKY_BLOCKS)) group(bl.name, bl.drops.map(e => ITEM_BY_ID[e[0]]));
    return out;
  },
  login() {
    if (NET.user) return [el('p', 'center', `${NET.user.name}님으로 로그인했어요`), btn('확인', () => openPanel('login'), false, 'go wide')];
    const f = el('form', 'lgn'), n = el('input'), p = el('input'), m = el('p', 'code-msg no', loginMsg), acts = el('div', 'acts');
    n.id = 'lname'; n.placeholder = '닉네임 (2~12자)'; n.maxLength = 12; n.autocomplete = 'username'; n.setAttribute('aria-label', '닉네임');
    p.id = 'lpw'; p.type = 'password'; p.placeholder = '비밀번호 (6자 이상)'; p.autocomplete = 'current-password'; p.setAttribute('aria-label', '비밀번호');
    m.setAttribute('role', 'status');
    const go = async isNew => {
      if (NET.busy) return;
      loginMsg = ''; refreshPanel();
      const err = isNew ? await NET.signUp(n.value, p.value) : await NET.signIn(n.value, p.value);
      if (err) { loginMsg = err; sfx('bad'); refreshPanel(); return; }
      loginMsg = ''; if ($('lpw')) $('lpw').value = '';
      toast(`${NET.user.name}님 ${isNew ? '가입을 환영해요!' : '어서 오세요!'}`); sfx('win');
      if (NET.choice) openBuilding('savepick'); else if (loginBack) openBuilding(loginBack); else openPanel('login');
      loginBack = null;
    };
    const login = el('button', 'go', NET.busy ? '확인 중...' : '로그인');
    if (/회원가입/.test(loginMsg)) acts.classList.add('hint');
    login.disabled = NET.busy || NET.state !== 'ready';
    acts.append(login, btn('회원가입', () => go(true), NET.busy || NET.state !== 'ready', 'sell'));
    f.append(n, p, m, acts);
    f.onsubmit = e => { e.preventDefault(); go(false); };
    const top = el('p', 'lgn-top'); top.append('처음이에요? 닉네임과 비밀번호를 정하고 ', el('b', '', '회원가입'), '을 누르세요');
    const out = [top, f, el('p', 'muted', '처음이면 쓰고 싶은 닉네임과 비밀번호를 적고 회원가입을 누르세요. 로그인하면 진행 상황이 계정에 저장되고 다른 기기에서도 이어서 할 수 있어요.'), el('p', 'muted', '비밀번호 찾기는 없어요. 잊지 않게 꼭 기억해 두세요.')];
    if (NET.state !== 'ready') out.unshift(el('p', 'no center', NET.state === 'fail' ? '온라인에 연결하지 못했어요' : '온라인에 연결하는 중...'));
    return out;
  },
  savepick() {
    if (!NET.choice) return [el('p', 'center', '저장을 골랐어요'), btn('확인', () => openPanel('savepick'), false, 'go wide')];
    const box = el('div', 'pick'), when = t => (t ? new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');
    for (const [k, title] of [['local', '이 기기 저장'], ['remote', '계정 저장']]) {
      const v = saveSummary(NET.choice[k]), c = el('div', 'pick-c');
      c.append(el('b', '', title), el('span', '', `코인 ${fmt(v.coins)}`), el('span', '', `캐릭터 ${v.items}개`), el('span', '', `훔친 수 ${v.steals}`), el('small', '', `마지막 저장 ${when(v.at)}`),
        btn('이걸로 하기', () => { if (!confirm(`${title}으로 할까요? 다른 쪽 진행 상황은 사라져요.`)) return; NET.pick(k); toast(`${title}을 불러왔어요`); openPanel('savepick'); }, false, k === 'remote' ? 'go' : 'sell'));
      box.append(c);
    }
    return [el('p', '', '이 기기와 계정에 서로 다른 진행 상황이 있어요. 어느 쪽으로 할까요?'), box, el('p', 'muted', '고르지 않은 쪽은 사라져요.')];
  },
  code() {
    const f = el('form'), i = el('input'), go = el('button', 'submit', '제출하기'), acts = el('div', 'acts'), msg = el('p', 'code-msg ' + (codeMsg ? (codeMsg.ok ? 'ok' : codeMsg.sold ? 'no sold' : 'no') : ''), codeMsg ? codeMsg.text : '');
    i.id = 'code'; i.placeholder = '코드를 입력하세요'; i.autocomplete = 'off'; i.maxLength = 30; i.setAttribute('aria-label', '코드');
    msg.setAttribute('role', 'status');
    acts.append(go, btn('닫기', () => openPanel('code'), false, 'ghost'));
    f.append(i, msg, acts);
    f.onsubmit = e => {
      e.preventDefault();
      if (!i.value.trim()) return;
      const text = redeem(i.value), ok = text.startsWith('보상') || text === 'succeeded!', sold = text === 'sold out!';
      codeMsg = { text, ok, sold, n: (codeMsg ? codeMsg.n : 0) + 1 };
      if (ok) i.value = ''; else sfx('bad');
      refreshPanel();
    };
    const d = el('p', 'desc'); d.append('가지고 있는 코드를 적으면', el('br'), '숨겨진 보상을 받을 수 있어요!');
    return [d, f];
  },
  inv() { return [...blockRows(), ...winterRows(), ...weaponRows(), ...BUILD.invList()]; },
  bulk() {
    const list = [...bulkGot].sort((a, b) => itemIncome(b.it) - itemIncome(a.it)), top = list[0];
    const secrets = list.filter(g => defOf(g.it).rarity === 'secret').length, fresh = list.filter(g => g.first).length;
    const sum = el('p', 'bulk-sum', `${list.length}개를 깠어요${secrets ? ` · 비밀 ${secrets}개!` : ''}${fresh ? ` · 새 캐릭터 ${fresh}개` : ''}`);
    if (top) sum.append(el('small', '', `가장 좋은 캐릭터: ${itemName(top.it)} (초당 ${fmt(itemIncome(top.it))})`));
    const acts = el('div', 'bar');
    acts.append(btn('인벤토리로', () => openPanel('inv'), false, 'go'), btn('최고 캐릭터 우리에 넣기', bestPenUI, penIsBest(), 'go'));
    const g = el('div', 'grid');
    for (const { it, first } of list) { const c = card(it, [`초당 ${fmt(itemIncome(it))}`]); if (first) c.append(el('i', 'new-tag', 'NEW')); g.append(c); }
    return [sum, acts, g];
  },
  invList() {
    const slots = el('div', 'slots');
    for (let k = 0; k < BALANCE.penSlots; k++) {
      const it = S.pen[k], b = btn(it ? '' : '빈 칸', () => { if (!unequip(k)) toast('인벤토리가 꽉 찼어요'); sfx('drop'); refreshPanel(); }, !it, 'slot' + (it ? ' full' : ''));
      if (it) { b.style.setProperty('--r', it.gold ? '#ffd23f' : rarOf(it).color); b.append(pic(it), el('small', '', `초당 ${fmt(itemIncome(it))}`)); if (traitsOf(it).length) b.append(badges(it)); b.title = b.ariaLabel = `${itemName(it)} 해제`; }
      slots.append(b);
    }
    const h1 = el('h3', '', `우리에 장착 ${S.pen.length}/${BALANCE.penSlots}`), h2 = el('h3', '', `보관함 ${S.inv.length}/${BALANCE.invSlots}`);
    h1.append(el('span', 'ok', `초당 ${fmt(totalIncome())} 코인`));
    const order = S.inv.map((it, k) => k).sort((a, b) => {
      const A = S.inv[a], B = S.inv[b];
      return sortBy === 'rarity' ? rarOf(B).order - rarOf(A).order || itemIncome(B) - itemIncome(A) : itemIncome(B) - itemIncome(A);
    });
    const bar = el('div', 'bar'), sort = (id, name) => btn(name, () => { sortBy = id; refreshPanel(); }, false, sortBy === id ? 'on' : '');
    bar.append(sort('rarity', '등급순'), sort('income', '수익순'), btn('최고 캐릭터 우리에 넣기', bestPenUI, selecting || penIsBest(), 'go'), btn(selecting ? '선택 취소' : '여러 개 팔기', () => { selecting = !selecting; picked.clear(); refreshPanel(); }, !S.inv.length, selecting ? 'on' : ''));
    if (selecting) bar.append(btn(`${picked.size}개 팔기 (${fmt([...picked].reduce((a, k) => a + sellPrice(S.inv[k]), 0))} 코인)`, () => { const sum = sellInv(picked); picked.clear(); selecting = false; sfx('sell'); toast(`${fmt(sum)} 코인에 팔았어요`); refreshPanel(); }, !picked.size, 'sell'));
    if (!S.inv.length) return [h1, slots, h2, el('p', 'muted', S.steals ? '보관 중인 물건이 없어요.' : '위쪽 지형에서 물건을 훔쳐 라인을 넘어 오면 여기로 들어와요!')];
    const g = el('div', 'grid');
    for (const k of order) {
      const it = S.inv[k], lines = [`초당 ${fmt(itemIncome(it))}`];
      if (selecting) g.append(card(it, [...lines, `${fmt(sellPrice(it))} 코인`], { on: picked.has(k), button: () => { picked.has(k) ? picked.delete(k) : picked.add(k); refreshPanel(); } }));
      else g.append(card(it, lines, { acts: [
        btn('장착', () => { if (equip(k)) sfx('grab'); else toast('우리는 5칸까지예요. 먼저 하나를 해제하세요'); refreshPanel(); }, false, 'go'),
        btn(fmt(sellPrice(it)), () => { sellInv([k]); sfx('sell'); refreshPanel(); }, false, 'sell'),
      ] }));
    }
    for (const b of g.querySelectorAll('.sell')) b.title = b.ariaLabel = `${b.textContent} 코인에 팔기`;
    return [h1, slots, h2, bar, g];
  },
  // 트리버스터 도끼 상점: 도끼 하나를 단계별로 강화. n단계면 n번째 숲까지 흔들 수 있음
  // 업데이트 6 (손그림): 트리버스터 상점. 카드 = 왼쪽 그림 | 지그재그 찢어진 경계 | 오른쪽 이름·4칸·버튼
  axe() {
    const lv = S.axeLv, c = axeCost();
    const card = (art, title, sub, ...rest) => { const d = el('div', 'tcard'), a = el('div', 'tc-art'), m = el('div', 'tc-main'); a.append(art); m.append(el('b', 'tc-title', title)); if (sub) m.append(el('small', 'tc-sub', sub)); m.append(...rest); d.append(a, el('i', 'tc-tear'), m); return d; };
    const img = key => { const i = el('img'); i.src = iconURL(key); i.alt = ''; return i; };
    const cells = drops => { const g = el('div', 'tc-cells'); for (const [id, w] of drops) { const d = ITEM_BY_ID[id], t = el('div', 'lb-drop' + (d.rarity === 'secret' ? ' sec' : '')); t.style.setProperty('--r', RARITY[d.rarity].color); t.title = `${d.name} · ${RARITY[d.rarity].name} · 초당 ${fmt(d.income)}`; t.append(pic({ id }, 'main'), el('em', '', pct(w))); g.append(t); } return g; };
    const out = [];
    // 1. 이클립스 럭키블럭: 4칸 + 버튼 3개
    { const b = LUCKY_BLOCKS.eclipse, buys = el('div', 'tc-buys');
      b.packs.forEach((k, n) => {
        const bt = btn('', () => { if (buyBlocks('eclipse', n)) { sfx('buy'); toast(`이클립스 럭키블럭 ${k.n}개를 샀어요! 인벤토리에서 깔 수 있어요`); } else { sfx('bad'); toast('코인이 부족해요'); } panelSig = ''; refreshPanel(); }, S.coins < k.cost, 'lb-buy' + (n ? ' gold' : ''));
        bt.append(el('small', '', `${k.n}x`)); if (k.was) bt.append(el('s', '', fmt(k.was))); bt.append(el('b', '', fmt(k.cost))); buys.append(bt);
      });
      out.push(card(img(b.icon), 'Eclipse Lucky Block', `이클립스 럭키블럭 · 가진 개수 ${blocksOf('eclipse')}개`, cells(b.drops), buys)); }
    // 2. 캔디 케인 2배
    { const on2 = cane2xOn();
      out.push(card(img('cane'), 'Candy Cane 2x', on2 ? `켜짐 · ${clockText(S.cane2x - Date.now())} 남음` : '10분 동안 줍는 캔디 케인이 2배',
        btn(on2 ? '사용 중' : `Price · ${fmt(CANE2X_COST)}`, () => { const e = buyCane2x(); toast(e || '캔디 케인 2배! 10분 동안 캔디 케인을 2개씩 주워요'); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, on2 || S.coins < CANE2X_COST, 'go tc-price'))); }
    // 3. 도끼 강화
    out.push(card(img('treebuster'), lv ? `${AXE_NAMES[lv - 1]} (${lv}단계)` : '도끼 없음', lv >= AXE_COSTS.length ? '모든 숲의 나무를 흔들 수 있어요!' : `다음: ${AXE_NAMES[lv]} → ${ZONES[TB_FORESTS[lv]].name} 나무`,
      c === null ? el('p', 'ok center', '최고 단계예요') : btn(`${AXE_NAMES[lv]}로 강화 · ${fmt(c)}`, () => { const e = buyAxe(); toast(e || `${AXE_NAMES[S.axeLv - 1]}! 이제 ${ZONES[TB_FORESTS[S.axeLv - 1]].name} 나무를 흔들 수 있어요`); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, S.coins < c, 'go tc-price')));
    out.push(el('p', 'muted', '나무 옆에서 들기(E)를 누르고 가만히 있으면 흔들려요. 떨어진 캐릭터는 들고 로비로 오면 인벤토리로 들어가요. 흔든 나무는 20초 쉬어요.'));
    // 4. 숲 목록
    for (const k of TB_FORESTS) {
      const A = TB_AREAS[k], ok = lv >= A.lv;
      const d = card(pic({ id: A.drops[A.drops.length - 1][0] }, 'main'), A.tree, `${AXE_NAMES[A.lv - 1]} 필요 · ${ok ? '흔들 수 있음' : '잠김'}`, cells(A.drops));
      d.classList.add(ok ? 'ok' : 'lock'); out.push(d);
    }
    return out;
  },
  // 업데이트 5: 이클립스 룰렛 (판이 돌고 멈춘 칸이 상품)
  spin() {
    const wrap = el('div', 'wheel-wrap' + (spinning ? ' run' : '')), cv2 = wheelCanvas(300), ptr = el('i', 'wheel-ptr');
    cv2.className = 'wheel'; cv2.style.transform = `rotate(${wheelAngle}deg)`;
    wrap.append(el('i', 'wheel-rays'), el('i', 'wheel-halo'), cv2, ptr);
    const go = btn(spinning ? '돌아가는 중...' : S.spins ? '돌리기! (1회)' : '돌릴 수 있는 횟수가 없어요', () => {
      const k = spinWheel(); if (k === null) return;
      spinning = true; sfx('click'); panelSig = ''; refreshPanel(); wheelWin = '';
      const seg = 360 / WHEEL.length, target = 360 * 5 + (360 - (k + 0.5) * seg) - (wheelAngle % 360);
      wheelAngle += target;
      const w = document.querySelector('.wheel'); if (w) { w.style.transition = 'transform 3.2s cubic-bezier(.12,.7,.15,1)'; w.style.transform = `rotate(${wheelAngle}deg)`; }
      setTimeout(() => { spinning = false; const p = WHEEL[k]; wheelWin = p.name; toast(p.coins ? `이클립스 룰렛: ${p.name} 코인!` : `이클립스 룰렛: ${p.name}! 인벤토리에서 까세요`); sfx(p.block ? 'abuse' : 'win'); burst(SPIN_AT.x, SPIN_AT.y - 80, p.color, 40); panelSig = ''; refreshPanel(); }, calmMotion ? 300 : 3300);
    }, !S.spins || spinning, 'go wide');
    const table = el('div', 'wheel-odds');
    for (const w of WHEEL) { const d = el('span', ''); d.style.setProperty('--c', w.color); d.append(el('b', '', w.name), el('em', '', w.pct + '%')); table.append(d); }
    const win = wheelWin ? [el('div', 'wheel-win', wheelWin + '!')] : [];
    return [wrap, ...win, go, el('p', 'muted center', '이클립스가 매시 정각에 열릴 때마다 1회(쌓이지 않음). 관리자가 모두에게 줄 때도 1회'), table];
  },
  eggtower() {
    const n = S.shards || 0, out = [];
    const head = el('div', 'axe-head'), ic = el('img'); ic.src = iconURL('shard'); ic.alt = '';
    head.append(ic, el('b', '', `알 조각 ${n}개`), el('small', 'muted', '알 조각 이벤트(2시간마다 10분) 동안 나무를 흔들면 20% 확률로 나와요'));
    out.push(head);
    for (const [id, e] of Object.entries(EGGS)) {
      const open = eggOpen(id);
      if (e.limited && !open) continue;   // 한정판 알: 관리자가 켠 10분 동안만 보임
      const d = el('div', 'egg-row' + (e.limited ? ' lim' : '')), im = el('img'), info = el('div', ''), bar = el('div', 'egg-bar'), fill = el('i');
      im.src = iconURL('egg_' + id); im.alt = '';
      fill.style.width = Math.min(100, n / e.cost * 100) + '%'; bar.append(fill);
      const pets = el('div', 'egg-pets');
      for (const pid of e.pets) { const pi = el('img'); pi.src = iconURL('pet_' + pid); pi.alt = PETS[pid].name; pi.title = `${PETS[pid].name} ${PETS[pid].pct}% · ${PETS[pid].desc}`; pets.append(pi); }
      const tm = el('small', 'lim-t'); if (e.limited) tm.id = 'lv-limegg-tower';
      info.append(el('b', '', e.name + (e.limited ? ' · 한정판!' : '')), el('small', 'muted', `조각 ${e.cost}개 · 가진 알 ${eggsOf(id)}개`), ...(e.limited ? [tm] : []), bar, pets);
      d.append(im, info, btn('만들기', () => { const er = makeEgg(id); toast(er || `${e.name} 완성! 얼음 숲의 펫 부화기에서 부화시키세요`); if (er) sfx('bad'); panelSig = ''; refreshPanel(); }, n < e.cost || !open, 'go'));
      out.push(d);
    }
    out.push(el('p', 'muted', '펫 효과는 장착한 펫 하나만 적용돼요. 펫 이름을 길게 보면 확률과 효과가 나와요'));
    return out;
  },
  incub() {
    const out = [], left = hatchLeft(), ready = S.hatch && left <= 0;
    const head = el('div', 'axe-head'), ic = el('img'); ic.src = iconURL('egg_' + (S.hatch ? S.hatchEgg || 'xmas' : 'xmas')); ic.alt = '';
    head.append(ic, el('b', '', ready ? '부화 완료!' : S.hatch ? `${EGGS[S.hatchEgg || 'xmas'].name} 부화 중` : `가진 알 ${totalEggs()}개`), el('small', 'muted', S.hatch && !ready ? '' : '알 1개 → 5분 → 펫 1마리'));
    const tm = el('small', 'muted'); tm.id = 'hatch-time'; if (S.hatch && !ready) head.append(tm);
    out.push(head);
    if (ready) out.push(btn('펫 받기!', () => { const id = collectHatch(); if (id) toast(`${PETS[id].name}이(가) 태어났어요! (${PETS[id].desc}) 인벤토리에서 장착하세요`); panelSig = ''; refreshPanel(); }, false, 'go wide'));
    else if (!S.hatch) {
      const owned = Object.keys(EGGS).filter(id => eggsOf(id));
      if (!owned.length) out.push(el('p', 'muted center', '알이 없어요. 알 제작 타워에서 만드세요'));
      for (const id of owned) out.push(btn(`${EGGS[id].name} 넣고 부화 (${eggsOf(id)}개)`, () => { const e = startHatch(id); toast(e || '부화 시작! 5분 뒤에 펫이 나와요'); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, false, 'go wide'));
    }
    for (const [eid, e] of Object.entries(EGGS)) {
      const g = el('div', 'pet-odds');
      for (const id of e.pets) { const d = PETS[id], c = el('div', ''), im = el('img'); im.src = iconURL('pet_' + id); im.alt = ''; c.append(im, el('b', '', d.name), el('em', '', d.pct + '%'), el('small', '', d.desc)); g.append(c); }
      out.push(el('h3', '', `${e.name}에서 나오는 펫${e.limited ? ' (한정판)' : ''}`), g);
    }
    return out;
  },
  speed() {
    const now = BALANCE.baseSpeed + S.speedLv, big = el('div', 'big'), packs = el('div', 'packs'), next = ZONES.find(z => z.owner.req > now);
    big.append(el('span', '', now), el('i', '', '▶'), el('em', '', Math.min(now + BALANCE.speedStep, BALANCE.baseSpeed + BALANCE.maxSpeedLv)));
    for (const n of [1, 5, 10]) {
      const cost = speedPackCost(n), b = btn(`+${n * BALANCE.speedStep}`, () => { if (buySpeed(n)) toast(`스피드 ${BALANCE.baseSpeed + S.speedLv}!`); refreshPanel(); }, cost === null || S.coins < cost, 'go');
      b.append(el('small', '', cost === null ? '최대 초과' : `${fmt(cost)} 코인`));
      packs.append(b);
    }
    const info = el('p', 'muted', next ? `다음 지형 "${next.name}"까지 스피드 ${next.owner.req - now} 남았어요` : '모든 지형에서 훔칠 수 있어요!');
    info.style.textAlign = 'center';
    return [big, packs, info, ...ZONES.map((z, i) => {
      const ok = speedStat() >= z.owner.req;
      return row(`${i + 1}. ${z.name}`, `필요 스피드 ${z.owner.req}`, el('b', ok ? 'ok' : 'no', ok ? '훔치기 가능' : '부족'));
    })];
  },
  fuse() {
    if (trioReleased() && !holyReleased() && !S.fuse) return [el('p', 'center muted', '로얄 퓨즈는 끝났어요. 홀리 퓨즈를 기다려 주세요!')];
    if (S.fuse && fuseLeft() <= 0) {
      const d = el('div', 'fuse-done');
      d.append(el('em', '', '?'), el('b', '', '퓨즈 완성!'), el('span', 'muted', '어떤 캐릭터가 나왔을까요?'));
      return [d, btn('획득', () => { const got = collectFuse(); if (got) { openPanel('fuse'); reveal(got); } }, false, 'go wide')];
    }
    if (S.fuse) {
      const time = el('b', 'fuse-time', fuseTime(fuseLeft())), bar = el('div', 'fuse-bar'), fill = el('i');
      time.id = 'fuse-time'; fill.id = 'fuse-fill'; bar.append(fill);
      return [fuseSlots(S.fuse.mats), oddsList(S.fuse.mats, !!S.fuse.luck), time, bar, el('p', 'muted center', '게임을 꺼도 시간이 흘러요. 끝나면 여기서 획득할 수 있어요.')];
    }
    const mats = fusePick.map(k => S.inv[k]), full = mats.length === BALANCE.fuseSlots, luck = eventOn('fuseluck');
    const go = btn(full ? `${luck ? '퓨즈럭 ' : ''}퓨즈 (1시간 30분)` : `재료 ${BALANCE.fuseSlots - mats.length}개를 더 넣어 주세요`, () => { if (startFuse(fusePick)) { fusePick = []; toast('퓨즈 시작! 1시간 30분 뒤에 완성돼요'); } refreshPanel(); $('p-body').scrollTop = 0; }, !full, 'go wide');
    const hint = el('p', 'muted center', allSecret(mats) ? '비밀 4개! 라 퓨즈와 썬이 나올 수 있어요.' : '넣은 재료의 등급에 따라 결과가 달라요. 비밀을 넣으면 로얄 캐릭터!');
    const out = [fuseSlots(mats, k => { fusePick.splice(k, 1); sfx('drop'); refreshPanel(); }), mats.length ? oddsList(mats, luck) : el('div', 'fuse-empty', '재료를 넣으면 나올 수 있는 캐릭터와 확률이 보여요'), hint, go];
    const list = S.inv.map((it, k) => k).filter(k => fuseable(S.inv[k]) && !fusePick.includes(k)).sort((a, b) => rarOf(S.inv[b]).order - rarOf(S.inv[a]).order || itemIncome(S.inv[a]) - itemIncome(S.inv[b]));
    out.push(el('h3', '', `보관함에서 고르기 ${list.length}`));
    if (list.length) {
      const g = el('div', 'grid');
      for (const k of list) g.append(card(S.inv[k], [`초당 ${fmt(itemIncome(S.inv[k]))}`], { button: () => { if (full) { toast('재료 칸이 다 찼어요'); return; } fusePick.push(k); sfx('grab'); refreshPanel(); } }));
      out.push(g);
    } else out.push(el('p', 'muted', '넣을 수 있는 물건이 없어요. 우리에 장착한 것은 먼저 해제하세요.'));
    out.push(el('p', 'muted', '넣은 4개는 사라져요. 지형에서 훔친 캐릭터만 넣을 수 있어요 (퓨즈 결과 제외).'));
    return out;
  },
  // 트리버스터 숲 퓨즈: 로얄 퓨즈와 같은 방식(재료 4개 -> 1시간 30분 -> 1개), 따로 돌아감
  // 업데이트 6: 인첸트 머신 (퓨즈 머신 자리). 정각마다 줄마다 2개, 1초 지나면 SOLD OUT!!
  // 크리스마스 블랙마켓 (손그림): 블랙마켓 럭키블럭 1개 / 10개 묶음 / 속도 1.2배 10분
  bmarket() {
    const b = LUCKY_BLOCKS.bmarket, out = [];
    const card = (art, title, sub, ...rest) => { const d = el('div', 'tcard bm-card'), a = el('div', 'tc-art'), m = el('div', 'tc-main'); a.append(art); m.append(el('b', 'tc-title', title)); if (sub) m.append(sub instanceof Node ? sub : el('small', 'tc-sub', sub)); m.append(...rest); d.append(a, el('i', 'tc-tear'), m); return d; };
    const img = key => { const i = el('img'); i.src = iconURL(key); i.alt = ''; return i; };
    const cells = () => { const g = el('div', 'tc-cells'); for (const [id, w] of b.drops) { const d = ITEM_BY_ID[id], t = el('div', 'lb-drop' + (d.rarity === 'secret' ? ' sec' : '')); t.style.setProperty('--r', RARITY[d.rarity].color); t.title = `${d.name} · ${RARITY[d.rarity].name} · 초당 ${fmt(d.income)}`; t.append(pic({ id }, 'main'), el('em', '', pct(w))); g.append(t); } return g; };
    const buy = n => () => { const k = b.packs[n]; if (buyBlocks('bmarket', n)) { sfx('buy'); toast(`블랙마켓 럭키블럭 ${k.n}개를 샀어요! 인벤토리에서 깔 수 있어요`); } else { sfx('bad'); toast('코인이 부족해요'); } panelSig = ''; refreshPanel(); };
    const price = (k, n) => { const bt = btn('', buy(n), S.coins < k.cost, 'go bm-buy' + (k.was ? ' best' : '')); bt.append(el('small', '', `${k.n}x`)); if (k.was) bt.append(el('s', '', fmt(k.was))); bt.append(el('b', '', fmt(k.cost))); return bt; };
    out.push(el('p', 'bm-hello center', '🎄 쉿... 크리스마스에만 열리는 블랙마켓이에요'));
    out.push(card(img(b.icon), 'Black Market Lucky Block', `블랙마켓 럭키블럭 · 가진 개수 ${blocksOf('bmarket')}개`, cells(), price(b.packs[0], 0)));
    { const pk = el('div', 'bm-pack'); for (let k = 0; k < 3; k++) pk.append(img(b.icon)); out.push(card(pk, '10x Bundle', '블랙마켓 럭키블럭 10개 묶음', price(b.packs[1], 1))); }
    { const on = bmSpeedOn(), sub = el('small', 'tc-sub', ''); sub.id = 'bm-speed-left'; sub.textContent = on ? `켜짐 · ${clockText(S.bmSpeed - Date.now())} 남음` : '10분 동안 이동 속도 1.2배';
      out.push(card(img('bmspeed'), 'Speed x1.2 · 10분', sub, btn(`${on ? '10분 더' : '사기'} · ${fmt(BM_SPEED.cost)}`, () => { const e = buyBmSpeed(); toast(e || '속도 1.2배! 10분 동안 빨라져요'); if (e) sfx('bad'); panelSig = ''; refreshPanel(); }, S.coins < BM_SPEED.cost, 'go wide'))); }
    out.push(el('p', 'muted center', '블랙마켓 럭키블럭은 여기서만 팔아요. 홀리 고스트(3%)는 한정 트럭 재료예요.'));
    return out;
  },
  // 공개 서버: 전체 참여 인원 + 내 서버 + 만들기 + 목록(참가!)
  server() {
    const top = el('div', 'sv-total'), num = el('b', '', `${crowdCount()}명`); num.id = 'sv-total';
    top.append(el('span', '', '🌐 전체 참여 인원'), num);
    const out = [top];
    const ico = document.querySelector('[data-panel=server] svg');
    if (NET.state !== 'ready') return [...out, ...soon(ico, NET.state === 'fail' ? '온라인에 연결하지 못했어요' : '온라인에 연결하는 중...', NET.state === 'fail' ? '인터넷 연결을 확인하고 다시 시도해 주세요.' : '잠시만 기다려 주세요.', NET.state === 'fail')];
    if (!NET.user) return [...out, ...soon(ico, '로그인하면 서버에 참가할 수 있어요', '공개 서버를 만들거나 [참가!]를 눌러 친구랑 같은 서버에서 놀아요. 서버마다 최대 ' + SERVER_MAX + '명이에요.'), btn('로그인 / 회원가입', () => { loginBack = 'server'; openPanel('login'); }, false, 'go wide')];
    if (SV.sid) {
      const box = el('div', 'sv-mine'), head = el('div', 'sv-head'), mem = el('div', 'sv-mem');
      head.append(el('b', '', (SV.room && SV.room.name) || '내 서버'), el('em', '', `참가 인원 ${SV.size()}/${SERVER_MAX}`));
      for (const m of SV.members()) mem.append(el('span', m.me ? 'me' : '', (m.host ? '👑 ' : '') + m.n + (m.me ? ' (나)' : '')));
      box.append(head, mem, el('small', 'muted', S.weapon ? '친구 옆에서 F 또는 [때리기]를 누르면 넘어뜨려요! 넘어진 친구는 들고 있던 캐릭터를 떨어뜨려요' : '무기를 장착하면 친구를 때려 넘어뜨릴 수 있어요 (상점 → 무기고, 인벤토리에서 장착)'),
        btn('서버 나가기', async () => { await SV.leave(); sfx('click'); }, SV.busy, 'sell wide sv-leave'));
      out.push(box);
    }
    out.push(btn('+ 공개 서버 만들기', async () => { const e = await SV.create(); if (e) { toast(e); sfx('bad'); } else sfx('win'); }, SV.busy, 'go wide sv-create'));
    if (SV.msg) { const m = el('p', 'tr-msg center', SV.msg); m.setAttribute('role', 'status'); out.push(m); }
    const list = SV.servers();
    out.push(el('h3', '', `공개 서버 ${list.length}개`));
    if (!list.length) out.push(el('p', 'muted center', '아직 열린 서버가 없어요. 첫 서버를 만들어 보세요!'));
    for (const s of list) {
      const c = el('div', 'sv-card' + (s.mine ? ' mine' : '')), info = el('div', 'sv-info');
      info.append(el('b', '', s.name), el('small', '', `👑 ${s.hn}`));
      const n = el('span', 'sv-n' + (s.n >= SERVER_MAX ? ' full' : ''), `${s.n}/${SERVER_MAX}명`);
      c.append(info, n, s.mine ? el('em', 'sv-in', '참가 중') : btn(s.full ? 'FULL' : '참가!', async () => { const e = await SV.join(s.id); if (e) { toast(e); sfx('bad'); } else sfx('win'); }, s.full || SV.busy, 'go sv-join'));
      out.push(c);
    }
    return out;
  },
  // 한정 트럭: 초코칩 쿠키 대장 + 홀리 고스트 = 쿠키 고스트 (남은 수량이 0이면 못 만듦)
  truck() {
    if (!truckOn()) return [el('p', 'center muted', '트럭이 떠났어요')];
    const [ia, ib] = TRUCK.recipe, has = id => S.inv.filter(o => o.id === id).length, left = truckStock();
    const slot = (id, n) => { const d = el('div', 'tr-slot' + (n ? ' ok' : '')), def = ITEM_BY_ID[id]; d.append(pic({ id }, 'main'), el('b', '', def.name), el('small', '', `초당 ${fmt(def.income)} · ${n ? '보유 ' + n : '없음'}`)); return d; };
    const box = el('div', 'tr-recipe'), res = el('div', 'tr-slot out'), od = ITEM_BY_ID[TRUCK.out];
    res.append(pic({ id: TRUCK.out }, 'main'), el('b', '', od.name), el('small', '', `초당 ${fmt(od.income)}`));
    box.append(slot(ia, has(ia)), el('span', 'tr-op', '+'), slot(ib, has(ib)), el('span', 'tr-op', '='), res);
    const st = el('p', 'tr-left center', `남은 수량: ${left}`); st.id = 'truck-left';
    const ok = has(ia) && has(ib);
    const go = left > 0 ? btn(ok ? '만들기' : '재료가 부족해요', () => { const r = craftTruck(); if (r.err) { feed(r.err === 'SOLD OUT!!' ? `${od.name} SOLD OUT!!` : r.err); sfx('bad'); } else reveal(r, TRUCK_AT, '한정 트럭!'); panelSig = ''; refreshPanel(); }, !ok, 'go wide tr-go') : el('p', 'tr-sold center', 'SOLD OUT!!');
    return [el('p', 'tr-head center', '🚚 LIMITED TRUCK'), box, st, go, el('p', 'muted center', '초코칩 쿠키 대장은 캔디 산타 럭키블럭, 홀리 고스트는 블랙마켓 럭키블럭에서 나와요.')];
  },
  enchant() {
    const out = [];
    if (S.fuse) out.push(row('진행 중이던 퓨즈', fuseLeft() <= 0 ? '완료! 결과를 받아 가세요' : `${fuseTime(fuseLeft())} 남음`, btn('퓨즈 보기', () => openPanel('fuse'), false, 'go')));
    const wrap = el('div', 'ench'), side = el('div', 'ench-side'), list = el('div', 'ench-list');
    for (const id of ['xb_soldier', 'milky']) { const d = el('div', 'ench-npc'); d.append(pic({ id }, 'main')); side.append(d); }
    for (const [k, e] of Object.entries(ENCHANT)) {
      const n = enchantStock(k), rw = el('div', 'ench-row'), info = el('div', 'ench-info'), ic = el('img');
      ic.src = iconURL(k === 'box' ? 'xmasblock' : k === 'book' ? 'enchant' : 'shard'); ic.alt = '';
      info.append(el('b', '', e.name), el('small', 'ench-cost', fmt(e.cost)), el('small', 'muted', e.desc));
      const act = el('div', 'ench-act');
      act.append(el('small', 'ench-stock', `남은 수량 ${n}개`));
      // SOLD OUT!!은 미리 안 보여 주고, 눌렀을 때 아래 알림 줄에 작게
      act.append(btn('Buy', () => { const res = buyEnchant(k); if (res.err) { sfx('bad'); feed(res.err === 'SOLD OUT!!' ? `${e.name} SOLD OUT!!` : res.err); } else toast(res.msg); panelSig = ''; refreshPanel(); }, false, 'go'));
      rw.append(ic, info, act); list.append(rw);
    }
    wrap.append(side, list); out.push(wrap);
    { const nx = el('p', 'ench-next center', '다음 충전까지 '); nx.append(el('b', '', clockText(enchantNext()))); out.push(nx); }
    if (NET.admin) {   // 관리자: 모두에게 수량 추가
      const ad = el('div', 'ench-admin'); ad.append(el('b', '', '관리자 · 모두에게 수량 추가'));
      for (const c of [1, 2, 5]) ad.append(btn(`+${c}개`, async () => { const er = await NET.sendEnchant(c); toast(er || `줄마다 ${c}개 추가!`); sfx(er ? 'bad' : 'win'); }, false, 'go'));
      out.push(ad);
    }
    return out;
  },
  // 업데이트 6: 이모트 고르기 (산 것만)
  emote() {
    const g = el('div', 'emote-grid pick');
    for (const [id, e] of Object.entries(EMOTES)) if ((S.emotes || {})[id]) {
      const b = btn('', () => { playEmote(id); openPanel('emote'); }, false, 'emote-cell' + (e.wide ? ' wide' : '')), im = el('img');
      im.src = iconURL('emote_' + id); im.alt = ''; b.append(im, el('small', '', e.name)); g.append(b);
    }
    return g.children.length ? [g] : [el('p', 'muted center', '상점에서 이모트를 사면 여기서 쓸 수 있어요')];
  },
  tbfuse() {
    if (S.tbfuse && tbFuseLeft() <= 0) {
      const d = el('div', 'fuse-done');
      d.append(el('em', '', '?'), el('b', '', '숲 퓨즈 완성!'), el('span', 'muted', '어떤 숲 캐릭터가 나왔을까요?'));
      return [d, btn('획득', () => { const got = collectTbFuse(); if (got) { openPanel('tbfuse'); reveal(got, TBFUSE_AT, '숲 퓨즈 성공!'); } }, false, 'go wide')];
    }
    if (S.tbfuse) {
      const time = el('b', 'fuse-time', fuseTime(tbFuseLeft())), bar = el('div', 'fuse-bar'), fill = el('i');
      time.id = 'tbfuse-time'; fill.id = 'tbfuse-fill'; bar.append(fill);
      return [fuseSlots(S.tbfuse.mats), oddsList(S.tbfuse.mats, !!S.tbfuse.luck, 'tb'), time, bar, el('p', 'muted center', '게임을 꺼도 시간이 흘러요. 로얄·홀리 퓨즈와 따로 돌아가요.')];
    }
    if (!tbFuseOpen()) return [el('p', 'center muted', '아직 공개 전이에요!')];
    const mats = fusePick.map(k => S.inv[k]), full = mats.length === BALANCE.fuseSlots;
    const go = btn(full ? '숲 퓨즈 (1시간 30분)' : `재료 ${BALANCE.fuseSlots - mats.length}개를 더 넣어 주세요`, () => { if (startTbFuse(fusePick)) { fusePick = []; toast('숲 퓨즈 시작! 1시간 30분 뒤에 완성돼요'); } refreshPanel(); $('p-body').scrollTop = 0; }, !full, 'go wide');
    const hint = el('p', 'muted center', allSecret(mats) ? '비밀 4개! 황금 도끼 나무꾼과 세계수 트리버스터(3%)가 나올 수 있어요.' : '넣은 재료의 등급에 따라 결과가 달라요. 비밀을 넣으면 숲의 수호자!');
    const out = [fuseSlots(mats, k => { fusePick.splice(k, 1); sfx('drop'); refreshPanel(); }), mats.length ? oddsList(mats, eventOn('tbfluck'), 'tb') : el('div', 'fuse-empty', '재료를 넣으면 나올 수 있는 캐릭터와 확률이 보여요'), hint, go];
    if (eventOn('tbfluck')) out.unshift(el('p', 'tbf-luck center', '🎄 숲 퓨즈럭 중! 좋은 캐릭터 확률 UP'));
    const list = S.inv.map((it, k) => k).filter(k => fuseable(S.inv[k]) && !fusePick.includes(k)).sort((a, b) => rarOf(S.inv[b]).order - rarOf(S.inv[a]).order || itemIncome(S.inv[a]) - itemIncome(S.inv[b]));
    out.push(el('h3', '', `보관함에서 고르기 ${list.length}`));
    if (list.length) {
      const g = el('div', 'grid');
      for (const k of list) g.append(card(S.inv[k], [`초당 ${fmt(itemIncome(S.inv[k]))}`], { button: () => { if (full) { toast('재료 칸이 다 찼어요'); return; } fusePick.push(k); sfx('grab'); refreshPanel(); } }));
      out.push(g);
    } else out.push(el('p', 'muted', '넣을 수 있는 물건이 없어요. 우리에 장착한 것은 먼저 해제하세요.'));
    out.push(el('p', 'muted', '넣은 4개는 사라져요. 지형·나무에서 얻은 캐릭터만 넣을 수 있어요 (퓨즈 결과 제외).'));
    return out;
  },
  admin() {
    const f = el('form'), i = el('input');
    i.id = 'cmd'; i.placeholder = '/rain'; i.autocomplete = 'off'; i.setAttribute('aria-label', '명령어');
    f.append(i, el('button', 'go', '실행'));
    f.onsubmit = e => { e.preventDefault(); if (i.value.trim() && runCommand(i.value)) { i.value = ''; cv.focus(); } refreshPanel(); };
    return [f, ...COMMANDS.map(c => {
      const locked = S.steals < c.unlock;
      return row(`/${c.id} ${c.name}`, locked ? `물건 ${c.unlock}개를 훔치면 해금` : `${c.desc}, ${c.time}초`,
        btn(on(c.id) ? '실행 중' : `${c.cost} AP`, () => { runCommand(c.id); cv.focus(); refreshPanel(); }, locked || on(c.id) || S.ap < c.cost, 'on'));
    })];
  },
  dex() {
    const out = [el('p', '', `${ITEMS.filter(d => S.dex[d.id] && d.zone < ZONES.length).length} / ${ITEMS.filter(d => d.zone < ZONES.length).length} 수집, 총 ${S.steals}번 훔침${on('luck') ? ' (행운 적용 중)' : ''}`), el('p', 'muted', '캐릭터를 누르면 어디서 얻는지 보여요')];
    const tap = d => function () { showWhere(this, d); };
    ZONES.forEach((z, i) => {
      const g = el('div', 'grid');
      for (const d of ITEMS) if (d.zone === i) g.append(card({ id: d.id }, [`등장 ${pct(spawnChance(d))}`, S.dex[d.id] ? `${S.dex[d.id]}번 훔침` : '미수집'], { hide: !S.dex[d.id], button: tap(d) }));
      out.push(el('h3', '', `${i + 1}. ${z.name}`), g);
    });
    { const g = el('div', 'grid'); for (const d of ITEMS) if (isVil(d.zone)) g.append(card({ id: d.id }, [`${ZONES[d.zone].name} ${pct(spawnChance(d))}`, S.dex[d.id] ? `${S.dex[d.id]}번 훔침` : '미수집'], { hide: !S.dex[d.id], button: tap(d) })); out.push(el('h3', '', '산타 마을 (크리스마스)'), g); }
    const line = d => d.kind === 'mini' ? '트리 채우기 미니게임' : d.kind === 'truck' ? '한정 트럭 조합' : d.kind === 'tbf' ? tbfLine(d, true) : d.kind === 'shop' ? `상점 ${fmt(CLOVER_COST)}` : d.kind === 'trio' ? '트리오 (머신 사라짐)' : d.kind === 'holy' ? (d.rarity === 'secret' ? [['secret', '비밀'], ['secret4', '비밀4']].filter(([k]) => chanceOf(HOLY_TABLE[k], d.id) !== '-').map(([k, n]) => `${n} ${chanceOf(HOLY_TABLE[k], d.id)}`).join(' · ') : `${RARITY[d.rarity].name} 재료 ${chanceOf(HOLY_TABLE[d.rarity], d.id)}`) : d.kind === 'lucky' ? `럭블 ${chanceOf((LUCKY_BLOCKS[blockOfItem(d.id)] || { drops: [] }).drops, d.id)}` : d.kind === 'royal' ? [['secret', '비밀'], ['secret4', '비밀4']].filter(([k]) => chanceOf(FUSE_TABLE[k], d.id) !== '-').map(([k, n]) => `${n} ${chanceOf(FUSE_TABLE[k], d.id)}`).join(' · ') : `${RARITY[d.rarity].name} 재료 ${chanceOf(FUSE_TABLE[d.rarity], d.id)}`;
    for (const [kind, title] of [['event', '크리스마스 이벤트'], ['mini', '미니게임'], ['truck', '한정 트럭'], ['shop', '상점 캐릭터'], ['trio', '트리오 (머신 사라짐)'], ['holy', '홀리 퓨즈'], ['tbf', '트리버스터 숲 퓨즈'], ['fuse', '로얄 퓨즈: 일반~영웅 재료'], ['royal', '로얄 퓨즈: 비밀 재료'], ...Object.entries(LUCKY_BLOCKS).map(([k, b]) => ['@' + k, b.name])]) {
      const g = el('div', 'grid');
      for (const d of ITEMS) if (kind[0] === '@' ? blockOfItem(d.id) === kind.slice(1) : d.kind === kind) g.append(card({ id: d.id }, [line(d), S.dex[d.id] ? `${S.dex[d.id]}번 획득` : '미획득'], { peek: !S.dex[d.id], button: tap(d) }));
      out.push(el('h3', '', title), g);
    }
    return out;
  },
  set: () => [
    ...(NET.user && !NET.admin && nickKey(NET.user.name) === ADMIN_NICK ? [row('관리자 등록', '관리자 계정이에요. 등록하면 오른쪽 위에 이벤트 버튼이 생겨요', btn('이 계정을 관리자로', async () => { const e = await NET.claimAdmin(); toast(e || '관리자가 됐어요! 오른쪽 위 이벤트 버튼을 눌러 보세요'); sfx(e ? 'bad' : 'win'); refreshPanel(); }, false, 'go'))] : []),
    NET.user ? row(`계정: ${NET.user.name}${NET.admin ? ' (관리자)' : ''}`, NET.kicked ? '다른 기기에서 접속 중이라 저장을 멈췄어요' : NET.synced ? '계정에 자동 저장 중 ✓' : NET.choice ? '저장을 골라 주세요' : '계정 저장을 불러오는 중...',
      ...(NET.kicked ? [btn('이 기기에서 계속', () => NET.retake(), false, 'go')] : NET.choice ? [btn('고르기', () => openPanel('savepick'), false, 'go')] : []),
      btn('로그아웃', async () => { const err = await NET.signOut(); toast(err || '로그아웃했어요. 손님으로 새로 시작해요 (진행은 계정에 저장돼 있어요)'); refreshPanel(); }))
      : row('계정', NET.state === 'fail' ? '온라인에 연결하지 못했어요' : '로그인하면 계정에 저장되고 다른 플레이어와 거래할 수 있어요',
        NET.state === 'fail' ? btn('다시 시도', () => { NET.state = 'idle'; NET.load(); refreshPanel(); }) : btn('로그인', () => { loginBack = 'set'; openPanel('login'); }, NET.state !== 'ready', 'go')),
    row('효과음', S.sound ? '켜짐' : '꺼짐', btn(S.sound ? '끄기' : '켜기', () => { S.sound = !S.sound; writeSave(); refreshPanel(); })),
    row('조작', '이동: WASD, 방향키 , 조이스틱 또는 화면 드래그 / 들기, 놓기: E 또는 스페이스'),
    row('떨어뜨리기', '같은 지형에서는 원래 자리로 돌아가고, 다른 지형에서는 그 자리에 남아요'),
    row('저장', NET.synced ? '이 브라우저와 계정에 자동 저장돼요' : '이 브라우저에 자동 저장돼요', btn('처음부터 다시', () => {
      if (S.trade) { toast('진행 중인 거래를 먼저 끝내 주세요'); return; }
      if (!confirm(NET.synced ? '모든 진행 상황을 지울까요? 계정 저장도 지워져요.' : '모든 진행 상황을 지울까요?')) return;
      S = freshSave(); writeSave(); resetRuntime(); panelSig = ''; refreshHud();
    })),
  ],
};
for (const b of document.querySelectorAll('#nav button,#tools button')) b.onclick = () => openPanel(b.dataset.panel);
// 이모트 버튼: 이모트를 하나라도 사면 보임
function refreshEmoteBtn() { const b = $('emote-btn'), h = !Object.keys(S.emotes || {}).length; if (b && b.hidden !== h) b.hidden = h; }
refreshEmoteBtn();
$('kick-go').onclick = () => NET.retake();
$('kick-out').onclick = async () => { const err = await NET.signOut(); toast(err || '로그아웃했어요'); };
$('p-close').onclick = () => { if (panel) openPanel(panel); };
// 왼쪽 위 계정 버튼: 로그인 전엔 로그인 창, 로그인 뒤엔 설정(계정 칸)
$('acct').onclick = () => { if (NET.user) openPanel('set'); else { loginBack = null; openPanel('login'); } };
function refreshAcct() {
  const name = NET.user ? NET.user.name : '로그인';
  setText('acct-t', name);
  $('acct-dot').hidden = !NET.user;
  $('acct').classList.toggle('in', !!NET.user);
  $('acct').classList.toggle('sel', panel === 'login' || (panel === 'set' && !!NET.user));
  $('acct').ariaLabel = NET.user ? `계정: ${name}` : '로그인';
  $('live-btn').hidden = !NET.admin;
  $('kicked').hidden = !NET.kicked;
  if (!NET.admin && (panel === 'live' || panel === 'spawnpick' || panel === 'fusepick' || panel === 'traitpick')) openPanel(panel);
  if (panel === 'live') refreshLiveTimes();
}
$('grab').onclick = () => { tryGrab(); cv.focus(); };
$('hit').onclick = () => { if (!goblinSwing()) SV.hit(); cv.focus(); };

// ---------- 입력 ----------
const keys = new Set();
let stick = null, hoverBuild = null, joyId = null;
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function readKeys() {
  if (stick || joyId !== null) return;
  let x = 0, y = 0;
  for (const k of keys) { x += MOVE[k][0]; y += MOVE[k][1]; }
  R.input.x = clamp(x, -1, 1); R.input.y = clamp(y, -1, 1);
}
function clearInput() { keys.clear(); stick = null; joyId = null; $('joy').firstElementChild.style.transform = ''; R.input.x = R.input.y = 0; }
addEventListener('keydown', e => {
  if (e.code === 'Escape' && panel) { openPanel(panel); return; }
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.altKey || e.metaKey) return;
  const inGame = e.target === cv || e.target === document.body;
  if (MOVE[e.code]) { keys.add(e.code); readKeys(); if (inGame) e.preventDefault(); }
  else if (e.code === 'KeyE' || (e.code === 'Space' && inGame)) { if (!e.repeat) tryGrab(); e.preventDefault(); }
  else if (e.code === 'KeyF' && inGame) { if (!e.repeat && !goblinSwing()) SV.hit(); e.preventDefault(); }
});
addEventListener('keyup', e => { if (keys.delete(e.code)) readKeys(); });
addEventListener('blur', clearInput);
$('panel').addEventListener('focusin', e => { if (e.target.tagName === 'INPUT') clearInput(); });
// 짧게 누르면 클릭(건물), 8px 이상 끌면 이동
cv.addEventListener('pointerdown', e => {
  cv.focus();
  if (stick || e.button > 0) return;
  const b = cv.getBoundingClientRect();
  stick = { id: e.pointerId, x: e.clientX - b.left, y: e.clientY - b.top, dx: 0, dy: 0, moved: false, at: e.timeStamp };
  try { cv.setPointerCapture(e.pointerId); } catch { /* 캡처 불가 */ }
});
cv.addEventListener('pointermove', e => {
  const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (!stick) { hoverBuild = e.pointerType === 'mouse' ? hitBuilding(toWorld(x, y)) : null; cv.classList.toggle('point', !!hoverBuild); return; }
  if (e.pointerId !== stick.id) return;
  const dx = x - stick.x, dy = y - stick.y, d = Math.hypot(dx, dy);
  if (d > 8 && joyId === null) stick.moved = true;
  const m = !stick.moved || d < 1 ? 0 : Math.min(1, d / 50) / d;
  stick.dx = dx * m; stick.dy = dy * m;
  if (stick.moved) { R.input.x = stick.dx; R.input.y = stick.dy; }
});
function endStick(e) {
  if (!stick || e.pointerId !== stick.id) return;
  const s = stick;
  stick = null; readKeys();
  if (e.type !== 'pointerup' || s.moved || e.timeStamp - s.at >= 500) return;
  if (R.player.block) { tryGrab(); return; }
  const name = hitBuilding(toWorld(s.x, s.y));
  if (name) openBuilding(name);
}
cv.addEventListener('pointerup', endStick);
cv.addEventListener('pointercancel', endStick);

// 모바일 조이스틱: 터치 기기에서 왼쪽 아래에 항상 보임
const joy = $('joy'), knob = joy.firstElementChild;
joy.hidden = !matchMedia('(pointer: coarse)').matches;
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') joy.hidden = false; }, true);
function moveJoy(e) {
  const b = joy.getBoundingClientRect(), r = b.width / 2, dx = e.clientX - b.left - r, dy = e.clientY - b.top - r, d = Math.hypot(dx, dy), max = r * 0.62, k = d > max ? max / d : 1;
  knob.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  R.input.x = d < 8 ? 0 : dx * k / max; R.input.y = d < 8 ? 0 : dy * k / max;
}
joy.addEventListener('pointerdown', e => {
  if (joyId !== null || e.button > 0) return;
  e.preventDefault();
  stick = null; joyId = e.pointerId;
  try { joy.setPointerCapture(e.pointerId); } catch { /* 캡처 불가 */ }
  moveJoy(e);
});
joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) moveJoy(e); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) joy.addEventListener(type, e => {
  if (e.pointerId !== joyId) return;
  joyId = null; knob.style.transform = '';
  R.input.x = R.input.y = 0; readKeys();
});

// ---------- 시작 ----------
let shownCoins = S.coins, effectKey = '', eventKey = '';
// 오른쪽 아래: 켜진 이벤트 아이콘과 남은 시간
// 화면 위 크리스마스 어뷰즈 카운트다운. 0이 되는 순간 화면을 보고 있던 사람에게 스냅(트리버스터는 TB 스냅, 그 밖은 산타 스냅)이 나오고 타이머는 사라짐
let xmasCdText = null, xmasCdSeen = false, xmasCdSnap = false;
function refreshXmasCd(now = typeof NET !== 'undefined' && NET.now ? NET.now() : Date.now()) {
  const box = document.getElementById('xmascd');
  if (!box) return;
  const s = Math.ceil((XMAS_ABUSE_AT - now) / 1000);
  if (s > 0) { xmasCdSeen = true; xmasCdSnap = false; }
  else if (xmasCdSeen && !xmasCdSnap && typeof R !== 'undefined' && !R.snap && typeof startSnap === 'function') { xmasCdSnap = true; startSnap(typeof inTB === 'function' && inTB() ? 5 : 6); if (typeof serverMessage === 'function') serverMessage(XMAS_CD_MSG); }
  const text = s > 0 ? `${Math.floor(s / 3600)}H ${Math.floor(s / 60) % 60}M ${s % 60}S` : '';
  if (text === xmasCdText) return;
  xmasCdText = text; box.hidden = !text; { const app = document.getElementById('app'); if (app) app.classList.toggle('xcd', !!text); }
  if (text) { box.replaceChildren(el('b', 'xc-t', XMAS_CD_LABEL), el('span', 'xc-v', text)); box.title = XMAS_CD_LABEL + ' ' + text; }
}
// 트리 채우기 미니게임 HUD (진행 중에만, 트리버스터·산타 마을에서는 숨김)
let xtHudKey = '';
function refreshXtHud() {
  const box = document.getElementById('xthud');
  if (!box) return;
  const on = xtOn() && !inTB() && !inVillage(), st = on ? xtState() : null;
  const key = on && st ? [st.put, st.held, st.done, Math.ceil(xtLeft() / 1000)].join() : '';
  if (key === xtHudKey) return;
  xtHudKey = key; box.hidden = !key;
  if (!key) return;
  const im = el('img'); im.src = iconURL('xtree'); im.alt = '';
  const bar = el('div', 'xt-bar'), fill = el('i'); fill.style.transform = `scaleX(${st.put / XTREE.need})`; bar.append(fill);
  const info = el('div', 'xt-info');
  info.append(el('b', 'xt-title', st.done ? '트리 완성!' : '트리 채우기'), el('span', 'xt-num', `${st.put}/${XTREE.need}`), el('span', 'xt-held', st.done ? '500K 획득' : `들고 있는 재료 ${st.held}`), el('span', 'xt-time', clockText(xtLeft())));
  box.replaceChildren(im, info, bar);
}
function refreshEvents() {
  refreshXmasCd();
  refreshXtHud();
  const tbIn = typeof inTB === 'function' && inTB(), live = Object.keys(EVENTS).filter(id => eventOn(id) && (tbIn || !TB_ONLY_EVENTS.includes(id))), key = live.join();
  if (key !== eventKey) {
    eventKey = key;
    $('events').replaceChildren(...live.map(id => { const d = el('div', 'ev'), i = el('img'), s = el('span'); i.src = iconURL(id); i.alt = d.title = EVENTS[id].name; s.id = 'ev-' + id; d.append(i, s); return d; }));
  }
  for (const id of live) setText('ev-' + id, clockText(eventLeft(id)));
  refreshEclipseHud(tbIn && live.includes('eclipse'));
}
// 이클립스 HUD: 트리버스터 안에서 이클립스 중이면 위 가운데에 금빛 일식 배지 (코로나 회전, 남은 시간, 진행 막대)
let eclHudOn = false, eclHudMax = 0;
function refreshEclipseHud(on) {
  const box = $('eclhud');
  if (!box) return;
  $('app').classList.toggle('ecl', on);
  if (on !== eclHudOn) {
    eclHudOn = on; box.hidden = !on; eclHudMax = 0;
    if (!on) { box.replaceChildren(); return; }
    const orb = el('div', 'eh-orb'), img = el('img'), body = el('div', 'eh-body'), bar = el('div', 'eh-bar'), fill = el('i'), tm = el('b', 'eh-time');
    img.src = iconURL('eclipse'); img.alt = ''; orb.append(el('i', 'eh-corona'), el('i', 'eh-corona b'), img);
    fill.id = 'eh-fill'; bar.append(fill); tm.id = 'eh-time';
    const ttl = el('div', 'eh-top'); ttl.append(el('b', 'eh-title', 'ECLIPSE'), el('em', 'eh-mul', `x${TRAITS.eclipse.mul}`));
    body.append(ttl, el('small', 'eh-sub', '이클립스 변이 · 맵이 우주로'), bar);
    box.replaceChildren(orb, body, tm);
    box.setAttribute('role', 'status'); box.setAttribute('aria-label', '이클립스 진행 중');
  }
  if (!on) return;
  const left = eventLeft('eclipse');
  eclHudMax = Math.max(eclHudMax, left, 60000);
  setText('eh-time', clockText(left));
  $('eh-fill').style.transform = `scaleX(${Math.max(0, Math.min(1, left / eclHudMax))})`;
}
function setText(id, v) { const n = $(id); if (n.textContent !== v) n.textContent = v; }
// 콘서트 노래: 직접 만든 8마디 신나는 루프 (베이스 + 멜로디 + 드럼). 소리 켜짐 + 트리버스터 안 + 콘서트 중일 때만
const SONG = { bpm: 126, bass: [48, 48, 55, 55, 53, 53, 55, 50], mel: [72, 74, 76, 79, 76, 74, 72, 69, 71, 72, 74, 76, 74, 72, 71, 67] };
let songNext = 0, songStep = 0, songOn = false;
const midiHz = n => 440 * Math.pow(2, (n - 69) / 12);
function songNote(f, t, len, type, vol) { const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + 0.02); }
function updateSong() {
  const want = !!(S.sound && audio && audio.state === 'running' && typeof inTB === 'function' && inTB() && eventOn('concert'));
  if (!want) { songOn = false; return false; }
  if (!songOn) { songOn = true; songNext = audio.currentTime + 0.05; songStep = 0; }
  const step = 60 / SONG.bpm / 2;   // 8분음표
  while (songNext < audio.currentTime + 0.25) {
    const s = songStep % 64, t = songNext;
    if (s % 8 === 0) songNote(midiHz(SONG.bass[(s / 8) % 8]), t, step * 3.5, 'triangle', 0.16);
    if (s % 2 === 0) songNote(midiHz(SONG.mel[(s / 2) % 16]), t, step * 1.6, 'square', 0.035);
    if (s % 4 === 0) songNote(110, t, 0.12, 'sine', 0.2); else if (s % 4 === 2) songNote(1800, t, 0.05, 'square', 0.02);
    songNext += step; songStep++;
  }
  return true;
}
// 오프닝 컷신 (업데이트 4 영상): 관리자가 모두에게 재생. 전체 화면, 건너뛰기, 끝나면 닫힘
const CUT_SRC = encodeURI('업데이트 4/영상/opening.webm');
function playCutscene() {
  const box = $('cutscene');
  if (!box) return false;
  const v = el('video'), x = btn('건너뛰기 ×', () => closeCutscene(), false, 'cut-skip');
  v.src = CUT_SRC; v.autoplay = true; v.playsInline = true; v.muted = true; v.setAttribute('aria-label', '업데이트 4 오프닝 영상');
  v.onended = () => closeCutscene(); v.onerror = () => closeCutscene();
  box.replaceChildren(v, x); box.hidden = false; R.input.x = R.input.y = 0;
  const pr = v.play && v.play(); if (pr && pr.catch) pr.catch(() => {});
  return true;
}
function closeCutscene() { const box = $('cutscene'); if (!box || box.hidden) return; const v = box.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load && v.load(); } box.replaceChildren(); box.hidden = true; }
// 투표창: 새 투표가 오면 화면에 25초 동안 W / L 버튼
const POLL_SHOW_MS = 25000;
const RESTART_MSG = 'All sever will restart soon!';
let pollKey = '', pollSeen = '', pollUntil = 0;
function refreshPoll() {
  const p = LIVE.poll, box = $('poll');
  if (!box) return;
  if (p && p.id !== pollSeen) { pollSeen = p.id; pollUntil = Date.now() + POLL_SHOW_MS; }
  const show = !!p && Date.now() < pollUntil && forHere(p), left = show ? Math.ceil((pollUntil - Date.now()) / 1000) : 0, mine = NET.myVote();
  const key = show ? [p.id, p.topic, pollCount('w'), pollCount('l'), mine, !!NET.user, left].join('|') : '';
  if (key === pollKey) return;
  pollKey = key; box.hidden = !show;
  if (!show) { box.replaceChildren(); return; }
  const head = el('div', 'pl-head'), x = btn('×', () => { pollUntil = 0; refreshPoll(); }, false, 'pl-x'), bs = el('div', 'pl-btns');
  x.setAttribute('aria-label', '투표창 닫기');
  head.append(el('b', '', `투표 · ${left}초`), x);
  for (const [sd, n] of [['w', 'W'], ['l', 'L']]) {
    const b = btn('', async () => { const e = await NET.vote(sd); if (e) { toast(e); sfx('bad'); } else sfx('click'); }, false, 'pl-b ' + sd + (mine === sd ? ' on' : ''));
    b.append(el('b', '', n), el('span', '', `${pollCount(sd)}명`)); bs.append(b);
  }
  box.replaceChildren(head, el('p', 'pl-q', p.topic), bs, el('small', '', NET.user ? (mine ? '다시 누르면 바꿀 수 있어요' : 'W 또는 L을 눌러 투표하세요') : '로그인하면 투표할 수 있어요'));
}
// 관리자 [게임 서비스 중지]: 다시 누를 때까지 관리자 말고 모두 검은 화면 + 금지 표시 + GAME SERVICE OUT
const SVCOUT_MIN = 365 * 24 * 60;
const svcOutOn = () => eventOn('svcout');
const svcOut = () => svcOutOn() && !NET.admin;
let svcWas = false;
function refreshSvcOut() {
  const out = svcOut();
  $('svcout').hidden = !out; $('svcout-admin').hidden = !(svcOutOn() && NET.admin);
  if (out && !svcWas) { clearInput(); if (panel) { panel = null; refreshPanel(); } }
  svcWas = out;
}
let svcArm = false;
function svcAdminCard() {
  const on = svcOutOn(), d = el('div', 'lv-card lv-svc-card' + (on ? ' on' : ''));
  d.append(el('b', '', '🚫 게임 서비스 중지'), el('small', '', on ? '지금 모든 플레이어 화면이 검은색이에요. 다시 누르면 풀려요' : '누르면 관리자 말고 모든 플레이어 화면이 검게 되고 GAME SERVICE OUT이 떠요. 다시 누를 때까지 유지'),
    btn(on ? '✅ 게임 서비스 다시 열기' : svcArm ? '정말 중지? (한 번 더 누르기)' : '🚫 게임 서비스 중지', async () => {
      if (!on && !svcArm) { svcArm = true; panelSig = ''; refreshPanel(); return; }
      svcArm = false;
      const e = await NET.setEvent('svcout', on ? 0 : SVCOUT_MIN);
      toast(e || (on ? '게임 서비스를 다시 열었어요' : '게임 서비스 중지! 모든 플레이어 화면이 검게 됐어요')); sfx(e ? 'bad' : on ? 'win' : 'caught'); panelSig = ''; refreshPanel();
    }, false, 'wide lv-svc ' + (on ? 'go' : 'sell')));
  return d;
}
function refreshHud() {
  refreshSvcOut();
  refreshPoll(); updateSong(); refreshEmoteBtn();
  if ($('tm-time') && S.trait) { setText('tm-time', fuseTime(traitLeft())); $('tm-fill').style.width = `${(1 - traitLeft() / TRAIT_MS) * 100}%`; }   // 트레이트 남은 시간: 글자와 막대만
  setText('h-income', `초당 ${fmt(totalIncome())}`);
  refreshAcct(); setText('h-speed', String(Math.floor(speedStat())));
  setText('grab-t', R.player.block ? '까기' : R.player.carry ? '놓기' : !R.nearest && typeof nearTree === 'function' && nearTree() ? (R.tbShake ? '흔드는 중' : '흔들기') : !R.nearest && R.nearBuild ? { speed: '상점', fuse: '퓨즈', enchant: '인첸트', bmarket: '블랙마켓', truck: '트럭', tbfuse: '숲 퓨즈', axe: '도끼', trait: '트레이트', spin: '룰렛', eggtower: '알 제작', incub: '부화기' }[R.nearBuild] : '들기');
  $('holdtip').hidden = !R.player.block;
  setText('inv-n', String(S.inv.length)); $('inv-n').hidden = !S.inv.length;
  const list = COMMANDS.filter(c => on(c.id)), bmLeft = bmSpeedOn() ? S.bmSpeed - Date.now() : 0, key = list.map(c => c.id + Math.ceil(R.effects[c.id])).join() + '|' + Math.ceil(bmLeft / 1000);
  if (key !== effectKey) {
    effectKey = key;
    $('effects').replaceChildren(...list.map(c => { const s = el('span'), i = el('i'); i.style.transform = `scaleX(${R.effects[c.id] / c.time})`; s.append(i, `${c.name} ${Math.ceil(R.effects[c.id])}초`); return s; }));
    if (bmLeft > 0) { const s = el('span', 'bm-eff'), i = el('i'); i.style.transform = `scaleX(${Math.min(1, bmLeft / BM_SPEED.ms)})`; s.append(i, `속도 1.2배 ${clockText(bmLeft)}`); $('effects').append(s); }
  }
  refreshEvents();
  refreshReq();
  refreshPanel();
  if (panel === 'eggtower' && $('lv-limegg-tower')) setText('lv-limegg-tower', `남은 시간 ${clockText(eventLeft('limegg'))}`);
  if (panel === 'enchant') { const nx = document.querySelector('.ench-next b'); if (nx) nx.textContent = clockText(enchantNext()); }
  if (panel === 'server' && $('sv-total')) setText('sv-total', `${crowdCount()}명`);
  { const n = SV.sid ? SV.size() : 0; setText('sv-n', String(n)); $('sv-n').hidden = !n; $('hit').hidden = !SV.canHit() && !goblinHittable(); }
  if (panel === 'live' && $('lv-crowd-n')) setText('lv-crowd-n', `지금 전체 참여 인원 ${crowdCount()}명`);
  if (panel === 'truck' && $('truck-left')) setText('truck-left', `남은 수량: ${truckStock()}`);
  if (panel === 'bmarket' && $('bm-speed-left')) setText('bm-speed-left', bmSpeedOn() ? `켜짐 · ${clockText(S.bmSpeed - Date.now())} 남음` : '10분 동안 이동 속도 1.2배');
  if (panel === 'incub' && $('hatch-time')) setText('hatch-time', `남은 시간 ${clockText(hatchLeft())}`);
  if (panel === 'incub' && S.hatch && hatchLeft() <= 0 && $('hatch-time')) { panelSig = ''; refreshPanel(); }
  if (panel === 'tbfuse' && $('tbfuse-time')) { setText('tbfuse-time', fuseTime(tbFuseLeft())); $('tbfuse-fill').style.width = (1 - tbFuseLeft() / BALANCE.fuseMs) * 100 + '%'; if (tbFuseLeft() <= 0) { panelSig = ''; refreshPanel(); } }
  if (panel === 'fuse' && $('fuse-time')) { setText('fuse-time', fuseTime(fuseLeft())); $('fuse-fill').style.width = (1 - fuseLeft() / BALANCE.fuseMs) * 100 + '%'; }
}
let last = 0, hudT = 0, frameErr = false;
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  // 그리기나 계산 중 오류가 나도 게임이 멈추지 않게 (오류는 한 번 콘솔에 남김)
  try { if (!NET.kicked && !svcOut()) update(dt); render(dt); } catch (e) { if (!frameErr) { frameErr = true; setTimeout(() => { throw e; }); } }
  shownCoins += (S.coins - shownCoins) * (1 - Math.exp(-dt * 10));
  if (Math.abs(S.coins - shownCoins) < 0.6) shownCoins = S.coins;
  setText('h-coins', fmt(shownCoins));
  if ((hudT += dt) > 0.12) { hudT = 0; refreshHud(); }
  requestAnimationFrame(frame);
}
resetRuntime();
resize();
addEventListener('resize', () => { resize(); render(0); });
addEventListener('pagehide', () => { writeSave(); NET.flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { writeSave(); NET.flush(); clearInput(); } });
if (!window.__noNet) NET.load();
if (!S.steals) toast('위로 올라가 물건을 들고(E) 라인을 넘어 오세요!');
refreshHud();
cv.focus();
requestAnimationFrame(frame);
// 지형과 물건 그림을 조금씩 미리 준비해서 처음 들어갈 때 끊기지 않게 함
const warmup = [...ZONES.map((z, i) => () => ground(i)), ...ITEMS.map(d => () => sprite(d.id)), () => treeSprite(0), () => tileSprite(0), ...Object.keys(ICON_ART).map(id => () => icon(id))];
(function warm() { const job = warmup.shift(); if (!job) return; job(); setTimeout(warm, 60); })();
