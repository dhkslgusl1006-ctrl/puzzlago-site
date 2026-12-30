/* 퍼즐라고 웹 프로토타입. 화면 그리기, 7개 섬 퍼즐, 보상 저장 */
{
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayNum = s => Math.round(parseDay(s).getTime() / 864e5);
const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return ymd(d); };
const weekIdx = s => (parseDay(s).getDay() + 6) % 7; // 월=0 ... 일=6
const rngOf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => ymd(new Date());

const ICON = {
  back: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  home: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  gift: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/></svg>',
  user: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>',
  rank: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V12h4v8M10 20V6h4v14M16 20v-6h4v6"/></svg>',
  bulb: '<svg class="ico" style="width:18px;height:18px" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3z"/></svg>',
  shuffle: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3.5M13 9.5C14 8 15 7 17 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  flame: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-6 1-9z" fill="#E8891C"/></svg>',
  coin: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#F2A23A"/><circle cx="12" cy="12" r="6" fill="none" stroke="#B86A0A" stroke-width="2"/></svg>',
  crown: (s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#2E1D03" opacity=".85"/></svg>`,
  lock: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  star: (s, on = true) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z" fill="${on ? '#F2A23A' : '#F3E4C6'}" stroke="#1D2B2E" stroke-width="1.6"/></svg>`
};

const ISLANDS = [
  { id: 'hive', day: '월', name: '알파벳 벌집섬', short: '벌집', title: '7글자로 단어 만들기', desc: '가운데 글자를 넣어 영어 단어를 찾아요. 뜻풀이를 보고 열쇠 단어를 맞히면 바로 통과!' },
  { id: 'jamo', day: '화', name: '자모 공방섬', short: '자모', title: '자음과 모음 조립하기', desc: '과학, 역사, 경제, 철학의 개념을 풀이만 보고 떠올려 자음과 모음으로 조립해요.' },
  { id: 'cipher', day: '수', name: '도형 암호섬', short: '암호', title: '숨은 규칙으로 암호 풀기', desc: '도형, 약속 연산, 수열에 숨은 규칙을 찾아 물음표의 수로 자물쇠를 열어요.' },
  { id: 'scale', day: '목', name: '숫자 저울섬', short: '저울', title: '저울로 무게 추리하기', desc: '여러 저울을 견주어 과일의 무게를 추리해요. 식을 더하고 빼면 길이 보여요.' },
  { id: 'chosung', day: '금', name: '초성 탐정섬', short: '초성', title: '초성과 단서로 범인 단어 찾기', desc: '인물, 작품, 사건, 고사성어를 초성과 단서로 추리해요. 단서를 적게 볼수록 높은 점수!' },
  { id: 'emoji', day: '토', name: '이모지 번역섬', short: '이모지', title: '그림 문자를 말로 바꾸기', desc: '이모지가 뜻하는 고사성어, 영어 관용구, 유명한 개념을 골라요.' },
  { id: 'treasure', day: '일', name: '보물 지도섬', short: '보물', title: '미니 퍼즐 5개 연속 풀기', desc: '한 주 동안 만난 섬의 미니 퍼즐을 이어 풀고 보물 상자를 열어요.' }
];
const G = 'stroke="#1D2B2E" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"';
const EMBLEM = [
  `<path d="M20 6l12 7v14l-12 7-12-7V13z" ${G}/><path d="M20 14l5 3v6l-5 3-5-3v-6z" fill="#E8891C"/>`,
  `<path d="M9 9h10v10M23 9v22M23 20h8M11 25h8v6h-8z" ${G}/>`,
  `<path d="M20 6l13 22H7z" ${G}/><circle cx="20" cy="21" r="4" fill="#E8891C"/>`,
  `<path d="M20 7v24M8 13h24M12 31h16M8 13l-4 9h8zM32 13l-4 9h8z" ${G}/>`,
  `<circle cx="17" cy="17" r="9" ${G}/><path d="M24 24l9 9" ${G}/><path d="M13 17h8" ${G}/>`,
  `<path d="M7 10h26v16H18l-7 6v-6H7z" ${G}/><circle cx="15" cy="18" r="1.8" fill="#E8891C"/><circle cx="25" cy="18" r="1.8" fill="#E8891C"/>`,
  `<path d="M7 16h26v15H7zM7 16a13 8 0 0 1 26 0M18 21h4v5h-4z" ${G}/>`
];
const emblem = (i, size = 40) => `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${EMBLEM[i]}</svg>`;
const plusOk = () => (Billing.testOnly ? S.age?.band==='adult' : ['adult','teen','demo'].includes(S.age?.band)) && (!window.Capacitor?.isNativePlatform?.() || Billing.enabled);
const plusBanner = (title = '퍼즐라고 플러스', sub = '지난 섬 전체 · 매일 힌트 3개 · 7일 리포트') => plusOk() ? `<button class="plus-banner" data-go="plus"><span class="crown">${ICON.crown()}</span><span style="flex:1"><b style="font-size:16px">${title}</b><span style="display:block;font-size:12.5px;color:var(--muted);margin-top:2px">${sub}</span></span><span aria-hidden="true" style="font-size:22px;font-weight:700">›</span></button>` : '';
const MODES = [{ id: 'sprout', name: '새싹', who: '쉬움' }, { id: 'tree', name: '나무', who: '보통' }, { id: 'forest', name: '숲', who: '어려움' }];
/* 난이도 단계 (연습과 새 단계 계산에만 써요. 오늘의 문제는 날짜로 정해서 단계와 상관없이 모두 같아요)
   - 섬마다 푼 횟수(연습 포함)가 곧 단계예요. 1단계는 가장 쉬운 문제로 시작해요.
   - RAMP번 풀면 그 모드에서 가장 어려운 구간에 닿아요. 숲 모드는 중간부터, 새싹 모드는 중간까지만 올라가요.
   - 단계는 기기에 저장하고, 계정 기록(log)에 남은 그 섬 완료 횟수보다 낮아지지 않아요. */
const RAMP = 20;
const MODE_SPAN = { sprout: [0, 0.6], tree: [0, 1], forest: [0.35, 1] };
const levelOf = idx => Math.max(S.lv?.[idx] || 0, Object.values(S.log || {}).filter(x => x && x.i === idx).length);
const spanT = (x, mode) => { const [lo, hi] = MODE_SPAN[mode] || MODE_SPAN.tree; return lo + (hi - lo) * Math.min(1, x); };
const tOf = (level, mode) => spanT(level / RAMP, mode);
/* 하루 3문제 (월~토): 첫 물결 → 거센 물살 → 폭풍의 눈을 이어 풀어요. 일요일 보물 지도는 원래대로 5칸이에요.
   - 같은 날, 같은 모드면 모두 같은 세 문제를 풀어요. 첫 물결은 쉬운 구간, 폭풍의 눈은 가장 어려운 구간에서 나와요.
   - 벌집섬은 문제마다 찾을 단어 수(goal)가 정해져 있어요.
   - 끝낸 문제는 S.course 에 저장해서, 나갔다 와도 같은 날이면 이어서 풀어요. */
const ROUNDS = [
  { name: '첫 물결', to: '첫 물결로', goal: 2, hook: '발을 담그면 항해가 시작돼요' },
  { name: '거센 물살', to: '거센 물살로', goal: 3, hook: '물살이 세져요. 노를 꽉 잡아요' },
  { name: '폭풍의 눈', to: '폭풍의 눈으로', goal: 4, hook: '마지막 관문이에요. 뚫고 나가 볼까요?' }
];
const ROUND_BONUS = 20; // 3문제를 다 풀면 평균 점수에 더해 줘요. 한 번쯤 틀려도 별 3개를 받을 수 있어요
// 오늘의 문제 자리: 첫 물결 0, 거센 물살 1, 일요일 보물 지도 2, 폭풍의 눈 3. 벌집섬은 보물 지도에 안 나와서 자리가 3개예요
const DAILY_SLOT = [0, 1, 3], TREASURE_SLOT = 2;
const DAILY_T = [0.1, 0.5, 0.7, 0.9];
const savedCourse = (day, idx, mode) => { const c = S.course; return c && c.day === day && c.i === idx && c.mode === mode && Array.isArray(c.res) && c.res.length < ROUNDS.length ? c : null; };

/* 저장 */
const demoPage = window.PZ_PLUS.preview && new URLSearchParams(location.search).get('demo');
const demo = ['island','plus'].includes(demoPage);
const KEY = 'puzzlago.v1';
const fresh = () => ({ mode: 'tree', coins: 100, stars: 0, streak: 0, best: 0, lastDone: null, shields: 0, hints: 0, hat: false, golden: 0, plays: 0, isle: [0, 0, 0, 0, 0, 0, 0], lv: [0, 0, 0, 0, 0, 0, 0], claimed: {}, log: {} });
let S = fresh(), storageError = false;
function storageFailed() {
  if (!storageError) queueMicrotask(() => { if (storageError) toast('기기 저장 실패 · 저장 공간을 확인하고 홈에서 다시 저장해 주세요'); });
  storageError = true;
}
if (demo) {
  S.age = {band:'demo'};
  // 개발 체험용 예시만 사용한다. 실제 계정과 저장 기록은 읽지 않는다.
  for (const [ago,score] of [[1,145],[3,102],[5,116]]) {
    const d = addDays(today(),-ago);
    if (d >= '2026-12-21') S.log[d] = {i:weekIdx(d),score,stars:score>=130?3:2};
  }
  S.plays = Object.keys(S.log).length;
  S.stars = Object.values(S.log).reduce((total,r)=>total+r.stars,0);
  const badge = document.createElement('div');
  badge.className = 'demo-badge';
  badge.innerHTML = '개발용 예시 · 풀이 기록 저장 안 함　<a href="./">일반 화면</a>';
  document.body.insertBefore(badge,app);
} else try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch { storageFailed(); }
const save = () => {
  if (demo) return true;
  try { localStorage.setItem(KEY, JSON.stringify(S)); storageError = false; return true; }
  catch { storageFailed(); return false; }
};

/* 연령 확인과 광고 정책
   - 처음 켤 때 태어난 해만 물어요. 기준 나이를 화면에 알려 주지 않고, 기본값도 비워 둬요(중립 연령 확인).
   - 태어난 해는 저장하지 않고 연령대(child/teen/adult)만 기기에 저장해요.
   - 13세 미만이거나 답하지 않으면 어린이로 봐요: 광고를 전혀 보여 주지 않아요.
   - 13세 이상은 스스로 누를 때만 보는 보상형 광고(힌트, 방파제)만 허용해요. 18세 미만은 맞춤형 광고를 끕니다.
   - 광고는 가족 정책 인증을 받은 광고 SDK가 window.PZ_ADS 로 연결됐을 때만 켜져요. 지금은 연결된 SDK가 없어요. */
const AGE_LIMIT_CHILD = 13, AGE_LIMIT_ADULT = 18;
const ageBandOf = year => {
  if (!year) return 'child';
  const age = new Date().getFullYear() - year; // 생일 전일 수 있어 한 살 많게 계산될 수 있으니 경계는 보수적으로
  return age - 1 < AGE_LIMIT_CHILD ? 'child' : age - 1 < AGE_LIMIT_ADULT ? 'teen' : 'adult';
};
const Ads = {
  canShow: () => !demo && !isPlus() && !!S.age && S.age.band !== 'child' && !!window.PZ_ADS,
  personalized: () => S.age?.band === 'adult',
  // 보상형 광고: 사용자가 버튼을 눌렀을 때만 호출. 다 보면 onReward 실행.
  showRewarded(kind, onReward) {
    if (!Ads.canShow()) return false;
    window.PZ_ADS.showRewarded({ kind, personalized: Ads.personalized(), childDirected: false }).then(ok => { if (ok) onReward(); }).catch(() => toast('광고를 불러오지 못했어요'));
    return true;
  }
};

/* 연속 기록
   - S.streak 는 마지막으로 끝낸 날의 값이라, 며칠 쉬면 이미 끊긴 숫자가 남아 있어요. 화면에는 항상 liveStreak() 를 보여 줘요.
   - 어제나 오늘 끝냈으면 그대로, 하루만 쉬었고 방파제가 있으면 아직 이어져요(오늘 풀면 방파제 1개를 써요). */
const streakState = () => {
  if (!S.streak || !S.lastDone) return 'none';
  const t = today();
  if (S.lastDone >= addDays(t, -1)) return 'on';
  return S.lastDone === addDays(t, -2) && S.shields > 0 ? 'shield' : 'broken';
};
const liveStreak = () => ['on', 'shield'].includes(streakState()) ? S.streak : 0;
const streakCard = () => {
  const st = streakState();
  if (st === 'shield') return `<section class="card" style="background:var(--mintbg);margin-bottom:16px"><b>어제 쉬었지만 연속 ${S.streak}일은 아직 안전해요</b><div style="font-size:13px;margin-top:2px">오늘 퍼즐을 풀면 방파제 1개로 이어져요.</div></section>`;
  if (st === 'broken' && S.streak > 1) return `<section class="card" style="margin-bottom:16px"><b>쉬는 동안 연속 ${S.streak}일 기록이 끊겼어요</b><div style="font-size:13px;color:var(--muted);margin-top:2px">최고 기록 ${S.best}일은 그대로 남아 있어요. ${S.lastDone === addDays(today(), -2) && !S.log[today()] && duelGift() ? '오늘의 섬을 풀기 전에 친구와 겨뤄 방파제를 받으면 다시 이어져요.' : '오늘 풀면 1일부터 다시 시작해요.'}</div></section>`;
  return '';
};
// 이번 주(월~일)에 오늘의 섬을 끝낸 날 수. WEEK_GOAL일째 되는 날 코인을 한 번 줘요(서버 pz_finish 와 같은 규칙)
const WEEK_GOAL = 5, WEEK_COINS = 50;
const weekDays = (t = today()) => { const mon = addDays(t, -weekIdx(t)); return ISLANDS.filter((x, i) => S.log[addDays(mon, i)]).length; };

// 2026-12-28 월요일부터 네 주 단위로 순환한다. 완료 기록 하나를 한 번만 센다.
const QUEST_START='2026-12-28';
const QUESTS=[
  {id:'wave', title:'세 섬을 찾아서', task:'서로 다른 날에 오늘의 섬 3곳 완료', goal:3, unit:'일', value:()=>1},
  {id:'star', title:'별빛 수집가', task:'오늘의 퍼즐에서 별 6개 모으기', goal:6, unit:'개', value:r=>Math.min(3,countOf(r.stars))},
  {id:'sun', title:'햇살을 모아', task:'오늘의 퍼즐 점수 합계 300점 달성', goal:300, unit:'점', value:r=>countOf(r.score)},
  {id:'compass', title:'두 번의 멋진 항해', task:'두 날에 걸쳐 별 2개 이상씩 받기', goal:2, unit:'일', value:r=>r.stars>=2?1:0}
];
const mondayOf = day => addDays(day,-weekIdx(day));
function weeklyQuest(day=today()) {
  const monday=mondayOf(day);
  if (monday<QUEST_START) return null;
  const weeks=Math.round((dayNum(monday)-dayNum(QUEST_START))/7);
  const quest=QUESTS[weeks%QUESTS.length];
  let total=0;
  for(let i=0;i<7;i++) {
    const date=addDays(monday,i), record=S.log[date];
    if (date<=day && record) total+=quest.value(record);
  }
  const earned=S.flagWeeks?.[monday]===quest.id;
  return {...quest,monday,end:addDays(monday,6),total:earned?quest.goal:Math.min(quest.goal,total),earned};
}
function awardWeekly(day) {
  const q=weeklyQuest(day);
  if (!q || q.earned || q.total<q.goal) return false;
  S.flagWeeks ||= {};
  S.flagWeeks[q.monday]=q.id;
  return true;
}
// 기존 이용자와 다른 기기에서 동기화한 날짜도 같은 기준으로 복원한다.
function restoreFlags() {
  const now=today(), weeks=new Set();
  for (const d of Object.keys(S.log)) {
    if (d>=QUEST_START && d<=now && /^\d{4}-\d\d-\d\d$/.test(d)) weeks.add(mondayOf(d));
  }
  let changed=false;
  for (const mon of weeks) {
    const end=addDays(mon,6);
    if (awardWeekly(end<now?end:now)) changed=true;
  }
  return changed;
}
const flagCount = id => Object.values(S.flagWeeks||{}).filter(v=>v===id).length;
const equippedFlag = () => flagCount(S.flag) ? S.flag : null;
const flagSvg = id => `<svg viewBox="0 0 32 42" width="36" height="47" aria-hidden="true">${Island.pennant(id)}</svg>`;
function weeklyCard(day=today(),compact=false) {
  const q=weeklyQuest(day);
  if (!q) return '';
  const flag=Island.flags.find(f=>f.id===q.id);
  const md=d=>d.slice(5).replace('-','.');
  return `<section class="card weekly-quest${q.earned?' won':''}">
    <div class="spread"><b>주간 특별 미션</b><small>${md(q.monday)} ~ ${md(q.end)}</small></div>
    <div class="quest-info">${flagSvg(q.id)}
      <div><strong>${q.title}</strong><div>${q.task}</div></div>
    </div>
    <div class="quest-track"><progress aria-label="주간 특별 미션" max="${q.goal}" value="${q.total}"></progress><b>${q.total} / ${q.goal}${q.unit}</b></div>
    <div class="spread"><span>${q.earned?'✓ ':''}${flag.name} 깃발 ${q.earned?'획득!':'받기까지 '+(q.goal-q.total)+q.unit}</span>
      ${q.earned?`<button class="btn mint" data-go="island" data-find-flag="${q.id}">${equippedFlag()===q.id?'내 깃발 보기':'내 섬에서 달기'}</button>`:''}</div>
    ${compact?'':'<small>힌트를 써도 돼요. 연습은 제외하고 매주 월요일에 바뀌어요.</small>'}
  </section>`;
}
function flagShelf() {
  const pinned=equippedFlag();
  return `<section class="card flag-shelf">
    <div class="spread"><h2>주간 깃발</h2><b>${Island.flags.filter(f=>flagCount(f.id)).length} / ${Island.flags.length}종</b></div>
    <div class="flag-list">${Island.flags.map(f=>{
      const n=flagCount(f.id);
      return `<button data-flag="${f.id}" aria-pressed="${pinned===f.id}" ${n?'':'disabled'}>${flagSvg(f.id)}
        <b>${f.name}</b><small>${n ? n+'회' : '미획득'}</small></button>`;
    }).join('')}</div>
    <p class="detail">주간 특별 미션을 달성하면 깃발을 받아요. 깃발을 눌러 달거나 뗄 수 있어요.</p>
  </section>`;
}

// 완료한 날은 동기화된 완료 기록에서 계산하고, 진행 중인 날만 이 기기에 저장한다.
const shellGoal = day => weekIdx(day) === 6 ? 5 : ROUNDS.length;
function shellsOn(day) {
  const goal = shellGoal(day);
  if (S.log[day]) return goal;
  const course = S.course?.day === day && Array.isArray(S.course.res) ? S.course.res.length : 0;
  return Math.min(goal, Math.max(course, countOf(S.shells?.[day])));
}
// 하루의 목표는 처음 푼 조개와 완료 기록만 사용한다. 보상은 점수·거래와 무관한 장식이다.
const stampNames = ['미획득','동빛','은빛','금빛'];
function mission(day) {
  const i = weekIdx(day), count = shellsOn(day), middle = Math.ceil(shellGoal(day)/2);
  const tier = S.log[day] ? 3 : count >= middle ? 2 : count ? 1 : 0;
  return {i, tier, tasks:['첫 조개 얻기', `조개 ${middle}개 모으기`, i===6 ? '보물 상자 열기' : '오늘의 섬 완료하기']};
}
function stampLevel(i) {
  if (S.isle[i] > 0 || Object.values(S.log).some(x => x?.i === i)) return 3;
  return Math.min(3,countOf(S.stamps?.[i]));
}
function keepStamp(i, tier) {
  S.stamps ||= {};
  S.stamps[i] = Math.max(stampLevel(i),tier);
}
// 첫 조개 때 하루 한 번 위치까지 정한다. 아직 열지 않은 조개의 결과는 화면에 내보내지 않는다.
function shellSurprise(day, step) {
  const i = weekIdx(day);
  if (S.surprise?.day !== day) {
    S.surprise = {day, spot:Math.random()<1/3 ? Math.floor(Math.random()*shellGoal(day)) : -1};
  }
  if (step !== S.surprise.spot || S.surprise.found) return false;
  S.surprise.found = true;
  S.pearls ||= {};
  S.pearls[i] = countOf(S.pearls[i])+1;
  return true;
}
function stampArt(i, tier, pearl = false) {
  return `<span class="post-stamp tier-${tier}" aria-hidden="true">${emblem(i,34)}${pearl ? '<i class="pearl"></i>' : ''}</span>`;
}
function missionCard(day) {
  const {i,tier,tasks}=mission(day);
  const found=S.surprise?.day===day && S.surprise.found;
  const unlocked=found && Island.decor.find(d=>d.need===pearlTotal());
  return `<section class="card mission">
    <div class="row" style="justify-content:space-between"><b>${day===today()?'오늘의':ISLANDS[i].day+'요일'} 미션</b><b>${tier===3?'모두 달성!':tier+' / 3'}</b></div>
    <div class="mission-body"><ol>${tasks.map((task,k)=>`<li class="${tier>k?'earned':''}"><span>${tier>k?'✓':k+1}</span>${task}<small>${stampNames[k+1]}</small></li>`).join('')}</ol>
    ${stampArt(i,tier,found)}</div>
    ${found?`<div class="pearl-find"><i class="pearl"></i> 조개에서 진주를 발견했어요!${unlocked?`<br>‘${unlocked.name}’ 장식이 열렸어요.`:''}</div>`:''}
    <p>${tier===3 ? ISLANDS[i].short+' '+stampNames[tier]+' 우표 달성! 내 섬에서 확인해 보세요.' : '다음 보상 · '+stampNames[tier+1]+' 우표<br>힌트를 써도 조개와 우표를 받을 수 있어요.'}</p>
    ${tier ? '<button class="btn line" data-go="island">내 섬에서 우표 보기</button>':''}
  </section>`;
}
const pearlTotal = () => ISLANDS.reduce((sum,_,i)=>sum+countOf(S.pearls?.[i]),0);
const islandScene = level => Island.art(level,Island.available(S.decor,pearlTotal()),equippedFlag());
function decorPrompt() {
  const count=pearlTotal(), next=Island.decor.find(d=>d.need>count);
  return `<button id="decorate" class="card spread">
    <span><b><i class="pearl"></i> 진주로 꾸미기 · ${count}개</b>
    <small>${next ? `${next.need-count}개 더 모으면 ‘${next.name}’이 열려요` : '여섯 가지 장식을 모두 모았어요!'}</small></span>
    <b aria-hidden="true">›</b></button>`;
}
function editIsland(level) {
  const dialog=document.createElement('dialog');
  const total=pearlTotal(), draft=Island.available(S.decor,total);
  let zone='beach', preview=null;
  dialog.id='decor-editor';
  dialog.setAttribute('aria-labelledby','decor-title');
  dialog.innerHTML=`<div class="spread"><h2 id="decor-title">내 섬 꾸미기</h2><b><i class="pearl"></i> 진주 ${total}개</b></div>
    <div class="decor-preview"></div>
    <p>모은 진주는 그대로예요. 구역마다 하나씩 골라요. 장식은 이 기기에 저장돼요.</p>
    <div class="grid g3" aria-label="꾸밀 구역">${Object.entries(Island.zones).map(([id,label])=>`<button data-zone="${id}">${label}</button>`).join('')}</div>
    <div class="grid g3 decor-items"></div>
    <p class="decor-note" role="status"></p>
    <div class="grid g2"><button class="btn line" id="decor-close">취소</button><button class="btn main" id="decor-save">저장하기</button></div>`;
  const $=s=>dialog.querySelector(s);
  const update=()=>{
    const shown=preview ? {...draft,[zone]:preview.id} : draft;
    $('.decor-preview').innerHTML=Island.art(level,shown,equippedFlag())+pinnedStamp();
    dialog.querySelectorAll('[data-zone]').forEach(b=>b.setAttribute('aria-pressed',String(zone===b.dataset.zone)));
    dialog.querySelectorAll('[data-item]').forEach(b=>b.setAttribute('aria-pressed',String((shown[zone]||'')===b.dataset.item)));
    $('#decor-save').disabled=!!preview;
    const names=Island.decor.filter(d=>draft[d.zone]===d.id).map(d=>d.name);
    $('.decor-note').textContent=preview ? `미리 보기 · ${preview.name}까지 진주 ${preview.need-total}개가 더 필요해요.`
      : names.length ? names.join(' · ') : '장식 없이 원래 섬을 보여줘요.';
  };
  const choices=()=>{
    preview=null;
    $('.decor-items').innerHTML='<button data-item=""><span aria-hidden="true">×</span>없음<small>기본</small></button>'+
      Island.decor.filter(d=>d.zone===zone).map(d=>`<button data-item="${d.id}">
        <svg viewBox="-32 -30 64 64" width="48" height="48" aria-hidden="true" fill="none" stroke="#193e42" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${d.shape}</svg>
        ${d.name}<small>${total>=d.need?'사용 가능':`진주 ${d.need}개 · 미리 보기`}</small></button>`).join('');
    dialog.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{
      const item=Island.decor.find(d=>d.id===b.dataset.item && d.zone===zone);
      if (item && item.need>total) {
        preview=preview===item ? null : item;
      } else {
        preview=null;
        if (!item) delete draft[zone];
        else draft[zone]=item.id;
      }
      update();
    });
    update();
  };
  dialog.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{zone=b.dataset.zone;choices();});
  $('#decor-close').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  $('#decor-save').onclick=()=>{
    if (preview || !dialog.open || !dialog.isConnected) return;
    const previous=S.decor;
    S.decor=Island.available(draft,pearlTotal());
    if (!save()) {
      S.decor=previous;
      $('.decor-note').textContent='저장 공간을 확인한 뒤 다시 눌러 주세요.';
      return;
    }
    dialog.close();
    renderIsland(level);
    app.querySelector('#decorate').focus({preventScroll:true});
    toast('이 기기에 섬 장식을 저장했어요');
  };
  choices();
  app.appendChild(dialog);
  dialog.showModal();
}
function stampBook() {
  const levels=ISLANDS.map((_,i)=>stampLevel(i));
  const total=pearlTotal();
  return `<section class="card stamp-book">
    <div class="row" style="justify-content:space-between"><b>섬 우표첩 · ${levels.filter(Boolean).length}/7</b><b><i class="pearl"></i> 진주 ${total}개</b></div>
    <div class="stamp-list">${ISLANDS.map((x,i)=>{
      const n=countOf(S.pearls?.[i]), level=levels[i];
      return `<button data-stamp="${i}" aria-pressed="${S.pinned===i}" ${level?'':'disabled'}>${stampArt(i,level,n>0)}<b>${x.short}</b><small>${stampNames[level]}${n?' · '+n+'개':''}</small></button>`;
    }).join('')}</div>
    <p>우표를 누르면 섬에 붙고, 다시 누르면 떼어져요. 가장 높은 등급을 간직해요.</p>
    <p>가끔 조개 속에서 진주가 나와요. 하루 최대 한 개가 해당 섬 우표를 장식해요. 진주와 장식 설정, 진행 중인 미션은 이 기기에 저장돼요.</p>
  </section>`;
}
function pinnedStamp() {
  const i=S.pinned;
  if (!Number.isInteger(i) || !ISLANDS[i] || !stampLevel(i)) return '';
  return `<span class="pinned-stamp" role="img" aria-label="${ISLANDS[i].short} ${stampNames[stampLevel(i)]} 우표">${stampArt(i,stampLevel(i),!!S.pearls?.[i])}</span>`;
}
function shellIcon() {
  return `<svg viewBox="0 0 32 30" width="24" height="23" aria-hidden="true">
    <path d="M11 24 3 16Q-1 10 5 9Q5 4 10 5Q12 1 16 3Q20 1 22 5Q27 4 27 9Q33 10 29 16L21 24 22 27Q16 29 10 27Z" fill="currentColor" stroke="#16383b" stroke-width="1.8"/>
    <path d="M6 11 13 22M11 7 15 21M21 7 17 21M26 11 19 22M11 24H21" fill="none" stroke="#7b431e" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M16 6V16" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>`;
}
function shellMeter(day, step, gained = false) {
  const total = shellGoal(day), count = shellsOn(day);
  return `<div class="shell-meter${gained ? ' gained' : ''}" role="status">
    <span>${gained || '조개'} · ${count}/${total}</span>
    <div aria-hidden="true">${Array.from({length:total}, (_,i) =>
      `<i class="${i<count ? 'filled' : ''} ${i===step ? 'current' : ''}">${i<count ? shellIcon() : ''}${S.surprise?.day===day && S.surprise.found && S.surprise.spot===i ? '<span class="pearl"></span>' : ''}</i>`).join('')}</div></div>`;
}
function collectShell(day, step) {
  if (!day || !playing?.route.real || playing.owner !== (S.owner || null) ||
      step < shellsOn(day) || step >= shellGoal(day)) return;
  S.shells ||= {};
  S.shells[day] = step + 1;
  const {i,tier} = mission(day);
  keepStamp(i,tier);
  const reward = shellSurprise(day,step) ? '진주 발견!' : '조개 +1';
  for (const d of Object.keys(S.shells)) {
    if (S.log[d] || d < addDays(day,-7)) delete S.shells[d];
  }
  save();
  const meter = app.querySelector('#shell-progress');
  if (meter) meter.innerHTML = shellMeter(day, step, restoring ? '' : reward);
  return restoring ? '' : reward;
}
function shellCollection(day = today()) {
  const mon = addDays(day,-weekIdx(day));
  const counts = ISLANDS.map((_,i) => shellsOn(addDays(mon,i)));
  const sum = counts.reduce((a,b)=>a+b,0);
  const tiers = [[3,'조개 탐험가'],[9,'진주 수집가'],[15,'바다의 별'],[23,'황금 소라']];
  const next = tiers.find(([n])=>sum<n), earned = tiers.filter(([n])=>sum>=n).at(-1);
  return `<section class="card shell-book">
    <div class="row" style="justify-content:space-between"><b>${mon===addDays(today(),-weekIdx(today())) ? '이번 주' : mon.slice(5).replace('-','/')+' 주간'} 조개 수집</b><strong>${sum} / 23개</strong></div>
    <div class="grid g7">${counts.map((n,i)=>`<div class="${n === (i===6?5:3) ? 'full' : n ? 'part' : ''}">
      ${shellIcon()}<span>${ISLANDS[i].day}</span><b>${n}/${i===6?5:3}</b></div>`).join('')}</div>
    ${earned ? `<b class="tag solid">주간 칭호 · ${earned[1]}</b>` : ''}
    <p class="note">${next ? `조개 ${next[0]-sum}개를 더 모으면 ‘${next[1]}’ 칭호를 받아요.` : '일곱 섬의 조개를 모두 모았어요!'}</p>
    <small>오늘의 퍼즐 한 문제당 한 개씩 받아요. 매주 월요일에 새로 시작해요.</small>
  </section>`;
}

