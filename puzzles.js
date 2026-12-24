/* 성인용(나무·숲) 추리 문제 생성기: 도형 암호섬(규칙 추리)과 숫자 저울섬(연립방정식)
   - 화면과 상관없는 순수 함수라서 tools/test-puzzles.mjs 가 그대로 불러 검사해요.
   - t 는 난이도(0~1)예요. 같은 rng 순서면 항상 같은 문제가 나와요(도전장 링크가 이 성질을 써요).
   - 규칙 추리는 보여 준 예에 맞는 다른 규칙이 있어도 답이 달라지지 않는 문제만 내요(답이 하나). */
{
const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const from = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const EASE = 0.6; // 성인 문제 난이도. 이용자 의견에 따라 처음(1)의 60%까지만 올라가요
const tierOf = t => t < 0.34 ? 1 : t < 0.67 ? 2 : 3;
const eul = n => n + ('1036780'.includes(String(n).slice(-1)) ? '을' : '를'); // 3을, 2를
const okAns = v => Number.isInteger(v) && v >= 1 && v <= 999;

/* 1) 도형: 꼭짓점의 세 수로 가운데 수를 만드는 규칙 */
const FIG = [
  { d: 1, f: (x, y, z) => x * y + z, say: (x, y, z) => `${x} × ${y} + ${z}`, hint: '두 수를 곱한 뒤 나머지 하나를 더해 보세요' },
  { d: 1, f: (x, y, z) => x * y - z, say: (x, y, z) => `${x} × ${y} − ${z}`, hint: '두 수를 곱한 뒤 나머지 하나를 빼 보세요' },
  { d: 1, f: (x, y, z) => (x + y) * z, say: (x, y, z) => `(${x} + ${y}) × ${z}`, hint: '두 수를 먼저 더한 뒤 곱해 보세요' },
  { d: 2, f: (x, y, z) => (x - y) * z, say: (x, y, z) => `(${x} − ${y}) × ${z}`, hint: '두 수의 차에 주목해 보세요' },
  { d: 2, f: (x, y, z) => x * x + y - z, say: (x, y, z) => `${x}² + ${y} − ${z}`, hint: '한 수만 제곱해 보세요' },
  { d: 2, f: (x, y, z) => x * y / z, say: (x, y, z) => `${x} × ${y} ÷ ${z}`, hint: '곱셈과 나눗셈이 함께 있어요' },
  { d: 3, f: (x, y, z) => x * x + y * z, say: (x, y, z) => `${x}² + ${y} × ${z}`, hint: '제곱과 곱을 더해 보세요' },
  { d: 3, f: (x, y, z) => x * x - y * z, say: (x, y, z) => `${x}² − ${y} × ${z}`, hint: '제곱에서 곱을 빼 보세요' },
  { d: 3, f: (x, y, z) => x * x + y * y - z, say: (x, y, z) => `${x}² + ${y}² − ${z}`, hint: '두 수를 각각 제곱해 보세요' },
  { d: 3, f: (x, y, z) => x * y + y * z + z * x, say: (x, y, z) => `${x} × ${y} + ${y} × ${z} + ${z} × ${x}`, hint: '이웃한 수끼리 곱해 모두 더해 보세요' },
  // 문제로는 내지 않지만, 사람이 떠올릴 만해서 답이 하나인지 확인할 때 함께 보는 규칙
  { d: 0, f: (x, y, z) => x + y + z }, { d: 0, f: (x, y, z) => x + y - z }, { d: 0, f: (x, y, z) => x * y * z }, { d: 0, f: (x, y, z) => 2 * x + y + z }, { d: 0, f: (x, y, z) => 2 * x + y - z }, { d: 0, f: (x, y, z) => x + y * y - z * z }
];
const PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const POS = ['위', '왼쪽', '오른쪽'];
const FIG_ALL = FIG.flatMap(r => PERM.map(p => v => r.f(v[p[0]], v[p[1]], v[p[2]])));

/* 2) 약속 연산: a ◎ b */
const OPS = [
  { d: 1, f: (a, b) => 2 * a + b, say: '앞 수의 2배 + 뒤 수', hint: '앞 수를 2배 해 보세요' },
  { d: 1, f: (a, b) => a * b + a, say: '앞 수 × 뒤 수 + 앞 수', hint: '곱한 값과 얼마나 다른지 비교해 보세요' },
  { d: 1, f: (a, b) => a * b - b, say: '앞 수 × 뒤 수 − 뒤 수', hint: '곱한 값과 얼마나 다른지 비교해 보세요' },
  { d: 2, f: (a, b) => a * b - a - b, say: '두 수의 곱 − 두 수의 합', hint: '곱과 합을 둘 다 구해 보세요' },
  { d: 2, f: (a, b) => a * a + b, say: '앞 수의 제곱 + 뒤 수', hint: '앞 수를 제곱해 보세요' },
  { d: 2, f: (a, b) => 3 * a - b, say: '앞 수의 3배 − 뒤 수', hint: '앞 수를 3배 해 보세요' },
  { d: 2, f: (a, b) => 2 * a + 3 * b, say: '앞 수의 2배 + 뒤 수의 3배', hint: '두 수에 서로 다른 수를 곱해 보세요' },
  { d: 3, f: (a, b) => a * a - b * b, say: '앞 수의 제곱 − 뒤 수의 제곱', hint: '두 수의 합과 차를 곱해 보세요' },
  { d: 3, f: (a, b) => a * a + b * b, say: '두 수의 제곱의 합', hint: '피타고라스를 떠올려 보세요' },
  { d: 3, f: (a, b) => a * b + a + b, say: '두 수의 곱 + 두 수의 합', hint: '곱과 합을 둘 다 구해 보세요' },
  { d: 3, f: (a, b) => a * a - a * b + b * b, say: '앞 수의 제곱 − 두 수의 곱 + 뒤 수의 제곱', hint: '제곱 둘과 곱 하나가 쓰였어요' }
];
const OPS_ALL = OPS.map(r => r.f);
for (let p = -3; p <= 5; p++) for (let q = -3; q <= 5; q++) for (let k = -3; k <= 3; k++) OPS_ALL.push((a, b) => p * a + q * b + k);
for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (let k = -2; k <= 2; k++) { OPS_ALL.push((a, b) => a * b + p * a + q * b + k); OPS_ALL.push((a, b) => a * a + p * a + q * b + k); OPS_ALL.push((a, b) => b * b + p * a + q * b + k); }

/* 3) 수열: 다음 수 찾기 */
const run = (first, n, step) => { const s = [first]; while (s.length < n) s.push(step(s[s.length - 1], s.length, s)); return s; };
const SEQ = [
  { d: 1, make: r => { const a = int(r, 1, 6), d = int(r, 1, 5), k = int(r, 1, 4); return [run(a, 7, (x, n) => x + d + k * (n - 1)), `더하는 수가 ${k}씩 커져요 (+${d}, +${d + k}, +${d + 2 * k} …)`, '이웃한 수의 차이를 적어 보세요']; } },
  { d: 1, make: r => { const a = int(r, 1, 5), p = int(r, 2, 3), q = int(r, 1, 4); return [run(a, 7, x => p * x + q), `앞 수에 ${eul(p)} 곱하고 ${eul(q)} 더해요`, '앞 수를 몇 배 한 뒤 조금 더해 보세요']; } },
  { d: 1, make: r => { const a = int(r, 1, 5), b = int(r, 2, 7); return [run(a, 7, (x, n, s) => n === 1 ? b : x + s[n - 2]), '앞의 두 수를 더하면 다음 수가 돼요 (피보나치)', '이웃한 두 수를 함께 보세요']; } },
  { d: 2, make: r => { const a = int(r, 1, 9), p = int(r, 2, 6), b = int(r, 12, 30), q = -int(r, 1, 3); return [Array.from({ length: 7 }, (_, i) => i % 2 ? b + q * (i - 1) / 2 : a + p * i / 2), `두 수열이 번갈아 나와요 (홀수째는 +${p}, 짝수째는 −${-q})`, '한 칸씩 건너뛰며 읽어 보세요']; } },
  { d: 2, make: r => { const k = int(r, 1, 9) * from(r, [1, -1]), s = int(r, 2, 5); return [Array.from({ length: 7 }, (_, i) => (i + s) ** 2 + k), `제곱수에 ${k > 0 ? `${eul(k)} 더해요` : `서 ${eul(-k)} 빼요`} (${s}², ${s + 1}², ${s + 2}² …)`, '제곱수와 견주어 보세요']; } },
  { d: 2, make: r => { const a = int(r, 1, 5), p = int(r, 1, 6), q = int(r, 2, 3); return [run(a, 7, (x, n) => n % 2 ? x + p : x * q), `더하기 ${p}, 곱하기 ${q}${q === 2 ? '를' : '을'} 번갈아 해요`, '두 가지 계산이 번갈아 쓰였어요']; } },
  { d: 3, make: r => { const a = int(r, 1, 5), b = int(r, 1, 5), k = int(r, 1, 4); return [run(a, 7, (x, n, s) => n === 1 ? b : x + s[n - 2] + k), `앞의 두 수를 더하고 ${eul(k)} 더해요`, '앞의 두 수를 더한 값과 견주어 보세요']; } },
  { d: 3, make: r => { const a = int(r, 1, 9), p = int(r, 1, 3), q = int(r, 2, 3); return [run(a, 7, (x, n) => x + p * q ** (n - 1)), `차이가 ${q}배씩 커져요`, '차이의 규칙을 한 번 더 찾아 보세요']; } },
  { d: 3, make: r => { const k = int(r, 0, 5); return [Array.from({ length: 6 }, (_, i) => (i + 1) ** 3 + k), k ? `세제곱수에 ${eul(k)} 더해요 (1³, 2³, 3³ …)` : '세제곱수예요 (1³, 2³, 3³ …)', '세 번 곱한 수를 떠올려 보세요']; } },
  { d: 3, make: r => { const a = int(r, 1, 9), P = [2, 3, 5, 7, 11, 13]; return [run(a, 7, (x, n) => x + P[n - 1]), '차이가 소수예요 (2, 3, 5, 7, 11, 13)', '차이로 나온 수들의 공통점을 찾아 보세요']; } },
  { d: 3, make: r => { const a = int(r, 1, 2), k = int(r, 0, 3); return [run(a, 6, (x, n) => x * (n + 1) + k), k ? `2, 3, 4 … 를 차례로 곱하고 ${eul(k)} 더해요` : '2, 3, 4 … 를 차례로 곱해요 (팩토리얼)', '곱하는 수가 점점 커져요']; } }
];
// 보여 준 수열에 들어맞는 흔한 규칙마다 다음 수를 내요
const nexts = s => {
  const out = [], n = s.length, all = (from, f) => s.every((x, i) => i < from || x === f(i)), D = a => a.slice(1).map((x, i) => x - a[i]), same = a => a.length > 1 && a.every(x => x === a[0]);
  let row = s.slice(), tail = [];
  for (let k = 0; k < 3; k++) { tail.push(row[row.length - 1]); row = D(row); if (same(row) && row.length >= 2) { out.push(tail.reduce((x, y) => x + y, 0) + row[0]); break; } }
  for (let p = -3; p <= 6; p++) { const q = s[1] - p * s[0]; if (all(1, i => p * s[i - 1] + q)) out.push(p * s[n - 1] + q); }
  for (let p = 1; p <= 2; p++) for (let u = 1; u <= 2; u++) { const k = s[2] - p * s[1] - u * s[0]; if (all(2, i => p * s[i - 1] + u * s[i - 2] + k)) out.push(p * s[n - 1] + u * s[n - 2] + k); }
  const alt = s.filter((_, i) => i % 2 === n % 2), oth = s.filter((_, i) => i % 2 !== n % 2);
  if (alt.length >= 3 && same(D(alt)) && same(D(oth))) out.push(2 * alt[alt.length - 1] - alt[alt.length - 2]);
  for (let q = 2; q <= 4; q++) for (const o of [0, 1]) { const p = s[1 + o] - s[o]; if (all(1, i => i % 2 === 1 - o ? s[i - 1] + p : s[i - 1] * q)) out.push(n % 2 === 1 - o ? s[n - 1] + p : s[n - 1] * q); }
  const d = D(s); for (let q = 2; q <= 4; q++) if (d.every((x, i) => !i || x === d[i - 1] * q)) out.push(s[n - 1] + d[d.length - 1] * q);
  const k = s[1] - 2 * s[0]; if (all(1, i => s[i - 1] * (i + 1) + k)) out.push(s[n - 1] * (n + 1) + k);
  return out;
};

const TRY = 400;
function figure(rng, tier) {
  for (let n = 0; n < TRY; n++) {
    const r = from(rng, FIG.filter(x => x.d === tier)), p = from(rng, PERM), f = v => r.f(v[p[0]], v[p[1]], v[p[2]]);
    const rows = Array.from({ length: 4 }, () => [int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9)]), vals = rows.map(f);
    if (!vals.every(okAns) || new Set(rows.map(v => String(v.slice().sort()))).size < 4 || rows.some(v => new Set(v).size < 3)) continue;
    const ans = vals[3], fits = FIG_ALL.filter(g => rows.slice(0, 3).every((v, i) => g(v) === vals[i]));
    if (fits.some(g => g(rows[3]) !== ans)) continue;
    return { kind: 'figure', rows, vals: vals.slice(0, 3), ans, rule: r.say(...p.map(i => POS[i])), hint: r.hint };
  }
}
function operation(rng, tier) {
  for (let n = 0; n < TRY; n++) {
    const r = from(rng, OPS.filter(x => x.d === tier));
    const rows = Array.from({ length: 5 }, () => [int(rng, 2, 9), int(rng, 1, 9)]), vals = rows.map(v => r.f(...v));
    if (!vals.every(okAns) || new Set(rows.map(String)).size < 5 || rows.some(v => v[0] === v[1])) continue;
    const fits = OPS_ALL.filter(g => rows.slice(0, 4).every((v, i) => g(...v) === vals[i]));
    if (fits.some(g => g(...rows[4]) !== vals[4])) continue;
    return { kind: 'operation', rows, vals: vals.slice(0, 4), ans: vals[4], rule: r.say, hint: r.hint };
  }
}
function sequence(rng, tier) {
  for (let n = 0; n < TRY; n++) {
    const [s, rule, hint] = from(rng, SEQ.filter(x => x.d === tier)).make(rng), shown = s.slice(0, -1), ans = s[s.length - 1];
    if (!s.every(okAns) || new Set(s).size < s.length - 1 || nexts(shown).some(x => x !== ans)) continue;
    return { kind: 'sequence', shown, ans, rule, hint };
  }
}
// turn: 이어 푸는 문제에서 세 종류가 돌아가며 나오게 하는 번호. 없으면 무작위예요
function cipher(rng, t, turn) {
  const tier = tierOf(t), kinds = [figure, operation, sequence];
  return kinds[turn == null ? Math.floor(rng() * 3) : turn % 3](rng, tier);
}

