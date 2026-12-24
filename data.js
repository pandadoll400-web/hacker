'use strict';
// 콘텐츠 설정 파일. 이름, 등급, 확률, 가격, 속도는 여기만 고치면 됩니다.
// 물건을 새로 추가할 때는 art-items.js에도 같은 id의 그림을 추가하세요.

const WORLD = { w: 600, zoneH: 640, baseH: 460, baseTop: 4480, h: 4940 };   // baseTop = zoneH x 지형 수

// sell: 판매가 = 초당 수익 x sell, ap: 훔칠 때 AP, first: 첫 수집 보너스 AP, luck: 행운 어뷰즈 배수
const RARITY = {
  common:   { name: '일반',        order: 0, color: '#cfd8e8', sell: 20, ap: 2,  first: 5,  luck: 1 },
  uncommon: { name: '고급',        order: 1, color: '#6fe08a', sell: 20, ap: 4,  first: 8,  luck: 1 },
  rare:     { name: '희귀',        order: 2, color: '#5fb4ff', sell: 20, ap: 8,  first: 12, luck: 10 },
  epic:     { name: '영웅',        order: 3, color: '#c58bff', sell: 20, ap: 15, first: 20, luck: 10 },
  secret:   { name: '비밀',        order: 4, color: '#ff5a4a', sell: 20, ap: 60, first: 100, luck: 3 },
};