let duel = null; // 친구가 보낸 도전장 { seed, mode, score }
let view = 'home', tab = 'streak', rankTab = null, timer = null, toastT = null;
const toast = t => { document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 2600); };


/* 계정 저장 (cloud.js 가 켜졌을 때만)
   - 손님은 지금처럼 기기 안에만 저장해요.
   - 만 14세 이상만 카카오·구글로 저장할 수 있어요(14세 미만은 보호자 동의가 필요해서 아직 막아 둬요).
   - 로그인하면 기기 기록을 서버로 한 번 옮기고, 그다음부터 코인·별·연속 출석은 서버 계산이 기준이에요.
     화면은 먼저 바로 바꾸고(빠르게), 서버 답이 오면 그 값으로 맞춰요. */
const Cloud = (!demo && window.PZ_CLOUD) || { enabled: false };
let me = null; // 인증 세션마다 새 객체를 만들어 이전 응답과 구분한다.
const canAccount = () => !!S.age && (S.age.band === 'adult' || S.age.acct === true);
const SERVER_KEYS = ['mode', 'coins', 'stars', 'streak', 'best', 'lastDone', 'shields', 'hints', 'hat', 'golden', 'plays', 'isle', 'claimed', 'log'];
// 서버 보상과 기기에 남은 개인 풀이 기록을 분리한다. 서버가 확인한 날짜를 우선한다.
const journalKey = id => KEY + '.unfinished.' + id;
function restoreJournal(id) {
  const raw = localStorage.getItem(journalKey(id));
  if (!raw) return;
  const old = JSON.parse(raw);
  S.localOnly = { ...old.localOnly, ...S.localOnly };
  S.pending = [...new Map([...(old.pending || []), ...(S.pending || [])].map(j => [j.p_day, j])).values()];
  if (old.importGuest) {
    S.localOnly = {...S.importGuest?.log, ...S.localOnly};
    S.importGuest = old.importGuest;
  }
  for (const j of S.pending) delete S.localOnly[j.p_day];
  S.log = {...S.localOnly,...S.log};
  for (const j of S.pending) S.log[j.p_day] = pendingRecord(j);
  S.plays = Math.max(S.plays, Object.keys(S.log).length);
}
function keepJournal(id) {
  const {pending, localOnly, importGuest} = S;
  if (importGuest || pending?.length || Object.keys(localOnly || {}).length) {
    localStorage.setItem(journalKey(id), JSON.stringify({pending, localOnly, importGuest}));
  } else localStorage.removeItem(journalKey(id));
}
function leaveAccount(erase = false) {
  const id = me?.id || S.owner;
  let cleaned = true;
  try {
    if (id) {
      if (erase) localStorage.removeItem(journalKey(id));
      else keepJournal(id);
    }
  } catch { storageFailed(); if (!erase) return false; cleaned = false; }
  if (!demo) try { for (const m of MODES) localStorage.removeItem(inviteKey(m.id)); } catch { cleaned=false; }
  clearDraft();
  clearTimeout(me?.retry);
  me = null;
  // 이용권은 스토어 기준이다. 계정이 바뀌어도 이 기기의 당일 추가 힌트 사용량은 유지한다.
  const quota = Billing.enabled && S.plusHint?.day === today() ? S.plusHint : null;
  S = Object.assign(fresh(), { age: S.age, mode: S.mode });
  if (quota) S.plusHint = quota;
  if (!save()) {
    try { localStorage.removeItem(KEY); } catch { cleaned = false; }
  }
  go('home');
  return cleaned;
}
const pendingRecord = j => j.record || S.log[j.p_day] || {
  i:j.p_island, score:j.p_score, stars:starsOf(j.p_score, j.mode || S.mode)
};
function applyServer(st, owner) {
  if (!owner || me !== owner || !st?.log) return;
  owner.lastRead = Date.now();
  owner.mode = st.mode;
  const log = {...st.log};
  const local = {...S.localOnly};
  for (const date of Object.keys(local)) if (log[date]) delete local[date];
  S.localOnly = local;
  S.pending = (S.pending || []).filter(j => !log[j.p_day]);
  for (const j of S.pending) {
    j.record = pendingRecord(j);
    j.mode ||= S.mode;
    log[j.p_day] = j.record;
  }
  const mode = S.mode;
  SERVER_KEYS.forEach(k => { if (k in st) S[k] = st[k] ?? fresh()[k]; });
  S.log = {...local, ...log};
  restoreFlags();
  // pz_snapshot은 최근 400일만 반환한다. 기기 전용 풀이는 보상에 더하지 않는다.
  S.plays = Math.max(S.plays, Object.keys(S.log).length);
  if (S.modeDirty || view === 'play' || S.pending.length) S.mode = mode;
  owner.nickname = st.nickname || owner.nickname;
  if (save()) {
    try { localStorage.removeItem(journalKey(owner.id)); } catch { storageFailed(); }
  }
}
const refresh = () => {
  if (!S.age) return;
  if (view === 'plus' && plusOk()) {
    const expanded = app.querySelector('.live-report')?.open;
    renderPlus();
    const report = app.querySelector('.live-report');
    if (expanded && report && !demo) report.open = true;
    return;
  }
  ({home:renderHome, island:renderIsland, archive:renderArchive, rewards:renderRewards, account:renderAccount, ranking:renderRanking})[view]?.();
};
const rpc = async (owner, fn, args) => {
  if (!owner || me !== owner || owner.closing) throw Error('session changed');
  const st = await Cloud.call(fn, args, owner.id);
  if (me !== owner) throw Error('session changed');
  return st;
};
const sync = async (fn, args) => {
  const owner = me;
  if (!owner?.ready || owner.closing) return;
  try {
    const st = await rpc(owner, fn, args);
    applyServer(st, owner); refresh(); return st;
  } catch {
    if (owner === me) {
      toast('계정에 반영하지 못했어요. 연결 상태를 확인해 주세요');
      try { applyServer(await rpc(owner,'pz_state'), owner); refresh(); } catch {}
    }
  }
};
const syncNote = () => {
  const waiting = S.pending?.length || 0, local = Object.keys(S.localOnly || {}).length;
  const notes = [];
  if (storageError) notes.push('기기에 저장하지 못했어요. 저장 공간을 확인하고 다시 시도해 주세요.');
  if (waiting || S.modeDirty || me?.failed) notes.push(waiting ? '계정에 저장 대기 중인 풀이 ' + waiting + '일' : '계정 연결을 다시 확인해 주세요.');
  if (local) notes.push('기기에만 남은 풀이 ' + local + '일 · 계정 기록과 다르거나 제출 기한이 지나 순위와 계정 보상에서 제외돼요.');
  if (!notes.length) return '';
  return '<section class="card" role="status">' + notes.join('<br>') +
    (storageError || (me && (waiting || S.modeDirty || me.failed)) ? '<button class="btn line" id="syncRetry">다시 저장하기</button>' : '') + '</section>';
};
function bindRetry() {
  const b = app.querySelector('#syncRetry');
  if (b) b.onclick = () => { save(); resumeSync(); refresh(); };
}
function retryLater(owner) {
  if (me !== owner) return;
  owner.failed = true;
  clearTimeout(owner.retry);
  owner.delay = Math.min((owner.delay || 2500) * 2, 120000);
  owner.retry = setTimeout(() => {
    if (me === owner && !document.hidden && navigator.onLine !== false) resumeSync();
  },owner.delay);
}
// 한 계정에 한 번만 전송한다. 비동기 응답이 온 뒤에도 같은 계정인지 확인한다.
function flushPending() {
  const owner = me;
  if (!owner?.ready || owner.closing) return;
  if (owner.sending) return owner.sending;
  owner.sending = (async () => {
    while (owner === me && S.pending?.length) {
      const j = S.pending.slice().sort((a,b) => a.p_day.localeCompare(b.p_day))[0];
      const {p_day,p_island,p_score,p_treasure,p_golden} = j;
      const mode = j.mode || S.mode;
      // 기존 서버는 현재 모드로 별을 계산한다. 완료 당시 모드를 먼저 맞춘 뒤 선택 모드를 복원한다.
      if (mode !== owner.mode) {
        S.modeDirty = true; save();
        const state = await rpc(owner, 'pz_set_mode', {p_mode:mode});
        applyServer(state, owner);
        if (!S.pending.includes(j)) continue;
      }
      let st, rejected = false;
      try {
        st = await rpc(owner, 'pz_finish', {p_day,p_island,p_score,p_treasure,p_golden});
      } catch (e) {
        if (owner !== me || !/bad day|bad island/.test(e?.message || '')) throw e;
        rejected = true;
        st = await rpc(owner, 'pz_state');
      }
      if (!st?.log) throw Error('missing snapshot');
      if (!st.log[p_day]) {
        if (!rejected && st.finish !== 'already') throw Error('missing receipt');
        (S.localOnly ||= {})[p_day] = pendingRecord(j);
      }
      S.pending = S.pending.filter(item => item.p_day !== p_day);
      applyServer(st, owner);
    }
    while (owner === me && S.modeDirty && !S.pending?.length) {
      const mode = S.mode;
      const st = await rpc(owner,'pz_set_mode',{p_mode:mode});
      if (st.mode !== mode) throw Error('mode not saved');
      if (S.mode === mode) delete S.modeDirty;
      applyServer(st, owner);
    }
  })().then(() => {
    clearTimeout(owner.retry);
    owner.delay = 0;
    owner.failed = false;
    if (owner === me && (S.pending?.length || S.modeDirty)) owner.again = true;
  }).catch(() => retryLater(owner)).finally(() => {
    owner.sending = null;
    if (owner !== me) return;
    refresh();
    if (owner.again) { owner.again = false; flushPending(); }
  });
  return owner.sending;
}
const guestPayload = () => ({ mode: S.mode, coins: S.coins, streak: S.streak, best: S.best, shields: S.shields, hints: S.hints, hat: S.hat, golden: S.golden, log: {...S.log} });
async function connect(u) {
  if (me && me.id !== u.id && !leaveAccount(!!me.deleted)) return;
  if (S.owner && S.owner !== u.id && !leaveAccount()) return;
  if (me?.ready || me?.connecting || me?.closing) return;
  const owner = me ||= { id:u.id, nickname:'', provider:Cloud.provider(u) };
  owner.connecting = true;
  try {
    if (!S.owner) {
      if (playing) playing.owner = u.id;
      S.owner = u.id;
      if (!S.account) S.importGuest = guestPayload();
      S.account = true;
    }
    if (!owner.restored) {
      restoreJournal(u.id);
      owner.restored = true;
    }
    save();
    const hadDuel = !!S.claimed.duel;
    const guest = S.importGuest;
    const st = guest ? await rpc(owner,'pz_import_guest',{g:guest}) : await rpc(owner,'pz_state');
    if (!st?.log) throw Error('missing snapshot');
    if (guest) {
      for (const [day,record] of Object.entries(guest.log)) {
        if (!st.log[day] && !S.pending?.some(j => j.p_day === day)) (S.localOnly ||= {})[day] = record;
      }
      delete S.importGuest;
    }
    applyServer(st, owner);
    if (hadDuel && st.import === 'imported') {
      try { applyServer(await rpc(owner,'pz_duel_shield',{p_mark:true}), owner); } catch {}
    }
    if (me !== owner) return;
    owner.ready = true;
    if (view === 'home' && !playing && !invite) resumePuzzle();
    owner.failed = false;
    if (st.import === 'imported') toast('이 기기 기록을 계정에 옮겼어요');
    else if (st.import === 'kept_account') toast('계정에 저장된 기록을 불러왔어요');
    await flushPending();
  } catch {
    if (me === owner) {
      if (!owner.failed) toast('계정 기록을 불러오지 못했어요. 연결되면 다시 시도해요');
      retryLater(owner);
      refresh();
    }
  } finally { owner.connecting = false; }
}
function resumeSync(pull = false) {
  if (!me || me.closing) return;
  if (!me.ready) return connect({id:me.id});
  if (S.pending?.length || S.modeDirty || me.sending) return flushPending();
  // 포커스·화면 복귀 이벤트가 겹쳐도 한 번만 읽는다. 입력 중인 폼은 그대로 둔다.
  const owner = me;
  if (!pull && !owner.failed) return;
  if (owner.reading || view === 'account' && !owner.failed) return owner.reading;
  if (!owner.failed && Date.now() - owner.lastRead < 15000) return;
  owner.reading = rpc(owner, 'pz_state').then(st => {
    if (owner !== me || !st?.log) return;
    owner.failed = false;
    owner.delay = 0;
    clearTimeout(owner.retry);
    applyServer(st, owner);
    if (view !== 'account' || !document.activeElement?.matches?.('input')) refresh();
  }).catch(() => retryLater(owner)).finally(() => { owner.reading = null; });
  return owner.reading;
}
const loginButtons = () => `${window.PZ_CONFIG?.appleLogin ? '<button class="btn" style="width:100%;background:#000;color:white" data-login="apple">Apple로 로그인</button>' : ''}<div class="grid g2"><button class="btn kakao" data-login="kakao">카카오로 저장</button><button class="btn google" data-login="google">구글로 저장</button></div>`;
const bindLogin = () => app.querySelectorAll('[data-login]').forEach(b => b.onclick = async () => {
  b.disabled = true;
  try { const { error } = await Cloud.signIn(b.dataset.login); if (error) throw error; } catch (e) { b.disabled = false; toast('로그인 창을 열지 못했어요. 잠시 뒤 다시 해 주세요'); }
});
// 앱(외부 브라우저 로그인): 실패하거나 그냥 닫으면 버튼을 다시 살려요
window.addEventListener('pz-login-failed', () => { toast('로그인하지 못했어요. 다시 해 주세요'); refresh(); });
window.addEventListener('pz-login-closed', () => { if (!me) refresh(); });
// 손님에게 저장을 권하는 카드 (기록이 생긴 뒤에만)
const saveCard = (title = '기록이 이 기기에만 있어요') => Cloud.enabled && !me && canAccount() && S.plays > 0 ? `<section class="card" style="display:flex;flex-direction:column;gap:10px;border-color:var(--orange2)">
    <div><b style="font-size:16px">${title}</b><div style="font-size:13px;color:var(--muted);margin-top:2px">카카오나 구글로 저장하면 폰을 바꾸거나 기록을 지워도 연속 ${liveStreak()}일, 코인 ${S.coins}개가 그대로 이어져요.</div></div>
    ${loginButtons()}</section>` : '';

/* 공통 머리와 아래 탭 */
const statusPills = () => `<div class="row"><span class="pill">${ICON.flame}${liveStreak()}일</span><span class="pill">${ICON.coin}${S.coins}</span></div>`;
const tabsNav = cur => `<nav class="tabs" aria-label="주 메뉴">
  <button data-go="home" ${cur === 'home' ? 'aria-current="page"' : ''}>${ICON.home}홈</button>
  <button data-go="island" ${cur === 'island' ? 'aria-current="page"' : ''}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 20Q12 12 22 20ZM11 16Q14 10 11 6M4 9Q5 3 11 6Q7 0 5 4M11 6Q17 1 20 7Q15 5 11 6Q17 6 16 11"/></svg>내 섬</button>
  <button data-go="rewards" ${cur === 'rewards' ? 'aria-current="page"' : ''}>${ICON.gift}보상함</button>
  <button data-go="ranking" ${cur === 'ranking' ? 'aria-current="page"' : ''}>${ICON.rank}랭킹</button></nav>`;
const bindNav = () => app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
  go(b.dataset.go);
  if (b.dataset.findFlag) {
    const flag=app.querySelector(`[data-flag="${b.dataset.findFlag}"]`);
    flag?.focus({preventScroll:true});
    flag?.scrollIntoView({block:'center'});
  }
});
function go(v) {
  if (me?.closing) return;
  if (playing) {
    // 홈에서 재실행하면 자동 진입하지 않고 이어서 풀기를 제안한다.
    checkpoint(true);
    playing = null;
  }
  clearInterval(timer); if (v !== 'run') duel = null; if (!S.age) return renderAgeGate(); if (v === 'plus' && !plusOk()) v = 'home'; view = v; if (v === 'account' && !Cloud.enabled) v = 'home'; view = v; ({ home: renderHome, island: renderIsland, archive: renderArchive, rewards: renderRewards, ranking: renderRanking, run: renderRunIntro, plus: renderPlus, account: renderAccount })[v](); window.scrollTo(0, 0); }

