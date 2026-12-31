import * as THREE from 'three'
import { createMascot, createWind } from './mascot.js'
import { createPlaces } from './places.js'
import { createPouches } from './pouches.js'
import { createSky } from './sky.js'
import { END, REVEAL, S, STAGES, rushAt, windAt, blend, fatAt, inhaleAt, spinAt, unitAt } from './timeline.js'
import { inOut, lerp, prog, smooth } from './util.js'

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.5, 700)
  scene.fog = new THREE.Fog('#fff', 20, 60)
  const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#dfe8ff', '#b98a78', 1.4)
  sun.position.set(6, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.04; sun.shadow.radius = 4
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 40 })
  scene.add(sun, hemi)

  const sky = createSky(), places = createPlaces(renderer.capabilities.maxTextureSize), mascot = createMascot(), wind = createWind(), pouches = createPouches(places)
  scene.add(sky.mesh, ...places.flat.map((p) => p.group), places.globe.group, mascot.root, wind.mesh, pouches.group)

  let sharp = 2
  function resize() {
    const w = innerWidth, h = innerHeight, asp = w / h
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, sharp)); renderer.setSize(w, h, false)
    camera.aspect = asp
    // 폭이 좁은 폰에서도 가로로 보이는 범위를 일정하게
    camera.fov = Math.max(asp > 0.8 ? 40 : 46, (2 * Math.atan(0.212 / asp) * 180) / Math.PI)
    camera.updateProjectionMatrix(); sky.u.aspect.value = asp
  }
  addEventListener('resize', resize); resize()

  const c1 = new THREE.Color(), c2 = new THREE.Color(), look = new THREE.Vector3()
  const mix = (a, b, k) => c1.set(a).lerp(c2.set(b), k)

  function render(t, time, popped) {
    const { from, to, k } = blend(t), unit = unitAt(t)
    const ending = t >= END.start, joy = smooth(REVEAL - 0.25, REVEAL, t)
    const inhale = inhaleAt(t)

    // 지역들: 하나의 줌 값(unit)에 맞춰 쉬지 않고 작아진다
    places.flat.forEach((p, n) => {
      const ratio = STAGES[n].unit / unit
      p.group.visible = ratio > 0.035 && (n === 0 || t >= STAGES[n - 1].key)
      if (!p.group.visible) return
      p.group.position.y = -0.03 * n - 0.03 * Math.max(0, ratio - 1) // 다음 지역이 위로 비치지 않게
      p.group.scale.setScalar(ratio * smooth(0.035, 0.09, ratio) + 1e-4)
      if (p.around) p.around.visible = ratio > 0.8
      const grow = n ? smooth(Math.log(16), Math.log(4), Math.log(ratio)) : 1
      p.props.visible = grow > 0.01
      p.props.scale.set(1, Math.max(0.01, grow * Math.min(1, ratio ** -0.6) * (1 + inhale * 0.035 * Math.sin(time * 34))), 1)
    })
    places.globe.group.visible = t >= S.korea.key
    if (places.globe.group.visible) places.globe.update(places.radiusAt(unit), spinAt(t), 0.34 * Math.min(1, S.korea.unit / unit) * (1 - smooth(S.asia.key, S.earth.key, t)))

    // 카메라
    const c = {}; for (const f of ['pitch', 'dist', 'y', 'z']) c[f] = lerp(from.cam[f], to.cam[f], k)
    const intro = 1 - inOut(prog(0, 1.6, t)), pitch = (c.pitch * Math.PI) / 180, dist = c.dist - intro * 5.5
    look.set(0, c.y - intro * 0.9, c.z)
    const sway = Math.sin(time * 0.35) * 0.05
    camera.position.set(Math.sin(sway) * dist, look.y + Math.sin(pitch) * dist, c.z + Math.cos(pitch) * Math.cos(sway) * dist)
    const rush = rushAt(t) * inhale, shake = inhale * (0.012 + rush * 0.05); camera.position.x += Math.sin(time * 47) * shake; camera.position.y += Math.cos(time * 53) * shake
    camera.lookAt(look); camera.updateMatrixWorld()

    // 우리 과
    const scale = lerp(from.size, to.size, k)
    let hop = 0
    if (ending) hop = Math.sin(Math.PI * prog(END.start + 0.75, END.start + 1.35, t)) * 1.3 + joy * Math.abs(Math.sin(time * 4.2)) * 0.16
    if (popped < 0.4) hop += Math.sin((Math.PI * popped) / 0.4) * 0.35
    const swell = ending ? smooth(END.start + 0.1, END.start + 0.9, t) * (1 - smooth(REVEAL - 0.3, REVEAL + 0.1, t)) * 0.16 : 0
    mascot.update({ time, inhale, rush, scale, fat: fatAt(t) + swell, pitch, joy, gulp: pouches.gulpAt(t), hop, walk: smooth(S.asia.key, S.earth.key, t) * (1 - smooth(END.start, END.start + 0.4, t)) })
    wind.update(mascot, windAt(t), inhale * (1 + rush * 0.8), scale * (1 + rush * 0.75))
    pouches.update(t, time, mascot, camera, popped)

    // 하늘과 빛
    sky.u.top.value.copy(mix(from.sky[0], to.sky[0], k)); sky.u.bottom.value.copy(mix(from.sky[1], to.sky[1], k)); scene.fog.color.copy(c1)
    scene.fog.near = lerp(from.fog[0], to.fog[0], k); scene.fog.far = lerp(from.fog[1], to.fog[1], k)
    sun.color.copy(mix(from.light[0], to.light[0], k)); sun.intensity = lerp(from.light[1], to.light[1], k); hemi.intensity = lerp(from.fill, to.fill, k)
    sky.u.sun.value = 1 - smooth(STAGES[0].key + 0.4, STAGES[0].key + 2.6, t)
    sky.u.stars.value = smooth(S.asia.key, S.earth.key, t) * (1 - smooth(END.start, END.start + 0.8, t))
    sky.u.rays.value = smooth(END.start + 0.7, REVEAL + 0.3, t); sky.u.time.value = time; sky.u.rush.value = rush; sky.u.wind.value = windAt(t)
    const zoom = 1 - rush * 0.13; if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix() }
    sky.u.horizon.value = Math.min(1.2, 0.5 + (0.5 * Math.tan(pitch)) / Math.tan((camera.fov * Math.PI) / 360))
    look.set(0, 1.1, 0).project(camera); sky.u.center.value.set(look.x * 0.5 + 0.5, look.y * 0.5 + 0.5)
    renderer.render(scene, camera)
  }
  // 셰이더와 텍스처를 미리 올려 두어 재생 중에 멈칫하지 않게 한다
  const warm = async () => { await Promise.race([renderer.compileAsync(scene, camera), new Promise((r) => setTimeout(r, 2500))]); for (const s of STAGES) render(s.key, s.key, 99); render(REVEAL + 1, 1, 0.3); render(0, 0, 99) }
  // 버거운 기기에서는 선명도를 한 단계씩 낮춰 끊김을 막는다
  const ease = () => { if (sharp > 1) { sharp = Math.max(1, sharp - 0.35); resize() } }
  return { render, warm, ease }
}
