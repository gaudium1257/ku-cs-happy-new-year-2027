import { END, OVERFLOW, REVEAL, countAt } from './timeline.js'

const CHEERS = [
  '올해는 모든 과제가 첫 제출에 통과하길!',
  '세그폴트 없는 한 해 보내세요.',
  '수강신청은 1초 만에 전부 성공하길!',
  '팀플마다 든든한 팀원만 만나길!',
  '학점은 오르고 버그는 내리길!',
  '코딩테스트 보는 족족 붙길!',
  '새벽 디버깅 대신 꿀잠 자는 한 해!',
  '머지할 때마다 충돌 0건이길!',
  '인턴도 취업도 대학원도 원하는 대로!',
]
const $ = (s) => document.querySelector(s)
const fmt = new Intl.NumberFormat('ko-KR')

export function createHud() {
  const el = { hud: $('#hud'), count: $('#count'), note: $('#note'), end: $('#end'), cheer: $('#cheer'), draw: $('#draw'), share: $('#share'), replay: $('#replay') }
  const cache = new Map()
  const set = (node, text) => { if (cache.get(node) !== text) { cache.set(node, text); node.textContent = text; return true } }
  const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls) }
  let ended = null, pick = 0

  // 엔딩 글자를 한 자씩 튀어나오게 쪼갠다 (읽기 프로그램에는 aria-label 한 문장)
  let n = 0
  document.querySelectorAll('#end h1 [data-pop]').forEach((line) => {
    const chars = [...line.textContent]; line.textContent = ''
    for (const ch of chars) { const s = document.createElement('span'); s.textContent = ch === ' ' ? '\u00a0' : ch; s.style.setProperty('--n', n++); line.append(s) }
  })

  function update(t) {
    const done = t >= REVEAL
    if (done !== ended) { ended = done; document.body.classList.toggle('ended', done); el.end.inert = !done; el.end.setAttribute('aria-hidden', String(!done)); el.hud.setAttribute('aria-hidden', String(done)) }
    document.body.classList.toggle('leaving', (t >= END.start || t < 0.9) && !done)
    if (done) return
    const c = countAt(t); set(el.count, fmt.format(c)); el.count.classList.toggle('broken', c < 0)
    const note = t >= OVERFLOW.at && t < OVERFLOW.fix + 0.9 ? (t < OVERFLOW.fix ? '복이 너무 많아서 int 오버플로!' : 'long long으로 바꿨어요') : ''
    if (set(el.note, note)) el.note.classList.toggle('on', !!note)
  }

  const say = (text) => { set(el.cheer, text); restart(el.cheer, 'in') }
  set(el.cheer, CHEERS[0])
  return {
    update,
    onReplay: (fn) => el.replay.addEventListener('click', fn),
    onDraw: (fn) => {
      el.draw.addEventListener('click', () => { pick = (pick + 1 + Math.floor(Math.random() * (CHEERS.length - 1))) % CHEERS.length; say(CHEERS[pick]); fn() })
      el.share.addEventListener('click', async () => {
        const url = location.origin + location.pathname
        try {
          if (navigator.share) return await navigator.share({ title: document.title, text: '컴퓨터학과가 전 세계 복을 다 먹었어요. 새해 복 많이 받으세요!', url })
          await navigator.clipboard.writeText(url); say('링크를 복사했어요. 친구에게 붙여 넣어 주세요!')
        } catch (e) { if (e.name !== 'AbortError') say(`이 주소를 보내 주세요: ${url}`) }
      })
    },
  }
}