/* 홈 */
const helpLinks = () => '<p class="note"><a href="privacy.html">개인정보처리방침</a> · <a href="support.html">고객지원</a> · <a href="delete-account.html">계정 삭제 안내</a> · <a href="credits.html">출처와 라이선스</a></p>';
let renderedDay = today();
// 의견은 로그인 세션이나 게임 기록 없이 웹에서만 제출한다.
function feedbackButton() {
  if (window.Capacitor?.isNativePlatform?.() || !window.PZ_CONFIG?.supabaseUrl || !window.PZ_CONFIG.supabaseAnonKey) return '';
  return '<button type="button" class="pz-opinion" data-feedback><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v13H10l-5 4v-4H3zM7 9h10M7 13h6"/></svg>의견 남기기</button>';
}
function openFeedback() {
  if (!feedbackButton() || document.getElementById('opinion')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'opinion';
  dialog.setAttribute('aria-labelledby','op-title');
  const topics = ['오류가 있어요','사용이 불편해요','너무 어려워요','너무 쉬워요','이런 기능 어때요','재미있어요'];
  dialog.innerHTML = `<form>
    <div class="spread"><h2 id="op-title">어떤 점이 기억에 남았나요?</h2><button type="button" aria-label="닫기" class="op-close">×</button></div>
    <fieldset><legend>한 가지를 골라 주세요.</legend>
    <div class="op-grid">${topics.map(t=>`<label><input required type="radio" name="topic" value="${t}"><span>${t}</span></label>`).join('')}</div></fieldset>
    ${canAccount() ? `<label for="op-text" class="spread">자세한 이야기 (선택)<small>0 / 500</small></label>
    <textarea id="op-text" rows="4" maxlength="500" placeholder="예) 저울섬에서 힌트 버튼을 찾기 어려웠어요."></textarea>
    <p>이름, 연락처 등 개인정보는 적지 마세요.</p>` : '<p>보호 모드에서는 선택한 항목만 보낼 수 있어요.</p>'}
    <p>의견은 운영팀만 확인해요. 게임 기록과 계정 정보는 함께 보내지 않아요. <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></p>
    <div role="alert"></div><button class="btn main" type="submit">의견 보내기</button>
  </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form'), note = form.querySelector('textarea');
  const send = form.querySelector('[type=submit]'), close = form.querySelector('.op-close');
  const error = form.querySelector('[role=alert]');
  let pending = false, last, id;
  if (note) note.oninput = () => { form.querySelector('small').textContent = note.value.length + ' / 500'; };
  close.onclick = () => dialog.close();
  dialog.oncancel = e => { if (pending) e.preventDefault(); };
  dialog.onclose = () => dialog.remove();
  form.onsubmit = async e => {
    e.preventDefault();
    if (pending || !form.reportValidity()) return;
    const topic = form.elements.topic.value, message = canAccount() && note ? note.value.trim() : '';
    const payload = JSON.stringify([topic,message]);
    if (last !== payload) { id = crypto.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const n = crypto.getRandomValues(new Uint8Array(1))[0] & 15;
      return (c === 'x' ? n : (n & 3) | 8).toString(16);
    }); last = payload; }
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),12000);
    pending = true;
    error.textContent = '';
    send.textContent = '보내는 중…';
    for (const el of form.elements) el.disabled = true;
    const cfg = window.PZ_CONFIG;
    try {
      const res = await fetch(cfg.supabaseUrl+'/rest/v1/rpc/pz_send_feedback',{
        method:'POST', headers:{apikey:cfg.supabaseAnonKey,'Content-Type':'application/json'},
        credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
        body:JSON.stringify({p_id:id,p_topic:topic,p_message:message})
      });
      if (!res.ok || await res.json() !== true) throw Error('not confirmed');
      dialog.innerHTML = '<h2 id="op-title">의견이 도착했어요!</h2><p>퍼즐라고를 더 재미있게 만드는 데 참고할게요.</p><button class="btn main">확인</button>';
      const done = dialog.querySelector('button');
      done.onclick = () => dialog.close();
      done.focus();
    } catch {
      for (const el of form.elements) el.disabled = false;
      send.textContent = '다시 보내기';
      error.textContent = '접수를 확인하지 못했어요. 연결을 확인하고 잠시 후 다시 보내 주세요.';
    } finally { pending = false; clearTimeout(timeout); }
  };
  dialog.showModal();
}
app.addEventListener?.('click', e => {
  if (e.target.closest('[data-feedback]')) openFeedback();
});

// 자동 조절은 기기별로 오늘의 첫 풀이에만 적용한다. 연습·대결의 기본 모드는 그대로 둔다.
function dailyMode() {
  return MODES.some(m => m.id === S.adaptive?.mode) ? S.adaptive.mode : S.mode;
}
const routeMode = route => route.real ? dailyMode() : S.mode;
function adaptDaily(day, mode, marks) {
  const prior = S.adaptive;
  if (!prior || prior.day >= day || !Array.isArray(marks) ||
      marks.length !== (weekIdx(day) === 6 ? 5 : 3) || !marks.every(x => typeof x === 'boolean')) return;
  const clean = marks.filter(Boolean).length;
  const trend = clean === marks.length ? 1 : clean * 2 < marks.length ? -1 : 0;
  const repeat = prior.mode === mode && prior.trend === trend;
  const next = MODES[MODES.findIndex(m => m.id === mode) + (repeat ? trend : 0)]?.id || mode;
  S.adaptive = {day, mode:next, trend:repeat ? 0 : trend, clean, total:marks.length, previous:mode};
}
function adaptiveNote() {
  const a = S.adaptive;
  if (!a?.day) return '두 번 연속 모두 한 번에 맞히면 한 단계 높이고, 한 번에 맞힌 문제가 두 번 연속 절반 미만이면 한 단계 낮춰요.';
  const reason = a.previous !== a.mode
    ? (a.clean === a.total ? '두 번 연속 모두 한 번에 맞혔어요!' : '두 번 연속 한 번에 맞힌 문제가 절반 미만이었어요.')
    : `지난번엔 ${a.total}문제 중 ${a.clean}개를 한 번에 맞혔어요.`;
  return `${reason} 다음 도전은 ${modeName(dailyMode())} 모드예요.`;
}

// 오늘의 퍼즐과 독립된 몸풀기. 진행 중인 입력과 보상 기록은 건드리지 않는다.
const warmups = [
  ['달리기에서 2등을 추월했어요. 지금 몇 등일까요?', ['1등','2등','3등'], 1, '2등의 자리를 차지했어요. 1등은 아직 앞에 있어요.'],
  ['조개 5개 중 내가 2개를 집었어요. 내 손에 몇 개가 있죠?', ['2개','3개','5개'], 0, '모래에 남은 건 3개, 손에 집은 건 2개예요.'],
  ['등대가 4초마다 반짝여요. 첫 빛부터 네 번째 빛까지는?', ['8초','16초','12초'], 2, '빛은 네 번, 사이의 간격은 세 번이에요. 4초 × 3 = 12초!'],
  ['배 옆 사다리의 세 칸이 물에 잠겼어요. 밀물로 배와 물이 두 칸 올라가면 몇 칸이 잠길까요?', ['3칸','5칸','1칸'], 0, '사다리도 배와 함께 떠올라서 잠긴 칸은 그대로예요.'],
  ['섬에 배가 사흘마다 와요. 금요일에 왔다면 두 번 뒤에는 무슨 요일일까요?', ['월요일','수요일','목요일'], 2, '금요일에서 사흘 뒤는 월요일, 다시 사흘 뒤는 목요일이에요.'],
  ['낚싯대와 미끼가 합쳐서 11코인. 낚싯대가 9코인 더 비싸면 미끼는?', ['2코인','1코인','3코인'], 1, '낚싯대 10코인, 미끼 1코인. 합은 11이고 차이는 9예요.'],
  ['바위 3개를 일렬로 놓고, 이웃한 바위 사이마다 게가 한 마리씩. 모두 몇 마리?', ['2마리','3마리','4마리'], 0, '바위 · 게 · 바위 · 게 · 바위. 틈은 두 곳이에요.'],
  ['지도를 반으로 접고 다시 반으로 접었어요. 펼치면 같은 크기의 칸이 몇 개죠?', ['2개','3개','4개'], 2, '접을 때마다 칸이 두 배가 돼요. 1 → 2 → 4!']
];
function warmupCard(day) {
  const [question, choices] = warmups[dayNum(day) % warmups.length];
  return `<section class="card warmup"><b>가볍게 한 문제</b><p>${question}</p>
    <div class="grid g3">${choices.map((label,i)=>`<button class="btn line" data-warmup="${i}">${label}</button>`).join('')}</div>
    <div role="status"></div></section>`;
}
function bindWarmup(day) {
  const [, choices, answer, why] = warmups[dayNum(day) % warmups.length];
  const buttons = app.querySelectorAll('[data-warmup]');
  buttons.forEach(b => b.onclick = () => {
    const correct = +b.dataset.warmup === answer;
    buttons.forEach(x => {
      x.disabled = true;
      if (+x.dataset.warmup === answer) x.className = 'btn mint';
    });
    app.querySelector('.warmup [role=status]').textContent =
      (correct ? '정답이에요! ' : '정답은 '+choices[answer]+'! ') + why;
  });
}
function renderHome() {
  const settingsOpen = app.querySelector('#homeSettings')?.open;
  renderedDay = today();
  const t = today(), wi = weekIdx(t), isl = ISLANDS[wi], done = !!S.log[t];
  const paused = pausedGame();
  const resumeToday = paused && paused.r.type === 'island' && paused.r.idx === wi && !paused.r.archiveDay && !paused.r.bonus;
  const monday = addDays(t, -wi);
  const days = ISLANDS.map((x, i) => {
    const d = addDays(monday, i), st = S.log[d] ? 'done' : i === wi ? 'today' : i === 6 ? 'chest' : '';
    const mark = S.log[d] ? '완료' : i === wi ? '오늘' : i === 6 ? '?' : '';
    return `<button class="day ${st}" data-play="${i}" aria-label="${x.day}요일 ${x.name}${i === wi ? ', 오늘' : ', 연습하기'}"><i>${mark}</i>${x.day}<small>${x.short}</small></button>`;
  }).join('');
  const feedback = feedbackButton();
  const dt = parseDay(t);
  const weekDone = weekDays(t);
  const course = wi < 6 && !done ? savedCourse(t, wi, dailyMode()) : null, solvedN = course ? course.res.length : 0;
  const inProgress = !!(paused?.r.real || course);
  app.innerHTML = `
  <div class="top"><img src="logo.png" alt="퍼즐라고 PUZZLAGO" style="height:44px;width:132px;object-fit:contain;mix-blend-mode:multiply"><div class="row">${statusPills()}${Cloud.enabled ? `<button class="iconbtn" data-go="account" aria-label="${me ? '내 계정' : '기록 저장하기'}" style="${me ? 'background:var(--mint)' : ''}">${ICON.user}</button>` : ''}</div></div>
  ${Billing.testOnly ? !Billing.enabled
    ? '<p role="status">테스트 결제 모듈을 불러오지 못했어요. 앱을 다시 열어 주세요.</p>'
    : S.age?.band !== 'adult'
      ? '<section class="card"><p>현재 보호 모드로 이용 중이에요. 입력을 건너뛰었거나 잘못 선택했다면 다시 확인해 주세요.</p><button class="btn line" id="testAge">태어난 해 다시 고르기</button></section>'
      : plusBanner('플러스 구독 테스트', 'RevenueCat 테스트 · 실제 청구 없음') : ''}
  ${invitationCard()}
  <div class="pad">${syncNote()}<div class="eyebrow">${dt.getMonth() + 1}월 ${dt.getDate()}일 ${isl.day}요일${S.claimed[30] ? ' <span class="tag solid" style="margin-left:4px">퍼즐 탐험가</span>' : ''}</div>
    <h1 style="margin:2px 0 0;font-size:30px;line-height:1.2">오늘은 ${isl.name}</h1></div>
  <div class="pad" style="margin-top:16px"><section class="hero" ${S.claimed[100] ? 'style="border:4px solid var(--orange)"' : ''}>
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <div><span class="tag ${done ? '' : 'solid'}">${done ? `별 ${S.log[t].stars}개 받음` : `오늘의 ${shellGoal(t)}문제 · ${modeName(dailyMode())}${S.adaptive ? ' 맞춤' : ''}`}</span>
        <div class="jua" style="font-size:25px;margin-top:14px;line-height:1.25">${isl.title}</div></div>
      <span class="emblem">${emblem(wi)}</span></div>
    <p style="font-size:14px;margin:8px 0 0;opacity:.9">${isl.desc}</p>
    ${!done ? `<div class="shell-home">${shellIcon()} 조개 ${shellsOn(t)}/${shellGoal(t)} · ${dailyMode() === 'sprout' ? '힌트 무료' : '두 번째 단서까지 무료'}</div>` : ''}
    <button class="btn ${done ? 'white' : 'gold'}" data-play="${wi}" style="width:100%;margin-top:16px">${resumeToday ? '이어서 풀기 · ' + esc(paused.step) : done ? '한 번 더 풀어 보기' : solvedN ? `${ROUNDS[solvedN].name} 도전하기 (${solvedN}/3 통과)` : '풀러 가기'}</button>
  </section></div>
  ${paused && !resumeToday ? '<div class="pad" style="margin-top:16px"><button class="btn mint" style="width:100%" id="continuePuzzle">이어서 풀기 · '+esc(paused.label)+'</button></div>' : ''}
  <div class="pad home-menu">
  ${streakCard()}
  ${warmupCard(t)}
  <details><summary>미션과 섬 성장</summary>
  <div class="pad" style="margin-top:16px">${missionCard(t)}</div>
  <div class="pad quest-home">${weeklyCard(t,true)}</div>
  <div class="pad" style="margin-top:16px">${islandCard()}</div>
  </details>
  <details><summary>친구 도전장과 다른 게임</summary>
  <div class="pad" style="margin-top:12px">${inviteButton()}</div>
  ${commuteCard() ? `<div class="pad" style="margin-top:16px">${commuteCard()}</div>` : ''}
  <div class="pad" style="margin-top:16px">${runCard()}</div>
  </details>
  <details id="homeSettings" ${settingsOpen ? 'open' : ''}><summary>난이도와 연습 퍼즐</summary>
  <div class="pad"><div class="sec"><h2>난이도</h2><span>${inProgress ? '오늘의 퍼즐 진행 중' : '직접 선택하면 자동 조절 해제'}</span></div>
    <section class="card" style="margin-bottom:12px">
      <div class="row" style="justify-content:space-between"><b>오늘의 퍼즐 자동 조절</b>
        <button id="adaptive" class="btn ${S.adaptive ? 'mint' : 'line'}" aria-label="오늘의 퍼즐 난이도 자동 조절" aria-pressed="${!!S.adaptive}">${S.adaptive ? '켜짐' : '꺼짐'}</button></div>
      <p class="note" style="margin:8px 0 0">${esc(adaptiveNote())}</p>
      <p class="note" style="margin:6px 0 0">${S.adaptive ? '이 기기에서만 적용돼요. 아래는 연습과 대결의 기본 난이도예요. 직접 선택하면 자동 조절이 꺼져요.' : '이 기기에서 선택한 모드로 시작해요. 새싹만 힌트가 무료예요.'}</p>
    </section>
    <div class="grid g3">${MODES.map(m => `<button class="mode" data-mode="${m.id}" aria-pressed="${S.mode === m.id}"><b>${m.name}</b><small>${m.who}</small></button>`).join('')}</div>
    <div class="sec"><h2>이번 주 섬 여행</h2><span>${weekDone}/7 완료</span></div>
    <div class="week"><div class="grid g7" style="gap:4px">${days}</div></div>
    </div></details>
    ${feedback || ''}
  </div><div class="pad">
    ${saveCard() ? `<div style="margin-top:16px">${saveCard()}</div>` : ''}
    <div style="margin-top:16px">${Billing.testOnly ? '' : isPlus() ? plusBanner('플러스 이용 중',`남은 힌트 ${extraHints()}개 · 지난 섬 · 7일 리포트`) : plusBanner()}</div>
    <p class="note" style="margin:18px 0">보상은 그날의 섬을 처음 끝냈을 때 한 번 받아요. 다른 섬은 눌러서 연습해요.</p>${helpLinks()}</div>
  ${tabsNav('home')}`;
  if (Billing.testOnly && !plusOk() && Billing.enabled) {
    app.querySelector('#testAge').onclick = () => { renderAgeGate(); window.scrollTo(0,0); };
  }
  const canChange = mode => !inProgress || mode === dailyMode() ||
    window.confirm('난이도를 바꾸면 진행 중인 오늘의 퍼즐을 처음부터 다시 풀게 돼요. 바꿀까요?');
  app.querySelector('#adaptive').onclick = () => {
    if (!canChange(S.mode)) return;
    if (S.adaptive) delete S.adaptive;
    else S.adaptive = {mode:S.mode};
    save(); renderHome();
  };
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    if (!canChange(b.dataset.mode)) return;
    delete S.adaptive;
    S.mode = b.dataset.mode;
    if (S.account) S.modeDirty = true;
    save(); renderHome(); resumeSync();
  });
  const own=done && S.lastDaily?.day===t && S.lastDaily.score===S.log[t].score && MODES.some(m=>m.id===S.lastDaily.mode);
  bindInviteSender(t,own ? S.lastDaily.mode : dailyMode(),own ? S.lastDaily.score : null);
  bindInvitation();
  bindLogin();
  app.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
    const idx = +b.dataset.play;
    if (t !== today()) {
      renderHome();
      if (idx === wi && !done && !S.log[today()]) startPlay(weekIdx(today()));
      return;
    }
    startPlay(idx);
  });
  if (paused && !resumeToday) app.querySelector('#continuePuzzle').onclick = () => {
    if (!resumePuzzle(r => JSON.stringify(r) === JSON.stringify(paused.r))) go('home');
  };
  bindNav(); bindTrips(); bindRetry(); bindWarmup(t);
}

/* 퍼즐 화면 공통 */
/* 진행 중인 한 판은 이 기기에만 보관한다. 화면 HTML이나 클릭을 재생하지 않는다. */
const draftKey = 'puzzlago.play.v1';
let playing = null, restoring = null;
const countOf = n => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 100000) : 0;
function clearDraft() {
  const key=playKey(playing?.route);
  playing = null;
  if (!demo) try { localStorage.removeItem(key); } catch { storageFailed(); }
}
function beginDraft(route, progress) {
  if (demo) return;
  playing = { route, progress, state: () => ({}), owner:S.owner || null, day:today() };
}
function checkpoint(paused = false) {
  if (!playing || view !== 'play' || restoring || playing.owner !== (S.owner || null)) return;
  const {day,owner,route,progress,state} = playing;
  if (day !== today()) return;
  try {
    localStorage.setItem(playKey(route), JSON.stringify({day,owner,route,paused:paused === true,progress:progress(),state:state()}));
  } catch { storageFailed(); }
}
function trackPuzzle(ctx, read) {
  if (!playing) return {};
  const message = ctx.el.querySelector('.msg');
  playing.state = () => ({...read(), guideOpen:playing.guideOpen, message:message?.textContent, tone:message?.className});
  const d = restoring?.state || {};
  if (message && typeof d.message === 'string') {
    message.textContent = d.message;
    if (/^msg (info|good|bad)$/.test(d.tone)) message.className = d.tone;
  }
  return d;
}
function pausedGame() {
  if (demo || !S.age || (S.owner && S.owner !== me?.id)) return null;
  try {
    const d = JSON.parse(localStorage.getItem(draftKey) || 'null');
    if (!d || (!d.paused && !invite) || d.owner !== (S.owner || null) || d.day !== today() || !d.progress || !d.state) return null;
    const r = d.route;
    if (r.type === 'island' && typeof r.bonus === 'boolean' && r.mode === routeMode(r) && Number.isInteger(r.idx) && ISLANDS[r.idx]) {
      if (r.bonus && !isPlus()) return null;
      if (r.archiveDay && (!archiveOpen(r.archiveDay) || r.idx !== weekIdx(r.archiveDay))) return null;
      if (r.real && S.log[today()]) return null;
      const stage = r.idx === 6 ? (d.progress.marks?.length ?? 0) + 1 : (d.progress.rounds?.length ?? 0) + 1;
      const title = r.bonus ? '특별 섬' : ISLANDS[r.idx].name;
      const step = r.idx === 6 ? stage + '/5칸' : d.progress.rounds ? stage + '/3문제' : '연습';
      return {r, step, label:title + ' · ' + step};
    }
    if (r.type === 'trip' && COMMUTE && workdays().includes(r.day) && ['am','pm'].includes(r.trip)
      && S.mode !== 'sprout' && !tripDone(r.day,r.trip)) return {r, label:TRIP[r.trip].name};
    if (r.type === 'run' && S.run?.seed === r.seed && S.run?.hearts > 0) return {r, label:'이어달리기'};
  } catch { return null; }
  return null;
}
function resumePuzzle(match = null) {
  if (demo || !S.age || duel || (!match && view !== 'home') || (S.owner && S.owner !== me?.id)) return false;
  try {
    const d = JSON.parse(localStorage.getItem(draftKey) || 'null');
    if (!d || d.owner !== (S.owner || null)) return false;
    if (d.day !== today() || !d.state || !d.progress) { clearDraft(); return false; }
    const r = d.route;
    if (match ? (!d.paused && !invite) || !match(r) : d.paused) return false;
    restoring = d;
    if (r.type === 'island' && typeof r.bonus === 'boolean' && r.mode === routeMode(r) && Number.isInteger(r.idx) && ISLANDS[r.idx]
      && (!r.archiveDay || /^\d{4}-\d\d-\d\d$/.test(r.archiveDay))) {
      startPlay(r.idx, r.archiveDay, r.bonus);
    } else if (r.type === 'trip' && COMMUTE && workdays().includes(r.day) && ['am','pm'].includes(r.trip)
      && S.mode !== 'sprout' && !tripDone(r.day,r.trip)) {
      playTrip(r.day,r.trip);
    } else if (r.type === 'run' && S.run && S.run.seed === r.seed && S.run.hearts > 0) {
      playRun();
    }
    if (view === 'play' && playing) {
      window.scrollTo(0,0);
      return true;
    }
    clearDraft();
  } catch {
    clearInterval(timer);
    clearDraft();
    view = 'home';
  } finally { restoring = null; }
  return false;
}
// 게임이 입력을 처리한 직후에 저장한다. 한글 조합 중인 입력과 폼 제출도 포함한다.
for (const event of ['click','input','submit']) document.addEventListener(event, checkpoint);
window.addEventListener('pagehide', checkpoint);
// 다른 탭이 진행하거나 로그아웃한 뒤 이전 화면이 종료되면서 덮어쓰지 않는다.
window.addEventListener('storage', e => {
  if (e.key === playKey(playing?.route) || e.key === null) playing = null;
});
document.addEventListener('visibilitychange', () => { if (document.hidden) checkpoint(); });

// 별도 연습은 보관함과 같은 일일 출제를 사용하고, 기본 게임 저장 슬롯을 건드리지 않는다.
const inviteKey = mode => draftKey+'.daily.'+mode;
const playKey = route => route?.type==='friend' ? inviteKey(route.mode) : draftKey;
function invitePractice({day,mode}) {
  if (S.log[day] || mode!==dailyMode() || (S.course?.day===day && S.course.mode!==mode)) return true;
  try {
    const extra=JSON.parse(localStorage.getItem(inviteKey(mode))||'null');
    if (extra?.day===day && extra.owner===(S.owner||null)) return true;
    const d=JSON.parse(localStorage.getItem(draftKey)||'null');
    return d?.day===day && !(d.route?.real && d.route.mode===mode && d.owner===(S.owner||null));
  } catch { return true; }
}
function playInvite(target) {
  const {day,mode}=target, idx=weekIdx(day);
  const start=()=>startPlay(idx,day,false,target);
  try {
    const d=JSON.parse(localStorage.getItem(inviteKey(mode))||'null');
    if (d?.day===day && d.owner===(S.owner||null) && d.route?.type==='friend' &&
        d.route.mode===mode && d.route.idx===idx && d.state && d.progress) {
      restoring=d;
      start();
      if (playing?.route.type==='friend') return;
    }
  } catch { clearInterval(timer); }
  finally { restoring=null; }
  start();
}
function webInstallLink() {
  return window.Capacitor?.isNativePlatform?.() ? '' :
    '<a class="web-install" href="install.html">홈 화면에 퍼즐라고 추가하기</a>';
}
function inviteResult(target,res) {
  view='result';
  app.innerHTML=header('친구 도전 완료')+`<div class="voyage">
    <section class="hero"><small>${modeName(target.mode)} 모드 · 연습</small>
      <h1>${ISLANDS[weekIdx(target.day)].name}</h1><div class="jua" style="font-size:38px">${res.score}점</div>
      <p>${compareInvite(target.score,res.score)}</p></section>
    <p class="detail">친구 도전 연습을 마쳤어요. 오늘의 퍼즐 기록과 보상은 그대로예요.</p>
    ${target.day===today()?inviteButton():''}
    ${webInstallLink()}
    <button data-go="home" class="btn main">홈으로</button></div>`;
  bindInviteSender(target.day,target.mode,res.score);
  bindNav(); window.scrollTo(0,0);
}
function startPlay(idx, archiveDay = null, bonus = false, challenge = null) {
  if (!challenge && !restoring && resumePuzzle(r => r.type === 'island' && r.idx === idx && r.mode === routeMode(r) &&
      r.archiveDay === archiveDay && r.bonus === bonus)) return;
  if (bonus && (!isPlus() || idx !== 6)) return go('home');
  if (challenge && (challenge.day!==today() || archiveDay!==challenge.day || idx!==weekIdx(archiveDay))) return go('home');
  if (!challenge && archiveDay && (!archiveOpen(archiveDay) || idx !== weekIdx(archiveDay))) return go('archive');
  clearInterval(timer);
  view = 'play';
  const t = archiveDay || today(), real = !bonus && !archiveDay && idx === weekIdx(t) && !S.log[t];
  const isl = ISLANDS[idx], mode = challenge ? challenge.mode : real ? dailyMode() : S.mode, level = challenge ? 0 : levelOf(idx), seed = bonus ? dayNum(bonusDay()) * 101 + 31 : dayNum(t) * 7 + idx + (real || archiveDay ? 0 : level * 7919);
  const threeRounds = (real || archiveDay) && isl.id !== 'treasure', saved = real && threeRounds ? savedCourse(t, idx, mode) : null;
  const limit = mode === 'forest' ? (isl.id === 'treasure' || threeRounds ? 480 : 240) : 0;
  const route = {type:challenge ? 'friend' : 'island', idx, archiveDay, bonus, mode, seed, real, level};
  if (restoring && Object.keys(route).some(k => restoring.route[k] !== route[k])) return go('home');
  const progress = restoring?.progress;
  let left = progress ? Math.min(limit, countOf(progress.left)) : saved && limit ? saved.left : limit;
  const stageProgress = {};
  beginDraft(route, () => ({...stageProgress, left}));
  app.innerHTML = `
  <div class="top"><button class="iconbtn" id="back" aria-label="${bonus?'플러스로':archiveDay?'보관함으로':'홈으로'}">${ICON.back}</button>
    <div style="text-align:center"><div style="font-size:12px;color:var(--muted)">${bonus?'특별 섬':isl.day+'요일'} · ${MODES.find(m => m.id === mode).name} 모드 · ${challenge ? '친구 도전 연습' : bonus ? '보너스' : archiveDay ? archiveDay.slice(5)+' 다시 풀기' : real ? '오늘은 모두 같은 문제' : `${level + 1}단계 · 연습`}</div><div class="jua" style="font-size:20px">${isl.name}</div></div>
    <button id="hint" aria-label="무료 단서 보기 · 1, 2단계는 감점 없음" class="pill" style="min-height:44px;background:var(--orange);border-radius:12px">${ICON.bulb}<span id="hintLbl"></span></button></div>
  ${limit ? `<div class="note" id="clock" aria-live="off" style="margin-top:-4px"></div>` : ''}
  <div id="stage" class="pad" style="display:flex;flex-direction:column;gap:12px;padding-bottom:28px"></div>`;
  app.querySelector('#hintLbl').textContent = '무료 단서';
  if (limit) {
    const draw = () => { const c = app.querySelector('#clock'); if (c) c.textContent = left > 0 ? `시간 보너스 ${Math.min(left, 60)}점 · 남은 시간 ${Math.floor(left / 60)}:${pad2(left % 60)}` : '시간 보너스가 끝났어요. 천천히 풀어도 괜찮아요'; };
    draw(); timer = setInterval(() => { left = Math.max(0, left - 1); draw(); if (left % 5 === 0) checkpoint(); if (!left) clearInterval(timer); }, 1000);
  }
  app.querySelector('#back').onclick = () => go(challenge ? 'home' : bonus ? 'plus' : archiveDay ? 'archive' : 'home');
  const ctx = {
    shellDay:real ? t : null, stageProgress, mode, rng: rngOf(seed), seed, level, t: tOf(level, mode), mini: false, archiveDay, bonus, week: real || archiveDay ? window.PZ_GEN.weekNo(dayNum(t)) : null,
    el: app.querySelector('#stage'),
    useHint() {
      if (mode === 'sprout') return true;
      const remaining = extraHints();
      if (remaining) {
        trial.mark('hint'); S.plusHint = {day:today(), used:4-remaining}; save(); return true;
      }
      if (S.hints > 0) { S.hints--; save(); sync('pz_use_hint'); return true; }
      if (S.coins >= 30) { S.coins -= 30; save(); sync('pz_use_hint'); return true; }
      toast('코인이 부족해요. 퍼즐을 풀어 코인을 모아요'); return false;
    },
    timeBonus: () => limit ? Math.min(left, 60) : 0,
    timeLeft: () => left,
    done(res) {
      clearDraft(); clearInterval(timer);
      if (challenge) return inviteResult(challenge,res);
      if (archiveDay || bonus) return replayResult(idx,bonus ? null : t,res);
      finish(idx, real, res, t, mode);
    }
  };
  bindGuides(ctx);
  if (isl.id === 'treasure') treasure(ctx); else if (threeRounds) dailyThree(ctx, idx, t, saved); else MOD[isl.id](ctx);
}

// 1·2단계는 읽기 전용이다. 실제 차감과 점수 반영은 기존 퍼즐별 함수가 담당한다.
function bindGuides(ctx) {
  const trigger = app.querySelector('#hint');
  const cost = () => ctx.mode === 'sprout' ? '무료' : extraHints() ? '플러스 힌트 1개' : S.hints > 0 ? '보유 힌트 1개' : '30코인';
  ctx.setHint = (apply, guide) => {
    trigger.disabled = !apply;
    trigger.onclick = null;
    if (!apply) return;
    let expanded = restoring?.state.guideOpen === true;
    if (playing) playing.guideOpen = expanded;
    trigger.onclick = () => {
      const {start, clue, action, repeat, finished} = guide();
      if (finished) return toast(finished);
      const panel = document.createElement('dialog');
      panel.id = 'guide';
      panel.setAttribute('aria-labelledby','guide-title');
      panel.innerHTML = `<div class="row" style="justify-content:space-between">
        <h2 id="guide-title" class="jua">단계별 힌트</h2><button class="op-close" aria-label="힌트 닫기">×</button></div>
        <p class="note">1·2단계는 무료예요. 점수도 그대로예요.</p>
        <section><b>1단계 · 풀이 방향</b><p>${esc(start)}</p></section>
        <button class="btn gold" id="guide-next">2단계 단서 보기 · 무료</button>
        <div id="guide-details" hidden>
          <section tabindex="-1"><b>2단계 · 한 걸음 더</b><p>${esc(clue)}</p></section>
          <section><b>3단계 · ${esc(action)}</b>
            <p class="note">${repeat ? '이미 사용한 힌트예요. 다시 봐도 차감되지 않아요.' : ctx.mode === 'sprout' ? '무료예요. 한 번에 맞힌 기록에서는 제외돼요.' : '이 문제에서 20점이 차감돼요. 한 번에 맞히기 보너스도 받을 수 없어요.'}</p>
            <button class="btn main" id="guide-use"></button></section>
        </div>
        <button class="btn line" id="guide-close">직접 풀어 볼게요</button>`;
      const $ = s => panel.querySelector(s);
      const close = () => panel.close();
      $('.op-close').onclick = $('#guide-close').onclick = close;
      panel.onclose = () => panel.remove();
      const next = $('#guide-next'), details = $('#guide-details'), use = $('#guide-use');
      let quoted;
      const quote = () => {
        quoted = repeat ? '무료' : cost();
        use.textContent = (repeat ? '다시 보기' : '3단계 사용') + ' · ' + quoted;
      };
      const showClue = () => {
        next.hidden = true;
        details.hidden = false;
        quote();
      };
      next.onclick = () => {
        expanded = true;
        if (playing) playing.guideOpen = true;
        checkpoint();
        showClue();
        details.querySelector('section').focus();
      };
      if (expanded) showClue();
      use.onclick = () => {
        if (!panel.open || details.hidden || !trigger.isConnected) return;
        if (!repeat && cost() !== quoted) { quote(); return; }
        close();
        apply();
        checkpoint();
      };
      app.appendChild(panel);
      panel.showModal();
    };
  };
}

/* 점수 계산 (기획서 기준) */
function scoreOf(ctx, wrong, hints) {
  const lines = [['정답', 100]];
  if (!wrong && !hints) lines.push(['한 번에 맞힘', 30]);
  const hp = ctx.mode === 'sprout' ? 0 : hints * 20;
  if (hints) lines.push([`힌트 ${hints}번`, -hp]);
  if (wrong) lines.push([`오답 ${wrong}번`, -Math.min(wrong * 5, 30)]);
  const tb = ctx.timeBonus(); if (tb) lines.push(['시간 보너스', tb]);
  return { score: lines.reduce((n, l) => n + l[1], 0), lines };
}
const starsOf = (score, mode) => score >= (mode === 'sprout' ? 90 : 130) ? 3 : score >= (mode === 'sprout' ? 50 : 90) ? 2 : score > 0 ? 1 : 0;

/* 숫자 자판 (암호, 저울에서 같이 씀) */
function keypad(ctx, answer, check, label, stats) {
  const len = answer.length;
  let code = '';
  let selected = -1, rejected = '';
  const box = document.createElement('div');
  box.innerHTML = `<div class="row" id="slots" style="justify-content:center"></div><div class="msg info" id="kmsg" aria-live="polite"></div>
    <div class="grid g5" style="margin-top:10px">${'1234567890'.split('').map(n => `<button class="key" data-k="${n}">${n}</button>`).join('')}</div>
    <div class="grid" style="grid-template-columns:1fr 2fr;margin-top:10px"><button class="btn line" id="kdel">지우기</button><button class="btn main" id="kok">${label}</button></div>`;
  ctx.el.appendChild(box);
  const slots = box.querySelector('#slots'), msg = box.querySelector('#kmsg');
  const confirm = box.querySelector('#kok');
  const retryHint = document.createElement('button');
  retryHint.className = 'btn line retry-guide';
  retryHint.textContent = '무료로 풀이 방향 보기';
  retryHint.hidden = true;
  retryHint.onclick = () => app.querySelector('#hint')?.click();
  box.appendChild(retryHint);
  const draw = ok => {
    const cursor = selected < 0 ? code.length : selected;
    slots.innerHTML = Array.from({ length: len }, (_, i) =>
      `<button type="button" class="slot ${ok ? 'ok' : i === cursor ? 'on' : code[i] ? 'fill' : ''}"
        aria-label="${i+1}번째 칸, ${code[i] || '비어 있음'}" aria-pressed="${i===selected}"
        ${ok || !code[i] ? 'disabled' : ''}>${esc(code[i] || '')}</button>`).join('');
    confirm.disabled = !!ok || (!!rejected && rejected === code);
    slots.querySelectorAll('.slot').forEach((slot,i) => slot.onclick = () => {
      selected = selected === i ? -1 : i;
      draw();
      slots.querySelectorAll('.slot')[i].focus({preventScroll:true});
    });
  };
  const say = (t, c) => { msg.textContent = t; msg.className = 'msg ' + c; };
  draw();
  box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const i = selected < 0 ? code.length : selected;
    if (i >= len) return say('바꿀 숫자 칸을 눌러 주세요', 'info');
    code = code.slice(0,i) + b.dataset.k + code.slice(i+1);
    selected = code === rejected ? i : -1;
    say(selected < 0 ? '' : '이미 시도한 답이에요. 다른 숫자로 바꿔 보세요', 'info');
    draw();
  });
  box.querySelector('#kdel').onclick = () => {
    const i = selected < 0 ? code.length-1 : selected;
    code = code.slice(0,i) + code.slice(i+1);
    selected = -1;
    say('', 'info'); draw();
  };
  box.querySelector('#kok').onclick = () => {
    if (code.length < len) return say(`숫자 ${len}개를 모두 넣어 주세요`, 'bad');
    const r = check(code);
    if (r === true) {
      draw(true);
      box.remove();
      box.querySelectorAll('button').forEach(b => b.disabled = true);
    }
    else {
      rejected = code;
      selected = -1;
      if (len === 1 || stats().wrong >= 2) code = '';
      retryHint.hidden = ctx.isRun || !(stats().wrong >= 2);
      say(!code ? '다른 답을 넣어 보세요' : '바꿀 숫자 칸을 눌러 주세요', 'bad');
      draw();
    }
  };
  const d = trackPuzzle(ctx, () => ({code,selected,rejected,...stats()}));
  if (typeof d.code === 'string' && /^\d*$/.test(d.code) && d.code.length <= len) {
    code = d.code;
    retryHint.hidden = ctx.isRun || !(d.wrong >= 2);
    if (Number.isInteger(d.selected) && d.selected >= 0 && d.selected < code.length) selected = d.selected;
    if (typeof d.rejected === 'string' && d.rejected.length === len && /^\d+$/.test(d.rejected) && d.rejected !== answer) rejected = d.rejected;
    draw();
    if (d.solved && !ctx.isRun && code.length === len && code === answer) box.querySelector('#kok').onclick();
  }
  return { say };
}

/* 끝 버튼 */
function doneButton(ctx, label, fn) {
  const gained = ctx.onSolved?.();
  const b = document.createElement('button'); b.className = 'btn mint'; b.textContent = label; b.onclick = fn; ctx.el.appendChild(b); b.focus();
  if (gained && app.querySelector('#shell-progress')?.getBoundingClientRect().top < 0) {
    b.textContent = gained + ' · ' + label;
  }
  return b;
}

const MOD = {};
// 문제 고르기: 목록을 쉬운 순서로 줄 세운 뒤, 단계(ctx.t)에 맞는 구간에서 골라요.
// 정식 퍼즐은 단계마다 구간 안 자리가 달라져 같은 문제가 잘 겹치지 않고, 보물 지도 미니 칸은 그 구간에서 무작위로 골라요.
// 오늘의 문제(ctx.week 가 있을 때)는 순서표(data/schedule.js)에서 그 주의 문제를 꺼내요. 다 쓰면 처음부터 다시 돌아요
const itemKey = x => x.c && x.o && !x.a ? x.c + x.o : x.a || x.w;
const dailyPick = (ctx, list) => {
  const weeks = window.PZ_SCHEDULE?.[ctx.mode]?.[ctx.isle];
  if (!weeks?.length) return null;
  const id = weeks[Math.max(0, ctx.week) % weeks.length][ctx.isle === 'hive' ? ctx.round : ctx.slot], x = list.find(y => itemKey(y) === id);
  if (x) ctx.made = id;
  return x;
};
const pick = (ctx, arr, diff) => {
  const sorted = arr.map((x, i) => [diff ? diff(x) : 0, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(z => z[2]);
  const n = sorted.length, W = Math.max(1, Math.round(n / 10));
  if (ctx.week != null) { const x = dailyPick(ctx, arr); if (x) return x; }
  const base = Math.round((ctx.t || 0) * (n - W));
  const off = ctx.mini ? Math.floor(ctx.rng() * W) : (ctx.level || 0) * 7 % W;
  const key = x => x.w && !x.c ? x.w : x.a || x.c + x.o;
  let i = Math.min(n - 1, base + off);
  // 앞에서 이미 나온 문제(ctx.seen)는 건너뛰어요: 같은 구간 안에서 먼저 찾고, 없으면 더 쉬운 쪽에서 찾아요
  if (ctx.seen?.length) {
    const seen = new Set(ctx.seen), free = k => k >= 0 && k < n && !seen.has(key(sorted[k]));
    const inWin = Array.from({ length: W }, (_, k) => base + (off + k) % W).find(free);
    i = inWin ?? Array.from({ length: n }, (_, k) => (base - 1 - k + n) % n).find(free) ?? i;
  }
  ctx.made = key(sorted[i]);
  return sorted[i];
};
// 새싹 모드는 어린이 문제(content/easy), 나무·숲 모드는 성인 문제(content)를 써요
const kid = ctx => ctx.mode === 'sprout';
// 성인 문제는 쉬운 쪽 60%만 내요. 낱말 문제는 까다로운 @3 을 빼고, 암호와 저울은 난이도에 EASE(0.6)를 곱해요
const EASE = window.PZ_GEN.EASE;
const easier = list => list.filter(x => x.d !== 3);
// 단계(0~1)에 따라 a에서 b까지 커지는 정수
const lerpI = (t, a, b) => Math.round(a + (b - a) * Math.min(1, Math.max(0, t)));
const jamoCost = w => split(w).reduce((n, j) => n + 1 + ('ㄲㄸㅃㅆㅉㅘㅙㅚㅝㅞㅟㅢㅒㅖㅑㅕㅛㅠ'.includes(j) ? 1 : 0), 0) + [...w].filter(ch => (ch.charCodeAt(0) - 0xAC00) % 28 > 0).length;

// 숫자로 만드는 문제(암호, 저울): 오늘 앞에서 푼 문제(ctx.seen)와 같으면 다시 만들어요
const freshOf = (ctx, make) => {
  let x = make();
  for (let n = 0; n < 30 && ctx.seen?.includes(JSON.stringify(x)); n++) x = make();
  ctx.made = JSON.stringify(x);
  return x;
};

/* 월: 알파벳 벌집섬 */
const HIVES = window.PZ_DATA?.hives || [
  { c: 'A', o: 'PLSTER', golden: ['PLASTER', 'STAPLER', 'PSALTER'], w: 'PLATE ALERT SLATE STAPLE PETAL LATER TALE SALT PAST STAR PEARL LEAP PALE REAL RATE TEAR SEAL PLEAT PASTE TAPE PEAR LAST SALE TALL APPLE PART TRAP STEAL LEAST SPARE LATE TEAL SEAT EAST SLAP START STATE TREAT PLASTER STAPLER PSALTER SAT PAT RAT TAP LAP SAP EAT TEA SEA PAL ARE EAR ATE ART' },
  { c: 'O', o: 'RSTHEN', golden: ['THRONES', 'HORNETS', 'SHORTEN'], w: 'HORSE SHORT STONE NOTE TONE NOSE HOSE ROSE SORE STORE SNORE HERO HORN THORN NORTH OTHER THOSE SHOE SHOT ONSET HONEST HORNET THRONE TORN SNOT HOST POST NEST ROOT SOON NOON TOOTH SOOTH THRONES HORNETS SHORTEN HOT NOT ONE TOE ROT SON TON NOR ORE HOE' }
];
MOD.hive = ctx => {
  const minLen = kid(ctx) ? 3 : 4;
  const fits = P => { const st = new Set(P.c + P.o); return P.w.split(' ').filter(w => w.length >= minLen && w.includes(P.c) && [...w].every(ch => st.has(ch))).length; };
  // 성인은 찾을 단어가 많은 쪽 60% 벌집만 써요 (tools/schedule.mjs 와 같은 규칙)
  const pool = kid(ctx) ? HIVES : HIVES.map((P, i) => [-fits(P), i, P]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, Math.ceil(HIVES.length * EASE)).map(z => z[2]);
  const P = pick(ctx, pool, P => -fits(P)), set = new Set((P.c + P.o).split(''));
  const words = [...new Set(P.w.split(' '))].filter(w => w.length >= minLen && w.includes(P.c) && [...w].every(ch => set.has(ch)));
  // 열쇠 단어: 7글자를 모두 쓰는 단어 하나를 뜻풀이로 알려 줘요. 맞히면 목표 수를 채우지 않아도 통과예요
  const keys = window.PZ_DATA?.hiveKeys || {}, key = kid(ctx) ? '' : P.golden.find(g => keys[g]) || '';
  let outer = P.o.split(''), cur = '', found = [], hints = 0;
  const passed = () => found.length >= ctx.goal || (!!key && found.includes(key));
  ctx.el.innerHTML = `
    <section class="card"><div class="row" style="justify-content:space-between;font-size:13px"><b id="cnt"></b><span style="color:var(--muted)">점수 <b id="sc" style="color:var(--ink)"></b></span></div>
      <div class="bar" style="margin-top:8px"><div id="pg"></div></div><div class="row" id="chips" style="flex-wrap:wrap;margin-top:10px;min-height:26px"></div></section>
    ${key ? `<section class="card" style="padding:10px 16px;background:var(--mintbg)"><div style="font-size:12px;color:var(--muted)">열쇠 단어 · ${key.length}글자, 7글자를 모두 써요</div><b style="font-size:16px">${esc(keys[key])}</b></section>` : ''}
    <div><div class="big" id="cur" aria-live="polite"></div><div class="msg info" id="msg" aria-live="polite">단어를 만들어 확인을 눌러요</div></div>
    <div class="hive" id="hive"></div>
    <div class="note">주황 칸 글자 ${P.c}를 꼭 넣어 ${minLen}글자 이상${ctx.goal ? ` · <b style="color:var(--ink)">${ctx.goal}개${key ? ' 또는 열쇠 단어를' : ''} 찾으면 다음으로</b>` : ''}</div>
    <div class="grid g3"><button class="btn line" id="del">지우기</button><button class="btn line" id="shuf" aria-label="글자 섞기">${ICON.shuffle}</button><button class="btn main" id="ok">확인</button></div>
    <button class="btn mint" id="end">${ctx.goal ? '' : '연습 마치기'}</button>
    ${ctx.goal ? '<button class="btn ghost" id="skip">어려우면 찾은 만큼만 하고 넘어가기</button>' : ''}`;
  const $ = s => ctx.el.querySelector(s);
  const pos = [[88, 0], [156, 40], [156, 120], [88, 160], [20, 120], [20, 40]];
  const say = (t, c) => { $('#msg').textContent = t; $('#msg').className = 'msg ' + c; };
  const pts = () => found.reduce((n, w) => n + w.length * 10 + (P.golden.includes(w) ? 50 : 0), 0);
  // 3문제 이어 풀기: 다른 섬과 같은 기준(정답 100, 힌트 없이 30)에, 더 찾은 단어와 황금 단어를 더해요
  const roundScore = () => {
    const n = found.length, gold = found.filter(w => P.golden.includes(w)).length;
    const base = passed() ? 100 : Math.round(100 * n / ctx.goal), clean = passed() && !hints ? 30 : 0;
    const extra = Math.min(30, Math.max(0, n - ctx.goal) * 5) + gold * 20, hp = ctx.mode === 'sprout' ? 0 : hints * 20;
    return { score: Math.max(0, base + clean + extra - hp), lines: [], golden: gold, clean: !!clean };
  };
  const draw = () => {
    $('#hive').innerHTML = outer.map((l, i) => `<button class="hex" data-l="${l}" style="left:${pos[i][0]}px;top:${pos[i][1]}px">${l}</button>`).join('') + `<button class="hex c" data-l="${P.c}" style="left:88px;top:80px">${P.c}</button>`;
    $('#hive').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (cur.length < 12) { cur += b.dataset.l; drawCur(); } });
    const goal = ctx.goal || words.length;
    $('#cnt').textContent = `찾은 단어 ${found.length} / ${goal}`;
    $('#sc').textContent = ctx.goal ? roundScore().score : Math.max(0, pts() - (ctx.mode === 'sprout' ? 0 : hints * 20));
    $('#pg').style.width = ctx.goal && passed() ? '100%' : Math.min(100, Math.round(found.length / goal * 100)) + '%';
    $('#chips').innerHTML = found.length ? found.map(w => `<span class="chip ${P.golden.includes(w) ? 'gold' : ''}">${w}</span>`).join('') : '<span class="note">아직 찾은 단어가 없어요</span>';
    $('#end').disabled = ctx.goal ? !passed() : !found.length;
    if (ctx.goal) {
      $('#end').textContent = !passed() ? `${ctx.goal - found.length}개 더 찾아요` : ctx.nextLabel;
      $('#skip').hidden = !found.length || passed();
    }
  };
  const drawCur = () => { $('#cur').textContent = cur || ' '; };
  $('#del').onclick = () => { cur = cur.slice(0, -1); drawCur(); };
  $('#shuf').onclick = () => { outer = shuffle(outer); draw(); };
  $('#ok').onclick = () => {
    const w = cur;
    if (w.length < minLen) return say(`${minLen}글자 이상이어야 해요`, 'bad');
    if (!w.includes(P.c)) return say(`가운데 글자 ${P.c}가 빠졌어요`, 'bad');
    if (found.includes(w)) { cur = ''; drawCur(); return say('이미 찾은 단어예요', 'bad'); }
    if (!words.includes(w)) return say('단어 목록에 없어요', 'bad');
    found.push(w); cur = '';
    const gained = found.length === 1 && ctx.onSolved?.();
    const g = P.golden.includes(w);
    const praise = ctx.goal ? (w === key ? '열쇠 단어를 풀었어요! +20점' : g ? '황금 단어! +20점' : found.length === ctx.goal ? '목표를 채웠어요!' : '좋아요!') : g ? `황금 단어! +${w.length * 10 + 50}점` : `좋아요! +${w.length * 10}점`;
    say(gained ? gained + ' · ' + praise : praise, g ? 'gold' : 'good'); drawCur(); draw();
  };
  let lastHint = '';
  const hinted = new Set();
  ctx.setHint(() => {
    const left = words.filter(w => !found.includes(w));
    if (!left.length) return say('단어를 모두 찾았어요', 'good');
    const news = left.filter(w => !hinted.has(w));
    if (!news.length || (!ctx.isRun && left.includes(lastHint))) {
      if (!left.includes(lastHint)) lastHint = left[0];
    }
    else { if (!ctx.useHint()) return; hints++; lastHint = ctx.isRun ? news[Math.floor(Math.random() * news.length)] : news[0]; hinted.add(lastHint); }
    say(`힌트: ${lastHint.slice(0, 2)}로 시작하는 ${lastHint.length}글자 단어`, 'info'); draw();
  }, () => {
    const left = words.filter(w => !found.includes(w));
    const fresh = left.filter(w => !hinted.has(w));
    const target = left.includes(lastHint) ? lastHint : fresh[0] || left[0];
    return {
      start:`가운데 ${P.c}를 꼭 넣어 ${minLen}글자 이상으로 만들어요. 같은 글자를 여러 번 써도 돼요.`,
      clue:`${target?.length}글자 단어 중에 ${target?.[0]}로 시작하는 단어가 남아 있어요.`,
      action:'첫 두 글자 보기', repeat:hinted.has(target), finished:!left.length && '단어를 모두 찾았어요'
    };
  });
  if (ctx.goal) $('#skip').onclick = () => ctx.done(roundScore());
  $('#end').onclick = () => {
    if (ctx.goal) return ctx.done(roundScore());
    const lines = [[`찾은 단어 ${found.length}개`, found.filter(w => !P.golden.includes(w)).reduce((n, w) => n + w.length * 10, 0)]];
    found.filter(w => P.golden.includes(w)).forEach(w => lines.push([`황금 단어 ${w}`, w.length * 10 + 50]));
    if (hints && ctx.mode !== 'sprout') lines.push([`힌트 ${hints}번`, -hints * 20]);
    const tb = ctx.timeBonus(); if (tb) lines.push(['시간 보너스', tb]);
    ctx.done({ score: Math.max(0, lines.reduce((n, l) => n + l[1], 0)), lines, share: `단어 ${found.length}개`, golden: found.filter(w => P.golden.includes(w)).length });
  };
  const d = trackPuzzle(ctx, () => ({outer,cur,found,hints,lastHint,hinted:[...hinted]}));
  if (Array.isArray(d.outer) && d.outer.every(x => typeof x === 'string' && x.length === 1) &&
      [...d.outer].sort().join('') === [...outer].sort().join('')) outer = d.outer;
  if (typeof d.cur === 'string' && d.cur.length <= 12 && [...d.cur].every(l => set.has(l))) cur = d.cur;
  if (Array.isArray(d.found)) found = [...new Set(d.found.filter(w => words.includes(w)))];
  if (Array.isArray(d.hinted)) d.hinted.forEach(w => { if (words.includes(w)) hinted.add(w); });
  hints = countOf(d.hints);
  if (hinted.has(d.lastHint)) lastHint = d.lastHint;
  drawCur(); draw();
};

/* 화: 자모 공방섬 (한글 조합) */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const split = w => [...w].flatMap(ch => { const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return [ch]; const t = c % 28; return [CHO[Math.floor(c / 588)], JUNG[Math.floor(c % 588 / 28)]].concat(t ? [JONG[t]] : []); });
const compose = seq => {
  let out = '', i = 0; const isV = j => JUNG.includes(seq[j]), isC = j => j < seq.length && CHO.includes(seq[j]) || JONG.indexOf(seq[j]) > 0;
  while (i < seq.length) {
    if (CHO.includes(seq[i]) && i + 1 < seq.length && isV(i + 1)) {
      const L = CHO.indexOf(seq[i]), V = JUNG.indexOf(seq[i + 1]); i += 2; let T = 0;
      if (i < seq.length && isC(i) && !(i + 1 < seq.length && isV(i + 1)) && JONG.indexOf(seq[i]) > 0) { T = JONG.indexOf(seq[i]); i++; }
      out += String.fromCharCode(0xAC00 + (L * 21 + V) * 28 + T);
    } else { out += seq[i]; i++; }
  }
  return out;
};
const JAMO_WORDS = window.PZ_DATA?.easy?.jamo || [
  { w: '사과', h: '빨갛고 동그란 과일' }, { w: '바나나', h: '노랗고 길쭉한 과일' }, { w: '고양이', h: '야옹 하고 우는 동물' }, { w: '무지개', h: '비 온 뒤 하늘에 뜨는 일곱 빛깔' },
  { w: '비행기', h: '하늘을 나는 탈것' }, { w: '강아지', h: '멍멍 하고 짖는 동물' }, { w: '연필', h: '글씨를 쓰고 지우개로 지워요' }, { w: '토끼', h: '귀가 길고 깡충깡충 뛰어요' },
  { w: '수박', h: '여름에 먹는 줄무늬 과일' }, { w: '눈사람', h: '겨울에 눈을 굴려 만들어요' }, { w: '도서관', h: '책을 빌리는 곳' }, { w: '해바라기', h: '해를 따라 고개를 돌리는 꽃' }
];
MOD.jamo = (ctx, mini) => {
  const pool = kid(ctx) ? JAMO_WORDS.filter(x => x.w.length <= 2) : easier(window.PZ_DATA?.jamo || JAMO_WORDS);
  const P = pick(ctx, pool, x => (x.d || 0) * 1000 + jamoCost(x.w)), ans = split(P.w);
  ctx.answer = P.w;
  const decoy = shuffle('ㄱㄴㄹㅁㅂㅅㅇㅈㅏㅓㅗㅜㅣ'.split('').filter(j => !ans.includes(j)), ctx.rng).slice(0, ctx.mode === 'sprout' ? lerpI(ctx.t / 0.6, 0, 1) : lerpI(ctx.t, 1, 3));
  const tiles = shuffle(ans.concat(decoy).map((j, i) => ({ j, i })), ctx.rng);
  let seq = [], wrong = 0, hints = 0, solved = false;
  const host = document.createElement('div'); host.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  host.innerHTML = `<section class="card"><div style="font-size:12px;color:var(--muted)">${kid(ctx) ? '힌트' : '무엇을 말할까요?'}</div><div class="jua" style="font-size:${kid(ctx) ? 22 : 20}px;line-height:1.4">${esc(P.h)}</div><div class="note" style="text-align:left">${P.w.length}글자 낱말 · 블록 ${ans.length}개를 써요</div></section>
    <div class="row" id="out" style="justify-content:center"></div><div class="msg info" id="msg" aria-live="polite">블록을 순서대로 눌러 낱말을 만들어요</div>
    <div class="grid" id="tiles" style="grid-template-columns:repeat(4,minmax(0,1fr))"></div>
    <div class="grid g2"><button class="btn line" id="del">지우기</button><button class="btn main" id="ok">확인</button></div>`;
  ctx.el.appendChild(host);
  const $ = s => host.querySelector(s), say = (t, c) => { $('#msg').textContent = t; $('#msg').className = 'msg ' + c; };
  const draw = () => {
    const txt = compose(seq.map(k => tiles[k].j));
    $('#out').innerHTML = [...P.w].map((_, i) => `<div class="slot ${txt[i] ? 'fill' : i === [...txt].length ? 'on' : ''}" style="width:64px">${esc(txt[i] || '')}</div>`).join('') + ([...txt].length > P.w.length ? `<div class="slot fill" style="width:auto;padding:0 8px;font-size:20px">${esc(txt.slice(P.w.length))}</div>` : '');
    $('#tiles').innerHTML = tiles.map((t, k) => `<button class="tile" data-k="${k}" ${seq.includes(k) ? 'disabled' : ''}>${t.j}</button>`).join('');
    $('#tiles').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { seq.push(+b.dataset.k); say('', 'info'); draw(); });
  };
  $('#del').onclick = () => { seq.pop(); draw(); };
  $('#ok').onclick = () => {
    const txt = compose(seq.map(k => tiles[k].j));
    if (txt === P.w) { solved = true; host.querySelectorAll('button').forEach(b => b.disabled = true); say(`정답! ${P.w}`, 'good'); const r = scoreOf(ctx, wrong, hints); doneButton(ctx, ctx.nextLabel || (mini ? '다음 칸으로' : '결과 보기'), () => ctx.done({ ...r, share: P.w.length + '글자 낱말' })); }
    else if (seq.length < ans.length) say(`블록 ${ans.length-seq.length}개를 더 넣어 주세요. 감점은 없어요`, 'info');
    else { wrong++; ctx.onWrong?.(); say('아직 아니에요. 순서를 바꿔 볼까요?', 'bad'); }
  };
  ctx.setHint(() => {
    const diff = ans.findIndex((j, i) => tiles[seq[i]]?.j !== j), need = diff < 0 ? ans.length : diff;
    if (need === ans.length) { if (!solved) { seq = seq.slice(0, need); draw(); say('다 맞췄어요. 확인을 눌러요', 'info'); } return; }
    const keep = seq.slice(0, need), k = tiles.findIndex((t, kk) => t.j === ans[need] && !keep.includes(kk));
    if (k < 0 || !ctx.useHint()) return;
    seq = keep.concat(k); hints++; say('다음 블록을 넣어 줬어요', 'info'); draw();
  }, () => {
    const at = ans.findIndex((j,i) => tiles[seq[i]]?.j !== j);
    return {
      start:'뜻에 맞는 낱말을 소리 내어 보고, 첫소리와 모음을 차례로 찾아요.',
      clue:`${at + 1}번째 블록에는 ${'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.includes(ans[at]) ? '모음' : '자음'}이 필요해요.`,
      action:'맞는 순서까지 남기고 한 칸 채우기', finished:solved ? '이미 풀었어요' : at < 0 && '필요한 블록을 모두 넣었어요. 개수를 확인해 보세요'
    };
  });
  const d = trackPuzzle(ctx, () => ({seq,wrong,hints,solved}));
  wrong = countOf(d.wrong); hints = countOf(d.hints);
  if (Array.isArray(d.seq)) seq = [...new Set(d.seq.filter(i => Number.isInteger(i) && tiles[i]))];
  draw();
  if (d.solved && !ctx.isRun && compose(seq.map(i => tiles[i].j)) === P.w) $('#ok').onclick();
};

