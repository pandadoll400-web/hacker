'use strict';
// 저장 입출력: 이 기기(localStorage)에 쓰고, 로그인하면 net.js가 계정에도 올림
const SAVE_KEY = 'bug-thief-admin';
const SAVE_VERSION = 2;

function freshSave() {
  return { v: SAVE_VERSION, coins: 0, ap: BALANCE.startAp, steals: 0, speedLv: 0, pen: [], inv: [], dex: {}, codes: [], fuse: null, sound: true, snapEnd: 0, snap2End: 0, blocks: {}, at: 0, trade: null, field: [], weapons: false, weapon: null, axeLv: 0, snap3End: 0, clover: false, trait: null, wizEnd: 0, tbSnapEnd: 0, tbSnapEvents: [], tbfuse: null, canes: 0, shards: 0, eggs: {}, hatch: 0, hatchEgg: null, skins: {}, penSkin: null, pets: {}, pet: null, spins: 0, spinHour: -1, spinGift: '', summons: {}, emotes: {}, enchantBuy: { h: -1 }, cane2x: 0, snap6End: 0, bmSpeed: 0, xt: null, bellGot: 0 };
}
// 코인은 1e30까지 (예전엔 1e15=1Qa에서 잘려서 1Qa 넘게 벌면 되돌아감)
const num = (v, max = 1e15) => (Number.isFinite(v) && v > 0 ? Math.min(v, max) : 0);
const cleanItem = it => {
  if (!it || !Object.hasOwn(ITEM_BY_ID, it.id)) return null;
  const out = { id: it.id, gold: !!it.gold }, traits = capTraits(Object.keys(TRAITS).filter(k => Array.isArray(it.traits) && it.traits.includes(k)), maxTraitsOf(it));
  if (traits.length) out.traits = traits;
  if (it.xt) out.xt = true;   // 트레이트 머신을 거침 (특성 최대 5개)
  return out;
};
// 특성은 배수 높은 순으로 최대 MAX_TRAITS개 (원래 순서 유지)
function capTraits(list, max = MAX_TRAITS) {
  if (list.length <= max) return list;
  const keep = new Set([...list].sort((a, b) => TRAITS[b].mul - TRAITS[a].mul).slice(0, max));
  return list.filter(k => keep.has(k));
}
// 1번 지형에 놓인 내 캐릭터 (트리오 결과, 코드 보상): pin으로 구분
const cleanField = a => (Array.isArray(a) ? a.map(o => { const it = cleanItem(o); return it && typeof o.pin === 'string' && /^[\w-]{1,24}$/.test(o.pin) ? { ...it, pin: o.pin } : null; }).filter(Boolean).slice(0, 20) : []);
const cleanList = (a, max) => (Array.isArray(a) ? a.map(cleanItem).filter(Boolean).slice(0, max) : []);

const TRADE_SLOTS = 9;
const cleanBlocks = b => { const o = {}; for (const id of Object.keys(LUCKY_BLOCKS)) { const n = Math.floor(num(b && b[id], 9999)); if (n) o[id] = n; } return o; };

