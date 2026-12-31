import '@fontsource/bagel-fat-one/400.css'
import '@fontsource/ibm-plex-sans-kr/500.css'
import '@fontsource/ibm-plex-sans-kr/700.css'
import './style.css'
import { END, REVEAL } from './timeline.js'
import { createHud } from './hud.js'

const hud = createHud()
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const query = new URLSearchParams(location.search)
const frozen = import.meta.env.DEV && query.has('t') ? parseFloat(query.get('t')) : null

async function boot() {
  // 캔버스에 그리는 글자(현수막·복)가 있어 폰트를 먼저 받되, 느린 망에서는 오래 기다리지 않는다
  const fonts = Promise.all([document.fonts.load('64px "Bagel Fat One"', '컴퓨터학과가 복 다 먹음')])
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).catch(() => {})
  const { createWorld } = await import('./world.js')
  const world = createWorld(document.querySelector('#scene'))

  await world.warm()

  let t = calm ? REVEAL + 3 : 0, speed = 1, held = false, last = 0, time = 0, popped = 99, slow = 16, eased = 0
  const hold = (v) => { held = v; document.body.classList.toggle('held', v) }
  addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) hold(true) })
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => hold(false))
  addEventListener('contextmenu', (e) => { if (e.target.id === 'scene') e.preventDefault() })
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('button') && !e.repeat) hold(true) })
  addEventListener('keyup', (e) => { if (e.code === 'Space') hold(false) })
  hud.onReplay(() => { t = 0; popped = 99 })
  hud.onDraw(() => { popped = 0 })

  if (frozen !== null) {
    // 개발용: ?t=초 로 한 장면만 본다. 콘솔에서 __at(초) 로 옮길 수 있다
    document.body.classList.add('frozen')
    let at = frozen
    window.__at = (v) => { at = v; hud.update(v); world.render(v, v, 99) }
    const still = () => { window.__at(at); requestAnimationFrame(still) }
    return still()
  }
  const loop = (now) => {
    requestAnimationFrame(loop)
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now
    speed += ((held && t < END.start ? 2.3 : 1) - speed) * Math.min(1, dt * 8)
    t += dt * speed; time += dt * speed; popped += dt
    world.render(t, time, popped); hud.update(t)
    if (dt > 0) { slow += (dt * 1000 - slow) * 0.06; if (slow > 23 && now - eased > 900) { world.ease(); eased = now } }
  }
  clearTimeout(rescue); document.body.classList.remove('flat')
  document.body.classList.add('ready')
  requestAnimationFrame(loop)
}

// WebGL을 못 쓰거나 준비가 끝나지 않는 기기에서도 인사는 전한다 (늦게라도 준비되면 애니메이션을 시작)
const greet = () => { document.body.classList.add('ready', 'flat'); hud.update(REVEAL + 3) }
const rescue = setTimeout(greet, 12000)
boot().catch((err) => { console.error(err); clearTimeout(rescue); greet() })