/* 수: 도형 암호섬 */
const SHAPES = { 3: { n: '삼각형', fill: '#7FC8D0' }, 4: { n: '사각형', fill: '#F2A23A' }, 5: { n: '오각형', fill: '#F2A23A' }, 6: { n: '육각형', fill: '#3DBFA0' } };
const poly = (k, r = 28, cx = 32, cy = 34) => Array.from({ length: k }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / k + (k === 4 ? Math.PI / 4 : 0); return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
// 성인 문제: puzzles.js 가 만든 규칙 추리. 맞히면 규칙을 풀어 보여 줘요
const freshGen = (ctx, make, kind) => {
  if (ctx.week != null) {
    const d = window.PZ_GEN.dailyMade(kind, DAILY_T.map(x => spanT(x, ctx.mode)), Math.max(0, ctx.week), ctx.slot);
    ctx.made = genKey(d);
    return d;
  }
  let x = make();
  for (let n = 0; n < 30 && ctx.seen?.includes(genKey(x)); n++) x = make();
  ctx.made = genKey(x);
  return x;
};
const genKey = window.PZ_GEN.genId;
const ruleCard = (title, text) => `<section class="card solution" role="status"><div>${title}</div><b>${esc(text)}</b></section>`;
const appendRule = (host, title, text) => host.insertAdjacentHTML('beforeend', ruleCard(title, text));
const triangle = (v, mid) => `<svg viewBox="0 0 150 128" style="width:100%;max-width:150px" role="img" aria-label="위 ${v[0]}, 왼쪽 ${v[1]}, 오른쪽 ${v[2]}, 가운데 ${mid}"><polygon points="75,20 20,110 130,110" fill="${mid === '?' ? '#F2A23A' : '#7FC8D0'}" stroke="#12363D" stroke-width="2.4" stroke-linejoin="round"/>
  ${[[75, 18], [20, 108], [130, 108]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="16" fill="#FFFEF9" stroke="#12363D" stroke-width="2.4"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Jua" font-size="20" fill="#12363D">${v[i]}</text>`).join('')}
  <text x="75" y="92" text-anchor="middle" font-family="Jua" font-size="28" fill="#12363D" ${mid === '?' ? 'class="q"' : ''}>${mid}</text></svg>`;
const ruleCipher = (ctx, mini) => {
  const turn = ctx.isRun || mini ? null : (ctx.level || 0) + (ctx.round || 0);
  const P = freshGen(ctx, () => window.PZ_GEN.cipher(ctx.rng, (ctx.t || 0) * EASE, turn), 'cipher'), ans = String(P.ans);
  ctx.answer = `${ans} (${P.rule})`;
  const eq = (v, res) => `<div class="eq" style="min-height:52px"><span>${v[0]} ◎ ${v[1]}</span><span>=</span><span ${res === '?' ? 'class="q" style="color:var(--gold)"' : ''}>${res}</span></div>`;
  const view = {
    figure: () => ['가운데 수는 어떻게 만들어질까요?', '꼭짓점의 세 수에 모두 같은 규칙이 숨어 있어요', `<section class="card grid g2 cipher-figures" style="padding:12px;justify-items:center">${P.rows.map((v, i) => triangle(v, i < P.vals.length ? P.vals[i] : '?')).join('')}</section>`],
    operation: () => ['◎ 는 어떤 계산일까요?', '네 식에 모두 맞는 약속을 찾아요', `<div class="grid g2">${P.vals.map((x, i) => eq(P.rows[i], x)).join('')}</div>${eq(P.rows[P.rows.length - 1], '?')}`],
    sequence: () => ['다음에 올 수는 무엇일까요?', '수가 늘어선 규칙을 찾아요', `<section class="card" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${P.shown.concat('?').map(x => `<span class="slot ${x === '?' ? 'on q' : 'fill'}" style="width:auto;min-width:52px;height:52px;padding:0 10px;font-size:24px">${x}</span>`).join('')}</section>`]
  }[P.kind]();
  const host = document.createElement('div'); host.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  host.innerHTML = `<section class="hero" style="padding:12px 16px;border-radius:16px"><div class="jua" style="font-size:20px">${view[0]}</div><div style="font-size:13px">${view[1]}</div></section>${view[2]}`;
  ctx.el.appendChild(host);
  let wrong = countOf(restoring?.state.wrong), hints = countOf(restoring?.state.hints), solved = false;
  const kp = keypad(ctx, ans, c => {
    if (c === ans) { solved = true; host.querySelector('.q').textContent = ans; appendRule(host, '숨은 규칙', P.rule); const r = scoreOf(ctx, wrong, hints); doneButton(ctx, ctx.nextLabel || (mini ? '다음 칸으로' : '결과 보기'), () => ctx.done({ ...r, share: '규칙 추리' })); return true; }
    wrong++; ctx.onWrong?.(); return '아니에요. 그 규칙이 모든 예에 맞는지 확인해 보세요';
  }, '자물쇠 열기', () => ({wrong,hints,solved}));
  // 힌트는 하나뿐이라, 다시 누르면 값을 받지 않고 같은 힌트를 다시 보여 줘요
  ctx.setHint(() => { if (solved || (!hints && !ctx.useHint())) return; hints = 1; kp.say(ctx.isRun ? P.hint : P.rule, 'info'); }, () => ({
    start:({figure:'세 꼭짓점의 위치를 고정하고, 같은 순서로 계산해 보세요.',operation:'앞 수와 뒤 수를 구분해 첫 식을 풀고 나머지 식에도 대입해 보세요.',sequence:'앞에서부터 몇 개씩 묶어 수가 어떻게 바뀌는지 살펴보세요.'})[P.kind],
    clue:P.hint, action:'계산 규칙 보기', repeat:!!hints, finished:solved && '이미 풀었어요'
  }));
};
MOD.cipher = (ctx, mini) => {
  if (!kid(ctx)) return ruleCipher(ctx, mini);
  // 어린이 문제: 꼭짓점 수에 안쪽 숫자를 더해요
  const t = ctx.t || 0;
  const n = lerpI(t, 2, 3);
  const kMax = lerpI(t, 4, 6), dMax = lerpI(t, 3, 9);
  const rows = freshOf(ctx, () => Array.from({ length: n }, () => { const k = 3 + Math.floor(ctx.rng() * (kMax - 2)), d = 1 + Math.floor(ctx.rng() * dMax); return { k, d, v: k + d }; }));
  const code = rows.map(r => r.d).join('');
  ctx.answer = code;
  const host = document.createElement('div'); host.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  host.innerHTML = `<section class="hero" style="padding:12px 16px;border-radius:16px"><div style="font-size:12px;opacity:.85">자물쇠 규칙</div><div class="jua" style="font-size:20px">꼭짓점 수 + 안쪽 숫자</div><div style="font-size:13px">물음표 숫자를 위에서부터 읽으면 암호!</div></section>
    <section class="card" style="padding:4px 16px">${rows.map((r, i) => `<div class="row" style="align-items:center;gap:12px;min-height:72px;${i ? 'border-top:1px solid var(--sand)' : ''}"><b style="width:18px;color:var(--teal)">${i + 1}</b>
      <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="${SHAPES[r.k].n}"><polygon points="${poly(r.k)}" fill="${SHAPES[r.k].fill}" stroke="#12363D" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Jua" font-size="22" fill="#12363D" class="q">?</text></svg>
      <span aria-hidden="true">→</span><span class="jua" style="font-size:34px;margin-left:auto">${r.v}</span></div>`).join('')}</section>`;
  ctx.el.appendChild(host);
  let wrong = countOf(restoring?.state.wrong), hints = countOf(restoring?.state.hints), solved = false;
  const kp = keypad(ctx, code, c => {
    if (c === code) { solved = true; host.querySelectorAll('.q').forEach((q, i) => q.textContent = code[i]); appendRule(host,'정답 · '+code,'각 수에서 도형의 꼭짓점 수를 빼면 암호가 돼요.'); const r = scoreOf(ctx, wrong, hints); doneButton(ctx, ctx.nextLabel || (mini ? '다음 칸으로' : '결과 보기'), () => ctx.done({ ...r, share: `암호 ${n}자리` })); return true; }
    wrong++; ctx.onWrong?.(); return '틀렸어요. 꼭짓점 수를 다시 세어 볼까요?';
  }, '자물쇠 열기', () => ({wrong,hints,solved}));
  if (!solved) host.querySelectorAll('.q').forEach((q,i) => { if (i < hints) q.textContent = code[i]; });
  ctx.setHint(() => { const qs = host.querySelectorAll('.q'); const i = [...qs].findIndex(q => q.textContent === '?'); if (i >= 0) { if (!ctx.useHint()) return; qs[i].textContent = code[i]; hints++; kp.say(`${i + 1}번 도형의 숫자를 보여 줬어요`, 'info'); } else if (!solved) kp.say('숫자를 모두 보여 줬어요. 위에서부터 넣어 봐요', 'info'); }, () => ({
    start:'도형을 따라가며 뾰족한 꼭짓점을 하나씩 세어 봐요.',
    clue:`첫 도형은 꼭짓점이 ${rows[0].k}개예요. ${rows[0].v}에서 꼭짓점 수를 빼 보세요.`,
    action:'숫자 한 자리 보기', finished:solved ? '이미 풀었어요' : hints >= rows.length && '모두 공개했어요. 위에서부터 입력해요'
  }));
};

/* 목: 숫자 저울섬 */
const FRUIT = {
  apple: { n: '사과', svg: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="8" fill="#E2553C"/><path d="M12 6c0-2 1-3 3-4" stroke="#1D2B2E" stroke-width="2" fill="none"/><ellipse cx="15" cy="5" rx="3" ry="1.6" fill="#3DBFA0"/></svg>' },
  banana: { n: '바나나', svg: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8c2 8 10 12 17 8-1 4-7 6-12 3S3 12 4 8z" fill="#F2C53A" stroke="#1D2B2E" stroke-width="1.6"/></svg>' },
  melon: { n: '수박', svg: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10h20a10 10 0 0 1-20 0z" fill="#2E9E6A"/><path d="M4 10h16a8 8 0 0 1-16 0z" fill="#F0705A"/></svg>' }
};
const FRUITS = ['apple', 'banana', 'melon'];
// 각 저울을 몇 배씩 더하고 빼야 질문에 나온 과일만 남는지 구한다.
function scaleSteps({M, w, ask, eqs, q, ans}) {
  if (!M) {
    const count = eqs[0][0][0][1];
    return `① 사과 ${count}개의 무게를 똑같이 나눠요.\n② ${count*ans} ÷ ${count} = ${ans}kg`;
  }
  const {det} = window.PZ_GEN;
  const divisor = det(M);
  const factors = M.map((_,i) => det(M.map((row,j) =>
    i === j ? row.map((_,k) => Number(ask.includes(k))) : row)));
  const gcd = (a,b) => b ? gcd(b,a%b) : Math.abs(a);
  const unit = factors.reduce(gcd,divisor);
  const counts = factors.map(x => x*Math.sign(divisor)/unit);
  const copies = Math.abs(divisor)/unit;
  const terms = counts.map((n,i) => ({
    n, label:`${i+1}번${Math.abs(n)>1?'×'+Math.abs(n):''}`,
    value:n*M[i].reduce((sum,c,k)=>sum+c*w[k],0)
  })).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  const formula = terms.map(({label,n},i)=>(n<0?' − ':i?' + ':'')+label).join('');
  const sum = terms.map(({value},i)=>value<0?' − '+(-value):(i?' + ':'')+value).join('');
  const total = copies*ans;
  return `① ${formula} → ${q}${copies>1?'의 '+copies+'배':'만 남아요'}\n② ${sum} = ${total}kg` +
    (copies>1?`\n③ ${total} ÷ ${copies} = ${ans}kg`:'');
}
const side = items => items.map(([f, c]) => f === 'kg' ? `<span>${c}kg</span>` : `<span class="row" style="gap:2px;align-items:center" role="img" aria-label="${FRUIT[f].n} ${c}개">${Array.from({ length: c }, () => FRUIT[f].svg).join('')}</span>`).join('<span>+</span>');
MOD.scale = (ctx, mini) => {
  const t = ctx.t || 0;
  let P;
  if (kid(ctx)) {
    // 어린이 문제: 사과 여러 개의 무게로 하나의 무게를 구해요
    const round = ctx.round || 0, wide = ctx.isRun ? 2 : 0;
    const [a, k] = freshOf(ctx, () => [2 + Math.floor(ctx.rng() * (lerpI(t, 2, 5) + round + wide)), ctx.isRun ? 2 + Math.floor(ctx.rng() * 2) : round ? 3 : 2]);
    P = { eqs: [[[['apple', k]], [['kg', k * a]]]], q: '사과', ans: a, hint: `사과 ${k}개가 ${k * a}kg이니 ${k === 2 ? '반으로' : '똑같이 셋으로'} 나눠요` };
  } else {
    // 성인 문제: puzzles.js 가 만든 연립방정식
    P = freshGen(ctx, () => window.PZ_GEN.scale(ctx.rng, t * EASE), 'scale');
    P = { ...P, eqs: P.eqs.map(e => e.map(s => s.map(([f, c]) => [f === 'kg' ? f : FRUITS[f], c]))) };
  }
  const { q, ans } = P, one = q.includes('+') ? `${q}의 무게` : `${q} 1개`;
  ctx.answer = `${ans}kg`;
  const host = document.createElement('div'); host.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  host.innerHTML = `<section class="hero" style="padding:12px 16px;border-radius:16px"><div style="font-size:12px;opacity:.85">${P.eqs.length > 1 ? '저울이 모두 평평해요. 같은 과일은 무게가 같아요' : '저울이 평평해요'}</div><div class="jua" style="font-size:20px">${one}는 몇 kg일까요?</div></section>
    ${P.eqs.map(([l, r],i) => `<div class="eq">${side(l)}<span class="balance-label">${P.eqs.length>1?`<small>${i+1}번</small>`:''}<svg width="36" height="24" viewBox="0 0 36 24" aria-label="같아요" role="img"><path d="M18 2v18M4 6h28M2 14l4-8 4 8zM26 14l4-8 4 8zM10 22h16" stroke="#12363D" stroke-width="1.8" fill="none"/></svg></span>${side(r)}</div>`).join('')}`;
  ctx.el.appendChild(host);
  let wrong = countOf(restoring?.state.wrong), hints = countOf(restoring?.state.hints), solved = false;
  const kp = keypad(ctx, String(ans), c => {
    if (+c === ans) {
      solved = true;
      appendRule(host, `정답 · ${one} = ${ans}kg`, scaleSteps(P));
      const r = scoreOf(ctx, wrong, hints);
      doneButton(ctx, ctx.nextLabel || (mini ? '다음 칸으로' : '결과 보기'), () => ctx.done({ ...r, share: `${one} = ?kg` }));
      return true;
    }
    wrong++; ctx.onWrong?.(); return '저울이 기울었어요. 식을 다시 볼까요?';
  }, '무게 확인', () => ({wrong,hints,solved}));
  if (restoring?.state.message == null) kp.say(`${String(ans).length}자리 숫자예요`, 'info');
  // 힌트는 하나뿐이라, 다시 누르면 값을 받지 않고 같은 힌트를 다시 보여 줘요
  ctx.setHint(() => { if (solved || (!hints && !ctx.useHint())) return; hints = 1; kp.say(P.hint, 'info'); }, () => ({
    start:kid(ctx) ? '같은 사과는 하나하나의 무게가 똑같아요.' : '같은 과일은 항상 같은 무게예요. 양쪽에서 같은 무게를 덜어도 저울은 수평이에요.',
    clue:kid(ctx) ? `사과 ${P.eqs[0][0][0][1]}개가 한쪽에 있어요. 한 개의 무게는 표시된 무게보다 작아요.` : `구할 무게는 ${P.q}예요. 답은 ${ans % 2 ? '홀수' : '짝수'}예요.`,
    action:'계산 방법 보기', repeat:!!hints, finished:solved && '이미 풀었어요'
  }));
};

/* 금: 초성 탐정섬 */
const CHOSUNG = window.PZ_DATA?.easy?.chosung || [
  { c: 'ㅅㄱ', a: '사과', cl: ['과일이에요', '빨간색이 많아요', '뉴턴의 머리 위로 떨어졌대요'] },
  { c: 'ㄱㄹ', a: '기린', cl: ['동물원에 살아요', '목이 아주 길어요', '노란 몸에 갈색 무늬'] },
  { c: 'ㅎㄱ', a: '학교', cl: ['아침마다 가는 곳', '선생님과 친구가 있어요', '종이 울리면 쉬는 시간'] },
  { c: 'ㅈㄷㅊ', a: '자동차', cl: ['바퀴가 네 개', '도로를 달려요', '주유소에 들러요'] },
  { c: 'ㅁㅈㄱ', a: '무지개', cl: ['하늘에 떠요', '비가 그친 뒤에 보여요', '일곱 빛깔'] },
  { c: 'ㄴㅁ', a: '나무', cl: ['숲에 많아요', '가을에 잎이 물들어요', '나이테가 있어요'] },
  { c: 'ㅇㅅ', a: '우산', cl: ['비 오는 날 필요해요', '펼치고 접어요', '손잡이가 있어요'] },
  { c: 'ㄷㄹㅈ', a: '도라지', cl: ['산에서 자라는 풀', '보라색 꽃이 피어요', '"심심산천에" 민요에 나와요'] },
  { c: 'ㅍㄷ', a: '판다', cl: ['검은색과 흰색 동물', '대나무를 좋아해요', '중국에서 왔어요'] },
  { c: 'ㅂㅎㄱ', a: '비행기', cl: ['공항에서 타요', '날개가 있어요', '하늘 위 구름을 지나요'] }
];
MOD.chosung = (ctx, mini) => {
  const pool = kid(ctx) ? CHOSUNG : easier(window.PZ_DATA?.chosung || CHOSUNG);
  const P = pick(ctx, pool, x => (x.d || 0) * 1000 + x.a.length);
  ctx.answer = P.a;
  // 단서 2개로 시작하고, 첫 단계에서는 3개를 모두 공짜로 보여 줘요
  let shown = ctx.isRun ? P.cl.length : Math.min(P.cl.length, 2 + ((ctx.t || 0) < 0.25 ? 1 : 0)), wrong = 0, hints = 0;
  const host = document.createElement('div'); host.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  host.innerHTML = `<div class="jua" style="font-size:${P.a.length > 4 ? 40 : 56}px;text-align:center;letter-spacing:8px;color:var(--teal)">${P.c}</div>
    <section class="card list" id="clues"></section><button class="btn line" id="more">단서 더 보기 (−20점)</button>
    <form id="f" class="grid" style="grid-template-columns:2fr 1fr"><label class="note" for="ans" style="grid-column:1/-1;text-align:left">범인 낱말을 입력해요</label><input id="ans" class="field" autocomplete="off" lang="ko"><button class="btn main">확인</button></form>
    <div class="msg info" id="msg" aria-live="polite"></div>`;
  ctx.el.appendChild(host);
  const $ = s => host.querySelector(s), say = (t, c) => { $('#msg').textContent = t; $('#msg').className = 'msg ' + c; };
  const draw = () => { $('#clues').innerHTML = P.cl.slice(0, shown).map((t, i) => `<div><span class="dot" style="background:var(--mintbg);color:var(--teal)">단서${i + 1}</span><span>${esc(t)}</span></div>`).join(''); $('#more').disabled = shown >= P.cl.length; $('#more').style.display = ctx.isRun ? 'none' : ''; };
  $('#more').onclick = () => { if (shown < P.cl.length) { shown++; hints++; draw(); } };
  $('#f').onsubmit = e => {
    e.preventDefault(); const v = $('#ans').value.replace(/\s/g, '');
    if (!v) return say('낱말을 입력해 주세요', 'bad');
    if (v === P.a) { solved = true; host.querySelectorAll('button,input').forEach(b => b.disabled = true); say(`정답! ${P.a}`, 'good'); const r = scoreOf(ctx, wrong, Math.max(0, hints)); doneButton(ctx, ctx.nextLabel || (mini ? '다음 칸으로' : '결과 보기'), () => ctx.done({ ...r, share: `단서 ${shown}개` })); }
    // 지금까지 본 단서로는 이것도 맞는 낱말이면(예: ㄱㅇ, 계절: 가을과 겨울) 오답으로 세지 않아요
    else if (pool.some(x => x.a === v && x.c === P.c && P.cl.slice(0, shown).every((c, i) => c === x.cl[i]))) say('그 낱말도 되지만 범인은 따로 있어요. 단서를 더 봐요', 'info');
    else { wrong++; ctx.onWrong?.(); say('범인이 아니에요. 단서를 다시 봐요', 'bad'); }
  };
  // 첫 글자 힌트는 한 번만 값을 받고, 다시 누르면 그냥 다시 보여 줘요
  let firstShown = false, solved = false;
  const d = trackPuzzle(ctx, () => ({text:$('#ans').value.slice(0,128),shown,wrong,hints,firstShown,solved}));
  shown = Math.min(P.cl.length, Math.max(shown,countOf(d.shown)));
  wrong = countOf(d.wrong); hints = countOf(d.hints); firstShown = !!d.firstShown;
  if (typeof d.text === 'string') $('#ans').value = d.text.slice(0,128);
  if (d.solved && !ctx.isRun && $('#ans').value.replace(/\s/g,'') === P.a) $('#f').requestSubmit();
  ctx.setHint(() => { if (solved || (!firstShown && !ctx.useHint())) return; if (!firstShown) { firstShown = true; hints++; } say(`첫 글자는 "${P.a[0]}"이에요`, 'info'); }, () => ({
    start:'첫 단서에 맞는 낱말을 몇 개 떠올린 뒤 초성을 순서대로 비교해 보세요.',
    clue:`첫 글자에는 받침이 ${(P.a.charCodeAt(0)-44032)%28 ? '있어요' : '없어요'}.`,
    action:'첫 글자 보기', repeat:firstShown, finished:solved && '이미 풀었어요'
  }));
  draw();
};

/* 토: 이모지 번역섬 */
const EMOJI = window.PZ_DATA?.easy?.emoji || [
  { e: '🐋 + 🦐 + 💥', a: '고래 싸움에 새우 등 터진다', o: ['고래가 새우를 잡아먹는다', '바다에는 새우가 많다', '작은 고추가 맵다'] },
  { e: '🐒 + 🌳 + ⬇️', a: '원숭이도 나무에서 떨어진다', o: ['원숭이는 바나나를 좋아한다', '나무를 보고 숲을 못 본다', '오르지 못할 나무는 쳐다보지도 마라'] },
  { e: '☀️🗣️🐦 + 🌙🗣️🐭', a: '낮말은 새가 듣고 밤말은 쥐가 듣는다', o: ['새는 낮에 울고 쥐는 밤에 운다', '말 한마디로 천 냥 빚을 갚는다', '고양이 목에 방울 달기'] },
  { e: '🧈 + 🪰', a: 'BUTTERFLY (나비)', o: ['BUTTERCUP (컵케이크)', 'FIREFLY (반딧불이)', 'DRAGONFLY (잠자리)'] },
  { e: '⭐ + 🐟', a: 'STARFISH (불가사리)', o: ['GOLDFISH (금붕어)', 'SUNFISH (개복치)', 'SHOOTING STAR (별똥별)'] },
  { e: '🌧️ + 🏹', a: 'RAINBOW (무지개)', o: ['RAINCOAT (비옷)', 'ARROW (화살)', 'BOWL (그릇)'] },
  { e: '🔥 + 🪰', a: 'FIREFLY (반딧불이)', o: ['FIREWORK (불꽃놀이)', 'BUTTERFLY (나비)', 'FIREMAN (소방관)'] },
  { e: '🐴 + 👟', a: 'HORSESHOE (말발굽 편자)', o: ['SNEAKER (운동화)', 'HORSERACE (경마)', 'SEAHORSE (해마)'] },
  { e: '🍚 + 🥄 + 🔟', a: '십시일반', o: ['밥이 보약', '금강산도 식후경', '누워서 떡 먹기'] },
  { e: '🐸 + 🥚 + 🤔', a: '개구리 올챙이 적 생각 못 한다', o: ['우물 안 개구리', '개구리가 알을 낳는다', '닭이 먼저냐 달걀이 먼저냐'] }
];
MOD.emoji = (ctx, mini) => {
  const P = pick(ctx, kid(ctx) ? EMOJI : easier(window.PZ_DATA?.emoji || EMOJI), x => (x.d || 0) * 1000 + x.a.length);
  ctx.answer = P.a;
  let opts = shuffle([P.a].concat(kid(ctx) ? P.o.slice(0, 2) : P.o), ctx.rng), off = new Set(), wrong = 0, hints = 0;
  const host = document.createElement('div'); host.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  host.innerHTML = `<section class="card" style="text-align:center;padding:24px 12px"><div style="font-size:44px;line-height:1.3" role="img" aria-label="이모지 문제">${P.e}</div></section>
    <div class="note">무슨 뜻일까요? 하나를 골라요</div><div id="opts" class="grid"></div><div class="msg info" id="msg" aria-live="polite"></div>`;
  ctx.el.appendChild(host);
  const $ = s => host.querySelector(s), say = (t, c) => { $('#msg').textContent = t; $('#msg').className = 'msg ' + c; };
  let solved = false;
  const draw = () => {
    $('#opts').innerHTML = opts.map((o, i) => `<button class="opt ${off.has(o) ? 'no' : ''} ${solved && o === P.a ? 'yes' : ''}" data-i="${i}" ${off.has(o) || solved ? 'disabled' : ''}>${esc(o)}</button>`).join('');
    $('#opts').querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const o = opts[+b.dataset.i];
      if (o === P.a) { solved = true; draw(); say('정답이에요!', 'good'); if (P.x) appendRule(host, '풀이', P.x); const r = scoreOf(ctx, wrong, hints); doneButton(ctx, ctx.nextLabel || (mini ? '다음 칸으로' : '결과 보기'), () => ctx.done({ ...r, share: '이모지 해독' })); }
      else { wrong++; ctx.onWrong?.(); off.add(o); draw(); say('아쉬워요. 다시 골라 봐요', 'bad'); }
    });
  };
  const d = trackPuzzle(ctx, () => ({off:[...off],wrong,hints,solved,choice:solved ? P.a : null}));
  wrong = countOf(d.wrong); hints = countOf(d.hints);
  if (Array.isArray(d.off)) off = new Set(d.off.filter(o => opts.includes(o) && o !== P.a));
  ctx.setHint(() => { const w = opts.find(o => o !== P.a && !off.has(o)); if (solved) return; if (!w) return say('이제 하나만 남았어요', 'info'); if (ctx.useHint()) { off.add(w); hints++; draw(); say('틀린 보기 하나를 지웠어요', 'info'); } }, () => ({
    start:'그림을 왼쪽부터 말로 바꿔 보세요. 어떤 장면이나 표현이 떠오르나요?',
    clue:/^[A-Za-z]/.test(P.a) ? '그림을 영어로 읽어 보세요. 보기의 영어 표현과 소리나 뜻을 비교해 봐요.'
      : P.a.length === 4 ? '네 글자 표현이에요. 앞의 두 글자와 뒤의 두 글자가 각각 어떤 그림과 연결되는지 보세요.'
      : `첫 글자는 “${P.a[0]}”예요. 마지막 그림까지 설명하는 보기를 찾아보세요.`,
    action:'틀린 보기 하나 지우기', finished:solved ? '이미 풀었어요' : !opts.some(o => o !== P.a && !off.has(o)) && '이제 하나만 남았어요'
  }));
  draw();
  if (d.solved && !ctx.isRun && d.choice === P.a) $('#opts').querySelectorAll('[data-i]')[opts.indexOf(P.a)].onclick();
};

/* 월~토: 그날의 섬 3문제 이어 풀기 */
function dailyThree(ctx, idx, day, saved) {
  const res = saved ? saved.res.slice() : [];
  if (ctx.archiveDay && restoring) res.push(...restoring.progress.rounds);
  if (restoring && (res.length >= ROUNDS.length || res.length !== restoring.progress.rounds.length)) throw Error('round changed');
  ctx.stageProgress.rounds = res;
  const run = () => {
    const k = res.length;
    ctx.setHint(null);
    ctx.el.innerHTML = `<section class="card" style="padding:10px 14px"><div class="row" style="justify-content:space-between;font-size:13px"><b class="jua" style="font-size:22px;color:var(--teal2);font-weight:400">${ROUNDS[k].name}</b><span style="color:var(--muted)">${k + 1} / 3</span></div>
      ${ctx.shellDay ? `<div id="shell-progress">${shellMeter(ctx.shellDay,k)}</div>` : `<div class="grid g3" style="gap:6px;margin-top:8px">${ROUNDS.map((x, i) => `<div style="height:10px;border-radius:999px;background:${i < k ? 'var(--mint)' : i === k ? 'var(--orange2)' : 'var(--sand)'}"></div>`).join('')}</div>`}
      <p style="margin:8px 0 0;font-size:13px;color:var(--muted)">${ROUNDS[k].hook}</p></section>
      <div id="round" style="display:flex;flex-direction:column;gap:12px"></div>`;
    const sub = {
      ...ctx, seen: res.map(x => x.made), el: ctx.el.querySelector('#round'), round: k, goal: ROUNDS[k].goal, isle: ISLANDS[idx].id, slot: DAILY_SLOT[k], t: spanT(DAILY_T[DAILY_SLOT[k]], ctx.mode), rng: rngOf(ctx.seed * 13 + k),
      nextLabel: k < 2 ? ROUNDS[k + 1].to : '결과 보기', timeBonus: () => 0,
      done(x) {
        res.push({ score: Math.max(0, x.score), clean: x.clean ?? x.score >= 130, golden: x.golden || 0, made: sub.made });
        if (res.length === ROUNDS.length) return fin();
        if (!ctx.archiveDay) { S.course = { day, i: idx, mode: ctx.mode, res: res.slice(), left: ctx.timeLeft() }; save(); }
        run(); window.scrollTo(0, 0);
      }
    };
    if (ctx.shellDay) sub.onSolved = () => collectShell(day, k);
    MOD[ISLANDS[idx].id](sub);
  };
  const fin = () => {
    const avg = Math.round(res.reduce((n, x) => n + x.score, 0) / res.length), tb = ctx.timeBonus();
    const lines = [[`3문제 평균 (${res.map(x => x.score).join(', ')})`, avg], ['폭풍의 눈 통과', ROUND_BONUS]];
    if (tb) lines.push(['시간 보너스', tb]);
    ctx.done({ score: avg + ROUND_BONUS + tb, lines, marks: res.map(x => x.clean), golden: res.reduce((n, x) => n + x.golden, 0) });
  };
  run();
}

/* 일: 보물 지도섬 (미니 퍼즐 5칸) */
function treasure(ctx) {
  const steps = ['jamo', 'cipher', 'scale', 'chosung', 'emoji'];
  const names = ['자모', '암호', '저울', '초성', '이모지'];
  const marks = restoring?.progress.marks || [];
  if (!Array.isArray(marks) || marks.length >= steps.length || !marks.every(m => typeof m === 'boolean')) throw Error('invalid treasure progress');
  let i = marks.length, total = Math.min(countOf(restoring?.progress.total), i * 130);
  Object.assign(ctx.stageProgress, {marks, total});
  // 보너스 섬의 난이도 난수도 이전 칸 수만큼 진행한다.
  if (ctx.bonus) for (let k = 0; k < i; k++) ctx.rng();
  const stage = ctx.el;
  const run = () => {
    stage.innerHTML = `<section class="card"><div class="row" style="justify-content:space-between;font-size:13px"><b>보물 지도 ${i + 1} / 5칸</b><span style="color:var(--muted)">${names[i]} 칸</span></div>
      ${ctx.shellDay ? `<div id="shell-progress">${shellMeter(ctx.shellDay,i)}</div>` : `<div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:10px">${names.map((n, k) => `<div style="height:10px;border-radius:999px;background:${k < i ? 'var(--mint)' : k === i ? 'var(--orange2)' : 'var(--sand)'}"></div>`).join('')}</div>`}</section>`;
    const lv = ctx.bonus ? Math.floor(ctx.rng()*12) : levelOf(ISLANDS.findIndex(x => x.id === steps[i])), sub = { ...ctx, mini: true, isle: steps[i], level: lv, slot: TREASURE_SLOT, t: ctx.week != null ? spanT(DAILY_T[TREASURE_SLOT], ctx.mode) : tOf(lv, ctx.mode), el: stage, rng: rngOf(ctx.seed * 13 + i), timeBonus: () => 0, done(res) { total += res.score; ctx.stageProgress.total = total; marks.push(res.score >= 130); i++; if (i < steps.length) run(); else fin(); } };
    if (ctx.shellDay) {
      const step = i;
      sub.onSolved = () => collectShell(ctx.shellDay, step);
    }
    MOD[steps[i]](sub, true);
  };
  const fin = () => {
    const avg = Math.round(total / steps.length), tb = ctx.timeBonus();
    const lines = [['5칸 평균 점수', avg]]; if (tb) lines.push(['시간 보너스', tb]);
    ctx.done({ score: avg + tb, lines, marks, treasure: true });
  };
  run();
}

/* 보내기: 휴대폰과 태블릿은 공유 창(카카오톡, 문자 등)을 열고, 컴퓨터는 바로 복사해요.
   컴퓨터의 공유 창에는 카카오톡이 나오지 않아서 열지 않아요. */
const SITE = 'https://puzzlago.com/';
// 아이패드는 자신을 맥으로 알려서 터치 여부로 구분해요
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const canShare = () => !!window.Capacitor?.isNativePlatform?.() || (isPhone() && !!navigator.share);
// 오늘의 도전장에는 날짜, 모드, 선택한 경우 점수만 넣는다.
let invite = null;
function readDailyInvite(search) {
  const params = new URLSearchParams(search);
  if (!params.has('daily') || params.has('duel') || demo || Billing.testOnly) return null;
  const m = /^(\d{4}-\d{2}-\d{2})-([stf])(?:-(\d{1,4}))?$/.exec(params.get('daily'));
  if (params.getAll('daily').length!==1 || !m || Number(m[3])>1000 || ymd(parseDay(m[1]))!==m[1]) return {invalid:true};
  return {day:m[1], mode:DUEL_MODE[m[2]], score:m[3]===undefined ? null : Number(m[3])};
}
const currentInvite = () => invite?.day === today() ? invite : null;
const validShareScore = score => Number.isInteger(score) && score>=0 && score<=1000;
function dailyLink(day,mode,score) {
  const withScore = validShareScore(score);
  return SITE+'?daily='+day+'-'+mode[0]+(withScore ? '-'+score : '');
}
function dailyMessage(day,mode,score) {
  const url = dailyLink(day,mode,score);
  const withScore = validShareScore(score);
  return `퍼즐라고 · ${ISLANDS[weekIdx(day)].name} 도전장\n${modeName(mode)} 모드${withScore ? '에서 '+score+'점을 받았어요. 기록에 도전해 볼래요?' : '에서 오늘의 퍼즐을 같이 풀어 볼래요?'}\n${day} 23:59까지\n${url}`;
}
function inviteButton() {
  return '<button class="btn line invite-send" id="daily-send">오늘의 퍼즐 도전장 보내기</button>';
}
function bindInviteSender(day,mode,score=null) {
  const button=app.querySelector('#daily-send');
  if (!button) return;
  button.onclick=()=>{
    if (day!==today()) return toast('날짜가 바뀌었어요. 홈에서 새 도전장을 보내세요.');
    const panel=document.createElement('dialog');
    panel.id='daily-dialog';
    panel.setAttribute('aria-labelledby','daily-title');
    panel.innerHTML=`<div class="spread"><h2 id="daily-title">친구에게 도전장 보내기</h2><button aria-label="닫기">×</button></div>
      <p>친구도 같은 난이도로 풀어요. 이름과 정답은 보내지 않아요.</p>
      ${score!=null ? '<label><input type="checkbox" checked> 내 점수 포함하기</label>' : ''}
      <textarea readonly aria-label="도전장 내용" rows="6"></textarea>
      <div class="grid g2"><button class="btn main">${canShare()?'공유하기':'도전장 복사'}</button><button class="btn line">링크만 복사</button></div>
      <small role="status">카카오톡 대화방에 붙여 넣을 수 있어요.</small>`;
    const field=panel.querySelector('textarea'), toggle=panel.querySelector('input');
    const update=()=>{field.value=dailyMessage(day,mode,toggle?.checked ? score : null);};
    if (toggle) toggle.onchange=update;
    update();
    panel.querySelector('.spread button').onclick=()=>panel.close();
    panel.onclose=()=>panel.remove();
    panel.querySelector('.line').onclick=async()=>{
      if (day!==today()) {panel.close(); toast('오늘의 도전장이 만료됐어요.'); return;}
      const url=field.value.split('\n').pop();
      try {
        await navigator.clipboard.writeText(url);
        panel.close();
        toast('도전장 링크를 복사했어요.');
      } catch {
        field.focus(); field.setSelectionRange(field.value.length-url.length,field.value.length);
        panel.querySelector('small').textContent='선택한 링크를 직접 복사해 주세요.';
      }
    };
    panel.querySelector('.main').onclick=async()=>{
      if (day!==today()) {panel.close(); toast('오늘의 도전장이 만료됐어요.'); return;}
      if (await sendText(field.value)) panel.close();
      else if (panel.open) {
        field.focus(); field.select();
        panel.querySelector('small').textContent='직접 복사해서 친구에게 보내도 돼요.';
      }
    };
    app.appendChild(panel);
    panel.showModal();
  };
}
function compareInvite(target,score) {
  if (target==null) return '친구와 같은 퍼즐을 끝냈어요!';
  const diff=score-target;
  return `친구 ${target}점 · 나 ${score}점 · ${diff===0?'동점이에요!':diff>0?diff+'점 앞섰어요!':(-diff)+'점 차이예요'}`;
}
function invitationCard() {
  if (!invite) return '';
  const active=currentInvite();
  const close='<button id="invite-close" aria-label="도전장 닫기">×</button>';
  if (!active) return `<section class="card spread invite-card"><b>${invite.invalid?'도전장 주소를 확인해 주세요.':'오늘 날짜의 도전장만 열 수 있어요.'}</b>${close}</section>`;
  const {mode,day,score}=active, practice=invitePractice(active);
  const matching=S.lastDaily?.day===day && S.lastDaily.mode===mode && S.log[day]?.score===S.lastDaily.score;
  return `<section class="card invite-card">
    <div class="spread"><b>친구의 도전장 · ${modeName(mode)} 모드</b>${close}</div>
    <strong>${ISLANDS[weekIdx(day)].name}${score!=null?' · 목표 '+score+'점':''}</strong>
    ${matching && score!=null?`<p>${compareInvite(score,S.log[day].score)}</p>`:''}
    <p>${practice?'기존 기록을 유지하고 별도 연습으로 풀어요. 추가 보상은 없어요.'+(mode==='sprout'?'':' 3단계 힌트는 평소처럼 차감돼요.'):'오늘의 퍼즐로 풀어요. 진행 중이면 이어서 시작해요.'} 오늘 자정까지 열 수 있어요.</p>
    <button class="btn main" id="invite-start">${practice?'친구와 같은 문제 연습하기':'도전 시작하기'}</button>
  </section>`;
}
function bindInvitation() {
  if (!invite) return;
  app.querySelector('#invite-close').onclick=()=>{
    invite=null;
    try { history.replaceState(null,'',location.pathname); } catch {}
    if (!resumePuzzle()) renderHome();
  };
  if (currentInvite()) app.querySelector('#invite-start').onclick=()=>{
    const target=currentInvite();
    if (!target) return renderHome();
    if (S.owner && me?.id!==S.owner) return toast('계정 연결 후 다시 눌러 주세요.');
    if (invitePractice(target)) playInvite(target);
    else if (!resumePuzzle()) startPlay(weekIdx(target.day));
    window.scrollTo(0,0);
  };
}

// 결과 이미지는 기기에서만 만든다. 입력값, 닉네임, 문항은 포함하지 않는다.
function downloadResult(day, island, score, stars, real) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1080;
  const g = canvas.getContext('2d');
  g.fillStyle = '#f6efdf';
  g.fillRect(0,0,1080,1080);
  g.fillStyle = '#105c66';
  g.beginPath();
  if (g.roundRect) g.roundRect(54,54,972,972,56);
  else g.rect(54,54,972,972);
  g.fill();
  const line = (text,y,px,color='#fff') => {
    g.fillStyle = color;
    g.font = `bold ${px}px sans-serif`;
    g.textAlign = 'center';
    g.fillText(text,540,y,860);
  };
  line('퍼즐라고   /   PUZZLAGO',170,46,'#a8efdf');
  line(day+'  ·  '+(real?'오늘의 퍼즐':'연습'),292,40);
  line(island,410,80);
  line('★'.repeat(stars)+'☆'.repeat(3-stars),560,108,'#ffca67');
  line(score+'점',740,146);
  line('함께 풀어 볼까요?',874,48);
  line('puzzlago.com',956,42,'#a8efdf');
  const link = document.createElement('a');
  link.download = 'puzzlago-'+day+'.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
async function sendText(text) {
  const cap = window.Capacitor, native = cap?.isNativePlatform?.() && cap.Plugins?.Share;
  try {
    if (native) { await native.share({ text, dialogTitle: '어디로 보낼까요?' }); return true; }
    if (canShare()) { await navigator.share({ text }); return true; }
  } catch (e) { if (native || e?.name === 'AbortError') return false; } // 보내지 않고 닫은 경우
  try { await navigator.clipboard.writeText(text); toast('복사했어요. 카카오톡 대화방에 붙여 넣어 보내요'); return true; } catch (e) { toast('복사가 막혔어요. 글을 직접 선택해 복사해 주세요'); return false; }
}

/* 출퇴근길 5문제: 평일마다 출근길 한 판, 퇴근길 한 판 (나무·숲 모드)
   - 한 손으로 누르기만 하면 되고, 한 번에 답이 정해져요. 맞히든 틀리든 풀이를 바로 보여 줘요. 시간 제한은 없어요.
   - 문제는 날짜로만 정해서 같은 날에는 모두 같은 문제를 만나요. COMMUTE_START 부터 센 평일 번호가 content/commute.txt 의 줄 번호예요.
   - 주말에는 새 판이 없고, 그 주에 못 푼 판을 풀 수 있어요.
   - 한 문제 풀 때마다 S.commute 에 저장해서 내릴 역에서 닫아도 이어져요. 코인과 별은 주지 않고 도장만 이 기기에 남아요. */
const COMMUTE = window.PZ_DATA?.commute;
const COMMUTE_START = '2026-12-21'; // 월요일
const TRIP = {
  am: { name: '출근길', icon: '☀️', sub: '머리를 깨우는 5문제', plan: ['word', 'oxAm', 'num', 'linkAm', 'logic'] },
  pm: { name: '퇴근길', icon: '🌙', sub: '이야기로 푸는 5문제', plan: ['story', 'oxPm', 'order', 'story', 'linkPm'] }
};
const TRIP_KIND = { word: '말맛', num: '숫자 감각', logic: '추리 한 판', ox: '참일까 거짓일까', link: '넷의 공통점', story: '뒷이야기', order: '순서 맞히기' };
const kindOf = id => id.replace(/(Am|Pm)$/, '');
const tripRes = (day, trip) => S.commute?.[day]?.[trip] || [];
const tripDone = (day, trip) => tripRes(day, trip).length >= 5;
const tripSet = (day, trip) => {
  const wi = weekIdx(day), week = Math.floor((dayNum(day) - dayNum(COMMUTE_START)) / 7), no = week * 5 + wi, days = COMMUTE.word.length, n = (no % days + days) % days;
  let story = 0;
  return TRIP[trip].plan.map((id, k) => {
    const P = COMMUTE[id][id === 'story' ? n * 2 + story++ : n], rng = rngOf(no * 97 + k * 13 + (trip === 'pm' ? 7 : 0));
    return { ...P, kind: kindOf(id), opts: P.o ? shuffle(P.o, rng) : ['O', 'X'] };
  });
};
const workdays = (t = today()) => { const mon = addDays(t, -weekIdx(t)); return [0, 1, 2, 3, 4].map(i => addDays(mon, i)); };
const dayName = d => ISLANDS[weekIdx(d)].day + '요일';
// 지금 권할 판: 평일은 오후 2시 전이면 출근길, 지나면 퇴근길. 주말은 그 주에 못 푼 첫 판
const nextTrip = (t = today()) => {
  if (weekIdx(t) < 5) { const order = new Date().getHours() < 14 ? ['am', 'pm'] : ['pm', 'am'], x = order.find(k => !tripDone(t, k)); return x ? { day: t, trip: x } : null; }
  for (const day of workdays(t)) for (const trip of ['am', 'pm']) if (!tripDone(day, trip)) return { day, trip };
  return null;
};
const commuteCard = () => {
  if (!COMMUTE || S.mode === 'sprout') return '';
  const t = today(), weekend = weekIdx(t) > 4, days = workdays(t), stamps = days.reduce((n, d) => n + tripDone(d, 'am') + tripDone(d, 'pm'), 0), next = nextTrip(t);
  const btn = (day, trip) => {
    const n = tripRes(day, trip).length, done = n >= 5, T = TRIP[trip];
    return `<button class="btn ${next && next.day === day && next.trip === trip ? 'gold' : 'line'}" data-trip="${trip}" data-day="${day}" style="display:block;padding:10px 8px;text-align:center"><span style="display:block;font-size:18px">${T.icon} ${weekend ? dayName(day)[0] + ' ' : ''}${T.name}</span><span style="display:block;font:500 12.5px 'Noto Sans KR';margin-top:2px">${done ? `${tripRes(day, trip).filter(Boolean).length}/5 맞힘` : n ? `${n + 1}번부터 이어 풀기` : T.sub}</span></button>`;
  };
  return `<section class="card" aria-label="출퇴근길 5문제"><div class="row" style="justify-content:space-between;align-items:baseline"><b class="jua" style="font-size:21px;font-weight:400">출퇴근길 5문제</b><span style="font-size:12.5px;color:var(--muted)">이번 주 도장 ${stamps}/10</span></div>
    <p style="margin:2px 0 10px;font-size:13px;color:var(--muted)">${!weekend ? '서너 정거장이면 충분해요. 한 손으로 눌러서 풀어요.' : next ? '이번 주에 놓친 판을 주말에 풀 수 있어요.' : '이번 주 열 판을 모두 풀었어요. 월요일에 새 문제가 와요.'}</p>
    ${weekend ? next ? btn(next.day, next.trip).replace('display:block;padding', 'display:block;width:100%;padding') : '' : `<div class="grid g2">${btn(t, 'am')}${btn(t, 'pm')}</div>`}</section>`;
};
const bindTrips = () => app.querySelectorAll('[data-trip]').forEach(b => b.onclick = () => playTrip(b.dataset.day, b.dataset.trip));
// 한 번에 저장: 두 주가 지난 판은 지워요
const saveTrip = (day, trip, res) => {
  const old = addDays(today(), -14), keep = Object.entries(S.commute || {}).filter(([d]) => d > old);
  S.commute = Object.fromEntries(keep); S.commute[day] = { ...S.commute[day], [trip]: res }; save();
};
const askText = P => P.kind === 'link' ? `${P.q}의 공통점은?` : P.kind === 'order' ? `${P.q} 순서대로 놓아 보세요` : P.kind === 'ox' ? `${P.q}. 참일까, 거짓일까?` : P.q;

function playTrip(day, trip) {
  if (!restoring && view !== 'play' && resumePuzzle(r => r.type === 'trip' && r.day === day && r.trip === trip)) return;
  const set = tripSet(day, trip), k = tripRes(day, trip).length, T = TRIP[trip];
  if (k >= 5) return endTrip(day, trip);
  clearInterval(timer); view = 'play';
  const P = set[k], order = P.kind === 'order', ox = P.kind === 'ox';
  const prior = restoring?.progress;
  let solved = false, seq = order && prior?.k === k ? [...new Set(prior.seq.filter(o => P.opts.includes(o)))] : [];
  beginDraft({type:'trip', day, trip}, () => ({k, seq}));
  app.innerHTML = `
  <div class="top"><button class="iconbtn" id="back" aria-label="홈으로">${ICON.back}</button>
    <div style="text-align:center"><div style="font-size:12px;color:var(--muted)">${dayName(day)} · ${k + 1} / 5</div><div class="jua" style="font-size:20px">${T.icon} ${T.name}</div></div><span style="width:44px"></span></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:12px;padding-bottom:28px">
    <div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:6px" aria-hidden="true">${set.map((_, i) => `<div style="height:8px;border-radius:999px;background:${i < k ? 'var(--mint)' : i === k ? 'var(--orange2)' : 'var(--sand)'}"></div>`).join('')}</div>
    <section class="card"><span class="tag">${TRIP_KIND[P.kind]}</span>
      ${P.kind === 'link' ? `<div class="grid g2" style="margin-top:12px;gap:8px">${P.q.split(', ').map(w => `<div class="jua" style="background:var(--mintbg);border-radius:12px;padding:12px 6px;text-align:center;font-size:19px">${esc(w)}</div>`).join('')}</div><div style="margin-top:10px;font-size:15px">이 넷의 공통점은?</div>`
      : `<div style="margin-top:10px;font-size:18px;font-weight:700;line-height:1.55;word-break:keep-all">${esc(P.q)}</div>${order ? '<div class="note" style="text-align:left;margin-top:4px">차례대로 하나씩 눌러요. 다시 누르면 취소돼요.</div>' : ''}`}</section>
    <div id="opts" class="grid ${ox ? 'g2' : ''}"></div><div id="after" style="display:flex;flex-direction:column;gap:12px" aria-live="polite"></div></div>`;
  const $ = s => app.querySelector(s);
  const settle = (ok, picked) => {
    solved = true;
    saveTrip(day, trip, tripRes(day, trip).concat(ok ? 1 : 0));
    if (tripDone(day, trip)) clearDraft();
    draw(picked);
    const answer = order ? P.o.join(' → ') : ox ? (P.a === 'O' ? '참' : '거짓') : P.o[0];
    $('#after').innerHTML = `<section class="card" style="background:${ok ? 'var(--mintbg)' : '#FFF3DE'}"><b class="jua" style="font-size:20px;font-weight:400;color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '맞혔어요!' : '아쉬워요'}</b>
      ${ok && !ox ? '' : `<div style="font-size:14px;margin-top:4px">정답: <b>${esc(answer)}</b></div>`}<p style="margin:6px 0 0;font-size:15px;line-height:1.6;word-break:keep-all">${esc(P.x)}</p></section>
      <button class="btn main" id="next">${k < 4 ? '다음 문제' : '결과 보기'}</button>
      <button class="btn ghost" id="ask">${canShare() ? '이 문제를 친구나 동료에게 내기' : '이 문제를 복사해서 친구나 동료에게 내기'}</button>`;
    $('#next').onclick = () => { playTrip(day, trip); window.scrollTo(0, 0); };
    $('#ask').onclick = () => sendText(`${askText(P)}\n${ox ? '' : P.opts.map((o, i) => `${i + 1}) ${o}`).join('\n') + '\n'}\n퍼즐라고 ${T.name} 5문제\n${SITE}`);
    $('#next').focus({ preventScroll: true }); $('#after').scrollIntoView({ block: 'nearest' });
  };
  const draw = picked => {
    $('#opts').innerHTML = P.opts.map((o, i) => {
      const right = solved && !order && (ox ? o === P.a : o === P.o[0]), at = seq.indexOf(o);
      const cls = right ? 'yes' : solved && !order ? (o === picked ? 'miss' : 'dim') : '';
      return `<button class="opt ${cls}" data-i="${i}" ${solved ? 'disabled' : ''} ${order ? `aria-pressed="${at >= 0}"` : ''} style="${ox ? 'text-align:center;min-height:84px' : ''}">${order ? `<span class="no ${at >= 0 ? 'on' : ''}">${at >= 0 ? at + 1 : ''}</span>` : ''}${ox ? `<span class="jua" style="display:block;font-size:32px;line-height:1.1">${o}</span>${o === 'O' ? '참' : '거짓'}` : esc(o)}</button>`;
    }).join('') + (order && !solved ? `<button class="btn main" id="check" ${seq.length < 4 ? 'disabled' : ''}>이 순서로 확인</button>` : '');
    $('#opts').querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const o = P.opts[+b.dataset.i];
      if (!order) return settle(ox ? o === P.a : o === P.o[0], o);
      seq = seq.includes(o) ? seq.filter(x => x !== o) : seq.concat(o); draw();
      $(`#opts [data-i="${b.dataset.i}"]`).focus({ preventScroll: true });
    });
    if ($('#check')) $('#check').onclick = () => settle(seq.every((x, i) => x === P.o[i]));
  };
  $('#back').onclick = () => go('home');
  draw();
}