function parseSave(raw) {
  const s = freshSave();
  if (!raw) return s;
  let d;
  try { d = JSON.parse(raw); } catch { d = null; }
  if (!d || (d.v !== 1 && d.v !== SAVE_VERSION)) {
    try { localStorage.setItem(SAVE_KEY + '-broken', raw); } catch { /* 저장 불가 환경 */ }
    return s;
  }
  s.coins = num(d.coins, 1e30); s.ap = Math.floor(num(d.ap)); s.steals = Math.floor(num(d.steals));
  s.speedLv = Math.floor(num(d.speedLv, BALANCE.maxSpeedLv));
  s.pen = cleanList(d.pen, BALANCE.penSlots);
  s.inv = cleanList(d.inv, BALANCE.invSlots);
  const pending = cleanItem(d.pending);              // 버전 1에서 옮겨 오는 물건
  if (d.v === 1 && pending) s.inv.push(pending);
  for (const it of ITEMS) { const n = Math.floor(num(d.dex && d.dex[it.id])); if (n) s.dex[it.id] = n; }
  // 관리자가 만든 코드(live/codes)도 쓴 기록이 남아야 해서 영문 대문자/숫자 코드는 모두 남김
  if (Array.isArray(d.codes)) s.codes = d.codes.filter(c => typeof c === 'string' && (Object.hasOwn(CODES, c) || Object.hasOwn(USER_CODES, c) || /^[A-Z0-9]{2,20}$/.test(c))).slice(0, 300);
  if (d.fuse && typeof d.fuse.id === 'string' && Object.hasOwn(ITEM_BY_ID, d.fuse.id)) {
    // 시계가 뒤로 돌아가도 최대 1시간 30분까지만 기다림
    s.fuse = { end: num(d.fuse.end, Date.now() + BALANCE.fuseMs) || Date.now() + BALANCE.fuseMs, id: d.fuse.id, gold: d.fuse.gold === true, luck: d.fuse.luck === true, bonus: typeof d.fuse.bonus === 'string' && Object.hasOwn(ITEM_BY_ID, d.fuse.bonus) ? d.fuse.bonus : null, mats: cleanList(d.fuse.mats, BALANCE.fuseSlots), holy: d.fuse.holy === true };
  }
  if (d.tbfuse && typeof d.tbfuse.id === 'string' && Object.hasOwn(ITEM_BY_ID, d.tbfuse.id)) s.tbfuse = { end: Math.min(num(d.tbfuse.end), Date.now() + BALANCE.fuseMs), id: d.tbfuse.id, gold: d.tbfuse.gold === true, luck: d.tbfuse.luck === true, mats: cleanList(d.tbfuse.mats, BALANCE.fuseSlots) };
  s.sound = d.sound !== false;
  s.blocks = cleanBlocks(d.blocks);
  s.field = cleanField(d.field);
  s.weapons = d.weapons === true;
  s.clover = d.clover === true;
  if (d.trait && typeof d.trait.trait === 'string' && Object.hasOwn(TRAITS, d.trait.trait) && cleanItem(d.trait.left)) s.trait = { end: num(d.trait.end, Date.now() + TRAIT_MS) || Date.now() + TRAIT_MS, left: cleanItem(d.trait.left), trait: d.trait.trait, luck: d.trait.luck === true };
  s.axeLv = Math.min(AXE_COSTS.length, Math.floor(num(d.axeLv)));
  s.weapon = s.weapons && typeof d.weapon === 'string' && Object.hasOwn(WEAPONS, d.weapon) ? d.weapon : null;
  // 진행 중 거래에 맡겨 둔 물건 (거래가 끝나면 돌려받거나 상대 것을 받음)
  if (d.trade && typeof d.trade.id === "string" && /^[\w-]{4,40}$/.test(d.trade.id)) s.trade = { id: d.trade.id, items: cleanList(d.trade.items, TRADE_SLOTS), blocks: cleanBlocks(d.trade.blocks) };
  s.at = num(d.at, 1e14);
  s.snapEnd = Math.min(num(d.snapEnd), Date.now() + BALANCE.snapMinutes * 60000);
  s.snap2End = Math.min(num(d.snap2End), Date.now() + BALANCE.snapMinutes * 60000);
  s.snap3End = Math.min(num(d.snap3End), Date.now() + BALANCE.snapMinutes * 60000);
  s.snap6End = Math.min(num(d.snap6End), Date.now() + BALANCE.snapMinutes * 60000);
  s.wizEnd = Math.min(num(d.wizEnd), Date.now() + BALANCE.snapMinutes * 60000);
  s.tbSnapEnd = Math.min(num(d.tbSnapEnd), Date.now() + BALANCE.snapMinutes * 60000);
  s.tbSnapEvents = Array.isArray(d.tbSnapEvents) ? [...new Set(d.tbSnapEvents.filter(k => Object.hasOwn(TB_TRAIT_EVENTS, k)))].slice(0, 3) : [];
  // 업데이트 5: 캔디 케인, 알 조각, 알, 부화 중(끝나는 시각), 펫, 룰렛
  s.canes = Math.floor(num(d.canes, 1e6)); s.shards = Math.floor(num(d.shards, 1e6)); // 알: 예전엔 숫자(크리스마스 알) -> 종류별 { xmas, ice, star, limited }
  if (typeof d.eggs === 'number') { const n = Math.floor(num(d.eggs, 9999)); if (n) s.eggs.xmas = n; }
  else if (d.eggs && typeof d.eggs === 'object') for (const id of Object.keys(EGGS)) { const n = Math.floor(num(d.eggs[id], 9999)); if (n) s.eggs[id] = n; }
  s.hatchEgg = Object.hasOwn(EGGS, d.hatchEgg) ? d.hatchEgg : 'xmas';
  for (const id of Object.keys(PEN_SKINS)) if (d.skins && d.skins[id] === true) s.skins[id] = true;
  s.penSkin = typeof d.penSkin === 'string' && s.skins[d.penSkin] ? d.penSkin : null;
  s.hatch = Math.min(num(d.hatch), Date.now() + HATCH_MS);
  for (const id of Object.keys(PETS)) { const n = Math.floor(num(d.pets && d.pets[id], 9999)); if (n) s.pets[id] = n; }
  s.pet = typeof d.pet === 'string' && s.pets[d.pet] ? d.pet : null;
  // 업데이트 6: 소환, 이모트, 인첸트 구매 기록(이번 시각에 줄마다 몇 개), 캔디 케인 2배 끝 시각
  for (const id of Object.keys(SUMMONS)) if (d.summons && d.summons[id] === true) s.summons[id] = true;
  for (const id of Object.keys(EMOTES)) if (d.emotes && d.emotes[id] === true) s.emotes[id] = true;
  if (d.enchantBuy && Number.isInteger(d.enchantBuy.h)) { s.enchantBuy.h = d.enchantBuy.h; for (const k of Object.keys(ENCHANT)) { const n = Math.floor(num(d.enchantBuy[k], 99)); if (n) s.enchantBuy[k] = n; } }
  s.cane2x = Math.min(num(d.cane2x), Date.now() + CANE2X_MS);
  s.bmSpeed = Math.min(num(d.bmSpeed, 1e14), Date.now() + BM_SPEED.ms * 20);
  if (d.xt && Number.isFinite(d.xt.k) && Array.isArray(d.xt.got)) s.xt = { k: d.xt.k, got: d.xt.got.filter(n => Number.isInteger(n) && n >= 0 && n < 200).slice(0, 200), held: Math.min(99, Math.floor(num(d.xt.held))), put: Math.min(XTREE.need, Math.floor(num(d.xt.put))), done: d.xt.done === true };
  s.bellGot = num(d.bellGot, 1e14);
  s.spins = d.spins > 0 ? 1 : 0; s.spinHour = Number.isInteger(d.spinHour) ? d.spinHour : -1; s.spinGift = typeof d.spinGift === 'string' ? d.spinGift.slice(0, 40) : '';
  return s;
}
function loadSave() {
  try { return parseSave(localStorage.getItem(SAVE_KEY)); } catch { return freshSave(); }
}
// now: 거래처럼 바로 계정에 올려야 하는 저장
function writeSave(now) {
  S.at = Date.now();
  if (typeof NET !== "undefined") NET.mark(now === true);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); return true; } catch { return false; }
}
let S = loadSave();