/* 저울: 과일 무게를 미지수로 하는 연립방정식. 항마다 [과일 번호, 개수], 추는 ['kg', 무게] */
const NAME = ['사과', '바나나', '수박'];
const det = m => m.length === 2 ? m[0][0] * m[1][1] - m[0][1] * m[1][0] : m[0][0] * det([[m[1][1], m[1][2]], [m[2][1], m[2][2]]]) - m[0][1] * det([[m[1][0], m[1][2]], [m[2][0], m[2][2]]]) + m[0][2] * det([[m[1][0], m[1][1]], [m[2][0], m[2][1]]]);
const terms = row => row.map((c, i) => [i, c]).filter(x => x[1] > 0);
const SCALE = [
  // 한 과일의 개수가 같아 바로 빼면 되는 식
  { d: 1, make: r => { const p = int(r, 2, 3), s = int(r, 1, 2), o = int(r, 0, 1), R = [[p, s], [p - 1, s]].map(x => o ? x.slice().reverse() : x); return { M: R, ask: [1 - o], hint: `두 저울을 견주면 ${NAME[o]} 하나만 달라요` }; } },
  // 한쪽 저울에 추가 섞인 식
  { d: 1, make: r => ({ M: [[1, 1], [1, -1]], ask: [int(r, 0, 1)], hint: '두 과일의 합과 차를 알 수 있어요' }) },
  { d: 2, make: r => ({ M: [[int(r, 2, 3), int(r, 1, 3)], [int(r, 1, 2), int(r, 2, 4)]], ask: [int(r, 0, 1)], hint: '한 과일의 개수가 같아지도록 저울을 몇 배로 늘려 보세요' }) },
  { d: 2, make: r => ({ M: [[1, 1, 0], [0, 1, 1], [1, 0, 1]], ask: [int(r, 0, 2)], hint: '세 저울을 모두 더하면 과일이 두 개씩 있어요' }) },
  { d: 3, make: r => ({ M: [[2, 1, 1], [1, 2, 1], [1, 1, 2]], ask: [int(r, 0, 2)], hint: '세 저울을 모두 더하면 과일이 네 개씩 있어요' }) },
  { d: 3, make: r => { const M = [[1, 1, -1], [int(r, 1, 2), 0, 1], [0, int(r, 1, 2), 1]]; return { M, ask: from(r, [[0], [1], [2], [0, 1]]), hint: '첫 저울로 수박을 사과와 바나나로 바꿔 보세요' }; } },
  { d: 3, make: r => ({ M: [[int(r, 2, 3), 1, 0], [0, int(r, 2, 3), 1], [1, 0, int(r, 2, 3)]], ask: [int(r, 0, 2)], hint: '한 과일을 다른 과일로 나타내 차례로 바꿔 보세요' }) }
];
function scale(rng, t) {
  const tier = tierOf(t), top = Math.round(7 + 8 * t);
  for (let n = 0; n < TRY; n++) {
    const P = from(rng, SCALE.filter(x => x.d === tier)).make(rng), w = P.M[0].map(() => int(rng, 2, top));
    if (!det(P.M) || new Set(w).size < w.length) continue;
    const eqs = P.M.map(row => {
      const v = row.reduce((s, c, i) => s + c * w[i], 0), L = terms(row), R = terms(row.map(c => -c));
      // 뺄셈이 든 식은 음수 쪽 과일을 반대편으로 옮기고, 모자라는 만큼 추를 올려요
      return v >= 0 ? [L, v || !R.length ? R.concat([['kg', v]]) : R] : [L.concat([['kg', -v]]), R];
    });
    const ans = P.ask.reduce((s, i) => s + w[i], 0);
    return { kind: 'scale', eqs, ask: P.ask, q: P.ask.map(i => NAME[i]).join(' + '), ans, w, M: P.M, hint: P.hint, rule: w.map((x, i) => `${NAME[i]} ${x}kg`).join(', ') };
  }
}