function endTrip(day, trip) {
  view = 'result';
  const res = tripRes(day, trip), set = tripSet(day, trip), T = TRIP[trip], ok = res.filter(Boolean).length, d = parseDay(day);
  const text = `퍼즐라고 ${d.getMonth() + 1}월 ${d.getDate()}일 ${T.name} 5문제\n${res.map(x => x ? '🟩' : '🟧').join('')} ${ok}/5\n${SITE}`;
  const next = nextTrip(), t = today(), island = !S.log[t];
  app.innerHTML = `
  <div class="pad" style="text-align:center;padding-top:32px"><div class="eyebrow">${dayName(day)} ${T.name}</div>
    <h1 style="margin:4px 0 0;font-size:32px">${ok === 5 ? '모두 맞혔어요!' : ok >= 3 ? '좋은 감각이에요!' : '새로 안 게 많은 날이에요'}</h1>
    <div class="jua" style="font-size:56px;line-height:1.2;color:var(--teal2)">${ok}<span style="font-size:24px"> / 5</span></div>
    <div style="font-size:26px;letter-spacing:4px" role="img" aria-label="5문제 중 ${ok}문제 맞힘">${res.map(x => x ? '🟩' : '🟧').join('')}</div></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:12px;margin-top:16px;padding-bottom:28px">
    <section class="card" style="padding:6px 16px"><b style="display:block;padding:8px 0 4px">오늘의 이야깃거리</b>${set.map((P, i) => `<details style="border-top:1px solid var(--sand);padding:10px 0"><summary style="cursor:pointer;font-size:14px;line-height:1.5;word-break:keep-all">${res[i] ? '🟩' : '🟧'} ${esc(askText(P))}</summary><p style="margin:6px 0 0;font-size:14px;line-height:1.6"><b>${esc(P.kind === 'order' ? P.o.join(' → ') : P.kind === 'ox' ? (P.a === 'O' ? '참' : '거짓') : P.o[0])}</b><br>${esc(P.x)}</p></details>`).join('')}</section>
    ${next && next.day !== t ? `<button class="btn gold" data-trip="${next.trip}" data-day="${next.day}">${dayName(next.day)} ${TRIP[next.trip].name}도 풀기</button>` : ''}
    ${island ? `<button class="btn ${next && next.day !== t ? 'line' : 'gold'}" id="island">오늘은 ${ISLANDS[weekIdx(t)].name}, 풀러 가기</button>` : ''}
    <div class="grid g2"><button class="btn main" id="tripShare">${canShare() ? '결과 보내기' : '결과 복사하기'}</button><button class="btn line" data-go="home">홈으로</button></div>
    ${feedbackButton()}
    ${next && next.day === t && trip === 'am' ? '<p class="note" style="margin:0">퇴근길 5문제도 기다리고 있어요. 이따 만나요.</p>' : ''}</div>`;
  bindNav(); bindTrips();
  if (island) app.querySelector('#island').onclick = () => startPlay(weekIdx(today()));
  app.querySelector('#tripShare').onclick = () => sendText(text);
  window.scrollTo(0, 0);
}