// owner.req: 이 지형에서 훔치는 데 필요한 스피드
// terrain: none | sand | trees | ice | lava | void | core
// ai: walk(계속 추격) | lag(멈췄다 순간이동) | dash(돌진) | blink(추격 + 짧은 순간이동)
const ZONES = [
  { name: '로딩 초원',      terrain: 'none',  color: '#79cc62', owner: { name: '로딩 할배',    ai: 'walk',  req: 20 } },
  { name: '렉 사막',        terrain: 'sand',  color: '#eac57a', owner: { name: '렉 낙타',      ai: 'lag',   req: 35 } },
  { name: '텍스처 없는 숲', terrain: 'trees', color: '#2f7d55', owner: { name: '체크무늬 곰',  ai: 'walk',  req: 55 } },
  { name: '미끄럼 빙판',    terrain: 'ice',   color: '#a9def5', owner: { name: '미끄럼 경비',  ai: 'dash',  req: 75 } },
  { name: '과열 용암',      terrain: 'lava',  color: '#8c3a36', owner: { name: '과열 팬 로봇', ai: 'walk',  req: 100 } },
  { name: '보이드',         terrain: 'void',  color: '#4a3a92', owner: { name: '널 감시자',    ai: 'blink', req: 130 } },
  { name: '서버 코어',      terrain: 'core',  color: '#16566b', owner: { name: '방화벽 골렘',  ai: 'dash',  req: 165 } },
];
// 숨겨진 8번째 지형: 관리자 패널의 [생성!]으로 모두에게 영구 생성됨 (생성 전에는 ZONES에 없어서 맵, 도감, 상점에 안 보임)
const NEW_ZONE = { name: '버그 우주', terrain: 'space', color: '#2a2f6b', owner: { name: '오류 외계왕', ai: 'blink', req: 190 } };
const NEW_ZONE_ID = 7;
const ZONE_KEY = 'abuse_zone8';
// 숨겨진 9번째 지형: 버그 우주가 생긴 뒤 관리자가 [천상 서버 생성!]을 누르면 영구 생성
const NEW_ZONE2 = { name: '천상 서버', terrain: 'heaven', color: '#f4eaff', owner: { name: '최종 관리자 천사', ai: 'dash', req: 225 } };
const ZONE_KEY2 = 'abuse_zone9';
// 숨겨진 10번째 지형: 천상 서버 위. 관리자가 [악마 서버 생성!]을 누르면 영구 생성. 스피드 260
const NEW_ZONE3 = { name: '악마 서버', terrain: 'hell', color: '#4a0a14', owner: { name: '버그 대마왕', ai: 'blink', req: 260 } };
const ZONE_KEY3 = 'abuse_zone10';
// 산타 마을 (크리스마스): 세로 지형 목록 밖, 기지 아래 별도 영역. 우리 위 포탈로만 감. 관리자가 열고 닫음 (live/events/village)
// 지형 번호 VZ(-2): ZONES[VZ], FEATURES[VZ], R.owners[VZ]처럼 음수 키로 붙여서 기존 지형 함수를 그대로 씀 (배열 길이/반복에는 안 잡힘)
const VZ = -2;
// 십자 모양 마을: 가운데 광장(VZ) + 위/왼쪽/오른쪽/아래 지형. 칸 하나 600x640, col -1/0/1 -> x -600/0/600, row 0/1/2
const VIL_OWNER = { name: '잠꾸러기 산타', ai: 'walk', req: 0, calm: true };   // calm: 주워도 안 깨고 안 쫓아옴
const VILLAGE = { name: '산타 마을 광장', terrain: 'village', color: '#e8f4ff', owner: VIL_OWNER };
const VAREAS = {
  [-2]: { col: 0, row: 1, zone: VILLAGE },
  [-3]: { col: 0, row: 0, zone: { name: '오로라 언덕', terrain: 'v_aurora', color: '#1c2550', owner: VIL_OWNER } },
  [-4]: { col: -1, row: 1, zone: { name: '얼음 호수', terrain: 'v_lake', color: '#cfefff', owner: VIL_OWNER } },
  [-5]: { col: 1, row: 1, zone: { name: '장난감 공장', terrain: 'v_toys', color: '#ffe0d8', owner: VIL_OWNER } },
  [-6]: { col: 0, row: 2, zone: { name: '눈 숲', terrain: 'v_forest', color: '#e4f2ea', owner: VIL_OWNER } },
  // 업데이트 5: 귀퉁이 4칸을 더해 3x3 (pool: 이 칸에 나오는 캐릭터는 옆 칸 것을 같이 씀)
  [-7]: { col: -1, row: 0, pool: -2, zone: { name: '진저브레드 집', terrain: 'v_ginger', color: '#c8803a', owner: VIL_OWNER } },
  [-8]: { col: 1, row: 0, pool: -3, zone: { name: '썰매 정류장', terrain: 'v_sled', color: '#cfe8ff', owner: VIL_OWNER } },
  [-9]: { col: -1, row: 2, pool: -4, zone: { name: '선물 창고', terrain: 'v_gift', color: '#ff8a9a', owner: VIL_OWNER } },
  [-20]: { col: 1, row: 2, pool: -5, zone: { name: '캔디 케인 밭', terrain: 'v_candy', color: '#fff0f4', owner: VIL_OWNER } },
};
const VIL_IDS = [-2, -3, -4, -5, -6, -7, -8, -9, -20];
const zonePool = i => (VAREAS[i] && VAREAS[i].pool) ?? i;
const isVil = z => VIL_IDS.includes(z);
for (const k of VIL_IDS) ZONES[k] = VAREAS[k].zone;
const VILLAGE_TOP = WORLD.h + 400;
const VILLAGE_BOTTOM = VILLAGE_TOP + WORLD.zoneH * 3;
// 트리버스터 콜라보: 산타 마을 아래 별도 영역. 기지의 나무 포탈로만 감. 관리자가 열고 닫음 (live/events/treebuster)
// 세로 일자: 맨 아래 트리버스터 마을(도끼 상점, 기지로 포탈) -> 위로 일반 -> 불꽃 -> 썩은 -> 전기 -> 얼음. 주인 없음, 나무를 흔들면 캐릭터가 떨어짐
const TB_OWNER = { name: '없음', ai: 'walk', req: 0, calm: true };
const TB_HUB = -10;
const TB_AREAS = {
  [-10]: { row: 8, zone: { name: '트리버스터 마을', terrain: 'tb_hub', color: '#6fbf5a', owner: TB_OWNER } },
  [-11]: { row: 7, lv: 1, zone: { name: '일반 숲', terrain: 'tb_normal', color: '#4fae4a', owner: TB_OWNER }, tree: '일반 나무', drops: [['gridtree', 40], ['acorn', 30], ['owl', 18], ['fox', 10], ['spirit', 2]] },
  [-12]: { row: 6, lv: 2, zone: { name: '불꽃 숲', terrain: 'tb_fire', color: '#7a2a1c', owner: TB_OWNER }, tree: '불꽃 나무', drops: [['popcorn', 40], ['firefolder', 30], ['toaster', 18], ['cablesnake', 10], ['bsdevil', 2]] },
  [-13]: { row: 5, lv: 3, zone: { name: '썩은 숲', terrain: 'tb_rotten', color: '#4a3a52', owner: TB_OWNER }, tree: '썩은 나무', drops: [['crackeye', 40], ['nullstar', 30], ['holedonut', 18], ['loopwhale', 10], ['jelly', 2]] },
  [-14]: { row: 4, lv: 4, zone: { name: '전기 숲', terrain: 'tb_electric', color: '#24305a', owner: TB_OWNER }, tree: '전기 나무', drops: [['battery', 40], ['router', 30], ['cpu', 18], ['rootkey', 10], ['exadmin', 2]] },
  [-15]: { row: 3, lv: 5, zone: { name: '얼음 숲', terrain: 'tb_ice', color: '#bfe6f5', owner: TB_OWNER }, tree: '얼음 나무', drops: [['icecursor', 40], ['dupduck', 30], ['mammoth', 18], ['mirrorpeng', 10], ['yeti', 2]] },
  // 맨 위 방사능 숲 (도끼 6단계). 보기만 다르고 효과는 없음
  [-16]: { row: 2, lv: 6, zone: { name: '방사능 숲', terrain: 'tb_radio', color: '#1f3a14', owner: TB_OWNER }, tree: '방사능 나무', drops: [['thermal', 40], ['hdd', 30], ['fwbrick', 18], ['wiredeer', 10], ['f_shuttle', 2]] },
  // 업데이트 5: 방사능 위 바다 숲 (도끼 7단계 바다 도끼). 산호 나무
  [-17]: { row: 1, lv: 7, zone: { name: '바다 숲', terrain: 'tb_ocean', color: '#1a6aa8', owner: TB_OWNER }, tree: '산호 나무', drops: [['seal', 40], ['dupduck', 30], ['holedonut', 18], ['loopwhale', 10], ['jelly', 2]] },
  // 바다 위 암석 숲 (도끼 8단계 암석 도끼). 수정 바위 나무
  [-18]: { row: 0, lv: 8, zone: { name: '암석 숲', terrain: 'tb_rock', color: '#6a6a7a', owner: TB_OWNER }, tree: '수정 바위 나무', drops: [['crackeye', 40], ['rootkey', 30], ['mammoth', 18], ['yeti', 10], ['exadmin', 2]] },
  // 트리버스터 마을 밑 크리스마스 숲 (도끼 9단계 크리스마스 도끼). 산타 마을 캐릭터가 떨어짐
  [-19]: { row: 9, lv: 9, zone: { name: '크리스마스 숲', terrain: 'tb_xmas', color: '#e8f4ff', owner: TB_OWNER }, tree: '크리스마스 트리', drops: [['v_fawn', 40], ['v_polar', 30], ['v_golem', 18], ['v_santabot', 10], ['v_aurorafox', 2]] },
};
const TB_IDS = [-10, -11, -12, -13, -14, -15, -16, -17, -18, -19];
const TB_FORESTS = [-11, -12, -13, -14, -15, -16, -17, -18, -19];   // 도끼 단계 순서
const TB_ROWS = 10;
const isTB = z => TB_IDS.includes(z);
for (const k of TB_IDS) ZONES[k] = TB_AREAS[k].zone;
const TB_TOP = VILLAGE_BOTTOM + 800;
const TB_BOTTOM = TB_TOP + WORLD.zoneH * TB_ROWS;
// 나무 자리 (지형 왼쪽 위 기준): 지형마다 3그루
const TB_TREE_POS = [[130, 250], [470, 250], [300, 470]];
const TB_COOLDOWN = 20;                // 흔든 나무가 쉬는 시간(초)
// 도끼: 하나를 강화. n단계면 n번째 숲(일반=1 ... 얼음=5)까지 흔들 수 있고, 위 단계일수록 빨리 흔듦
const AXE_COSTS = [100000, 2000000, 20000000, 200000000, 2000000000, 20000000000, 200000000000, 2e12, 2e13];
const AXE_NAMES = ['나무 도끼', '불꽃 도끼', '썩은 도끼', '전기 도끼', '얼음 도끼', '방사능 도끼', '바다 도끼', '암석 도끼', '크리스마스 도끼'];
// 트리버스터 전용 이벤트 (관리자 트리버스터 탭): tbspeed = 나무 캐기 40% 단축, concert = 일반 숲 콘서트(캐기 25% 더 빠름)
const TB_SPEED_MUL = 0.6, CONCERT_MUL = 0.75, CONCERT_MIN = 10;
const shakeBase = (axeLv, treeLv) => Math.max(1.2, 3 - (axeLv - treeLv) * 0.45);
const shakeTime = (axeLv, treeLv) => shakeBase(axeLv, treeLv) * (typeof eventOn === 'function' && eventOn('tbspeed') ? TB_SPEED_MUL : 1) * (typeof eventOn === 'function' && eventOn('concert') ? CONCERT_MUL : 1);
// 트리버스터 스냅(대장장이): 이 중 3개를 무작위로 켜고, 그동안 나무에서 떨어지는 캐릭터에 그 특성이 붙을 수 있음
const TB_TRAIT_EVENTS = { fire: 'fire', ufo: 'alien', storm: 'bolt', rainbow: 'rainbow', blizzard: 'frost', blackhole: 'hole', triobeam: 'trio' };
// 비밀!(마법사 스냅)이 끝나면 켜지는 것
const WIZ_EVENTS = ['tbspeed', 'luck2'];
const TB_ONLY_EVENTS = ['tbfluck', 'tbspeed', 'concert', 'eclipse', 'wing', 'snowy', 'candy', 'eggs', 'limegg'];
// ---------- 업데이트 5: 트리버스터 겨울 ----------
// 날개 / 눈 특성 이벤트: 켜진 동안 나무에서 떨어지는 캐릭터에 그 특성이 붙을 수 있음
const U5_TRAIT_EVENTS = { wing: 'wing', snowy: 'snowy' };
// 이클립스 변이: 켜진 동안 새로 생기는 캐릭터(나무, 퓨즈, 럭키블럭)에 15% 확률로 붙음 (x4, 행성 모습)
const ECLIPSE_CHANCE = 15;
// 자동 시간표 (서버 시각 기준, 매 period마다 offset부터 len분). 관리자가 끌 수 있음 (live/events/u5stop)
const U5_AUTO = { eclipse: { period: 60, offset: 0, len: 15 }, candy: { period: 60, offset: 30, len: 10 }, eggs: { period: 120, offset: 40, len: 10 } };
// 캔디 케인: 트리버스터 숲에 1분에 15개씩 떨어짐. 100개로 캔디 산타 럭키블럭 1개
const CANE_PER_MIN = 15, CANE_BLOCK_COST = 100, CANE_MAX = 40;
// 알: 알 조각 이벤트 중 나무를 흔들면 20%로 조각. 50개로 알 1개, 펫 부화기에서 5분
const SHARD_CHANCE = 20, SHARD_PER_EGG = 50, HATCH_MS = 5 * 60 * 1000;
// 펫 효과 fx: shake(나무 흔드는 시간 배수) / shard(알 조각 확률 +%p) / money(버는 돈 배수). pct는 자기 알 안에서의 확률
const PETS = {
  rudolph: { name: '루돌프', pct: 60, desc: '나무 흔들기 15% 빨라짐', fx: { shake: 0.85 } },
  snowpet: { name: '눈사람 펫', pct: 30, desc: '알 조각 확률 +5%p', fx: { shard: 5 } },
  sledelf: { name: '황금 썰매 요정', pct: 10, desc: '버는 돈 x1.5', fx: { money: 1.5 } },
  penguin: { name: '얼음 펭귄', pct: 55, desc: '나무 흔들기 20% 빨라짐', fx: { shake: 0.8 } },
  polarcub: { name: '아기 북극곰', pct: 35, desc: '알 조각 확률 +8%p', fx: { shard: 8 } },
  aurorafox: { name: '오로라 여우', pct: 10, desc: '버는 돈 x1.8', fx: { money: 1.8 } },
  meteor: { name: '별똥별 펫', pct: 55, desc: '나무 흔들기 25% 빨라짐', fx: { shake: 0.75 } },
  moonbun: { name: '달토끼', pct: 35, desc: '알 조각 확률 +12%p', fx: { shard: 12 } },
  galaxywhale: { name: '은하 고래', pct: 10, desc: '버는 돈 x2.2', fx: { money: 2.2 } },
  eclbat: { name: '일식 박쥐', pct: 50, desc: '나무 흔들기 30% 빨라짐', fx: { shake: 0.7 } },
  planetturtle: { name: '행성 거북', pct: 35, desc: '알 조각 확률 +15%p', fx: { shard: 15 } },
  ecldragon: { name: '이클립스 드래곤', pct: 15, desc: '버는 돈 x3', fx: { money: 3 } },
};
// 알 제작 타워에서 만드는 알 (cost = 알 조각). limited: 관리자가 [한정판 알]을 켠 10분 동안만 만들 수 있음 (live/events/limegg)
const EGGS = {
  xmas: { name: '크리스마스 알', cost: SHARD_PER_EGG, pets: ['rudolph', 'snowpet', 'sledelf'], look: ['#f4f0e8', '#d42a3c', '#2f9a58', '#7ad8ff'] },
  ice: { name: '얼음 알', cost: 120, pets: ['penguin', 'polarcub', 'aurorafox'], look: ['#e8f8ff', '#5ab8e8', '#ffffff', '#3a8ad8'] },
  star: { name: '별빛 알', cost: 250, pets: ['meteor', 'moonbun', 'galaxywhale'], look: ['#3a2a7a', '#ffd23f', '#b07aff', '#ffffff'] },
  limited: { name: '이클립스 한정 알', cost: 30, limited: true, pets: ['eclbat', 'planetturtle', 'ecldragon'], look: ['#1a0a3a', '#ffb02a', '#7a5aff', '#ffd23f'] },
};
const LIMEGG_MIN = 10;
// ---------- 크리스마스 우리 스킨 (캔디 케인으로 삼) ----------
const PEN_SKINS = {
  candy: { name: '캔디 케인 울타리', cost: 50 },
  snow: { name: '눈 울타리', cost: 150 },
  lights: { name: '트리 전구 울타리', cost: 300 },
};
const RUDOLPH_MUL = 0.85, SNOWPET_BONUS = 5, SLED_MUL = 1.5;
// 이클립스 룰렛: 이클립스가 자동으로 열릴 때마다 1회 (안 쌓임), 관리자가 모두에게 1회 줄 수 있음
const WHEEL = [
  { name: '1K', pct: 50, coins: 1000, color: '#5fd25a' },
  { name: '10K', pct: 25, coins: 10000, color: '#7ad8ff' },
  { name: '100K', pct: 10, coins: 100000, color: '#b07aff' },
  { name: '1M', pct: 8, coins: 1000000, color: '#ffd23f' },
  { name: '산타 럭블', pct: 5, block: 'candy', color: '#ff5a6a' },
  { name: '이클립스 럭블', pct: 2, block: 'eclipse', color: '#2a1a5a' },
];
try {
  const z10 = localStorage.getItem(ZONE_KEY3), z9 = localStorage.getItem(ZONE_KEY2) || z10;
  if (localStorage.getItem(ZONE_KEY) || z9) ZONES.push(NEW_ZONE);
  if (z9) ZONES.push(NEW_ZONE2);
  if (z10) ZONES.push(NEW_ZONE3);
} catch { /* 저장소 막힘 */ }
// 트리오 머신 출시 표시: 관리자가 [트리오 머신 출시]를 누르면 world/trio에 영구로 써지고 이 기기에도 기억함
const TRIO_KEY = 'abuse_trio';
let trioSaved = false;
try { trioSaved = !!localStorage.getItem(TRIO_KEY); } catch { /* 저장소 막힘 */ }
// 홀리 퓨즈 공개 표시 (world/holy). 트리오 출시 뒤 관리자가 [홀리 퓨즈 공개]를 누름
const HOLY_KEY = 'abuse_holy';
let holySaved = false;
try { holySaved = !!localStorage.getItem(HOLY_KEY); } catch { /* 저장소 막힘 */ }

