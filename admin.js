'use strict';
// 어드민 어뷰즈 명령
const CMD_BY_ID = Object.fromEntries(COMMANDS.map(c => [c.id, c]));

function runCommand(text) {
  const id = text.trim().replace(/^\//, '').toLowerCase();
  const cmd = Object.hasOwn(CMD_BY_ID, id) ? CMD_BY_ID[id] : null;
  const fail = msg => { toast(msg); return false; };
  if (!cmd) return fail(`없는 명령어예요: /${id}`);
  if (S.steals < cmd.unlock) return fail(`물건 ${cmd.unlock}개를 훔치면 해금돼요`);
  if (on(id)) return fail('이미 실행 중이에요');
  if (S.ap < cmd.cost) return fail(`AP가 부족해요 (${cmd.cost} 필요)`);
  S.ap -= cmd.cost;
  R.effects[id] = cmd.time;
  if (id === 'rain') { R.rainZone = Math.max(0, zoneAt(R.player.y, R.player.x)); R.rainTimer = 0; }
  if (id === 'luck' || id === 'gold') rerollItems();
  if (id === 'snap') startSnap();
  else { R.shake = 0.5; announce(cmd.shout); sfx('abuse'); }
  writeSave();
  return true;
}

function updateEffects(dt) {
  for (const id of Object.keys(R.effects)) {
    R.effects[id] -= dt;
    if (R.effects[id] > 0) continue;
    delete R.effects[id];
    if (id !== 'snap') toast(`${CMD_BY_ID[id].name} 종료`);
  }
  if (on('rain') && (R.rainTimer += dt) >= BALANCE.rainEvery) {
    R.rainTimer = 0;
    if (allInZone(R.rainZone) < BALANCE.maxZoneItems) spawnItem(R.rainZone, undefined, 0.8, true);
  }
}