/* 이어달리기: 다섯 섬의 문제를 섞어 하트 3개가 다 떨어질 때까지 풀어요
   - 문제 순서는 번호(seed)와 모드로만 정해져서, 도전장 링크를 받은 친구도 똑같은 문제를 만나요.
   - 틀리거나 시간이 다 되면 하트가 1개 줄어요. 새싹 모드는 시간 제한이 없어요.
   - 힌트는 한 판에 2번 무료이고 코인을 쓰지 않아요. 코인과 별도 주지 않아서 하루 보상과 섞이지 않아요.
   - 하던 판은 S.run, 최고 기록은 S.runBest 에 이 기기에만 저장해요. */
const RUN = { isles: ['jamo', 'cipher', 'scale', 'chosung', 'emoji'], hearts: 3, hints: 2, ramp: 15 };
const RUN_LIMIT = { sprout: () => 0, tree: n => Math.max(60, 120 - 4 * n), forest: n => Math.max(45, 90 - 3 * n) };
const modeName = id => MODES.find(m => m.id === id).name;
const runBest = mode => S.runBest?.[mode] || 0;
const heartsHtml = n => `<span role="img" aria-label="하트 ${n}개 남음" style="font-size:20px;letter-spacing:2px;color:var(--bad)">${'♥'.repeat(n)}<span style="color:var(--sand)">${'♥'.repeat(RUN.hearts - n)}</span></span>`;
const newRun = (mode, d) => ({ seed: d ? d.seed : 1 + Math.floor(Math.random() * 999999), mode, target: d ? d.score : 0, duel: !!d, n: 0, ok: 0, hearts: RUN.hearts, hints: RUN.hints, last: '', seen: [] });

/* 첫 주 겨루기 선물: 첫 퍼즐을 끝낸 날부터 7일 안에 친구와 겨루면 방파제 1개를 한 번 줘요.
   - 도전장을 보냈거나, 받은 도전장을 끝까지 풀었을 때예요. 친구가 실제로 풀었는지는 앱이 알 수 없어요.
   - 계정 기록은 서버(pz_duel_shield, 0003 파일)가 같은 규칙으로 줘요. */
const DUEL_DAYS = 7;
const duelGift = () => {
  const first = Object.keys(S.log || {}).sort()[0];
  return !S.claimed.duel && S.shields < 2 && (!first || today() < addDays(first, DUEL_DAYS));
};
async function giveDuelShield() {
  if (!duelGift()) return false;
  if (me) {
    try { const owner = me; const st = await rpc(owner,'pz_duel_shield', { p_mark: false }); applyServer(st, owner); if (st.duel !== 'ok') return false; }
    catch (e) { toast('지금은 방파제를 받지 못했어요. 잠시 뒤 다시 겨뤄 주세요'); return false; }
  } else { S.shields++; S.claimed = { ...S.claimed, duel: true }; save(); }
  toast('친구와 겨뤄서 방파제 1개를 받았어요. 하루 쉬어도 연속 기록이 이어져요');
  return true;
}

// 도전장 링크: puzzlago.com/?duel=문제번호-모드-기록. 이름 같은 개인 정보는 넣지 않아요
const DUEL_MODE = { s: 'sprout', t: 'tree', f: 'forest' };
const duelLink = (run, score) => `${SITE}?duel=${run.seed.toString(36)}-${run.mode[0]}-${score}`;
function readDuel() {
  const m = /^([0-9a-z]{1,4})-([stf])-(\d{1,4})$/.exec(new URLSearchParams(location.search).get('duel') || '');
  if (!new URLSearchParams(location.search).has('duel')) return null;
  try { history.replaceState(null, '', location.pathname); } catch (e) { }
  return m ? { seed: parseInt(m[1], 36), mode: DUEL_MODE[m[2]], score: +m[3] } : null;
}

const runCard = (eyebrow = '') => {
  const best = runBest(S.mode), on = S.run;
  return `<button class="plus-banner" data-go="run" style="background:var(--mintbg)"><span class="crown" style="background:var(--mint);font-size:22px;color:var(--bad)" aria-hidden="true">♥</span><span style="flex:1">${eyebrow ? `<span style="display:block;font-size:12px;color:var(--muted)">${eyebrow}</span>` : ''}<b style="font-size:16px">${on ? `이어달리기 계속하기 (${on.ok}문제 성공)` : '이어달리기'}</b><span style="display:block;font-size:12.5px;color:var(--muted);margin-top:2px">${best ? `내 최고 기록 ${best}문제` : '하트 3개로 몇 문제까지 갈 수 있을까요?'}${duelGift() ? '<br><b style="color:var(--teal)">첫 주 선물: 친구와 겨루면 방파제 1개</b>' : ''}</span></span><span aria-hidden="true" style="font-size:22px;font-weight:700">›</span></button>`;
};

function renderRunIntro() {
  view = 'run';
  const d = duel, mode = d ? d.mode : S.mode, on = !d && S.run, best = runBest(mode);
  app.innerHTML = `<div class="top"><button class="iconbtn" data-go="home" aria-label="홈으로">${ICON.back}</button><h1 style="margin:0;font-size:24px">${d ? '도전장이 왔어요' : '이어달리기'}</h1><span style="width:44px"></span></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:14px;padding-bottom:28px">
    <section class="hero"><div style="font-size:13px;opacity:.9">${d ? '친구의 기록' : `${modeName(mode)} 모드 최고 기록`}</div><div class="jua" style="font-size:44px;line-height:1.2">${d ? d.score : best}문제</div>
      <p style="margin:6px 0 0;font-size:14px">${d ? `친구가 푼 것과 똑같은 문제가 같은 순서로 나와요. ${modeName(mode)} 모드예요.` : '다섯 섬의 문제가 섞여 나오고, 풀수록 어려워져요.'}</p></section>
    <section class="card list" style="padding:2px 16px">
      <div>${heartsHtml(3)}<span style="font-size:14px">틀리면 하트가 하나 줄고, 다 떨어지면 끝나요</span></div>
      <div><b style="width:66px">시간</b><span style="font-size:14px">${mode === 'sprout' ? '제한이 없어요. 천천히 풀어요' : `한 문제에 ${RUN_LIMIT[mode](0)}초로 시작해 조금씩 짧아져요`}</span></div>
      <div><b style="width:66px">힌트</b><span style="font-size:14px">한 판에 ${RUN.hints}번 무료. 코인은 쓰지 않아요</span></div></section>
    ${duelGift() ? `<section class="card" style="background:var(--mintbg);font-size:14px"><b>첫 주 선물</b><br>${d ? '이 도전을 끝까지 풀면' : '한 판을 끝내고 친구에게 도전장을 보내면'} 방파제 1개를 받아요. 하루 쉬어도 연속 기록을 지켜 줘요.</section>` : ''}
    <button class="btn gold" id="runGo">${on ? `이어서 하기 (${on.ok}문제 성공)` : d ? '같은 문제로 도전하기' : '시작하기'}</button>
    ${on ? '<button class="btn line" id="runNew">새로 시작하기</button>' : ''}
    ${d && S.run ? '<p class="note" style="margin:0">도전을 시작하면 하던 이어달리기는 끝나요.</p>' : ''}
    <p class="note" style="margin:0">이어달리기 기록은 이 기기에 남아요. 별과 코인은 오늘의 섬에서 받아요.</p></div>`;
  bindNav();
  const start = run => {
    if (on && run === on && resumePuzzle(r => r.type === 'run' && r.seed === run.seed)) return;
    S.run = run; duel = null; save(); playRun();
  };
  app.querySelector('#runGo').onclick = () => start(on || newRun(mode, d));
  if (on) app.querySelector('#runNew').onclick = () => start(newRun(mode));
}

function playRun() {
  clearInterval(timer);
  view = 'play';
  const run = S.run, rng = rngOf(run.seed * 1009 + run.n);
  const choices = RUN.isles.filter(x => x !== run.last), id = choices[Math.floor(rng() * choices.length)], isl = ISLANDS.find(x => x.id === id);
  const limit = RUN_LIMIT[run.mode](run.n);
  let left = restoring?.progress.n === run.n ? Math.min(limit, countOf(restoring.progress.left)) : limit, over = false;
  beginDraft({type:'run', seed:run.seed}, () => ({n:run.n, left}));
  if (restoring && restoring.progress.n !== run.n) restoring.state = {};
  app.innerHTML = `
  <div class="top"><button class="iconbtn" id="back" aria-label="그만두고 홈으로">${ICON.back}</button>
    <div style="text-align:center"><div style="font-size:12px;color:var(--muted)">이어달리기 · ${modeName(run.mode)} 모드</div><div class="jua" style="font-size:20px">${isl.name}</div></div>
    <button id="hint" class="pill" style="min-height:44px;background:var(--orange);border-radius:12px">${ICON.bulb}<span id="hintLbl"></span></button></div>
  <div class="pad" style="margin-bottom:12px"><section class="card row" style="padding:8px 14px;justify-content:space-between;align-items:center"><span id="hearts"></span><b id="okCnt" style="font-size:14px"></b><span id="clock" style="font-size:14px;font-weight:700;min-width:44px;text-align:right"></span></section></div>
  <div id="stage" class="pad" style="display:flex;flex-direction:column;gap:12px;padding-bottom:28px"></div>`;
  const $ = q => app.querySelector(q);
  const draw = () => {
    $('#hearts').innerHTML = heartsHtml(run.hearts);
    $('#okCnt').textContent = `${run.ok}문제 성공${run.target ? ` / 친구 ${run.target}` : ''}`;
    $('#hintLbl').textContent = `힌트 ${run.hints}번`;
    $('#clock').textContent = limit ? `${left}초` : '';
    $('#clock').style.color = limit && left <= 10 ? 'var(--bad)' : '';
  };
  // 이 문제를 지나가요(맞혔거나 시간이 끝났을 때). 다음 문제는 항상 같은 순서로 나와요
  const pass = () => {
    run.n++; run.last = id; run.seen.push(ctx.made); save();
    if (playing) {
      playing.state = () => ({});
      left = RUN_LIMIT[run.mode](run.n);
      checkpoint();
    }
  };
  const lose = () => { run.hearts--; save(); if (run.hearts <= 0) { over = true; clearInterval(timer); endRun(ctx.answer); return true; } draw(); return false; };
  let hintFn = null;
  const ctx = {
    mode: run.mode, rng, level: 0, t: spanT(run.n / RUN.ramp, run.mode), mini: true, isRun: true, round: Math.min(4, Math.floor(run.n / 6)), seen: run.seen, el: $('#stage'), nextLabel: '다음 문제',
    useHint() { if (run.hints > 0) { run.hints--; save(); draw(); return true; } toast('이번 판의 힌트를 다 썼어요'); return false; },
    timeBonus: () => 0, setHint: f => { hintFn = f; },
    onWrong() { if (!over) lose(); },
    onSolved() { over = true; clearInterval(timer); run.ok++; pass(); draw(); },
    done() { playRun(); }
  };
  $('#back').onclick = () => go('home');
  $('#hint').onclick = () => { if (hintFn && !over) hintFn(); };
  MOD[id](ctx, true);
  draw();
  if (limit) timer = setInterval(() => {
    if (document.hidden || over) return;
    left--; draw(); if (left > 0) checkpoint();
    if (left > 0) return;
    const ans = ctx.answer;
    if (lose()) return;
    over = true; pass(); toast(`시간이 다 됐어요. 정답은 ${ans}`); playRun();
  }, 1000);
  window.scrollTo(0, 0);
}

function endRun(answer) {
  clearDraft();
  view = 'result';
  const run = S.run, old = runBest(run.mode), record = run.ok > old;
  if (record) S.runBest = { ...S.runBest, [run.mode]: run.ok };
  delete S.run; save();
  const vs = run.target ? (run.ok > run.target ? '친구를 이겼어요!' : run.ok === run.target ? '친구와 비겼어요!' : `친구까지 ${run.target - run.ok}문제 남았어요`) : '';
  const text = `퍼즐라고 이어달리기에서 ${run.ok}문제 성공! (${modeName(run.mode)} 모드)\n같은 문제로 나를 이겨 볼래?\n${duelLink(run, run.ok)}`;
  app.innerHTML = `<div class="pad" style="text-align:center;padding-top:32px"><div class="eyebrow">이어달리기 끝 · ${modeName(run.mode)} 모드</div>
    <h1 style="margin:4px 0 0;font-size:30px">${vs || (record ? '새 최고 기록이에요!' : run.ok ? '잘 달렸어요!' : '다시 달려 볼까요?')}</h1>
    <div class="jua" style="font-size:72px;line-height:1.2;color:var(--teal2)">${run.ok}<span style="font-size:26px">문제</span></div>
    <div style="font-size:14px;color:var(--muted)">${run.target ? `친구 ${run.target}문제 · ` : ''}내 최고 기록 ${Math.max(old, run.ok)}문제${record && vs ? ' (새 기록!)' : ''}</div></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:12px;margin-top:16px;padding-bottom:28px">
    <section class="card" style="font-size:14px">마지막 문제 정답: <b>${esc(answer)}</b></section>
    <button class="btn gold" id="duelSend">${canShare() ? '친구에게 도전장 보내기' : '친구에게 보낼 도전장 복사'}</button>
    <p class="note" style="margin:-4px 0 0">링크를 받은 친구는 똑같은 문제에 도전해요.<span id="giftNote">${duelGift() && !run.duel ? ' 첫 주에는 보내면 방파제 1개를 받아요.' : ''}</span></p>
    <div class="grid g2"><button class="btn main" id="again">다시 달리기</button><button class="btn line" data-go="home">홈으로</button></div>
    ${S.log[today()] ? '' : '<p class="note" style="margin:0">오늘의 섬이 아직 남아 있어요. 별과 코인은 홈에서 받아요.</p>'}</div>`;
  bindNav();
  const clearNote = () => { const n = app.querySelector('#giftNote'); if (n) n.textContent = ''; };
  app.querySelector('#duelSend').onclick = async () => { if (await sendText(text) && await giveDuelShield()) clearNote(); };
  if (run.duel) giveDuelShield();
  app.querySelector('#again').onclick = () => { S.run = newRun(run.mode); save(); playRun(); };
  window.scrollTo(0, 0);
}