// income: 우리에 장착했을 때 초당 코인
// chance: 이 지형에서 나올 확률(%). 지형마다 합이 100
const ITEMS = [
  // 1 로딩 초원
  { id: 'tchair',    zone: 0, rarity: 'common',   chance: 24,  name: 'T포즈 의자',        income: 1 },
  { id: 'mailbox',   zone: 0, rarity: 'common',   chance: 20,  name: '발송중 우편함',     income: 1 },
  { id: 'pixfly',    zone: 0, rarity: 'common',   chance: 16,  name: '픽셀 나비',         income: 1.5 },
  { id: 'pot99',     zone: 0, rarity: 'uncommon', chance: 11,  name: '99% 화분',          income: 2 },
  { id: 'halfbench', zone: 0, rarity: 'uncommon', chance: 9,   name: '반만 뜬 벤치',      income: 2.5 },
  { id: 'watercan',  zone: 0, rarity: 'uncommon', chance: 7,   name: '거꾸로 물뿌리개',   income: 3 },
  { id: 'blinkdoor', zone: 0, rarity: 'rare',     chance: 6,   name: '깜빡이는 문',       income: 8 },
  { id: 'birdhouse', zone: 0, rarity: 'rare',     chance: 4,   name: '재시도 새집',       income: 10 },
  { id: 'bufsnail',  zone: 0, rarity: 'epic',     chance: 3,   name: '버퍼링 달팽이',     income: 18 },
  // 2 렉 사막
  { id: 'upfan',     zone: 1, rarity: 'common',   chance: 23,  name: '거꾸로 선풍기',     income: 5 },
  { id: 'tumble',    zone: 1, rarity: 'common',   chance: 19,  name: '멈춘 회전초',       income: 5 },
  { id: 'nosignal',  zone: 1, rarity: 'common',   chance: 16,  name: '신호 없는 물병',    income: 6 },
  { id: 'cactus',    zone: 1, rarity: 'uncommon', chance: 11,  name: '뚝뚝 선인장',       income: 8 },
  { id: 'scorpion',  zone: 1, rarity: 'uncommon', chance: 9,   name: '핑 높은 전갈',      income: 9 },
  { id: 'warpjar',   zone: 1, rarity: 'uncommon', chance: 8,   name: '순간이동 항아리',   income: 10 },
  { id: 'clock0',    zone: 1, rarity: 'rare',     chance: 6,   name: '0프레임 시계',      income: 28 },
  { id: 'pyramid',   zone: 1, rarity: 'rare',     chance: 5,   name: '3초 전 피라미드',   income: 34 },
  { id: 'laglizard', zone: 1, rarity: 'epic',     chance: 3,   name: '버벅 도마뱀',       income: 65 },
  // 3 텍스처 없는 숲
  { id: 'gridtree',  zone: 2, rarity: 'common',   chance: 23,  name: '분홍 격자 나무',    income: 18 },
  { id: 'acorn',     zone: 2, rarity: 'common',   chance: 19,  name: '저화질 도토리',     income: 19 },
  { id: 'hedgehog',  zone: 2, rarity: 'common',   chance: 15,  name: '가시 누락 고슴도치', income: 21 },
  { id: 'mushroom',  zone: 2, rarity: 'uncommon', chance: 16,  name: '투명 버섯',         income: 28 },
  { id: 'owl',       zone: 2, rarity: 'uncommon', chance: 12,  name: '뒤집힌 부엉이',     income: 32 },
  { id: 'nocat',     zone: 2, rarity: 'rare',     chance: 6.5, name: '텍스처 없는 고양이', income: 95 },
  { id: 'fox',       zone: 2, rarity: 'rare',     chance: 4.5, name: '속 보이는 여우',    income: 115 },
  { id: 'wiredeer',  zone: 2, rarity: 'epic',     chance: 3.5, name: '뼈대만 사슴',       income: 220 },
  { id: 'spirit',    zone: 2, rarity: 'secret',   chance: 0.5, name: '원본 없는 숲 정령', income: 5000 },
  // 4 미끄럼 빙판
  { id: 'bluesnow',  zone: 3, rarity: 'common',   chance: 22,  name: '파란화면 눈사람',   income: 65 },
  { id: 'sled',      zone: 3, rarity: 'common',   chance: 18,  name: '버벅 썰매',         income: 68 },
  { id: 'igloo',     zone: 3, rarity: 'common',   chance: 15,  name: '저장 안 된 이글루', income: 75 },
  { id: 'icecursor', zone: 3, rarity: 'uncommon', chance: 16,  name: '얼음 커서',         income: 95 },
  { id: 'seal',      zone: 3, rarity: 'uncommon', chance: 13,  name: '바닥에 낀 물개',    income: 110 },
  { id: 'dupduck',   zone: 3, rarity: 'rare',     chance: 6.5, name: '무한복제 오리',     income: 330 },
  { id: 'mammoth',   zone: 3, rarity: 'rare',     chance: 5,   name: '저해상도 매머드',   income: 400 },
  { id: 'mirrorpeng',zone: 3, rarity: 'epic',     chance: 4,   name: '좌우반전 펭귄',     income: 750 },
  { id: 'yeti',      zone: 3, rarity: 'secret',   chance: 0.5, name: '일시정지 예티',     income: 15000 },
  // 5 과열 용암
  { id: 'meltmouse', zone: 4, rarity: 'common',   chance: 21.7,  name: '녹는 마우스',       income: 220 },
  { id: 'battery',   zone: 4, rarity: 'common',   chance: 18,  name: '빵빵한 배터리',     income: 230 },
  { id: 'popcorn',   zone: 4, rarity: 'common',   chance: 14,  name: '폭주 팝콘',         income: 250 },
  { id: 'firefolder',zone: 4, rarity: 'uncommon', chance: 16,  name: '불타는 폴더',       income: 320 },
  { id: 'gpu',       zone: 4, rarity: 'uncommon', chance: 13,  name: '연기 나는 그래픽카드', income: 370 },
  { id: 'toaster',   zone: 4, rarity: 'rare',     chance: 6.9, name: '과부하 토스터',     income: 1150 },
  { id: 'kettle',    zone: 4, rarity: 'rare',     chance: 5,   name: '끓어넘친 주전자',   income: 1400 },
  { id: 'cablesnake',zone: 4, rarity: 'epic',     chance: 4.5, name: '합선 케이블 뱀',    income: 2600 },
  { id: 'bsdevil',   zone: 4, rarity: 'secret',   chance: 0.6, name: '블루스크린 악마',   income: 45000 },
  // 6 보이드
  { id: 'cube',      zone: 5, rarity: 'common',   chance: 20.8,  name: '사라진 큐브',       income: 780 },
  { id: 'noname',    zone: 5, rarity: 'common',   chance: 17,  name: '이름 없는 파일',    income: 800 },
  { id: 'nullframe', zone: 5, rarity: 'common',   chance: 14,  name: '빈 액자',           income: 850 },
  { id: 'halfshade', zone: 5, rarity: 'uncommon', chance: 17,  name: '반쪽 그림자',       income: 1100 },
  { id: 'crackeye',  zone: 5, rarity: 'uncommon', chance: 13,  name: '금 간 눈동자',      income: 1250 },
  { id: 'nullstar',  zone: 5, rarity: 'rare',     chance: 7,   name: '널 포인터 별',      income: 4000 },
  { id: 'holedonut', zone: 5, rarity: 'rare',     chance: 5.3, name: '블랙홀 도넛',       income: 4800 },
  { id: 'loopwhale', zone: 5, rarity: 'epic',     chance: 5,   name: '무한루프 고래',     income: 9000 },
  { id: 'jelly',     zone: 5, rarity: 'secret',   chance: 0.7, name: '원점 해파리',       income: 110000 },
  // 7 서버 코어
  { id: 'ramcard',   zone: 6, rarity: 'common',   chance: 20.9,  name: '건망증 램',         income: 2800 },
  { id: 'lanball',   zone: 6, rarity: 'common',   chance: 17,  name: '엉킨 랜선',         income: 3000 },
  { id: 'thermal',   zone: 6, rarity: 'common',   chance: 13,  name: '짜다 만 서멀',      income: 3200 },
  { id: 'router',    zone: 6, rarity: 'uncommon', chance: 17,  name: '깜빡이 공유기',     income: 4000 },
  { id: 'hdd',       zone: 6, rarity: 'uncommon', chance: 13,  name: '딸깍 하드디스크',   income: 4400 },
  { id: 'cpu',       zone: 6, rarity: 'rare',     chance: 7.2, name: '자아 생긴 CPU',     income: 14000 },
  { id: 'fwbrick',   zone: 6, rarity: 'rare',     chance: 6,   name: '탈출한 방화벽 벽돌', income: 16000 },
  { id: 'rootkey',   zone: 6, rarity: 'epic',     chance: 5,   name: '루트 권한 열쇠',    income: 32000 },
  { id: 'exadmin',   zone: 6, rarity: 'secret',   chance: 0.8, name: '전 어드민 유령',    income: 180000 },
  // 8 버그 우주 (숨겨진 지형, 관리자가 생성하면 나옴)
  { id: 'sp_star',   zone: 7, rarity: 'common',   chance: 26,  name: '깨진 별',           income: 9000 },
  { id: 'sp_sat',    zone: 7, rarity: 'common',   chance: 22,  name: '렉 걸린 위성',      income: 9500 },
  { id: 'sp_ufo',    zone: 7, rarity: 'common',   chance: 18,  name: '금 간 비행접시',    income: 10000 },
  { id: 'sp_astro',  zone: 7, rarity: 'uncommon', chance: 13,  name: '투명 우주인',       income: 13000 },
  { id: 'sp_comet',  zone: 7, rarity: 'uncommon', chance: 9,   name: '되감기 혜성',       income: 14500 },
  { id: 'sp_planet', zone: 7, rarity: 'rare',     chance: 6,   name: '404 행성',          income: 40000 },
  { id: 'sp_rocket', zone: 7, rarity: 'epic',     chance: 4,   name: '무한로딩 로켓',     income: 85000 },
  { id: 'sp_galaxy', zone: 7, rarity: 'secret',   chance: 1.2, name: '버그 은하',         income: 120000 },
  { id: 'sp_sun',    zone: 7, rarity: 'secret',   chance: 0.5, name: '오버클럭 태양',     income: 160000 },
  { id: 'sp_god',    zone: 7, rarity: 'secret',   chance: 0.3, name: '서버의 신',         income: 200000 },
  // 9 천상 서버 (숨겨진 지형, 버그 우주 다음에 관리자가 생성하면 나옴)
  { id: 'hv_halo',     zone: 8, rarity: 'common',   chance: 26,  name: '깨진 후광',     income: 20000 },
  { id: 'hv_cloud',    zone: 8, rarity: 'common',   chance: 22,  name: '렉 걸린 구름',  income: 21000 },
  { id: 'hv_harp',     zone: 8, rarity: 'common',   chance: 18,  name: '픽셀 하프',     income: 22000 },
  { id: 'hv_wing',     zone: 8, rarity: 'uncommon', chance: 13,  name: '404 날개',      income: 28000 },
  { id: 'hv_stairs',   zone: 8, rarity: 'uncommon', chance: 9,   name: '무한 계단',     income: 31000 },
  { id: 'hv_gate',     zone: 8, rarity: 'rare',     chance: 6,   name: '버그 천국문',   income: 70000 },
  { id: 'hv_quill',    zone: 8, rarity: 'epic',     chance: 4,   name: '관리자 깃털펜', income: 120000 },
  { id: 'hv_saver',    zone: 8, rarity: 'secret',   chance: 1.2, name: '세이브 천사',   income: 180000 },
  { id: 'hv_rollback', zone: 8, rarity: 'secret',   chance: 0.5, name: '롤백 대천사',   income: 220000 },
  { id: 'hv_patch',    zone: 8, rarity: 'secret',   chance: 0.3, name: '최종 패치 신',  income: 250000 },
  // 10 악마 서버 (숨겨진 지형, 스피드 260)
  { id: 'dm_imp',      zone: 9, rarity: 'common',   chance: 26,  name: '버그 꼬마 악마',   income: 32000 },
  { id: 'dm_skull',    zone: 9, rarity: 'common',   chance: 22,  name: '깨진 해골 아이콘', income: 34000 },
  { id: 'dm_flame',    zone: 9, rarity: 'common',   chance: 18,  name: '파란 화면 불꽃',   income: 36000 },
  { id: 'dm_bat',      zone: 9, rarity: 'uncommon', chance: 13,  name: '스팸 박쥐',        income: 45000 },
  { id: 'dm_pitch',    zone: 9, rarity: 'uncommon', chance: 9,   name: '오류 삼지창',      income: 50000 },
  { id: 'dm_cauldron', zone: 9, rarity: 'rare',     chance: 6,   name: '메모리 누수 가마솥', income: 110000 },
  { id: 'dm_horn',     zone: 9, rarity: 'epic',     chance: 4,   name: '크래시 뿔투구',    income: 180000 },
  { id: 'dm_virus',    zone: 9, rarity: 'secret',   chance: 1.2, name: '바이러스 악마',    income: 300000 },
  { id: 'dm_lord',     zone: 9, rarity: 'secret',   chance: 0.5, name: '블루스크린 군주',  income: 400000 },
  { id: 'dm_end',      zone: 9, rarity: 'secret',   chance: 0.3, name: '최종 보스 마왕',   income: 500000 },

  // 지형에 나오는 비밀 (원래 퓨즈 결과)
  { id: 'f_tape',    zone: 4, rarity: 'secret',   chance: 0.3, name: '테이프',   income: 60000 },
  { id: 'f_paper',   zone: 5, rarity: 'secret',   chance: 0.2, name: '종이',     income: 150000 },
  { id: 'f_shuttle', zone: 6, rarity: 'secret',   chance: 0.1, name: '셔틀콕',   income: 200000 },
  // 퓨즈 결과: 넣은 재료 등급에 따라 나옴 (확률은 아래 FUSE_TABLE)
  { id: 'f_pencil',  zone: -1, kind: 'fuse', rarity: 'common',   chance: 0, name: '연필',   income: 60 },
  { id: 'f_eraser',  zone: -1, kind: 'fuse', rarity: 'common',   chance: 0, name: '지우개', income: 150 },
  { id: 'f_balloon', zone: -1, kind: 'fuse', rarity: 'common',   chance: 0, name: '풍선',   income: 500 },
  { id: 'f_sock',    zone: -1, kind: 'fuse', rarity: 'uncommon', chance: 0, name: '양말',   income: 150 },
  { id: 'f_brush',   zone: -1, kind: 'fuse', rarity: 'uncommon', chance: 0, name: '칫솔',   income: 400 },
  { id: 'f_yoyo',    zone: -1, kind: 'fuse', rarity: 'uncommon', chance: 0, name: '요요',   income: 1200 },
  { id: 'f_umbrella',zone: -1, kind: 'fuse', rarity: 'rare',     chance: 0, name: '우산',   income: 600 },
  { id: 'f_bulb',    zone: -1, kind: 'fuse', rarity: 'rare',     chance: 0, name: '전구',   income: 1500 },
  { id: 'f_boomer',  zone: -1, kind: 'fuse', rarity: 'rare',     chance: 0, name: '부메랑', income: 5000 },
  { id: 'f_pingpong',zone: -1, kind: 'fuse', rarity: 'epic',     chance: 0, name: '탁구공', income: 4000 },
  { id: 'f_rope',    zone: -1, kind: 'fuse', rarity: 'epic',     chance: 0, name: '줄넘기', income: 10000 },
  { id: 'f_racket',  zone: -1, kind: 'fuse', rarity: 'epic',     chance: 0, name: '라켓',   income: 30000 },
  // 비밀을 넣으면 나오는 로얄 캐릭터
  { id: 'divinecrown', zone: -1, kind: 'royal', rarity: 'epic',   chance: 0, name: '디바인 크라운', income: 30000 },
  { id: 'divinesword', zone: -1, kind: 'royal', rarity: 'epic',   chance: 0, name: '디바인 소드',   income: 80000 },
  { id: 'lafuse',      zone: -1, kind: 'royal', rarity: 'secret', chance: 0, name: '라 퓨즈',       income: 190000 },
  { id: 'sun',         zone: -1, kind: 'royal', rarity: 'secret', chance: 0, name: '썬',            income: 450000 },
  // Celestial 럭키블럭에서만 나옴 (확률은 아래 LUCKY_BLOCKS)
  { id: 'cl_chick',  zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '별똥 병아리',       income: 3000 },
  { id: 'cl_rabbit', zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '초승달 토끼',       income: 6000 },
  { id: 'cl_cat',    zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '성운 고양이',       income: 15000 },
  { id: 'cl_whale',  zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '토성 고래',         income: 40000 },
  { id: 'cl_dragon', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '셀레스티얼 드래곤', income: 150000 },
  // 트리오 럭키블럭에서만 나옴
  { id: 'tb_jelly',   zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '세쌍둥이 젤리', income: 3500 },
  { id: 'tb_dango',   zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '삼색 경단',     income: 7000 },
  { id: 'tb_dice',    zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '트리플 주사위', income: 18000 },
  { id: 'tb_light',   zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '신호등 삼형제', income: 45000 },
  { id: 'tb_phoenix', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '트리오 피닉스', income: 160000 },
  // 산타 럭키블럭에서만 나옴 (상점, 관리자 스폰, 산타 썰매 이벤트)
  { id: 'sb_cookie',   zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '쿠키 상자', income: 4000 },
  { id: 'sb_elf',      zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '꼬마 요정', income: 8000 },
  { id: 'sb_stocking', zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '선물 양말', income: 20000 },
  { id: 'sb_bear',     zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '눈꽃 곰',   income: 50000 },
  { id: 'sb_goldsled', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '황금 썰매', income: 170000 },
  // 어드민 럭키블럭에서만 나옴 (관리자 스폰 전용, 상점에 없음)
  { id: 'ad_cursor', zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '클릭 커서',   income: 10000 },
  { id: 'ad_key',    zone: -1, kind: 'lucky', rarity: 'rare',   chance: 0, name: '마스터 키',   income: 25000 },
  { id: 'ad_hammer', zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '밴 해머',     income: 60000 },
  { id: 'ad_shield', zone: -1, kind: 'lucky', rarity: 'epic',   chance: 0, name: '관리자 방패', income: 120000 },
  { id: 'ad_king',   zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '어드민 킹',   income: 400000 },
  // 트리오 머신에서 만듦 (레시피는 아래 TRIOS). 그림은 art-royal.js
  { id: 'sporttrio', zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '운동 트리오', income: 100000 },
  { id: 'balltrio',  zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '공 트리오',   income: 300000 },
  { id: 'royaltrio', zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '로얄 트리오', income: 350000 },
  { id: 'greentrio', zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '녹차 트리오', income: 460000 },
  { id: 'studytrio', zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '공부 트리오', income: 200000 },
  { id: 'planettrio',zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '행성 트리오', income: 380000 },
  { id: 'bestbro',   zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: '베스트 브로', income: 350000 },
  { id: 'opbros',    zone: -1, kind: 'trio', rarity: 'secret', chance: 0, name: 'OP 브로스', income: 1000000 },
  // 산타 마을에서 훔침 (지형마다 4종, 각 지형 확률 합 100). 광장 -2, 위 오로라 언덕 -3, 왼쪽 얼음 호수 -4, 오른쪽 장난감 공장 -5, 아래 눈 숲 -6
  { id: 'v_snowball', zone: -2, rarity: 'common', chance: 35, name: '눈덩이', income: 3000 },
  { id: 'v_candle', zone: -2, rarity: 'common', chance: 30, name: '촛불', income: 3200 },
  { id: 'v_cocoa', zone: -2, rarity: 'common', chance: 22, name: '코코아 머그', income: 3500 },
  { id: 'v_penguin', zone: -2, rarity: 'uncommon', chance: 13, name: '목도리 펭귄', income: 5000 },
  { id: 'v_squirrel', zone: -6, rarity: 'common', chance: 38, name: '솔방울 다람쥐', income: 4000 },
  { id: 'v_wreathcat', zone: -6, rarity: 'uncommon', chance: 30, name: '리스 고양이', income: 6000 },
  { id: 'v_fawn', zone: -6, rarity: 'rare', chance: 24, name: '아기 순록', income: 15000 },
  { id: 'v_owl', zone: -6, rarity: 'epic', chance: 8, name: '눈올빼미', income: 35000 },
  { id: 'v_icefish', zone: -4, rarity: 'uncommon', chance: 40, name: '얼음 물고기', income: 7000 },
  { id: 'v_seal', zone: -4, rarity: 'rare', chance: 32, name: '아기 물범', income: 18000 },
  { id: 'v_polar', zone: -4, rarity: 'epic', chance: 25, name: '스케이트 북극곰', income: 45000 },
  { id: 'v_aurora', zone: -4, rarity: 'secret', chance: 3, name: '오로라 고래', income: 120000 },
  { id: 'v_train', zone: -5, rarity: 'uncommon', chance: 40, name: '장난감 기차', income: 8000 },
  { id: 'v_soldier', zone: -5, rarity: 'epic', chance: 33, name: '장난감 병정', income: 40000 },
  { id: 'v_jackbox', zone: -5, rarity: 'epic', chance: 24, name: '깜짝 상자', income: 55000 },
  { id: 'v_santabot', zone: -5, rarity: 'secret', chance: 3, name: '산타 로봇', income: 160000 },
  { id: 'v_lantern', zone: -3, rarity: 'rare', chance: 55, name: '별 랜턴', income: 22000 },
  { id: 'v_golem', zone: -3, rarity: 'epic', chance: 38, name: '얼음 수정 골렘', income: 70000 },
  { id: 'v_northstar', zone: -3, rarity: 'secret', chance: 5, name: '북극성 요정', income: 200000 },
  { id: 'v_aurorafox', zone: -3, rarity: 'secret', chance: 2, name: '오로라 여우', income: 300000 },
  // 홀리 퓨즈(크리스마스)에서 나옴. 일반~영웅 재료 결과 12 + 비밀 결과 4 (확률은 아래 HOLY_TABLE)
  { id: 'h_ginger', zone: -1, kind: 'holy', rarity: 'common', chance: 0, name: '진저쿠키', income: 60 },
  { id: 'h_pine', zone: -1, kind: 'holy', rarity: 'common', chance: 0, name: '솔방울', income: 150 },
  { id: 'h_bell', zone: -1, kind: 'holy', rarity: 'common', chance: 0, name: '금종', income: 500 },
  { id: 'h_cane', zone: -1, kind: 'holy', rarity: 'uncommon', chance: 0, name: '캔디케인', income: 150 },
  { id: 'h_mitten', zone: -1, kind: 'holy', rarity: 'uncommon', chance: 0, name: '벙어리장갑', income: 400 },
  { id: 'h_flake', zone: -1, kind: 'holy', rarity: 'uncommon', chance: 0, name: '눈송이', income: 1200 },
  { id: 'h_ornament', zone: -1, kind: 'holy', rarity: 'rare', chance: 0, name: '오너먼트 볼', income: 600 },
  { id: 'h_gift', zone: -1, kind: 'holy', rarity: 'rare', chance: 0, name: '선물상자', income: 1500 },
  { id: 'h_snowman', zone: -1, kind: 'holy', rarity: 'rare', chance: 0, name: '눈사람', income: 5000 },
  { id: 'h_reindeer', zone: -1, kind: 'holy', rarity: 'epic', chance: 0, name: '빨간코 순록', income: 4000 },
  { id: 'h_sled', zone: -1, kind: 'holy', rarity: 'epic', chance: 0, name: '썰매', income: 10000 },
  { id: 'h_tree', zone: -1, kind: 'holy', rarity: 'epic', chance: 0, name: '크리스마스 트리', income: 30000 },
  { id: 'hs_wreath', zone: -1, kind: 'holy', rarity: 'secret', chance: 0, name: '홀리 리스', income: 30000 },
  { id: 'hs_star', zone: -1, kind: 'holy', rarity: 'secret', chance: 0, name: '홀리 스타', income: 80000 },
  { id: 'hs_angel', zone: -1, kind: 'holy', rarity: 'secret', chance: 0, name: '홀리 엔젤', income: 190000 },
  { id: 'hs_santa', zone: -1, kind: 'holy', rarity: 'secret', chance: 0, name: '홀리 산타', income: 500000 },
  // 크리스마스 관리자 이벤트 '루돌프 레이스'에서만 (잡으면 획득)
  { id: 'xr_rudolph', zone: -1, kind: 'event', rarity: 'secret', chance: 0, name: '빛코 루돌프', income: 350000 },
  // 트리버스터 숲 퓨즈(업데이트 4 기획)에서 나옴. 일반~영웅 재료 결과 12 + 비밀 결과 4 (확률은 아래 TBF_TABLE)
  { id: 'tf_acorn', zone: -1, kind: 'tbf', rarity: 'common', chance: 0, name: '도토리 병사', income: 60 },
  { id: 'tf_pine', zone: -1, kind: 'tbf', rarity: 'common', chance: 0, name: '솔잎 요정', income: 150 },
  { id: 'tf_shroom', zone: -1, kind: 'tbf', rarity: 'common', chance: 0, name: '버섯 꼬마', income: 500 },
  { id: 'tf_frog', zone: -1, kind: 'tbf', rarity: 'uncommon', chance: 0, name: '나뭇잎 개구리', income: 150 },
  { id: 'tf_logbear', zone: -1, kind: 'tbf', rarity: 'uncommon', chance: 0, name: '통나무 곰', income: 400 },
  { id: 'tf_snail', zone: -1, kind: 'tbf', rarity: 'uncommon', chance: 0, name: '이끼 달팽이', income: 1200 },
  { id: 'tf_squirrel', zone: -1, kind: 'tbf', rarity: 'rare', chance: 0, name: '불꽃 다람쥐', income: 600 },
  { id: 'tf_owl', zone: -1, kind: 'tbf', rarity: 'rare', chance: 0, name: '번개 부엉이', income: 1500 },
  { id: 'tf_fawn', zone: -1, kind: 'tbf', rarity: 'rare', chance: 0, name: '얼음 아기사슴', income: 5000 },
  { id: 'tf_spirit', zone: -1, kind: 'tbf', rarity: 'epic', chance: 0, name: '썩은 나무 정령', income: 4000 },
  { id: 'tf_beaver', zone: -1, kind: 'tbf', rarity: 'epic', chance: 0, name: '도끼 비버', income: 10000 },
  { id: 'tf_beetle', zone: -1, kind: 'tbf', rarity: 'epic', chance: 0, name: '전기 장수풍뎅이', income: 30000 },
  { id: 'tfs_guard', zone: -1, kind: 'tbf', rarity: 'secret', chance: 0, name: '숲의 수호자', income: 30000 },
  { id: 'tfs_shroomking', zone: -1, kind: 'tbf', rarity: 'secret', chance: 0, name: '방사능 버섯왕', income: 80000 },
  { id: 'tfs_jack', zone: -1, kind: 'tbf', rarity: 'secret', chance: 0, name: '황금 도끼 나무꾼', income: 190000 },
  { id: 'tfs_world', zone: -1, kind: 'tbf', rarity: 'secret', chance: 0, name: '세계수 트리버스터', income: 500000 },
  // 업데이트 3 상점 캐릭터: 사면 1번 지형에 떨어지고 가져갈 때까지 사라지지 않음. 특성은 최대 4개 (그림은 art-shop.js)
  { id: 'clover', zone: -1, kind: 'shop', rarity: 'secret', chance: 0, name: '클로버', income: 350000, maxTraits: 4 },
  // 업데이트 5: 캔디 산타 럭키블럭 (캔디 케인 100개). 그림은 art-winter.js
  { id: 'sl_reindeer', zone: -1, kind: 'lucky', rarity: 'common', chance: 0, name: '썰매 순록 기둥', income: 3000 },
  { id: 'sl_sunmoon', zone: -1, kind: 'lucky', rarity: 'uncommon', chance: 0, name: '달과 해', income: 30000 },
  { id: 'sl_candy', zone: -1, kind: 'lucky', rarity: 'uncommon', chance: 0, name: '사탕과 지팡이', income: 45000 },
  { id: 'sl_tree', zone: -1, kind: 'lucky', rarity: 'rare', chance: 0, name: '트리와 꼬마 순록', income: 100000 },
  { id: 'sl_starhat', zone: -1, kind: 'lucky', rarity: 'rare', chance: 0, name: '별과 산타모자', income: 150000 },
  { id: 'sl_mitten', zone: -1, kind: 'lucky', rarity: 'epic', chance: 0, name: '장갑과 편지', income: 300000 },
  { id: 'sl_cocoa', zone: -1, kind: 'lucky', rarity: 'epic', chance: 0, name: '페퍼민트와 핫초코', income: 400000 },
  { id: 'sl_cookie', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '초코칩 쿠키 대장', income: 2000000 },
  // 업데이트 5: 이클립스 럭키블럭 (도끼 상점 20억). 본게임 비밀 캐릭터의 행성 모습
  { id: 'ec_spirit', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '이클립스 숲 정령', income: 60000 },
  { id: 'ec_bsdevil', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '이클립스 블루스크린 악마', income: 120000 },
  { id: 'ec_jelly', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '이클립스 원점 해파리', income: 250000 },
  { id: 'ec_exadmin', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '이클립스 전 어드민 유령', income: 600000 },
  // 업데이트 6: 크리스마스 럭키블럭 (기지 상점, 코인). 그림은 art-xmas.js
  { id: 'xb_penguin', zone: -1, kind: 'lucky', rarity: 'epic', chance: 0, name: '썰매 펭귄', income: 8000 },
  { id: 'xb_flake', zone: -1, kind: 'lucky', rarity: 'epic', chance: 0, name: '눈꽃 요정', income: 15000 },
  { id: 'xb_soldier', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '호두 병정', income: 40000 },
  { id: 'xb_aurora', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '오로라 순록', income: 120000 },
  // 크리스마스 블랙마켓 (1번 지형 왼쪽, 손그림 기획). 그림은 art-bmarket.js
  { id: 'bm_sign', zone: -1, kind: 'lucky', rarity: 'epic', chance: 0, name: '날개 표지판', income: 20000 },
  { id: 'bm_snail', zone: -1, kind: 'lucky', rarity: 'epic', chance: 0, name: '트리 달팽이', income: 60000 },
  { id: 'bm_tree', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '꼬마 트리', income: 150000 },
  { id: 'bm_ghost', zone: -1, kind: 'lucky', rarity: 'secret', chance: 0, name: '홀리 고스트', income: 500000 },
  // 트리 채우기 미니게임 보상 (빛나는 재료 20개를 큰 트리에 넣으면 트리 앞에 나타남)
  { id: 'xt_fairy', zone: -1, kind: 'mini', rarity: 'secret', chance: 0, name: '별빛 트리 요정', income: 500000 },
  // 한정 트럭 조합 결과 (초코칩 쿠키 대장 + 홀리 고스트)
  { id: 'bm_cookieghost', zone: -1, kind: 'truck', rarity: 'secret', chance: 0, name: '쿠키 고스트', income: 3000000 },
  // 업데이트 6 상점 소환 (클로버처럼 1번 지형에 소환, 계정당 1개)
  { id: 'milky', zone: -1, kind: 'shop', rarity: 'uncommon', chance: 0, name: '밀키', income: 40 },
  { id: 'cookie', zone: -1, kind: 'shop', rarity: 'uncommon', chance: 0, name: '쿠키', income: 40 },
];
// 어뷰즈 시작 시각. 기지의 트리오 실루엣에 "어뷰즈까지: 몇시간 몇분 몇초"로 표시
const ABUSE_AT = Date.parse('2026-11-29T08:50+09:00');
// 크리스마스 어뷰즈 2부 시작 시각 (저녁 9시 15분): 화면 위에 "X-Mas part2 AA: Xh Xm Xs" (0이 되면 산타 스냅 + 전체 메시지)
const XMAS_ABUSE_AT = Date.parse('2026-12-24T21:30+09:00'), XMAS_CD_LABEL = 'X-MAS EVE AA :', XMAS_CD_MSG = 'hi yalls';
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(d => [d.id, d]));

