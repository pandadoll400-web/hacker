'use strict';
// 이벤트(퓨즈럭, 불 레이저, UFO 습격, 2배럭)와 캐릭터 특성
// 켜는 방법: data.js의 EVENT_SCHEDULE에 시작 시각과 시간을 적어 예약, 또는 관리자 페이지(admin/)에서 바로 켜기

// ---------- 예약 / 남은 시간 ----------
function eventLeft(id) {
  const now = Date.now();
  let left = SNAP_EVENTS.includes(id) && S.snapEnd > now ? S.snapEnd - now : 0;
  const live = typeof LIVE !== 'undefined' && LIVE.events[id];
  if (live) left = Math.max(left, live - NET.now());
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
  if (traitsOf(it).includes(id)) return false;
  it.traits = [...traitsOf(it), id];
  burst(it.x, it.y, TRAITS[id].color, 22);
  float(it.x, it.y - 56, `${TRAITS[id].name} x${TRAITS[id].mul}`, TRAITS[id].color);
  if (Math.abs(it.y - R.player.y) < 600) sfx('trait');
  return true;
}
const rollTrait = (it, id) => Math.random() * 100 < TRAITS[id].chance && addTrait(it, id);

// ---------- 지나다니는 레이저 / UFO ----------
// 들고 있거나 떨어지는 중인 것은 제외
const reachable = i => R.items.filter(o => o !== R.player.carry && o.fall <= 0 && zoneAt(o.y) === i);
function newPass(id, i) {
  const dir = Math.random() < 0.5 ? 1 : -1, q = { id, zone: i, dir, x: dir > 0 ? -70 : WORLD.w + 70 };
  if (id === 'fire') q.hit = new Set();
  else { q.y = zoneTop(i) + 200 + Math.random() * 260; q.beam = 0; q.targets = reachable(i).filter(o => !traitsOf(o).includes('alien')).sort(() => Math.random() - 0.5).slice(0, 5); }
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
  for (const id of ['fire', 'ufo']) {
    if (!R.live[id]) { R.passTimers[id] = null; continue; }
    const here = zoneAt(R.player.y);
    const list = R.passTimers[id] || (R.passTimers[id] = ZONES.map((_, i) => (i === here ? 0.6 : 1 + Math.random() * 6)));
    list.forEach((v, i) => {
      if ((list[i] = v - dt) > 0) return;
      list[i] = BALANCE.passEvery * (0.8 + Math.random() * 0.4);
      if (!R.passes.some(q => q.id === id && q.zone === i)) R.passes.push(newPass(id, i));
    });
  }
  for (const q of R.passes) (q.id === 'fire' ? stepFire : stepUfo)(q, dt);
  R.passes = R.passes.filter(q => !q.done);
}
function stepFire(q, dt) {
  const x0 = q.x;
  q.x += q.dir * 150 * dt;
  const lo = Math.min(x0, q.x) - 10, hi = Math.max(x0, q.x) + 10;
  for (const it of reachable(q.zone)) if (it.x > lo && it.x < hi && !q.hit.has(it.uid)) { q.hit.add(it.uid); rollTrait(it, 'fire'); }
  if (q.x < -80 || q.x > WORLD.w + 80) q.done = true;
}
function stepUfo(q, dt) {
  const gone = o => !R.items.includes(o) || o === R.player.carry || zoneAt(o.y) !== q.zone;
  while (q.targets.length && gone(q.targets[0])) { q.targets.shift(); q.beam = 0; }
  const it = q.targets[0];
  if (!it) {
    q.x += q.dir * 260 * dt;
    if (q.x < -80 || q.x > WORLD.w + 80) q.done = true;
    return;
  }
  const spot = { x: it.x, y: it.y - 100 };
  moveTo(q, spot, 250 * dt);
  if (dist(q, spot) > 4) { q.beam = 0; return; }
  q.beam += dt;
  if (q.beam >= 0.9) { rollTrait(it, 'alien'); q.targets.shift(); q.beam = 0; }
}