/* 결과와 보상 지급 */
// day: 퍼즐을 시작한 날. 자정을 넘겨 끝내도 그날 섬의 기록으로 남아요
function finish(idx, real, res, day = today(), mode = S.mode) {
  if (real && S.log[day]) return go('home');
  view = 'result';
  const stars = starsOf(res.score, mode), t = day, isl = ISLANDS[idx];
  const before = Island.progress(S);
  S.lv = (S.lv || fresh().lv).slice(); S.lv[idx] = levelOf(idx) + 1; S.golden += res.golden || 0; if (real) delete S.course; else save();
  let coins = 0, notes = [];
  if (real) {
    coins = 10 + stars * 5;
    const y = addDays(t, -1), y2 = addDays(t, -2);
    if (S.lastDone === y) S.streak++;
    else if (S.lastDone === y2 && S.shields > 0) { S.shields--; S.streak++; notes.push('방파제 1개로 연속 기록을 지켰어요'); }
    else S.streak = 1;
    S.lastDone = t; S.best = Math.max(S.best, S.streak);
    S.stars += stars; S.isle[idx] += stars; S.plays++;
    S.lastDaily={day:t,mode,score:res.score};
    if (Array.isArray(res.marks)) S.lastDaily.marks=res.marks.slice(0,5);
    S.log[t] = { i: idx, stars, score: res.score };
    awardWeekly(t);
    keepStamp(idx,3);
    if (S.shells) delete S.shells[t];
    adaptDaily(t, mode, res.marks);
    for (const [d, c, extra] of [[3, 30], [7, 100, 'shield'], [30, 0, 'title'], [100, 0, 'frame']]) {
      if (S.streak >= d && !S.claimed[d]) { S.claimed[d] = true; coins += c; if (extra === 'shield') S.shields = Math.min(2, S.shields + 1); notes.push(`${d}일 연속 달성! ${c ? `코인 ${c}` : ''}${extra === 'shield' ? ' + 방파제' : extra === 'title' ? '칭호 퍼즐 탐험가' : extra === 'frame' ? '홈 화면 금색 테두리' : ''}`); }
    }
    if (res.treasure) { coins += 50; notes.push('보물 상자를 열었어요! 코인 50'); }
    if (weekDays(t) === WEEK_GOAL) { coins += WEEK_COINS; notes.push(`이번 주 ${WEEK_GOAL}일을 채웠어요! 코인 ${WEEK_COINS}`); }
    S.coins += coins;
    if (me || S.account) {
      // 재접속 시 서버가 이미 맞춤 모드여도 보상 처리 후 기본 모드를 복원한다.
      if (mode !== S.mode) S.modeDirty = true;
      const job = { record:S.log[t], mode, p_day: t, p_island: idx, p_score: Math.min(1000, Math.max(0, Math.round(res.score))), p_treasure: !!res.treasure, p_golden: res.golden || 0 };
      S.pending = (S.pending || []).filter(j => j.p_day !== t).concat([job]);
    }
    save();
    if (me) flushPending();
  }
  // 🟩 한 번에 맞힘, 🟨 힌트나 오답이 있었지만 맞힘. 정답은 담지 않아요
  const shareText = () => `퍼즐라고 ${isl.name}(${modeName(mode)} 모드) ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}\n${res.marks ? res.marks.map(x => x ? '🟩' : '🟨').join('') + ' ' : ''}${res.score}점${liveStreak() > 1 ? ` · 연속 ${liveStreak()}일` : ''}\n${real && t===today() ? t+' 23:59까지 도전하기\n'+dailyLink(t,mode,res.score) : SITE}`;
  const share = shareText();
  const after = Island.progress(S);
  const nextDay = addDays(t,1);
  const nextIsland = ISLANDS[weekIdx(nextDay)];
  app.innerHTML = `
  <div class="pad result-heading"><div class="eyebrow">${isl.day}요일 ${isl.name} ${!real ? '연습 완료' : idx < 6 ? '폭풍의 눈 통과' : '완료'}</div>
    <h1 style="margin:4px 0 0;font-size:32px">${stars === 3 ? '훌륭해요!' : stars === 2 ? '잘했어요!' : '끝까지 해냈어요!'}</h1>
    <div class="row" style="justify-content:center;margin-top:12px" role="img" aria-label="별 3개 중 ${stars}개">${[0, 1, 2].map(k => ICON.star(k === 1 ? 64 : 52, k < stars)).join('')}</div>
    <div class="jua" style="font-size:56px;line-height:1.1;color:var(--teal2)">${res.score}<span style="font-size:24px">점</span></div></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:12px;margin-top:16px">
    ${real ? `<button class="card result-growth" data-go="island">
      ${islandScene(after.level)}
      <span>${before.name!==after.name ? esc(before.name)+' → '+esc(after.name) : esc(after.name)}<br>
      <b>누적 ${before.days}일 → ${after.days}일</b> · +${coins}코인</span> ›</button>
      <div class="next-island">${emblem(weekIdx(nextDay),34)}<span><b>${nextDay===today()?'오늘':'내일'}은 ${nextIsland.name}</b><br>${nextIsland.title}</span></div>` : ''}
    <div class="grid g2 result-actions"><button class="btn main" id="share">${canShare() ? '결과 보내기' : '결과 복사하기'}</button><button class="btn line" data-go="home">홈으로</button></div>
    ${real && t===today() ? `${currentInvite()?.mode===mode ? `<section class="card invite-card"><b>${compareInvite(invite.score,res.score)}</b></section>` : ''}${inviteButton()}` : ''}
    ${webInstallLink()}
    <details class="result-details"><summary>${real?'미션과 보상':'연습 점수'} 자세히 보기</summary><div class="stack">
    ${real ? missionCard(t) + weeklyCard(t,true) + shellCollection(t) : ''}
    ${real && S.adaptive ? `<section class="card"><b>맞춤 난이도</b><p class="note" style="margin:6px 0 0">${esc(adaptiveNote())}</p></section>` : ''}
    <section class="card list" style="padding:2px 16px">${res.lines.map(([l, v]) => `<div style="justify-content:space-between;font-size:14px;padding:9px 0"><span>${esc(l)}</span><b>${v > 0 ? '+' : ''}${v}점</b></div>`).join('')}</section>
    ${real ? `<section class="grid g2"><div class="hero" style="border-radius:16px;padding:14px"><div style="font-size:12px">받은 코인</div><div class="jua" style="font-size:28px">+${coins}</div><div style="font-size:11.5px">완료 10 + 별 ${stars}개 ${stars * 5}</div></div>
      <div class="card" style="border:2px solid var(--orange2)"><div style="font-size:12px;color:var(--muted)">연속 출석</div><div class="jua" style="font-size:28px">${ICON.flame} ${S.streak}일</div><div style="font-size:11.5px;color:var(--muted)">${t === today() ? '내일' : '오늘 퍼즐도'} ${t === today() ? '오면' : '풀면'} ${S.streak + 1}일</div></div></section>`
      : `<section class="card note" style="text-align:left">연습 기록이라 보상은 없어요. 오늘의 섬을 처음 끝내면 별과 코인을 받아요.</section>`}
    ${real ? islandCard(true) : ''}
    ${notes.map(n => `<section class="card" style="background:var(--mintbg);font-weight:700;font-size:14px">${esc(n)}</section>`).join('')}
    <section class="card"><div style="font-size:12px;color:var(--muted)">${real ? '친구도 오늘 같은 문제를 풀어요. 결과를 보내 겨뤄 보세요 (정답은 숨겨져요)' : '친구에게 보낼 결과 (정답은 숨겨져요)'}</div><pre style="margin:6px 0 0;font:500 15px/1.5 'Noto Sans KR';white-space:pre-wrap">${esc(share)}</pre></section>
    ${window.Capacitor?.isNativePlatform?.()?'':'<button class="btn line" id="resultImage">정답 없는 결과 이미지 저장</button>'}
    </div></details>
    ${feedbackButton()}
    <details class="result-details"><summary>더 풀고 싶다면</summary>${runCard('이어서 도전')}</details>
    ${real ? saveCard('오늘 기록, 잃어버리지 않게 저장할까요?') : ''}
    <button class="btn line" data-go="rewards">보상함 보기</button>
    ${plusBanner('놓친 섬도 다시 풀고 싶다면', '퍼즐라고 플러스로 지난 섬 다시 풀기')}<div style="height:16px"></div></div>`;
  bindLogin();
  app.querySelector('#share').onclick = () => sendText(shareText());
  const imageButton = app.querySelector('#resultImage');
  if (imageButton) imageButton.onclick = () => downloadResult(t,isl.name,res.score,stars,real);
  if (real && t===today()) bindInviteSender(t,mode,res.score);
  bindNav();
  window.scrollTo(0, 0);
}

/* 보상함 */

function renderRewards() {
  const tabs = [['streak', '연속 출석'], ['badge', '배지'], ['shop', '상점']];
  const miles = [[3, '코인 30'], [7, '코인 100 + 방파제'], [30, '칭호 퍼즐 탐험가'], [100, '홈 화면 금색 테두리']];
  const badges = ISLANDS.map((x, i) => [x.short === '보물' ? '보물 사냥꾼' : `${x.short} 장인`, `${x.name} 별`, S.isle[i], 30])
    .concat([['황금 손', '황금 단어', S.golden, 10], ['첫 걸음', '퍼즐 완료', S.plays, 1], ['이어달리기 선수', '한 번에', Math.max(0, ...Object.values(S.runBest || {})), 10]]);
  const shop = [['hint', '힌트 1개', '막힐 때 쓰는 힌트', 30, '#F2A23A'], ['shield', '방파제', `하루 쉬어도 연속 기록 유지 (보유 ${S.shields}/2)`, 80, '#3DBFA0']];
  let body = '';
  if (tab === 'streak') body = `<section class="hero" style="border-radius:20px"><div class="row" style="align-items:center;gap:10px">${ICON.flame.replace(/16/g, '36')}<div><div class="jua" style="font-size:26px">${liveStreak() ? `${liveStreak()}일 연속 도전 중` : '오늘 풀면 1일부터 시작'}</div><div style="font-size:13px">방파제 ${S.shields}개 · 최고 기록 ${S.best}일</div></div></div></section>
    <section class="card list" style="padding:2px 16px">${miles.map(([d, p]) => { const got = S.claimed[d]; return `<div><span class="dot" style="${got ? 'background:var(--mint)' : 'background:#fff;border:3px solid var(--orange2)'}">${got ? '완료' : `${Math.max(0, d - liveStreak())}일`}</span><div style="flex:1"><b>${d}일</b><div style="font-size:13px;color:var(--muted)">${p}</div></div><small style="font-weight:700;color:${got ? 'var(--good)' : 'var(--gold)'}">${got ? '받음' : `${Math.max(0, d - liveStreak())}일 남음`}</small></div>`; }).join('')}</section>`;
  if (tab === 'badge') body = `<div class="grid g3">${badges.map(([n, how, v, goal]) => { const on = v >= goal; return `<div class="badge ${on ? '' : 'off'}"><svg width="48" height="48" viewBox="0 0 44 44" aria-hidden="true"><polygon points="22,2 39,12 39,32 22,42 5,32 5,12" fill="${on ? '#F2A23A' : '#F3E4C6'}" stroke="#1D2B2E" stroke-width="2"/></svg><div>${esc(n)}</div><small>${how} ${Math.min(v, goal)}/${goal}</small></div>`; }).join('')}</div>`;
  if (tab === 'shop') body = `<div style="display:flex;flex-direction:column;gap:10px">${shop.map(([id, n, d, p, c]) => `<div class="card row" style="align-items:center;gap:12px"><span style="width:44px;height:44px;border-radius:12px;background:${c};flex:none"></span><div style="flex:1"><b>${n}</b><div style="font-size:12px;color:var(--muted)">${d}</div></div><button class="btn main" data-buy="${id}" data-p="${p}" style="min-height:44px;font-size:13px" ${(id === 'shield' && S.shields >= 2) || S.coins < p ? 'disabled' : ''}>코인 ${p}</button></div>`).join('')}
    ${Ads.canShow() ? `<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px"><button class="btn line" data-ad="hint" style="min-height:44px;font-size:13px">광고 보고 힌트 1개</button><button class="btn line" data-ad="shield" style="min-height:44px;font-size:13px" ${S.shields >= 2 ? 'disabled' : ''}>광고 보고 방파제</button></div>` : ''}
    <p class="note">코인은 퍼즐로만 모을 수 있어요. 결제로 점수나 순위를 살 수 없어요.</p>
    <p class="note">${S.age?.band === 'child' ? '어린이 보호 모드: 광고가 나오지 않아요.' : isPlus() ? '플러스 이용 중에는 광고가 나오지 않아요.' : '광고는 직접 누를 때만 나와요.'}</p></div>`;
  app.innerHTML = `<div class="top"><div><h1 style="margin:0;font-size:28px">보상함</h1></div><div class="row"><span class="pill">별 ${S.stars}</span><span class="pill">${ICON.coin}${S.coins}</span></div></div>
    <div class="pad" style="display:flex;flex-direction:column;gap:14px"><div class="seg" role="tablist">${tabs.map(([id, l]) => `<button role="tab" aria-selected="${tab === id}" data-tab="${id}">${l}</button>`).join('')}</div>${tab === 'shop' ? '' : weeklyCard() + shellCollection()}${body}
    ${helpLinks()}</div>
    ${tabsNav('rewards')}`;
  bindNav();
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; renderRewards(); });
  app.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const p = +b.dataset.p, id = b.dataset.buy; if (S.coins < p) return;
    S.coins -= p; if (id === 'hint') S.hints++; if (id === 'shield') S.shields++;
    save(); sync('pz_buy', { p_item: id }); toast(id === 'hint' ? `힌트를 샀어요. 보유 ${S.hints}개` : '방파제를 샀어요'); renderRewards();
  });
  app.querySelectorAll('[data-ad]').forEach(b => b.onclick = () => {
    const kind = b.dataset.ad;
    Ads.showRewarded(kind, () => { if (kind === 'hint') S.hints++; else if (S.shields < 2) S.shields++; save(); toast(kind === 'hint' ? '힌트 1개를 받았어요' : '방파제를 받았어요'); renderRewards(); });
  });

}

/* 내 계정: 손님이면 저장 안내, 로그인했으면 닉네임·로그아웃·계정 삭제 */

function renderAccount() {
  view = 'account';
  const pname = { kakao: '카카오', google: '구글', apple: 'Apple' }[me?.provider] || '';
  let body;
  if (me) body = `
    <section class="card" style="display:flex;flex-direction:column;gap:8px">
      <div style="font-size:13px;color:var(--muted)">${pname ? `${pname} 계정으로 저장 중` : '계정으로 저장 중'}</div>
      <label for="nick" style="font-weight:700">랭킹에 보이는 이름</label>
      <input id="nick" class="field" maxlength="12" value="${esc(me.nickname || '')}" autocomplete="nickname" style="font-size:20px">
      <button class="btn main" id="nickOk">이름 바꾸기</button>
      <p class="note" style="margin:0">실명 대신 별명을 써 주세요. 1~12글자.</p></section>
    <section class="card list" style="padding:2px 16px">
      <div style="justify-content:space-between"><span>연속 출석</span><b>${liveStreak()}일 (최고 ${S.best}일)</b></div>
      <div style="justify-content:space-between"><span>코인</span><b>${S.coins}</b></div>
      <div style="justify-content:space-between"><span>모은 별</span><b>${S.stars}</b></div></section>
    <p class="note" style="margin:0">계정에 저장된 기록은 다른 기기에서도 이어져요. 저장 대기 중이거나 기기에만 남은 풀이는 로그아웃 후에도 이 기기에 보관하며 같은 계정으로 다시 로그인하면 볼 수 있어요.</p>
    <button class="btn line" id="logout">이 기기에서 로그아웃</button>
    <button class="btn" id="del" style="color:var(--bad);font-size:14px;font-weight:500;min-height:44px">계정 삭제</button>`;
  else if (!canAccount()) body = `
    <section class="card" style="display:flex;flex-direction:column;gap:8px">
      <b style="font-size:17px">계정 저장은 만 14세부터 할 수 있어요</b>
      <p style="margin:0;font-size:14px">14세 미만은 보호자 동의가 필요해서, 지금은 이 기기에만 저장돼요. 보호자와 함께하는 가족 계정은 준비 중이에요.</p>
      <button class="btn line" id="reAge" style="min-height:44px;font-size:14px">태어난 해 다시 고르기</button></section>`;
  else body = `
    <section class="card" style="display:flex;flex-direction:column;gap:12px">
      <b style="font-size:18px">기록을 계정에 저장해요</b>
      <ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7">
        <li>폰을 바꾸거나 브라우저 기록을 지워도 이어져요</li>
        <li>연속 ${liveStreak()}일, 코인 ${S.coins}개, 별 ${S.stars}개를 그대로 옮겨요</li>
        <li>이번 주 전체 랭킹에 이름이 올라가요</li></ul>
      ${loginButtons()}
      <p class="note" style="margin:0">로그인 정보와 게임 기록을 저장해요. 공개 랭킹에는 별명이 표시돼요. <a href="privacy.html">개인정보처리방침</a></p></section>
    <p class="note" style="margin:0">로그인 없이도 계속 즐길 수 있어요. 대신 기록은 이 기기에만 남아요.</p>`;
  app.innerHTML = `<div class="top"><button class="iconbtn" data-go="home" aria-label="홈으로">${ICON.back}</button><h1 style="margin:0;font-size:24px">${me ? '내 계정' : '기록 저장하기'}</h1><span style="width:44px"></span></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:14px;padding-bottom:28px">${syncNote()}${body}${helpLinks()}</div>`;
  bindNav(); bindLogin(); bindRetry();
  const $ = q => app.querySelector(q);
  if ($('#reAge')) $('#reAge').onclick = () => renderAgeGate();
  if ($('#nickOk')) $('#nickOk').onclick = async () => {
    const v = $('#nick').value.trim().replace(/\s+/g, ' ');
    if (!v || v.length > 12) return toast('이름은 1~12글자로 써 주세요');
    try { const owner = me; applyServer(await rpc(owner,'pz_set_nickname', { p_name: v }),owner); toast('이름을 바꿨어요'); } catch (e) { toast('이름을 바꾸지 못했어요'); }
  };
  const owner = me;
  if (owner) {
    $('#logout').onclick = () => closeAccount(owner, false);
    $('#del').onclick = () => {
      if (me !== owner || owner.closing || view !== 'account') return;
      view = 'deleteAccount';
      app.innerHTML = `${header('계정 삭제','account')}
        <div class="pad"><section class="card" style="display:grid;gap:16px">
          <b>${esc(owner.nickname || '내 계정')} 계정을 삭제할까요?</b>
          <p style="margin:0">퍼즐라고의 별명, 풀이 기록, 섬 성장, 보상과 랭킹이 사라져요. 이 기기에 남은 미전송 기록도 삭제되며 복구할 수 없어요.</p>
          <p class="note">${Billing.enabled?'스토어 구독은 별도로 해지해야 해요. ':''}카카오·구글 등 원래 로그인 계정은 유지돼요. 다른 기기에 남은 기록은 해당 기기에서 지워 주세요.</p>
          <button class="btn line" data-go="account" id="cancelDelete">취소하고 돌아가기</button>
          <button class="btn" style="color:var(--bad)" id="confirmDelete">계정과 기록 영구 삭제</button>
        </section></div>`;
      bindNav();
      $('#cancelDelete').onclick = () => go('account');
      const confirm = $('#confirmDelete');
      confirm.onclick = () => {
        if (view === 'deleteAccount' && confirm === $('#confirmDelete')) return closeAccount(owner,true);
      };
      $('#cancelDelete').focus?.();
    };
  }
}

async function closeAccount(owner, erase) {
  if (owner !== me || owner.closing || view !== (erase ? 'deleteAccount' : 'account')) return;
  if (owner.connecting || owner.sending || owner.reading) return toast('기록 동기화가 끝나면 다시 시도해 주세요');
  if (!erase) {
    try { keepJournal(owner.id); } catch { storageFailed(); return; }
  }
  owner.closing = true;
  clearTimeout(owner.retry);
  view = 'closing';
  app.innerHTML = `<div class="pad"><p role="status">${erase ? '계정을 삭제하고 있어요' : '로그아웃하고 있어요'}</p></div>`;
  try {
    if (erase) {
      await Cloud.call('pz_delete_account', {}, owner.id);
      if (owner !== me) {
        localStorage.removeItem(journalKey(owner.id));
        return;
      }
      owner.deleted = true;
    }
    const result = await Cloud.signOut(owner.id);
    if (result?.error) throw result.error;
  } catch {
    if (owner !== me) return;
    if (owner.deleted) {
      leaveAccount(true);
      return toast('서버 계정은 삭제됐어요. 이 기기의 사이트 데이터나 앱 데이터를 지워 주세요');
    }
    owner.closing = false;
    renderAccount();
    if (owner.failed) retryLater(owner);
    return toast(erase ? '삭제를 확인하지 못했어요. 연결을 확인해 주세요' : '로그아웃하지 못했어요. 연결을 확인하고 다시 시도해 주세요');
  }
  if (owner.cleanupFailed || (me === owner && !leaveAccount(erase))) return toast('이 기기에 기록이 남아 있어요. 사이트 데이터나 앱 데이터를 지워 주세요');
  if (!me) toast(erase ? '퍼즐라고 계정과 기록을 삭제했어요' : '로그아웃했어요');
}

/* 퍼즐라고 플러스 소개 (결제는 Google Play 출시 때 연결) */
const Island = window.PZ_ISLAND, Billing = window.PZ_PLUS;
const previewOn = () => Billing.preview && !!S.plusPreview;
const isPlus = () => plusOk() && (previewOn() || Billing.active());
// 로컬 데모에서만 사용자가 켠 뒤 7일간 기능별 사용 일수를 센다.
const trial = (() => {
  const key = 'puzzlago.demo.featureDays';
  const labels = {archive:'4일 이상 지난 퍼즐 완료',hint:'추가 힌트 사용',bonus:'보너스 섬 완료',report:'리포트 열기'};
  const read = () => {
    if (!demo) return;
    try {
      const info = JSON.parse(localStorage.getItem(key) || 'null');
      if (!info || !Object.keys(labels).every(k=>Array.isArray(info[k]))) return;
      const index = dayNum(today()) - dayNum(info.start);
      if (index>=0 && index<7) return info;
      localStorage.removeItem(key);
    } catch {}
  };
  const write = info => {
    try { info ? localStorage.setItem(key,JSON.stringify(info)) : localStorage.removeItem(key); }
    catch { toast('체험 기록을 저장하거나 지울 수 없어요. 브라우저 설정을 확인해 주세요'); }
  };
  function mark(name) {
    if (!demo || !previewOn()) return;
    const info = read();
    if (!info) return;
    const day = dayNum(today()) - dayNum(info.start);
    if (!info[name].includes(day)) { info[name].push(day); write(info); }
  }
  function panel() {
    if (!demo) return '';
    const info = read();
    return `<section class="card stack"><h2>체험 기록 · 선택</h2>
      <p class="detail">켜면 이 브라우저에 시작일과 기능별 사용 일수를 기록해요. 외부 전송은 없어요. 7일이 지나면 다음 체험 화면에서 지워요.</p>
      ${info ? `<b>${info.start}부터 7일간</b>${Object.entries(labels).map(([k,label])=>
        `<div class="spread"><span>${label}</span><b>${info[k].length}일</b></div>`).join('')}` : ''}
      <button class="btn line" id="trialToggle">${info?'기록 삭제하고 끄기':'7일간 사용 일수 기록하기'}</button></section>`;
  }
  function toggle() {
    write(read() ? null : {start:today(),archive:[],bonus:[],hint:[],report:[]});
    renderPlus();
  }
  return {mark,panel,toggle};
})();
const extraHints = () => isPlus() ? Math.max(0, 3 - (S.plusHint?.day === today() ? S.plusHint.used : 0)) : 0;
const header = (title, back = 'home') => `<div class="top"><button class="iconbtn" data-go="${back}" aria-label="뒤로">${ICON.back}</button><b>${title}</b><span style="width:44px"></span></div>`;
const progressBar = p => `<span class="growth-track"><i style="width:${p.percent}%"></i></span>`;
const distance = p => p.next ? `${p.next[1]}까지 ${p.next[0]-p.days}일` : '모든 단계를 완성했어요!';
const firstWeek = days => `<span class="first-week" aria-label="누적 ${days}일, 7일 목표">
  ${[1,2,3,4,5,6,7].map(n=>`<span class="${n<=days?'reached':''} ${[1,3,7].includes(n)?'goal':''}">${n<=days?'✓':n}</span>`).join('')}
</span>`;
function islandCard(result = false) {
  const p = Island.progress(S);
  const unlocked = result && Island.stages[p.level][0] === p.days;
  return `<button class="growth card" data-go="island" ${unlocked?'data-unlocked="true"':''}>${islandScene(p.level)}
    <span style="flex:1"><small>${unlocked ? '새로운 모습이 열렸어요! · 누적 ' + p.days + '일' : '나만의 섬 · 누적 ' + p.days + '일'}</small>
    <strong>${p.name}</strong>${p.days<7 ? firstWeek(p.days) : progressBar(p)}<small>${distance(p)}</small></span><b>›</b></button>`;
}
function renderIsland(selected) {
  const p = Island.progress(S), level = selected ?? p.level, [n,name] = Island.stages[level];
  app.innerHTML = header('나만의 섬') + `<div class="voyage">
    <section class="card isle-picture">${islandScene(level)}${pinnedStamp()}
      <div class="caption">
        <div class="spread"><h1>${name}</h1><span class="tag solid">${level === p.level ? '현재 모습' : level > p.level ? '미리 보기' : '달성 완료'}</span></div>
        <p class="detail">${level > p.level ? `앞으로 ${n-p.days}일 더 풀면 이 모습으로 자라요.` : level < p.level ? '지나온 섬의 모습이에요.' : distance(p)}</p>
      </div></section>
    ${decorPrompt()}
    ${p.days<7 ? `<section class="card stack"><div class="spread"><h2>첫 7일의 여정</h2><b class="count">${p.days} / 7일</b></div>
      ${firstWeek(p.days)}<p class="detail">1일에 작은 무인도, 3일에 야자수, 7일에 오두막이 생겨요. 연속으로 풀지 않아도 돼요.</p></section>` : ''}
    ${S.log[today()] ? '<p class="note">오늘의 성장을 마쳤어요. 내일 또 만나요!</p>' : '<button class="btn main" id="grow">오늘의 섬 풀기</button>'}
    ${flagShelf()}
    ${stampBook()}
    <div><div class="spread"><h2>섬 성장 기록</h2><b class="count">누적 ${p.days}일</b></div>
      ${progressBar(p)}<p class="detail">오늘의 섬을 끝내면 하루씩 쌓여요. 쉬어도 섬은 그대로예요. 아래 단계를 눌러 모습을 살펴보세요.</p></div>
    <div class="route">${Island.stages.map(([d,label],i)=>`<button data-stage="${i}" aria-pressed="${i===level}" class="${i<=p.level?'earned':''}"><small>${i<=p.level?'✓ ':''}${d?d+'일':'시작'}</small>${label}</button>`).join('')}</div>
    <button class="btn line" data-go="archive">지난 섬 다시 풀기</button>
    ${plusBanner()}</div>${tabsNav('island')}`;
  bindNav();
  app.querySelector('#decorate').onclick = () => editIsland(level);
  app.querySelectorAll('[data-flag]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.flag;
    if (!Island.flags.some(f=>f.id===id) || !flagCount(id)) return;
    const previous=S.flag;
    if (S.flag===id) delete S.flag; else S.flag=id;
    if (!save()) {S.flag=previous;return;}
    renderIsland(level);
    app.querySelector('.isle-picture').scrollIntoView?.({block:'nearest'});
  });
  app.querySelectorAll('[data-stamp]').forEach(b => b.onclick = () => {
    const i=Number(b.dataset.stamp);
    if (!ISLANDS[i] || !stampLevel(i)) return;
    if (S.pinned===i) delete S.pinned; else S.pinned=i;
    save(); renderIsland(level);
    app.querySelector('.isle-picture').scrollIntoView?.({block:'nearest'});
  });
  app.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => {
    renderIsland(+b.dataset.stage);
    app.querySelector('.isle-picture').scrollIntoView?.({block:'nearest'});
  });
  const grow = app.querySelector('#grow');
  if (grow) grow.onclick = () => startPlay(weekIdx(today()));
}