// 특성: 이벤트 때 맵에 있는 캐릭터에 붙음. mul: 수익 배수(여러 개면 곱함), chance: 지나갈 때 붙을 확률(%)
const TRAITS = {
  fire:  { name: '불',     mul: 2.5, chance: 15, color: '#ff8a3a' },
  alien: { name: '외계인', mul: 2,   chance: 20, color: '#8dff6a' },
  bolt:    { name: '번개',   mul: 3,   chance: 18, color: '#ffe14a' },
  rainbow: { name: '무지개', mul: 4,   chance: 25, color: '#ff7ad9' },
  frost:   { name: '얼음',   mul: 4,   chance: 20, color: '#8fe6ff' },
  hole:    { name: '블랙홀', mul: 4,   chance: 15, color: '#b06bff' },
  trio:    { name: '트리오', mul: 3,   chance: 15, color: '#48ffd2' },
  xmas:    { name: '크리스마스', mul: 3, chance: 20, color: '#ff4a5a' },   // 크리스마스 한정: 산타 썰매가 지나가면 붙음
  snow:    { name: '눈싸움', mul: 2, chance: 25, color: '#9fdcff' },       // 크리스마스 한정: 눈싸움 눈덩이에 맞으면 붙음
  santa:   { name: '산타',   mul: 3.5, chance: 0, color: '#ff4a5a' },      // 트레이트 머신에서만 나옴 (700K 넘는 재료 8%)
  eclipse: { name: '이클립스', mul: 4, chance: 0, color: '#ffb02a' },       // 업데이트 5: 이클립스 변이 (행성 모습)
  wing:    { name: '날개',   mul: 2.5, chance: 15, color: '#e8f0ff' },     // 업데이트 5: 날개 특성 이벤트
  snowy:   { name: '눈',     mul: 2, chance: 15, color: '#dff4ff' },       // 업데이트 5: 눈 특성 이벤트
};
// short: 아래 알림 줄에 쓰는 짧은 이름 ("Forge가 2배럭을 활성화 했다!")
const EVENTS = {
  fuseluck: { name: '퓨즈 확률 UP', short: '퓨즈럭' },
  fire:     { name: '불 레이저',     short: '불' },
  ufo:      { name: 'UFO 습격',      short: '외계인' },
  luck2:    { name: '서버 행운 2배', short: '2배럭' },   // 희귀, 영웅, 비밀이 지형에 나올 확률 2배
  storm:    { name: '번개 폭풍',     short: '번개' },    // 먹구름이 지나가며 번개 -> 번개 특성
  rainbow:  { name: '무지개 유성',   short: '무지개' },  // 무지개 유성이 떨어짐 -> 무지개 특성
  blizzard: { name: '눈보라',        short: '얼음' },    // 눈보라가 지형을 가로지름 -> 얼음 특성
  blackhole:{ name: '블랙홀',        short: '블랙홀' },  // 지형 가운데 블랙홀이 생김 -> 블랙홀 특성
  triobeam: { name: '트리오 빔',     short: '트리오' },  // 날개 단 네모 3개가 빛을 쏘며 지나감 -> 트리오 특성
  // 크리스마스 한정 (관리자 패널)
  luck4:    { name: '서버 행운 4배', short: '4배럭' },   // 희귀, 영웅, 비밀이 지형에 나올 확률 4배 (2배럭과 겹치면 4배)
  santa:    { name: '산타 썰매',     short: '산타' },    // 산타 썰매가 지형 위를 날며 크리스마스 특성 + 선물 럭키블럭
  snowball: { name: '눈싸움',        short: '눈싸움' },
  rudolph:  { name: '루돌프 레이스', short: '루돌프' },    // 크리스마스: 지형마다 루돌프가 도망 다님, 잡으면 빛코 루돌프(비밀)
  goblin:   { name: '선물 도둑 고블린', short: '고블린' }, // 크리스마스: 우리 캐릭터를 훔쳐 달아남 (못 잡으면 1분 빼앗김)
  bell:     { name: '자정 종소리', short: '종소리' },       // 크리스마스: 1분, 종 12번 뒤 모두에게 선물  // 눈덩이가 지형을 가로질러 날아감 -> 눈싸움 특성
  traitluck:{ name: '특성 확률 UP',  short: '특성럭' },  // 트레이트 머신에서 좋은 특성이 더 잘 나옴
  luck12:   { name: '서버 행운 12배', short: '12배럭' }, // 크리스마스: 희귀, 영웅, 비밀 확률 12배 (8배럭보다 먼저)
  luck8:    { name: '서버 행운 8배', short: '8배럭' },   // 크리스마스 (관리자 패널 크리스마스 칸): 희귀, 영웅, 비밀 확률 8배
  tbfluck:  { name: '숲 퓨즈 확률 UP', short: '숲퓨즈럭' }, // 크리스마스: 트리버스터 숲 퓨즈 결과가 더 좋게 (시작할 때 정해짐)
  // 트리버스터 전용 (관리자 트리버스터 탭): 오른쪽 아래 HUD에는 트리버스터 안에서만 보임
  tbspeed:  { name: '나무 캐기 40% 단축', short: '나무 캐기 40% 단축' },
  concert:  { name: '콘서트',        short: '콘서트' },
  // 업데이트 5 (트리버스터 전용)
  eclipse:  { name: '이클립스 변이', short: '이클립스' },
  wing:     { name: '날개 특성',     short: '날개 특성' },
  snowy:    { name: '눈 특성',       short: '눈 특성' },
  candy:    { name: '캔디 케인',     short: '캔디 케인' },
  eggs:     { name: '알 조각',       short: '알 조각' },
  limegg:   { name: '한정판 알',     short: '한정판 알' },
};
// 타이탄 포지 스냅을 하면 켜지는 이벤트
const SNAP_EVENTS = ['fuseluck', 'fire', 'ufo', 'luck2'];
// 스냅2(포위 스냅) / 스냅3(트리버스터 스냅)에 특성 이벤트를 나눠 둠
const SNAP2_EVENTS = ['fuseluck', 'fire', 'ufo', 'luck2', 'storm'];
const SNAP3_EVENTS = ['luck2', 'rainbow', 'blizzard', 'blackhole', 'triobeam'];
// 산타 스냅(kind 6): 산타 썰매가 하늘에서 내려와 선물을 뿌림 -> 크리스마스 특성 이벤트 5분
const SANTA_SNAP_EVENTS = ['santa', 'snowball', 'blizzard', 'luck2'];
const LUCK2_RARITIES = ['rare', 'epic', 'secret'];
// 이벤트 예약. 적어 둔 시각(한국 시간 +09:00)에 저절로 켜지고 minutes분 뒤에 꺼짐. 같은 시각에 여러 개도 가능
// 예: { id: 'fire', start: '2026-12-01T20:00+09:00', minutes: 30 },
// 각자 기기의 시계를 쓰므로, 온라인으로 바꿀 때는 서버 시간을 써야 합니다.
const EVENT_SCHEDULE = [
  { id: 'fuseluck', start: '2026-11-25T21:15+09:00', minutes: 120 },
  { id: 'fire',     start: '2026-11-25T21:15+09:00', minutes: 120 },
  { id: 'ufo',      start: '2026-11-25T21:15+09:00', minutes: 120 },
];
// 서버 전체 메시지 예약. start에 화면 위에 "대장장이 : 내용"으로 나옴. minutes 안에 들어온 사람에게도 한 번 보여 줌
// 예: { start: '2026-12-01T20:00+09:00', minutes: 10, text: '불 레이저가 시작됐다!' },
const SERVER_MESSAGES = [
  { start: '2026-11-25T21:15+09:00', minutes: 120, text: '대장간 불 지폈다! 불 레이저, UFO, 퓨즈 2배 전부 켰으니 마음껏 훔쳐라!' },
];