/* 오늘의 문제 순서 (날짜로만 정해져서 같은 날, 같은 모드면 모두 같은 문제를 풀어요)
   - 낱말 섬(벌집, 자모, 초성, 이모지)은 data/schedule.js 순서표를 주마다 한 줄씩 읽어요. 문제를 늘리면 뒤에만 붙어서, 정해진 날짜의 문제는 바뀌지 않아요.
   - 암호와 저울은 아래 dailyMade 가 만들어요. 생성 규칙(FIG, OPS, SEQ, SCALE)을 바꾸면 모든 날짜의 문제가 바뀌니 조심해요. */
const DAY0 = 20808; // 2026-12-21(월). 여기부터 주 번호를 세요
const weekNo = day => Math.floor((day - DAY0) / 7);
const mix = seed => { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// 암호와 저울은 문제를 만들어 내요. 첫 주부터 차례로 다시 만들어 보며, 이미 나온 문제가 또 나오면 새로 만들어요
const genId = x => JSON.stringify([x.kind, x.rows || x.shown || x.eqs, x.q || 0]);
const dailyCache = {};
// ts 는 줄이기 전 난이도예요. 12월 24일(목)에 이미 나간 저울 3문제만 그대로 두고, 나머지는 EASE 를 곱해 만들어요
function dailyMade(kind, ts, week, slot) {
  const c = dailyCache[kind + ts] ??= { seen: new Set(), made: [] };
  for (let k = c.made.length; k <= week * 4 + slot; k++) {
    const w = Math.floor(k / 4), i = k % 4;
    const t = kind === 'scale' && !w && i !== 2 ? ts[i] : ts[i] * EASE;
    let P;
    for (let n = 0; n < 60; n++) {
      const rng = mix(k * 1009 + n * 7919 + (kind === 'scale' ? 500009 : 0));
      P = kind === 'scale' ? scale(rng, t) : cipher(rng, t, w + [0, 1, 0, 2][i]);
      if (!c.seen.has(genId(P))) break;
    }
    c.seen.add(genId(P)); c.made.push(P);
  }
  return c.made[week * 4 + slot];
}

window.PZ_GEN = { EASE, cipher, scale, tierOf, det, weekNo, dailyMade, genId };
}