const archiveOpen = d => d >= '2026-12-21' && d < today() && (isPlus() || d >= addDays(today(),-3));
let archivePage = 0;
function renderArchive() {
  const t = today(), count = Math.min(plusOk() ? Infinity : 3, Math.max(0, dayNum(t)-dayNum('2026-12-21')));
  archivePage = Math.min(archivePage,Math.max(0,Math.ceil(count/7)-1));
  const dates = Array.from({length:Math.min(7,count-archivePage*7)},(_,i)=>addDays(t,-1-archivePage*7-i));
  app.innerHTML = header('지난 섬 보관함','island') + `<div class="voyage">
    <h1>지난 섬 다시 풀기</h1>
    <p class="detail">${isPlus() ? '플러스로 모든 날짜가 열렸어요.' : '최근 3일은 무료로 열려요.'} 현재 ${modeName(S.mode)} 모드로 풀어요. 다시 풀기는 출석, 성장, 순위에 반영되지 않아요.</p>
    <section class="card" style="padding:2px 15px">${dates.map(d=>{
      const open = archiveOpen(d), i = weekIdx(d);
      return `<button class="line-item spread" data-date="${d}" ${!open && !plusOk()?'disabled':''}>
        ${emblem(i,32)}<span style="flex:1"><small>${d} · ${dayName(d)}</small><br><b>${ISLANDS[i].name}</b></span>
        <span class="count">${open ? (S.log[d]?'다시 풀기':'풀어 보기') : '플러스'} ›</span></button>`;
    }).join('') || '<p class="note">내일부터 어제의 섬이 열려요.</p>'}</section>
    <div class="grid g2"><button class="btn line" id="older" ${count<=(archivePage+1)*7?'disabled':''}>이전 7일</button><button class="btn line" id="newer" ${!archivePage?'disabled':''}>최근 7일</button></div>
    ${!isPlus()?plusBanner():''}</div>`;
  bindNav();
  app.querySelectorAll('[data-date]').forEach(b => b.onclick = () => {
    const d = b.dataset.date;
    if (!archiveOpen(d)) return go('plus');
    startPlay(weekIdx(d),d);
  });
  app.querySelector('#older').onclick = () => { archivePage++; go('archive'); };
  app.querySelector('#newer').onclick = () => { archivePage--; go('archive'); };
}
function weekReport(sample = false) {
  const dates = Array.from({length:7},(_,i)=>addDays(today(),i-6));
  const log = sample ? Object.fromEntries([95,null,135,105,null,125,155].map((score,i)=>
    [dates[i],score && {score,stars:score>=130?3:2}])) : S.log;
  const records = dates.map(d=>log[d]).filter(Boolean);
  const avg = records.length ? Math.round(records.reduce((v,r)=>v+r.score,0)/records.length) : 0;
  const max = Math.max(1,...records.map(r=>r.score));
  const best = dates.find(d=>log[d]?.score===max);
  const prev = dates.filter(d=>log[addDays(d,-7)]).length;
  const last = sample ? {day:dates[6],marks:[true,false,true]} : S.lastDaily;
  const review = Array.isArray(last?.marks) && dates.includes(last.day) &&
    (sample || log[last.day]?.score === last.score) ? last.marks.flatMap((ok,i)=>
      ok ? [] : [last.marks.length===5 ? ['자모','암호','저울','초성','이모지'][i] : (i+1)+'번째 문제']) : [];
  return `<section class="card stack"><div class="spread"><h2>${sample?'리포트 예시':'최근 7일 리포트'}</h2><b class="count">${records.length}일 완료</b></div>
    <p class="detail">${sample?'가상 점수로 만든 예시예요.':dates[0].slice(5).replace('-','.')+' ~ '+dates[6].slice(5).replace('-','.')+' · 오늘 포함'}</p>
    <div class="report">${dates.map(d=>`<span>${log[d]?.score??'–'}<i class="${log[d]?'':'empty'}" style="height:${Math.max(4,(log[d]?.score||0)*50/max)}px"></i>${ISLANDS[weekIdx(d)].day}</span>`).join('')}</div>
    <p class="detail">${records.length?'평균 '+avg+'점 · 별 '+records.reduce((v,r)=>v+r.stars,0)+'개':'오늘의 섬을 끝내면 점수와 별이 표시돼요.'}</p>
    ${best?`<b>최고 점수 · ${ISLANDS[weekIdx(best)].name} ${max}점</b>`:''}
    ${review.length?`<p class="detail"><b>복습 추천 · ${ISLANDS[weekIdx(last.day)].name}</b><br>${review.join(', ')}에서 힌트를 쓰거나 다시 도전했어요.</p>`:''}
    ${!sample && prev ? `<p class="detail">이전 7일은 ${prev}일, 최근 7일은 ${records.length}일 풀었어요.</p>`:''}
  </section>`;
}
const benefits = [
  ['지난 섬 다시 풀기','최근 3일','전체 날짜'],
  ['힌트','기본 힌트','하루 3개 더'],
  ['보너스 섬','—','매주 5문제'],
  ['7일 리포트','—','점수와 별']
];
function comparePlus() {
  return `<section class="card stack"><h2>무료와 플러스 비교</h2>
    <table class="compare-plus"><thead><tr><th scope="col">혜택</th><th scope="col">무료</th><th scope="col">플러스</th></tr></thead>
    <tbody>${benefits.map(([name,free,plus])=>`<tr><th scope="row">${name}</th><td>${free}</td><td>${plus}</td></tr>`).join('')}</tbody></table>
    <p class="detail">오늘의 퍼즐과 섬 성장은 계속 무료예요. 새싹 모드의 힌트도 무료예요.</p>
    <details class="sample-report"><summary>7일 리포트 예시 보기</summary>${weekReport(true)}</details></section>`;
}
const bonusDay = () => addDays(today(), -((weekIdx(today())+2)%7));
function replayResult(idx, day, res) {
  if (!day) trial.mark('bonus');
  else if (day < addDays(today(),-3)) trial.mark('archive');
  const back = day ? 'archive' : 'plus';
  view = 'replayResult';
  app.innerHTML = header(day ? '다시 풀기 완료' : '보너스 섬 완료',back) + `<div class="voyage">
    <section class="hero"><small>${day || '이번 주 특별 섬'}</small><h1>${ISLANDS[idx].name}</h1><div class="jua">${res.score}점</div></section>
    <div class="card list">${res.lines.map(([k,v])=>`<div class="spread"><span>${esc(k)}</span><b>${v}점</b></div>`).join('')}</div>
    <p class="detail">연습 결과예요. 기존 기록과 오늘의 보상은 그대로예요.</p>
    <button data-go="${back}" class="btn main">${day?'다른 날짜 고르기':'플러스로 돌아가기'}</button><button data-go="home" class="btn line">홈으로</button></div>`;
  bindNav(); window.scrollTo(0,0);
}

let testStoreConsent = false;
Billing.onChange(reason => {
  if (!plusOk() || !['plus','home','island','archive'].includes(view)) return;
  if (reason === 'expired') {
    refresh();
    if (!document.hidden) billingAction('refresh');
  } else if (view==='plus' && !Billing.active()) billingAction('load');
  else refresh();
});
async function billingAction(action, pkg) {
  if (!Billing.enabled || !plusOk() || Billing.busy) return;
  if (Billing.testOnly && !testStoreConsent) return;
  const pending = Billing.request(action,pkg);
  if (view === 'plus') renderPlus();
  try {
    await pending;
    if (action !== 'load' && Billing.active()) toast('플러스 이용권을 확인했어요');
  } catch {
    // 취소, 승인 대기, 연결 실패 안내는 화면을 다시 그려도 유지한다.
    if (action !== 'load' && view !== 'plus') toast('플러스에서 결제 상태를 확인해 주세요');
  } finally {
    if (['plus','island','archive','home'].includes(view)) refresh();
  }
}
function membershipSummary() {
  const m = Billing.membership();
  if (!m) return '';
  const period = {annual:'연간',monthly:'월간'}[m.period] || '';
  const label = m.renew===true ? '다음 갱신 예정일' : m.renew===false ? '이용 종료 예정일' : '이용 기한';
  return `<section class="card stack"><div class="spread"><b>퍼즐라고 플러스 ${period}</b>
    <span class="tag">${m.sandbox?'테스트':m.issue?'결제 확인 필요':m.renew===false?'갱신 중지':'이용 중'}</span></div>
    ${m.expires?`<p class="detail">${label} · ${ymd(new Date(m.expires))}</p>`:''}
    ${m.issue?'<p role="status">스토어에서 결제 수단을 확인해 주세요.</p>':''}
    ${m.renew===false?'<p class="detail">자동 갱신을 해지해도 남은 기간에는 혜택을 이용할 수 있어요.</p>':''}</section>`;
}
function renderPlus(selected = null) {
  const active = isPlus(), store = Billing.enabled, busy = Billing.busy;
  const previewButton = Billing.preview ? `<button class="btn ${active?'line':'gold'}" id="preview">${active?'체험 종료하기':'플러스 무료 체험'}</button>
    <small>개발 화면에서만 체험할 수 있어요. 결제나 자동 갱신은 없어요.</small>` : '';
  const offers = Billing.offers;
  const terms = Billing.terms;
  const notice = {
    pending:'결제 승인을 기다리고 있어요. 추가 구매 없이 승인 후 다시 확인해 주세요.',
    cancelled:'구매를 취소했어요. 무료로 계속 이용할 수 있어요.',
    empty:Billing.testOnly ? '현재 테스트 사용자에게 복원할 이용권이 없어요. 테스트 스토어는 새 설치로 구매를 이전하지 않아요.' : '복원할 플러스 이용권을 찾지 못했어요. 구매한 스토어 계정을 확인해 주세요.',
    purchaseFailed:Billing.testOnly ? '모의 구매에 실패했어요. 실제 청구는 없어요. 다시 확인을 눌러 주세요.' : '구매를 완료하지 못했어요. 중복 결제를 피하려면 구매 내역을 확인한 뒤 다시 확인을 눌러 주세요.',
    restoreFailed:'구매 복원에 실패했어요. 스토어 계정과 연결 상태를 확인한 뒤 다시 시도해 주세요.',
    error:'스토어 정보를 불러오지 못했어요. 연결 상태를 확인한 뒤 다시 확인을 눌러 주세요.'
  }[Billing.status];
  const canBuy = !active && !busy && !Billing.error && !Billing.pending && Billing.saleOpen && offers.length>0;
  const confirm = canBuy && offers.includes(selected);
  const platformName = Billing.testOnly ? 'RevenueCat Test Store' : store && window.Capacitor.getPlatform()==='ios'?'App Store':'Google Play';
  const offerName = pkg => pkg.packageType==='ANNUAL'?'연간':'월간';
  const needsConsent = Billing.testOnly && !testStoreConsent;
  const shop = needsConsent ? `<section class="card stack subscription"><h2>구독 테스트 전용</h2>
    <p class="detail">실제 결제는 없어요. 연결하면 RevenueCat으로 익명 고객 식별자, 기기·앱 정보와 테스트 구매 내역이 전송될 수 있어요. 연결하지 않아도 무료 퍼즐은 이용할 수 있어요.</p>
    <a href="test-info.html">테스트 정보 처리 안내</a>
    <button id="startTestStore" class="btn main">테스트에 동의하고 연결</button>
    <button data-go="home" class="btn line">연결하지 않고 돌아가기</button></section>` : store ? `<section class="card stack subscription">
    ${Billing.testOnly?'<b class="tag solid">RevenueCat 테스트 · 실제 청구 없음</b>':''}
    <h2>${confirm?'구독 전 확인':active?'이용권 관리':'구독 및 복원'}</h2>
    ${busy?'<p role="status">스토어 확인 중…</p>':''}
    ${!busy && notice?`<p class="detail" role="status">${notice}</p>`:''}
    ${!busy && Billing.pending?'<button class="btn line" id="clearPending">스토어에서 결제 취소를 확인했어요</button>':''}
    ${canBuy && !confirm ? offers.map((pkg,i)=>`<button class="price spread" data-buy="${i}"><b>${offerName(pkg)} 선택</b><strong>${esc(pkg.product.priceString)}</strong></button>`).join('') : ''}
    ${confirm?`<div class="spread"><b>플러스 ${offerName(selected)}</b><strong>${esc(selected.product.priceString)}</strong></div>
      <p class="detail">${Billing.testOnly?"모의 구매 결과를 선택해 주세요. 실제 결제는 없어요.":`${platformName}에서 결제를 확정하면 ${selected.packageType==='ANNUAL'?'1년':'1개월'}마다 위 금액으로 자동 갱신돼요. 구독 관리에서 해지할 수 있어요.`}</p>`:''}
    ${!active && !busy && !notice && !canBuy ? '<p class="detail">현재 구매 가능한 상품이 없어요.</p>':''}
    ${Billing.testOnly ? '<p class="detail">테스트 구독은 빠르게 갱신·만료돼요. 실제 스토어 구매나 결제 내역에는 반영되지 않아요.</p>' : `<p class="detail">이용권은 ${platformName} 구매 계정을 기준으로 복원해요. 이 기기에서는 다른 퍼즐라고 계정도 혜택을 함께 써요. 하루 추가 힌트 3개도 이 기기에서 나눠 써요.</p>
    <p class="detail">앱에서 로그아웃하거나 계정을 삭제해도 구독은 해지되지 않아요. 다른 스토어로는 이전되지 않아요.</p>`}
    <div><a href="${Billing.testOnly?'test-info.html':'privacy.html'}">${Billing.testOnly?'테스트 정보 처리 안내':'개인정보처리방침'}</a> ${terms?` · <a href="${esc(terms)}" target="_blank" rel="noopener">이용약관</a>`:''}</div>
    ${confirm?`<button id="continueBuy" class="btn main">${Billing.testOnly?"모의 구매 열기":platformName+" 결제로 이동"}</button><button id="cancelBuy" class="btn line">선택 취소</button>`:
      `<div class="grid g2"><button class="btn line" id="restore" ${busy?'disabled':''}>구매 복원</button><button class="btn line" id="reload" ${busy?'disabled':''}>다시 확인</button></div>`}
    ${Billing.testOnly?'':`<a class="mutelink" target="_blank" rel="noopener" href="${window.Capacitor.getPlatform()==='ios'?'https://apps.apple.com/account/subscriptions':'https://play.google.com/store/account/subscriptions'}">구독 관리</a>`}
    </section>` : '';
  app.innerHTML = header('퍼즐라고 플러스') + `<div class="voyage">
    <section class="hero plus-hero"><div class="spread"><span class="tag solid">${active ? (previewOn()?'플러스 체험 중':'플러스 이용 중'):'PLUS'}</span>${ICON.crown()}</div>
    <h1 style="margin:14px 0 6px">${active?'오늘은 어느 섬으로?':'놓친 섬도 천천히'}</h1>
    <p>${active?'오늘 남은 플러스 힌트 '+extraHints()+' / 3개':'오늘의 퍼즐은 무료로, 지난 섬은 원하는 날에 다시 풀어요.'}</p>
    <button data-go="archive" class="btn white">${active?'지난 섬 모두 보기':'최근 3일 무료로 풀기'}</button></section>
    ${active && store ? membershipSummary() : ''}
    ${!active ? previewButton : ''}
    ${active ? `<section class="card stack"><div class="spread"><h2>이번 주 보너스 섬</h2>${emblem(6,32)}</div><p class="detail">매주 토요일에 미니 퍼즐 5개가 열려요. 다음 교체일은 ${addDays(bonusDay(),7).slice(5).replace('-','월 ')}일이에요. 출석과 순위에는 반영되지 않아요.</p><button class="btn mint" id="bonus">보물 지도 도전하기</button></section><details class="live-report"><summary>최근 7일 리포트 보기</summary>${weekReport()}</details>` : comparePlus()}
    ${!store && !active ? '<section class="card stack"><div class="spread"><b>가격 검토 중</b><span class="count">판매 준비 중</span></div><div class="spread"><span>월 3,900원</span><span>연 39,000원</span></div><small>예상 가격이며 실제 출시 가격은 달라질 수 있어요. 현재 결제는 되지 않아요.</small></section>' : ''}
    ${shop}
    ${active ? previewButton : ''}
    ${trial.panel()}
    <button class="btn line" data-go="home">홈으로</button></div>`;
  bindNav();
  if (active) app.querySelector('#bonus').onclick = () => startPlay(6,null,true);
  if (demo) app.querySelector('#trialToggle').onclick = trial.toggle;
  const report = active && app.querySelector('.live-report');
  if (report && demo) report.ontoggle = () => {
    if (!report.open || !report.isConnected) return;
    trial.mark('report');
    const panel = app.querySelector('#trialToggle').parentElement;
    panel.outerHTML = trial.panel();
    app.querySelector('#trialToggle').onclick = trial.toggle;
  };
  const previewButtonEl = Billing.preview && app.querySelector('#preview');
  if (previewButtonEl) previewButtonEl.onclick = () => { S.plusPreview = !previewOn(); save(); go('plus'); };
  if (needsConsent) {
    app.querySelector('#startTestStore').onclick = () => {
      testStoreConsent = true;
      billingAction('load');
    };
  } else if (store) {
    if (confirm) {
      app.querySelector('#continueBuy').onclick = () => billingAction('buy',selected);
      app.querySelector('#cancelBuy').onclick = () => renderPlus();
      app.querySelector('.subscription').scrollIntoView?.({block:'nearest'});
      return;
    }
    const clear = app.querySelector('#clearPending');
    if (clear) clear.onclick = () => { Billing.clearPending(); billingAction('refresh'); };
    app.querySelector('#restore').onclick = () => billingAction('restore');
    app.querySelector('#reload').onclick = () => billingAction('refresh');
    app.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{ Billing.clearNotice(); renderPlus(offers[+b.dataset.buy]); });
  }
}

/* 첫 방문과 계정 화면의 연령 재설정은 별도 동선이다. 난이도는 권한에 영향을 주지 않는다. */
function welcomeToday() {
  const i = weekIdx(today()), island = ISLANDS[i];
  return `${emblem(i,34)}<div><small>${island.day}요일 · ${i === 6 ? '미니 퍼즐 5개' : '오늘의 3문제'}</small><strong>${island.name}</strong></div>`;
}
function renderAgeGate() {
  clearInterval(timer); view = 'age';
  const first = !S.age;
  const year = new Date().getFullYear();
  const years = Array.from({length:100}, (_,i) => year-i);
  const ageField = `<label for="birthYear">태어난 해</label>
    <select id="birthYear" autocomplete="off" class="field"><option value="">선택 안 함</option>${years.map(v => `<option value="${v}">${v}년</option>`).join('')}</select>
    <p class="note">출생연도는 저장하지 않아요. 연령대와 계정 이용 가능 여부만 기기에 기억해요.</p>`;
  const incoming=currentInvite();
  let mode = first && !S.plays ? incoming?.mode || 'sprout' : S.mode;
  if (first) {
    renderedDay = today();
    app.innerHTML = `<div class="welcome pad">
      <img class="welcome-logo" src="logo.png" alt="퍼즐라고">
      <h1>${duel || incoming ? '친구의 도전장이 왔어요!' : '오늘의 퍼즐로 섬을 키워요'}</h1>
      <p>${incoming ? modeName(incoming.mode)+' 모드로 친구와 같은 퍼즐을 풀어 보세요.' : duel ? '친구와 같은 문제를 풀고 기록을 비교해요.' : '하루 3문제 · 일요일은 5문제 · 목표 3분'}</p>
      <div class="welcome-map">${Island.art(6)}
        <div class="welcome-today" id="todayPreview">${duel ? emblem(6,34)+'<div><small>친구와 이어달리기</small><strong>'+modeName(duel.mode)+' 모드 · '+duel.score+'문제</strong></div>' : welcomeToday()}</div>
      </div>
      ${duel || incoming ? '' : `<fieldset class="welcome-level"><legend>난이도 선택</legend>
        <div class="grid g3">${MODES.map(m => `<button class="mode" data-level="${m.id}" aria-pressed="${mode===m.id}"><b>${m.who}</b><small>${m.name}</small></button>`).join('')}</div>
      </fieldset>`}
      ${Billing.testOnly && !duel ? '<h2>구독 확인 · 실제 청구 없음</h2>' : ''}
      <button class="btn gold" id="quickStart">${Billing.testOnly && !duel ? '확인하고 계속' : duel || incoming ? '도전장 열기' : '오늘의 퍼즐 시작하기'}<span aria-hidden="true">→</span></button>
      <div class="welcome-options"><p class="welcome-info" id="ageInfo">출생연도 생략 시 어린이 보호 모드로 시작해요.<br>로그인과 결제 없이 이 기기에만 기록해요.</p>
      <details class="welcome-age" ${Billing.testOnly ? 'open' : ''}><summary>출생연도 입력 (선택)</summary>${ageField}</details></div>
      ${helpLinks()}
    </div>`;
    app.querySelectorAll('[data-level]').forEach(b => b.onclick = () => {
      mode = b.dataset.level;
      app.querySelectorAll('[data-level]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    });
  } else {
    app.innerHTML = `<div class="pad stack"><h1>태어난 해 다시 고르기</h1>${ageField}
      <button class="btn gold" id="ageOk" disabled>저장하기</button>
      <button class="btn line" id="ageCancel">취소</button>${helpLinks()}</div>`;
    app.querySelector('#ageCancel').onclick = () => go('account');
  }
  const sel = app.querySelector('#birthYear');
  const ok = app.querySelector(first ? '#quickStart' : '#ageOk');
  sel.onchange = () => {
    if (!first) { ok.disabled = !sel.value; return; }
    app.querySelector('#ageInfo').textContent = sel.value
      ? '선택한 연령대에 맞춰 이용할 수 있는 기능을 설정해요.'
      : '출생연도를 건너뛰면 보호 모드로 시작해요. 로그인과 결제 없이 이 기기에만 기록해요.';
  };
  ok.onclick = () => {
    const birth = Number(sel.value);
    const supplied = years.includes(birth);
    if (!supplied && !first) return;
    S.age = {band:supplied ? ageBandOf(birth) : 'child', acct:supplied && new Date().getFullYear()-birth-1 >= 14, at:today()};
    if (first) S.mode = mode;
    save();
    if (duel) go('run');
    else if (first && invite) go('home');
    else if (Billing.testOnly) go(plusOk() ? 'plus' : 'home');
    else if (!first) go('account');
    else if (S.log[today()]) go('home');
    else { startPlay(weekIdx(today())); window.scrollTo(0,0); }
    billingAction('load');
  };
  window.scrollTo(0,0);
}


/* 랭킹: 서버가 확인한 이번 주 기록만 보여 줘요. 가족 랭킹은 진짜로 연결할 수 있을 때 넣어요 */
function renderRanking() {
  rankTab = rankTab || S.mode;
  const t = today(), monday = addDays(t, -weekIdx(t)), days = weekDays(t);
  let mine = 0; for (let i = 0; i < 7; i++) mine += S.log[addDays(monday, i)]?.stars || 0;
  app.innerHTML = `<div class="top" style="display:block"><h1 style="margin:0;font-size:28px">이번 주 랭킹</h1><div style="font-size:13px;color:var(--muted)">별 순위 · 월요일에 새로 시작해요</div></div>
  <div class="pad" style="display:flex;flex-direction:column;gap:14px">
    <section class="card row" style="justify-content:space-between;align-items:center;background:#FFE3B0"><b>이번 주 내가 모은 별</b><span class="jua" style="font-size:24px">${mine}개</span></section>
    <section class="card" style="background:var(--mintbg)"><div class="row" style="justify-content:space-between;font-weight:700;font-size:14px"><span>이번 주 목표: ${WEEK_GOAL}일 완료</span><span style="color:var(--teal)">${Math.min(days, WEEK_GOAL)} / ${WEEK_GOAL}일</span></div>
      <div class="bar" style="background:#fff;margin-top:8px"><div style="width:${Math.min(100, days / WEEK_GOAL * 100)}%"></div></div><div style="font-size:12px;margin-top:6px">${days >= WEEK_GOAL ? '목표를 채웠어요! 다음 주 월요일에 새로 시작해요' : `${WEEK_GOAL}일째 퍼즐을 끝내면 코인 ${WEEK_COINS}을 받아요`}</div></section>
    ${Cloud.enabled ? `<div class="sec" style="margin:4px 0 -4px"><h2>전체 랭킹</h2><span>계정에 저장한 사람들의 기록</span></div>
    <div class="seg" role="tablist">${MODES.map(m => `<button role="tab" aria-selected="${rankTab === m.id}" data-r="${m.id}">${m.name}</button>`).join('')}</div>
    <section class="card list" id="worldRank" style="padding:2px 16px"><div class="note" style="padding:12px 0">불러오는 중이에요</div></section>
    ${me ? '' : canAccount() ? `<section class="card" style="display:flex;flex-direction:column;gap:10px"><b>로그인하면 내 이름도 랭킹에 올라가요</b>${loginButtons()}</section>` : ''}` : ''}
    ${plusBanner()}<div style="height:16px"></div></div>
  ${tabsNav('ranking')}`;
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rankTab = b.dataset.r; renderRanking(); });
  bindLogin();
  if (Cloud.enabled) {
    const want = rankTab;
    Cloud.call('pz_week_rank', { p_mode: want }).then(r => {
      const box = app.querySelector('#worldRank'); if (!box || view !== 'ranking' || rankTab !== want) return;
      const rows = (r.top || []).slice();
      if (r.me && !rows.some(x => x.me)) rows.push(Object.assign({ gap: true }, r.me));
      box.innerHTML = rows.length ? rows.map(x => `<div style="${x.me ? 'background:#FFE3B0;margin:0 -16px;padding:12px 16px' : ''}${x.gap ? ';border-top:2px dashed var(--line)' : ''}"><b style="width:28px;color:${x.rank === 1 ? 'var(--gold)' : 'var(--muted)'}">${+x.rank}</b><b style="flex:1">${esc(x.name)}${x.me ? ' (나)' : ''}</b><span>별 ${+x.stars}</span></div>`).join('')
        : '<div class="note" style="padding:12px 0">이번 주 이 난이도 기록이 아직 없어요. 첫 번째가 되어 보세요!</div>';
    }).catch(() => { const box = app.querySelector('#worldRank'); if (box) box.innerHTML = '<div class="note" style="padding:12px 0">랭킹을 불러오지 못했어요</div>'; });
  }
  bindNav();
}

if (restoreFlags()) save();
invite = readDailyInvite(location.search);
duel = readDuel();
// 달력 날짜로 다음 자정을 계산한다. 백그라운드에서 멈춘 타이머는 복귀 때 다시 잡는다.
let midnightTimer;
function checkDay() {
  const day = today();
  if (day !== renderedDay) {
    renderedDay = day;
    if (!S.age && view === 'age' && !duel) {
      const preview = app.querySelector('#todayPreview');
      if (preview) preview.innerHTML = welcomeToday();
    }
    if (S.age && ['home','island','archive','ranking','plus','rewards'].includes(view)) refresh();
  }
  clearTimeout(midnightTimer);
  const next = parseDay(addDays(day, 1));
  midnightTimer = setTimeout(checkDay, Math.max(1000, next.getTime() - Date.now() + 100));
}
function resume() {
  if (document.hidden) return;
  checkDay();
  resumeSync(true);
  if (Billing.enabled) billingAction(Billing.active() ? 'refresh' : 'load');
}
document.addEventListener('visibilitychange', resume);
window.addEventListener('pageshow', resume);
window.addEventListener('online', () => resumeSync(true));
window.addEventListener('focus', resume);
window.Capacitor?.Plugins?.App?.addListener('resume', resume);
checkDay();
billingAction('load');
if (demo) go(demoPage); else if (!S.age) renderAgeGate(); else if (duel) go('run'); else if (invite || !resumePuzzle()) renderHome();
// 쓸 곳이 없던 캐릭터 모자는 상점에서 뺐어요. 이미 산 손님에게는 코인을 돌려줘요(계정 기록은 서버 0002 파일이 돌려줘요)
if (S.hat && !S.account) { S.hat = false; S.coins += 120; save(); refresh(); toast('캐릭터 모자가 없어져서 코인 120개를 돌려드렸어요'); }
// 안드로이드 앱: 뒤로 버튼(또는 뒤로 가기 몸짓)
// 화면을 바꿔 그리는 방식이라 웹뷰에 '뒤로' 기록이 없어서, 그냥 두면 버튼이 아무 일도 하지 않아요.
// 홈이 아닌 화면에서는 홈으로, 홈(또는 첫 연령 확인)에서는 2초 안에 한 번 더 누르면 앱을 닫아요.
(() => {
  const A = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (!A) return;
  let armed = 0;
  A.addListener('backButton', () => {
    if (view !== 'home' && !(view === 'age' && !S.age)) { armed = 0; go('home'); return; }
    if (Date.now() - armed < 2000) { A.exitApp(); return; }
    armed = Date.now();
    toast('뒤로 버튼을 한 번 더 누르면 종료돼요');
  });
})();
if (Cloud.enabled) Cloud.onAuth((ev, u) => {
  if (u) {
    if (me?.id !== u.id || !me.ready) connect(u);
    else resumeSync();
  } else if (ev === 'SIGNED_OUT' || (ev === 'INITIAL_SESSION' && S.owner)) {
    const owner = me;
    if (owner || S.owner) {
      const cleaned = leaveAccount(!!owner?.deleted);
      if (!cleaned && owner) owner.cleanupFailed = true;
    }
  }
});
}
