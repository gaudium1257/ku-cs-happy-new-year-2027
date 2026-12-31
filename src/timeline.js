import { clamp, inOut, lerp, prog, smooth } from './util.js'

// 모든 연출은 시간 t(초)의 함수다. key는 그 지역이 화면에 딱 맞게 보이는 순간이고,
// 줌아웃은 key를 지나면서도 멈추지 않는다. unit은 화면 속 1칸이 실제 몇 km인지.
export const EARTH_KM = 6371
export const INT_MAX = 2147483647

const day = { light: ['#fff4dc', 3], fill: 1.7 }, space = { light: ['#fff4dc', 3], fill: 1.35, fog: [90, 300] }
export const STAGES = [
  { id: 'anam', key: 0.9, total: 20270, unit: 0.06, pouches: 40,
    cam: { pitch: 12, dist: 13.5, y: 1.9, z: 0 }, size: 1, sky: ['#23265f', '#ff9a76'], light: ['#ffd0a8', 2.4], fill: 1.25, fog: [18, 46] },
  { id: 'town', key: 3.4, total: 430000, unit: 0.45, pouches: 44,
    cam: { pitch: 27, dist: 15, y: 1.3, z: 0.1 }, size: 1.05, sky: ['#39479a', '#ffb088'], light: ['#ffd9b2', 2.7], fill: 1.4, fog: [20, 44] },
  { id: 'seoul', key: 5.4, total: 9300000, unit: 3.2, pouches: 56,
    cam: { pitch: 36, dist: 16, y: 1, z: 0.2 }, size: 1.1, sky: ['#4b62bd', '#ffc79a'], light: ['#ffe0bd', 2.8], fill: 1.5, fog: [20, 46] },
  { id: 'metro', key: 7, total: 26000000, unit: 16, pouches: 48,
    cam: { pitch: 42, dist: 17, y: 0.7, z: 0.6 }, size: 1.12, sky: ['#3d78cc', '#cfe0ea'], ...day, fog: [22, 50] },
  { id: 'korea', key: 8.4, total: 51700000, unit: 85, pouches: 64,
    cam: { pitch: 46, dist: 18, y: 0.4, z: 1 }, size: 1.15, sky: ['#2f86d6', '#a9dcf7'], ...day, fog: [24, 60] },
  { id: 'asia', key: 10.2, total: 4860000000, unit: 640, pouches: 96,
    cam: { pitch: 34, dist: 17.5, y: 0.3, z: 0.6 }, size: 1.25, sky: ['#141a55', '#4a7fe0'], ...space },
  { id: 'earth', key: 11.4, total: 8300000000, unit: 2350, pouches: 230,
    cam: { pitch: 12, dist: 18, y: -0.3, z: 0 }, size: 1.35, sky: ['#090a2c', '#2c2f86'], ...space },
]
export const S = Object.fromEntries(STAGES.map((s) => [s.id, s]))
export const LAST = STAGES.length - 1
export const END = {
  start: 16.2, unit: 2100,
  cam: { pitch: 7, dist: 19, y: 0.9, z: 0 }, size: 1.2, sky: ['#5f0019', '#c4122f'], light: ['#fff0d2', 3.1], fill: 1.5, fog: [90, 300],
}
export const REVEAL = END.start + 1.35

// 지역별로 복을 먹는 구간. 서로 겹쳐서 빈틈이 없다.
STAGES.forEach((s, i) => {
  const p = STAGES[i - 1], n = STAGES[i + 1]
  s.a = p ? lerp(p.key, s.key, 0.6) : s.key
  s.b = n ? lerp(s.key, n.key, 0.62) : END.start
})

const flow = (x) => lerp(x, x * x * (3 - 2 * x), 0.45) // 끝에서도 속도가 0이 되지 않는다
export function blend(t) {
  if (t >= END.start) return { from: S.earth, to: END, k: inOut(prog(END.start, REVEAL + 0.2, t)), i: LAST + 1 }
  let i = 0; while (i < LAST && t >= STAGES[i + 1].key) i++
  if (i === LAST) return { from: S.earth, to: S.earth, k: 1, i }
  return { from: STAGES[i], to: STAGES[i + 1], k: flow(prog(STAGES[i].key, STAGES[i + 1].key, t)), i }
}
export const unitAt = (t) => { const { from, to, k } = blend(t); return Math.exp(lerp(Math.log(from.unit), Math.log(to.unit), k)) }

// 뒤로 갈수록 0 → 1 로 거세지는 흡입
const LEN = END.start - STAGES[0].key
export const rushAt = (t) => prog(STAGES[0].key, END.start, t) ** 1.5
export const windAt = (t) => t + (2.6 * LEN * prog(STAGES[0].key, END.start, t) ** 2.5) / 2.5 // 바람이 돈 거리(속도를 적분한 값)

export const inhaleAt = (t) => smooth(0.6, 1.2, t) * (1 - smooth(END.start, END.start + 0.3, t))

const eaten = (t) => {
  let from = 1, t0 = STAGES[0].a
  for (const s of STAGES) {
    if (t < s.b) return Math.exp(lerp(Math.log(from), Math.log(s.total), prog(t0, s.b, t)))
    from = s.total; t0 = s.b
  }
  return from
}
const when = (n) => { let t = 0; while (eaten(t) < n && t < END.start) t += 0.01; return t }
export const OVERFLOW = { at: when(INT_MAX), fix: when(4.2e9) }
export function countAt(t) {
  if (t < STAGES[0].a) return 0
  const n = Math.floor(eaten(t))
  return t >= OVERFLOW.at && t < OVERFLOW.fix ? n - 2 ** 32 : n // 32비트 int라면 정말 이렇게 된다
}

const TURN = Math.PI * 5.2, SPIN0 = S.asia.key + 0.4, POW = 2.1
export const spinAt = (t) => {
  const d = Math.max(0, t - END.start)
  return TURN * prog(SPIN0, END.start, t) ** POW + ((TURN * POW) / (END.start - SPIN0)) * 0.35 * (1 - Math.exp(-d / 0.35)) + 0.12 * d
}
export const fatAt = (t) => 1 + 0.32 * clamp(prog(STAGES[0].a, END.start, t))