// "Forge가 2배럭을 활성화 했다!" (받침이 있으면 을, 없으면 를)
const josa = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 === 0 ? '를' : '을'); };
const forgeLine = id => `Forge가 ${josa(EVENTS[id].short)} 활성화 했다!`;

// ---------- 타이탄 포지 스냅 ----------
// 0~5초: 대장장이가 2지형에서 1지형으로 걸어 내려옴 (카메라가 따라감, 조작과 주인은 멈춤)
// 5~5.6초: 망치를 들었다가 바닥에 꽂음 / 5.6~6.6초: 해골 + TITAN FORGE SNAP / 6.6초: 이벤트 4개 5분
const SNAP_T = { walk: 5, hit: 5.45, show: 5.6, end: 6.6 };
const snapFrom = () => ({ x: WORLD.w / 2, y: zoneTop(1) + WORLD.zoneH * 0.45 });
const snapTo = () => ({ x: WORLD.w / 2, y: zoneTop(0) + WORLD.zoneH * 0.5 });
function startSnap() {
  const a = snapFrom();
  R.snap = { t: 0, x: a.x, y: a.y, walk: 0, hit: false, shown: false };
  R.hammer = null; sfx('abuse');
}
function updateSnap(dt) {
  const q = R.snap;
  if (!q) return;
  q.t += dt;
  const a = snapFrom(), b = snapTo(), k = Math.min(1, q.t / SNAP_T.walk);
  q.x = a.x + (b.x - a.x) * k; q.y = a.y + (b.y - a.y) * k;
  if (k < 1) { q.walk += dt * 9; if (Math.random() < dt * 8) dust(q.x + (Math.random() - 0.5) * 30, q.y, 'none'); }
  if (!q.hit && q.t >= SNAP_T.hit) {
    q.hit = true; R.hammer = { x: q.x + 30, y: q.y + 8 };
    burst(R.hammer.x, R.hammer.y, '#ffb84a', 30); burst(R.hammer.x, R.hammer.y, '#fff1c9', 20); burst(R.hammer.x, R.hammer.y, '#8a6a4a', 16);
    R.shake = 0.9; sfx('caught'); sfx('abuse');
  }
  if (!q.shown && q.t >= SNAP_T.show) { q.shown = true; showSnapTitle(); }
  if (q.t >= SNAP_T.end) {
    R.snap = null; R.effects.snap = 0;
    $('snap').hidden = true; $('snap').classList.remove('show');
    burst(q.x, q.y - 50, '#ffd23f', 26);
    S.snapEnd = Date.now() + BALANCE.snapMinutes * 60000;
    // 이미 켜져 있던 것도 알림은 다시 보여 줌 (새로 켜진 것은 updateEvents가 알림)
    for (const id of SNAP_EVENTS) if (R.live[id]) feed(forgeLine(id));
    writeSave();
  }
}
// 바닥 충격파 + 대장장이 + 망치
function drawSnap(c, p, t) {
  const h = R.hammer, q = R.snap;
  if (h && (q || S.snapEnd > Date.now())) {
    if (q && q.t < SNAP_T.hit + 0.8 && !calmMotion) {
      const f = (q.t - SNAP_T.hit) / 0.8;
      c.save(); c.translate(h.x, h.y); c.scale(1, 0.4); c.globalAlpha = 1 - f; c.lineWidth = 10 * (1 - f) + 2; c.strokeStyle = '#ffd23f';
      c.beginPath(); c.arc(0, 0, 30 + f * 220, 0, TAU); c.stroke(); c.restore(); c.globalAlpha = 1;
    }
    glow(c, h.x, h.y, 50, '#ff8a2e', 0.45 + Math.sin(t * 4) * 0.12, 20);
    c.save(); c.translate(h.x, h.y); c.scale(1, 0.38); c.lineWidth = 3; c.strokeStyle = '#3a2410';
    for (let n = 0; n < 6; n++) { const a = n * 1.05 + 0.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); c.lineTo(Math.cos(a + 0.25) * 44, Math.sin(a + 0.25) * 44); c.stroke(); }
    c.restore();
    p.move(h.x, h.y + 4, () => hammerArt(p), Math.PI, 1.05);   // 머리가 바닥에 박힘
  }
  if (!q) return;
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
function showSnapTitle() {
  const box = $('snap'), img = el('img');
  img.src = iconURL('skull'); img.alt = '';
  box.replaceChildren(img, el('b', '', 'TITAN FORGE SNAP'));
  box.hidden = false; box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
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
  luck2(p) { glow(p.c, 0, 0, 34, '#5dff7a', 0.5); p.move(0, -2, () => cloverArt(p, '#3fd46a'), 0.15, 1.05); p.text('x2', 18, 22, 14, '#eaffd8'); },
  fuseluck(p) { p.move(-6, 31, () => royalFuseArt(p), 0, 0.3); p.move(18, 12, () => cloverArt(p), 0.15, 0.6); },
  fire(p) { p.move(0, -12, () => droneArt(p), 0, 0.8); p.poly([-4, 2, 4, 2, 9, 33, -9, 33], '#ff5a22', 0); p.poly([-1.8, 2, 1.8, 2, 4, 33, -4, 33], '#fff3a0', 0); flameArt(p, -14, 32, 9, 1); flameArt(p, 14, 32, 9, 2); },
  ufo(p) { p.poly([-12, 0, 12, 0, 24, 33, -24, 33], '#a8ff7a', 0); p.move(0, -4, () => ufoArt(p), 0, 0.95); },
  t_fire(p) { flameArt(p, 0, 19, 27, 0.5); p.eyes(0, 8, 7, 3); p.grin(0, 13, 4); },
  t_alien(p) {
    for (const s of [-1, 1]) { p.line([s * 8, -18, s * 14, -29], '#3a8a2a', 3); p.circ(s * 14, -29, 4, '#b8ff9a', 1.8); }
    p.path(c => { c.moveTo(0, 30); c.bezierCurveTo(-16, 24, -27, 2, -23, -10); c.quadraticCurveTo(-16, -25, 0, -25); c.quadraticCurveTo(16, -25, 23, -10); c.bezierCurveTo(27, 2, 16, 24, 0, 30); c.closePath(); }, '#7dff5a', 2.4, [-25, -25, 50, 55]);
    for (const s of [-1, 1]) { p.oval(s * 10, -2, 6, 9, INK, 0, s * 0.4); p.circ(s * 8, -6, 2, '#ffffff', 0); }
    arc(p, 0, 12, 5, 0.3, 2.8, INK, 2); p.gloss(-9, -17, 5, 2.4);
  },
};
const iconCache = {}, iconURLs = {};
const icon = id => iconCache[id] || (iconCache[id] = finish(layer(192, 192, c => { c.translate(96, 96); c.scale(2.5, 2.5); ICON_ART[id](mkPen(c)); }), 5));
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
// 퓨즈 머신 위 주황색 네잎클로버
function drawLuckClover(c, t) {
  if (!eventOn('fuseluck')) return;
  const x = FUSE.x, y = FUSE.y - 188 + (calmMotion ? 0 : Math.sin(t * 2.4) * 5);
  glow(c, x, y, 54, '#ff9a2e', 0.6 + Math.sin(t * 4) * 0.15);
  c.save(); c.translate(x, y); c.rotate(calmMotion ? 0 : Math.sin(t * 1.6) * 0.16); c.scale(1.05, 1.05); baked('clover', -36, -36, 72, 76, q => cloverArt(q)); c.restore();
  if (!calmMotion) for (let n = 0; n < 4; n++) { const a = t * 1.3 + n * TAU / 4; star(c, x + Math.cos(a) * 42, y + Math.sin(a) * 26, 4 + Math.sin(t * 6 + n) * 2, '#ffe9a0'); }
  label('UP', x + 36, y + 18, 16, '#fff3c0');
}