// 로얄 퓨즈 확률표 [결과, 확률(%)]. 재료 하나가 25%씩 차지하고, 그 재료의 등급 줄에서 뽑음
// 비밀은 secret 줄, 4개가 전부 비밀이면 secret4 줄
const FUSE_TABLE = {
  common:   [['f_pencil', 60], ['f_eraser', 30], ['f_balloon', 10]],
  uncommon: [['f_sock', 60], ['f_brush', 30], ['f_yoyo', 10]],
  rare:     [['f_umbrella', 65], ['f_bulb', 27], ['f_boomer', 8]],
  epic:     [['f_pingpong', 70], ['f_rope', 23], ['f_racket', 7]],
  secret:   [['divinecrown', 90], ['divinesword', 10]],
  secret4:  [['divinecrown', 75], ['divinesword', 15], ['lafuse', 7], ['sun', 3]],
};
// 퓨즈럭 이벤트 중에 쓰는 확률표. 드문 것이 조금 더 잘 나옴 (예: 썬 3% -> 5%)
const FUSE_LUCK_TABLE = {
  common:   [['f_pencil', 53], ['f_eraser', 32], ['f_balloon', 15]],
  uncommon: [['f_sock', 53], ['f_brush', 32], ['f_yoyo', 15]],
  rare:     [['f_umbrella', 58], ['f_bulb', 30], ['f_boomer', 12]],
  epic:     [['f_pingpong', 63], ['f_rope', 26], ['f_racket', 11]],
  secret:   [['divinecrown', 85], ['divinesword', 15]],
  secret4:  [['divinecrown', 68], ['divinesword', 17], ['lafuse', 10], ['sun', 5]],
};
// 홀리 퓨즈 확률표 (로얄 퓨즈와 같은 구조). 관리자가 [홀리 퓨즈 공개]를 누르면 퓨즈 자리에서 이 표로 돌아감
const HOLY_TABLE = {
  common:   [['h_ginger', 60], ['h_pine', 30], ['h_bell', 10]],
  uncommon: [['h_cane', 60], ['h_mitten', 30], ['h_flake', 10]],
  rare:     [['h_ornament', 65], ['h_gift', 27], ['h_snowman', 8]],
  epic:     [['h_reindeer', 63], ['h_sled', 26], ['h_tree', 11]],
  secret:   [['hs_wreath', 85], ['hs_star', 15]],
  secret4:  [['hs_wreath', 67], ['hs_star', 20], ['hs_angel', 10], ['hs_santa', 3]],
};
// 퓨즈럭 이벤트 중 홀리 퓨즈 확률표 (홀리 산타 3% -> 5%)
const HOLY_LUCK_TABLE = {
  common:   [['h_ginger', 53], ['h_pine', 32], ['h_bell', 15]],
  uncommon: [['h_cane', 53], ['h_mitten', 32], ['h_flake', 15]],
  rare:     [['h_ornament', 58], ['h_gift', 30], ['h_snowman', 12]],
  epic:     [['h_reindeer', 63], ['h_sled', 26], ['h_tree', 11]],
  secret:   [['hs_wreath', 85], ['hs_star', 15]],
  secret4:  [['hs_wreath', 62], ['hs_star', 20], ['hs_angel', 13], ['hs_santa', 5]],
};
// 트리버스터 숲 퓨즈 확률표 (로얄/홀리 퓨즈와 같은 구조). 관리자가 [숲 퓨즈 즉시 공개]를 누르면 트리버스터 마을 실루엣이 진짜 퓨즈로
const TBF_TABLE = {
  common:   [['tf_acorn', 60], ['tf_pine', 30], ['tf_shroom', 10]],
  uncommon: [['tf_frog', 60], ['tf_logbear', 30], ['tf_snail', 10]],
  rare:     [['tf_squirrel', 65], ['tf_owl', 27], ['tf_fawn', 8]],
  epic:     [['tf_spirit', 63], ['tf_beaver', 26], ['tf_beetle', 11]],
  secret:   [['tfs_guard', 85], ['tfs_shroomking', 15]],
  secret4:  [['tfs_guard', 67], ['tfs_shroomking', 20], ['tfs_jack', 10], ['tfs_world', 3]],
};
// 숲 퓨즈럭(tbfluck) 중 확률표: 줄마다 좋은 결과 쪽으로
const TBF_LUCK_TABLE = {
  common:   [['tf_acorn', 53], ['tf_pine', 32], ['tf_shroom', 15]],
  uncommon: [['tf_frog', 53], ['tf_logbear', 32], ['tf_snail', 15]],
  rare:     [['tf_squirrel', 58], ['tf_owl', 30], ['tf_fawn', 12]],
  epic:     [['tf_spirit', 56], ['tf_beaver', 28], ['tf_beetle', 16]],
  secret:   [['tfs_guard', 78], ['tfs_shroomking', 22]],
  secret4:  [['tfs_guard', 60], ['tfs_shroomking', 20], ['tfs_jack', 13], ['tfs_world', 7]],
};
const KIND_TAG = { tbf: '숲퓨즈 ', royal: '로얄 ', fuse: '퓨즈 ', lucky: '럭블 ', truck: '트럭 ', mini: '미니게임 ', trio: '트리오 ', holy: '홀리 ', shop: '상점 ' };
// 업데이트 3 상점: 캐릭터(클로버) 가격, 무기고 3개 묶음 가격
const CLOVER_COST = 350000;
// 업데이트 6: 상점 소환 (계정당 1개씩). 클로버는 예전 S.clover로 따로 저장
const SUMMONS = { milky: { cost: 4000 }, cookie: { cost: 4000 } };
// 업데이트 6: 꾸미기 · 이모트 (캔디 케인으로 사고, 로봇 머리 위에 3초 동안 말풍선)
const EMOTES = {
  cane: { name: '지팡이 사탕', cost: 20 }, bolt: { name: '번개', cost: 20 }, butterfly: { name: '나비', cost: 20 },
  arrow: { name: '화살표', cost: 20 }, heart: { name: '하트', cost: 20 }, gg: { name: 'GG', cost: 20, wide: true },
};
const EMOTE_SEC = 3;
// 업데이트 6: 인첸트 머신 (퓨즈 머신 자리). 정각마다 줄마다 2개 충전, 1초 지나면 SOLD OUT!!
const ENCHANT = {
  box:  { name: '럭키 박스', cost: 2500, desc: '상점 럭키블럭 하나 (랜덤)' },
  book: { name: '인첸트 북', cost: 2500, desc: '인벤토리 캐릭터 하나에 랜덤 특성 1개' },
  gold: { name: '황금 가루', cost: 2500, desc: '인벤토리 캐릭터 하나를 황금으로' },
};
let ENCHANT_BUYABLE = false;    // false: 수량이 보여도 누르면 항상 SOLD OUT!! (아무도 못 얻음)
const ENCHANT_STOCK = 2, ENCHANT_OPEN_MS = 1000, HOUR_MS = 3600000;
// 업데이트 6: 트리버스터 상점 캔디 케인 2배 (10분)
const CANE2X_COST = 5e8, CANE2X_MS = 10 * 60 * 1000;
// 블랙마켓 속도 1.2배 10분 (다시 사면 10분 더)
const BM_SPEED = { cost: 20e6, mul: 1.2, ms: 10 * 60 * 1000 };
// 트리 채우기 미니게임 (관리자 패널, 5분): 1번 지형 가운데 큰 트리. 지형마다 빛나는 재료 perZone개 (나만 보임, 주우면 사라짐)
// 재료를 들고 트리 가까이 가면 자동으로 넣음. need개를 다 넣으면 트리 앞에 reward(500K)가 나타남 (한 번)
const XTREE = { min: 5, need: 20, perZone: 4, reward: 'xt_fairy', reach: 130 };
// 한정 트럭: 관리자가 부르면 6분. 남은 수량 500에서 1초에 2개씩 줄어듦 (모두 같은 시계)
const TRUCK = { ms: 6 * 60 * 1000, stock: 500, perSecMin: 1, perSecMax: 5, recipe: ['sl_cookie', 'bm_ghost'], out: 'bm_cookieghost' };
const WEAPONS = { ax_omega: { name: '오메가 도끼' }, ax_gold: { name: '골드 도끼' }, ax_net: { name: '그물채' } };   // 그림은 art-shop.js. 나중에 플레이어끼리 겨룰 때 씀
const WEAPON_BUNDLE_COST = 50e9;
// 관리자가 퓨즈에 추가한 캐릭터의 확률(%): 기본 수익으로 정함. 퓨즈 확률표 모든 줄에 이 확률로 끼고 나머지는 그만큼 줄어듦
const fuseAddPct = income => (income > 1e6 ? 0.4 : income > 500000 ? 1 : income > 100000 ? 2 : income > 10000 ? 5 : 10);
// 트리오 머신은 업데이트 3에서 삭제 (트리오 캐릭터는 그대로 남음). 그 자리에 트레이트 머신 실루엣
// 럭키블럭 상점 (admin: true는 상점에 안 나옴). drops: [캐릭터, 확률(%)] 합 100 / packs: 묶음 개수, 가격(코인), was: 할인 전 가격
// 크리스마스 관리자 이벤트 수치 (xmas-ev.js)
const XMAS_EV = { catchR: 50, hitR: 100, rudolphRun: 0.85, rudolphGap: 45, goblinGap: [40, 60], goblinWalk: 2, goblinRun: 70, goblinHold: 60, goblinMin: 3, goblinFloor: 50000, bellMs: 60000, bellRings: 12, bellGap: 2, bellBlocks: 2, bellMin: 10, bellFloor: 200000 };
const LUCKY_BLOCKS = {
  celestial: {
    name: 'Celestial 럭키블럭', title: 'Celestial Lucky Blocks', icon: 'block',
    drops: [['cl_chick', 40], ['cl_rabbit', 30], ['cl_cat', 20], ['cl_whale', 8.5], ['cl_dragon', 1.5]],
    packs: [{ n: 1, cost: 250000 }, { n: 3, cost: 699000, was: 750000 }, { n: 10, cost: 2200000, was: 2500000 }],
  },
  trio: {
    name: '트리오 럭키블럭', title: 'Trio Lucky Blocks', icon: 'trioblock',
    drops: [['tb_jelly', 40], ['tb_dango', 30], ['tb_dice', 20.5], ['tb_light', 8.7], ['tb_phoenix', 0.8]],
    packs: [{ n: 1, cost: 250000 }, { n: 3, cost: 699000, was: 750000 }, { n: 10, cost: 2200000, was: 2500000 }],
  },
  // 크리스마스: 산타 썰매 이벤트 때 4~5개씩 떨어짐
  santa: {
    name: '산타 럭키블럭', title: 'Santa Lucky Blocks', icon: 'santablock',
    drops: [['sb_cookie', 40], ['sb_elf', 30], ['sb_stocking', 20.5], ['sb_bear', 8.5], ['sb_goldsled', 1]],
    packs: [{ n: 1, cost: 250000 }, { n: 3, cost: 699000, was: 750000 }, { n: 10, cost: 2200000, was: 2500000 }],
  },
  // 업데이트 5: 캔디 케인 100개로 사는 산타 럭키블럭 (canes: 캔디 케인 값, 코인 묶음 없음)
  candy: {
    name: '캔디 산타 럭키블럭', title: 'Candy Santa Lucky Blocks', icon: 'candyblock', canes: CANE_BLOCK_COST,
    drops: [['sl_reindeer', 30], ['sl_sunmoon', 22], ['sl_candy', 18], ['sl_tree', 12], ['sl_starhat', 9], ['sl_mitten', 5], ['sl_cocoa', 3], ['sl_cookie', 1]],
    packs: [],
  },
  // 업데이트 5: 트리버스터 도끼 상점에서만 팖 (axe: true는 기지 상점에 안 나옴)
  eclipse: {
    name: '이클립스 럭키블럭', title: 'Eclipse Lucky Blocks', icon: 'eclipseblock', axe: true,
    drops: [['ec_spirit', 50], ['ec_bsdevil', 30], ['ec_jelly', 15], ['ec_exadmin', 5]],
    packs: [{ n: 1, cost: 2e9 }, { n: 3, cost: 5.6e9, was: 6e9 }, { n: 10, cost: 18e9, was: 20e9 }],
  },
  // 업데이트 6: 크리스마스 럭키블럭 (기지 상점 맨 위)
  xmas: {
    name: '크리스마스 럭키블럭', title: 'X-mas Lucky Blocks', icon: 'xmasblock',
    drops: [['xb_penguin', 45], ['xb_flake', 30], ['xb_soldier', 20], ['xb_aurora', 5]],
    packs: [{ n: 1, cost: 50e6 }, { n: 3, cost: 140e6, was: 150e6 }, { n: 10, cost: 450e6, was: 500e6 }],
  },
  // admin: 상점에 없음. weqwxe3 관리자 패널의 라이브 스폰으로만 얻음
  // 크리스마스 블랙마켓에서만 팖 (기지 상점에는 안 나옴)
  bmarket: {
    name: '블랙마켓 럭키블럭', title: 'Black Market Lucky Blocks', icon: 'bmblock',
    drops: [['bm_sign', 65], ['bm_snail', 25], ['bm_tree', 7], ['bm_ghost', 3]],
    packs: [{ n: 1, cost: 50e6 }, { n: 10, cost: 450e6, was: 500e6 }],
  },
  admin: {
    name: '어드민 럭키블럭', title: 'Admin Lucky Blocks', icon: 'adminblock', admin: true,
    drops: [['ad_cursor', 40], ['ad_key', 30], ['ad_hammer', 20], ['ad_shield', 9.3], ['ad_king', 0.7]],
    packs: [],
  },
};
// 이 캐릭터가 나오는 럭키블럭 키 (없으면 null)
// 럭키블럭 그림 아이콘 이름
const blockIcon = id => (LUCKY_BLOCKS[id] && LUCKY_BLOCKS[id].icon) || 'block';
const blockOfItem = id => Object.keys(LUCKY_BLOCKS).find(k => LUCKY_BLOCKS[k].drops.some(e => e[0] === id)) || null;

// unlock: 누적 훔치기 성공 횟수
const COMMANDS = [
  { id: 'rain',  name: '물건 비',     cost: 8,  time: 15, unlock: 0,  desc: '지금 있는 지형에 물건이 쏟아짐', shout: '하늘에서 물건을 뿌립니다!' },
  { id: 'speed', name: '초고속',      cost: 10, time: 20, unlock: 1,  desc: '스피드 1.5배 (한 단계 위 지형 도전)', shout: '나만 초고속입니다!' },
  { id: 'flip',  name: '서버 뒤집기', cost: 5,  time: 20, unlock: 3,  desc: '화면이 뒤집히는 대신 AP 2배', shout: '서버를 뒤집어 버렸습니다!' },
  { id: 'freeze',name: '주인 정지',   cost: 12, time: 8,  unlock: 5,  desc: '주인이 멈춤 (스피드가 부족한 지형엔 안 통함)', shout: '주인들 전부 얼음!' },
  { id: 'luck',  name: '행운 10배',   cost: 15, time: 30, unlock: 8,  desc: '물건을 다시 뽑고 희귀, 영웅 10배, 비밀 3배', shout: '행운 10배 켰습니다!' },
  { id: 'gold',  name: '전부 황금',   cost: 25, time: 20, unlock: 15, desc: '물건을 다시 뽑고 전부 황금(수익 5배)', shout: '서버를 황금으로 칠합니다!' },
  { id: 'snap',  name: '타이탄 포지 스냅', cost: 50, time: 7, unlock: 20, desc: '대장장이가 망치를 꽂아 퓨즈럭, 불, 외계인, 2배럭 5분', shout: 'TITAN FORGE SNAP' },
];

// 코드: 한 번씩만 사용 가능. 대소문자 구분 없음.
// 파일을 열면 누구나 볼 수 있으니, 온라인으로 바꿀 때는 서버에서 검사해야 합니다.
// 기간이 끝난 코드: 입력하면 sold out! (대소문자, 띄어쓰기 상관없음)
const SOLD_OUT_CODES = ['FIRSTCODE777', 'SUNSUNSUN333', 'FORGE0620', 'FRIENDFORGE', 'FORGEFORGE', 'TOOBADFORME', 'SUN777', 'ICE67'];
// 한 계정만 쓸 수 있는 코드 (다른 사람은 sold out!). 보상 캐릭터는 1번 지형에 무한히 놓임
const USER_CODES = { TREEBUSTER: { user: 'tf141', item: 'f_paper' } };
// 한 계정에만 로그인할 때 한 번 자동으로 주는 선물 (인벤토리 + 코인). 키는 S.codes에 남아서 다시 안 줌
const USER_GIFTS = {
  TF141XMAS: { user: 'tf141', coins: 11e15, items: [
    { id: 'opbros', xt: true, traits: ['rainbow', 'frost', 'hole', 'bolt', 'fire'] },   // 1m x 480 = 480m
    { id: 'planettrio', xt: true, traits: ['rainbow', 'frost', 'hole', 'fire'] },       // 380k x 160 = 60.8m
  ] },
};
const MAX_TRAITS = 3;     // 한 캐릭터에 붙는 특성 최대 개수 (배수는 최대 x4)
// 트레이트 머신: 왼쪽 캐릭터에 특성 1개 추가 (3개 넘게 최대 TRAIT_MAX개). 오른쪽에 넣은 캐릭터는 사라짐
// 오른쪽: 비밀 등급 또는 퓨즈 결과(로얄/퓨즈/홀리)이면서 기본 수익 100K 이상 (관리자가 추가한 캐릭터는 그냥 됨)
const TRAIT_MAX = 5, TRAIT_MS = 90 * 60 * 1000, TRAIT_MIN = 100000, TRAIT_HIGH = 700000;
const TRAIT_TABLE = { mid: [['fire', 85], ['bolt', 15]], high: [['fire', 70], ['bolt', 20], ['santa', 8], ['rainbow', 2]] };
const TRAIT_LUCK_TABLE = { mid: [['fire', 75], ['bolt', 25]], high: [['fire', 60], ['bolt', 25], ['santa', 11], ['rainbow', 4]] };
const TRAIT_KEY = 'abuse_traitm';
// 관리자가 트레이트 머신에 추가한 특성의 확률(%): 배수가 클수록 낮음. 나머지 특성은 그만큼 줄어듦
const traitAddPct = mul => (mul >= 4 ? 2 : mul >= 3 ? 5 : 10);
// 특성 최대 개수: 트레이트 머신을 거친 캐릭터(xt)는 5개, 클로버는 4개, 나머지 3개
const FUSE_MAX_TRAITS = 4;   // 퓨즈 결과 캐릭터(연필~라켓)는 특성 4개까지
const maxTraitsOf = it => (it && it.xt ? TRAIT_MAX : (it && Object.hasOwn(ITEM_BY_ID, it.id) && (ITEM_BY_ID[it.id].maxTraits || (ITEM_BY_ID[it.id].kind === 'fuse' ? FUSE_MAX_TRAITS : 0))) || MAX_TRAITS);
const FIELD_ZONE = 0;     // 트리오 결과 / 코드 보상이 놓이는 지형 (1번 지형)
const CODES = {
  '서버오픈': { coins: 100, ap: 10 },
  'ADMIN':    { coins: 0,   ap: 20 },
};

const BALANCE = {
  wildFuse: 0.006,   // 업데이트 6: 일반 지형에 퓨즈 결과 캐릭터가 떨어질 확률 (새로 생길 때마다)
  startAp: 5,
  baseSpeed: 20, maxSpeedLv: 280, speedStep: 5,   // 스피드 = baseSpeed + 강화 레벨(최대 280 = 스피드 300), speedStep씩 구매
  px: speed => 190 + speed * 2.0,                 // 스피드 수치 -> 실제 이동속도
  carrySlow: 0.88, ownerRatio: 0.80, speedCmd: 1.5,
  speedCost: lv => Math.round(10 * Math.pow(1.1, lv)),
  penSlots: 5, invSlots: 100, itemsPerZone: 5, itemLife: [50, 60], snapMinutes: 5, rainEvery: 0.5, maxZoneItems: 35, maxDropped: 30,
  fuseSlots: 4, fuseMs: 90 * 60 * 1000,           // 퓨즈 머신: 재료 수, 걸리는 시간(1시간 30분)
  laserOn: 1.5, laserOff: 2.1, laserWarn: 0.8,    // 서버 코어 레이저: 켜짐, 꺼짐, 꺼짐 중 경고 시간(초)
  msgSeconds: 2,                                  // 서버 메시지가 떠 있는 시간(초)
  passEvery: 12,                                  // 이벤트 중 지형마다 레이저/UFO가 지나가는 간격(초)
  goldMul: 5, pickRange: 62, catchRange: 36, alertDelay: 0.8, instantSpeed: 1600,
};
