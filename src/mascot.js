import * as THREE from 'three'
import { canvasTexture, clamp, lerp, mat, mesh, smooth } from './util.js'

// 과잠 입고 양머리 수건을 쓴 동그란 호랑이. 우리 과 대표.
const ORANGE = '#f7932b', CREAM = '#fff3dc', INK = '#2b1420', CRIMSON = '#a3112f'

function skin() {
  return canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = ORANGE; g.fillRect(0, 0, w, h)
    const cx = w / 4
    // 줄무늬
    g.fillStyle = INK
    const wedge = (x, y, len, th, dir) => {
      g.beginPath(); g.moveTo(x, y - th); g.quadraticCurveTo(x + dir * len * 0.5, y - th * 0.6, x + dir * len, y + 6)
      g.quadraticCurveTo(x + dir * len * 0.5, y + th, x, y + th); g.fill()
    }
    for (const dir of [-1, 1]) for (const [y, len] of [[205, 52], [243, 62], [281, 50]]) wedge(cx + dir * 172, y, len, 11, -dir)
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * 0.75, 90 + i * 52, 120 - i * 6, 11, 0, 0, 7); g.fill() }
    // 이마의 王
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 10
    for (const [y, r] of [[118, 30], [139, 23], [160, 30]]) { g.beginPath(); g.moveTo(cx - r, y); g.lineTo(cx + r, y); g.stroke() }
    g.beginPath(); g.moveTo(cx, 118); g.lineTo(cx, 160); g.stroke()
    // 주둥이
    g.fillStyle = CREAM
    g.beginPath(); g.ellipse(cx, 292, 92, 60, 0, 0, 7); g.fill()
    // 과잠
    g.fillStyle = CRIMSON; g.fillRect(0, 352, w, h)
    g.fillStyle = CREAM; g.fillRect(0, 352, w, 9); g.fillRect(0, 367, w, 5)
    g.fillStyle = '#7d0a22'; g.fillRect(cx - 2, 372, 4, 140)
    g.fillStyle = CREAM; g.font = '900 46px Georgia, serif'; g.textAlign = 'center'; g.fillText('K', cx + 62, 420)
    for (const y of [392, 418]) { g.beginPath(); g.arc(cx, y, 6, 0, 7); g.fill() }
  })
}

export function createMascot() {
  const root = new THREE.Group()          // 위치·크기
  const ball = new THREE.Group()          // 몸통 기울기
  ball.position.y = 0.98
  root.add(ball)
  const sph = new THREE.SphereGeometry(1, 48, 32)

  const body = mesh(sph, mat('#fff', { map: skin(), roughness: 0.7 }))
  ball.add(body)

  const ink = new THREE.MeshStandardMaterial({ color: INK, roughness: 0.25 })
  const on = (yaw, pitch, r = 1) => new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(r)
  const face = (obj, yaw, pitch, r) => { obj.position.copy(on(yaw, pitch, r)); obj.lookAt(on(yaw, pitch, 5)); ball.add(obj); return obj }

  // 눈: 평소 / 웃음
  const open = [], happy = []
  for (const s of [-1, 1]) {
    const eye = new THREE.Group()
    const b = mesh(sph, ink, 0, 0, 0, { cast: false }); b.scale.set(0.105, 0.155, 0.05)
    const hi = mesh(sph, new THREE.MeshBasicMaterial({ color: '#fff' }), 0.035, 0.06, 0.045, { cast: false }); hi.scale.setScalar(0.036)
    eye.add(b, hi); open.push(face(eye, s * 0.36, 0.23, 0.985))
    const arc = mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 20, Math.PI), ink, 0, 0, 0, { cast: false })
    const ag = new THREE.Group(); ag.add(arc); arc.position.y = -0.05; happy.push(face(ag, s * 0.36, 0.23, 1.0))
    const blush = mesh(sph, mat('#ff7d79'), 0, 0, 0, { cast: false }); blush.scale.set(0.13, 0.08, 0.03)
    face(blush, s * 0.62, 0.02, 0.985)
  }

  // 입
  const mouth = new THREE.Group(); face(mouth, 0, -0.2, 0.9)
  const inner = mesh(sph, new THREE.MeshBasicMaterial({
    map: canvasTexture(128, 128, (g) => { g.fillStyle = '#5a0718'; g.fillRect(0, 0, 128, 128) }), color: '#fff',
  }), 0, 0, 0, { cast: false, receive: false }); inner.scale.set(0.46, 0.46, 0.15)
  const deep = mesh(sph, new THREE.MeshBasicMaterial({ color: '#22000a' }), 0, 0.04, 0.03, { cast: false, receive: false }); deep.scale.set(0.34, 0.33, 0.14)
  const tongue = mesh(sph, mat('#ff6f7d'), 0, -0.27, 0.07, { cast: false }); tongue.scale.set(0.24, 0.12, 0.1)
  const lip = mesh(new THREE.TorusGeometry(0.46, 0.05, 12, 40), mat('#e87a1c'), 0, 0, 0.02, { cast: false })
  mouth.add(inner, deep, tongue, lip)
  const smile = new THREE.Group(); face(smile, 0, -0.1, 1.0)
  for (const s of [-1, 1]) { const a = mesh(new THREE.TorusGeometry(0.08, 0.021, 8, 16, Math.PI), ink, s * 0.08, 0, 0, { cast: false }); a.rotation.z = Math.PI; smile.add(a) }
  const nose = mesh(sph, ink, 0, 0, 0, { cast: false }); nose.scale.set(0.075, 0.05, 0.04)
  face(nose, 0, 0.03, 1.0)

  // 양머리 수건: 붉은 양의 해(정미년)
  const towel = mat('#fffdf6', { roughness: 1 })
  const hat = new THREE.Group(); hat.rotation.x = -0.3; ball.add(hat)
  hat.add(mesh(new THREE.SphereGeometry(1.045, 40, 12, 0, Math.PI * 2, 0, 0.72), new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: 1, side: THREE.DoubleSide })))
  const hem = mesh(new THREE.TorusGeometry(1.045 * Math.sin(0.72), 0.075, 12, 48), towel, 0, 1.045 * Math.cos(0.72), 0); hem.rotation.x = Math.PI / 2; hat.add(hem)
  for (const s of [-1, 1]) {
    const bun = new THREE.Group(); bun.position.set(s * 0.93, 0.62, 0.12); bun.rotation.y = s * 0.55
    bun.add(mesh(new THREE.TorusGeometry(0.2, 0.105, 14, 28), towel), mesh(new THREE.TorusGeometry(0.075, 0.07, 12, 20), towel, 0, 0, 0.05))
    ball.add(bun)
    const ear = mesh(sph, ORANGE, s * 0.5, 0.98, -0.02); ear.scale.set(0.24, 0.26, 0.12); ear.rotation.z = -s * 0.4; ball.add(ear)
    const pink = mesh(sph, '#ffc9a8', s * 0.5, 0.98, 0.07, { cast: false }); pink.scale.set(0.14, 0.16, 0.06); pink.rotation.z = -s * 0.4; ball.add(pink)
  }

  // 팔(과잠 소매), 발, 꼬리
  const arms = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.88, -0.22, 0.25); ball.add(g)
    const sleeve = mesh(sph, CREAM, s * 0.14, 0, 0); sleeve.scale.set(0.27, 0.19, 0.2)
    const hand = mesh(sph, ORANGE, s * 0.36, 0, 0); hand.scale.setScalar(0.15)
    const cuff = mesh(new THREE.TorusGeometry(0.135, 0.04, 8, 20), CRIMSON, s * 0.27, 0, 0); cuff.rotation.y = Math.PI / 2
    g.add(sleeve, hand, cuff); return g
  })
  const feet = [-1, 1].map((s) => { const f = mesh(sph, '#e87a1c', s * 0.42, 0.1, 0.38); f.scale.set(0.3, 0.17, 0.4); root.add(f); return f })
  const tail = new THREE.Group(); ball.add(tail); tail.position.set(0.55, -0.45, -0.7)
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [0.5, 0.05, -0.1], [0.85, 0.45, -0.1], [0.75, 0.95, -0.05], [0.98, 1.2, 0]].map((p) => new THREE.Vector3(...p)))
  tail.add(mesh(new THREE.TubeGeometry(curve, 28, 0.105, 10), mat('#fff', {
    map: canvasTexture(256, 8, (g) => { g.fillStyle = ORANGE; g.fillRect(0, 0, 256, 8); g.fillStyle = INK; for (let i = 0; i < 5; i++) g.fillRect(60 + i * 42, 0, 17, 8) }),
  })))
  const tip = mesh(sph, ink, 0.98, 1.2, 0); tip.scale.setScalar(0.115); tail.add(tip)

  const mouthPos = new THREE.Vector3(), forward = new THREE.Vector3()

  return {
    root, mouthPos, forward, ball,
    update({ time, inhale, rush, scale, fat, pitch, joy, gulp, hop, walk }) {
      root.scale.setScalar(scale)
      root.position.y = hop
      const puff = inhale * (0.04 + rush * 0.05) * Math.sin(time * 26) + gulp * 0.1
      const breathe = Math.sin(time * 2.4) * 0.012
      const w = fat + puff + breathe
      ball.scale.set(w * (1 + inhale * 0.03), lerp(1, fat, 0.75) - puff * 0.6 - breathe, w)
      ball.position.y = 0.98 * ball.scale.y
      ball.rotation.x = -pitch * 0.62 - inhale * 0.06
      ball.rotation.z = joy * Math.sin(time * 4.2) * 0.07 + walk * Math.sin(time * 9) * 0.06
      ball.rotation.y = 0.2 * (1 - joy) * Math.sin(time * 0.9) * (1 - inhale * 0.6)

      const o = Math.max(inhale, joy * 0.42)
      mouth.visible = o > 0.05
      mouth.scale.set(o * (1 + Math.sin(time * 31) * 0.03 * inhale), o * (joy && !inhale ? 0.8 : 1), lerp(0.75, 1, o))
      smile.visible = !mouth.visible
      nose.position.copy(on(0, 0.03 + o * 0.12, 1.0))

      const blink = time % 3.4 < 0.12 ? 0.1 : 1
      const isHappy = joy > 0.5
      open.forEach((e) => { e.visible = !isHappy; e.scale.y = blink * (1 - inhale * 0.18) })
      happy.forEach((e) => { e.visible = isHappy })

      arms.forEach((a, i) => {
        const s = i ? 1 : -1
        a.rotation.z = s * (lerp(-0.35, 0.25, inhale) + joy * (0.95 + Math.sin(time * 8.4) * 0.25) + Math.sin(time * 24) * 0.09 * inhale)
      })
      feet.forEach((f, i) => { f.position.y = 0.1 + walk * Math.max(0, Math.sin(time * 9 + i * Math.PI)) * 0.2; f.position.x = (i ? 1 : -1) * 0.42 * fat })
      tail.rotation.z = Math.sin(time * 3) * 0.12 + inhale * Math.sin(time * 17) * 0.06

      root.updateMatrixWorld(true)
      mouthPos.set(0, 0, 0.12).applyMatrix4(mouth.matrixWorld)
      forward.copy(on(0, -0.1)).transformDirection(ball.matrixWorld)
    },
  }
}

// 입 앞에서 도는 바람
export function createWind() {
  const pos = [], uv = [], seed = [], idx = []
  const N = 22, SEG = 40
  for (let n = 0; n < N; n++) {
    const a0 = (n / N) * Math.PI * 2 * 5.3, turns = 1.5 + (n % 3) * 0.35, len = 3.2 + (n % 4) * 0.5, base = pos.length / 3
    for (let i = 0; i <= SEG; i++) {
      const k = i / SEG, r = 0.1 + 1.75 * k ** 1.25, a = a0 + k * turns * Math.PI, z = k * len
      for (const s of [-1, 1]) { const rr = r + s * 0.022 * (0.4 + k); pos.push(Math.cos(a) * rr, Math.sin(a) * rr, z); uv.push(k, s); seed.push((n * 0.618) % 1) }
      if (i < SEG) { const b = base + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2) }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1))
  g.setIndex(idx)
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { time: { value: 0 }, power: { value: 0 } },
    vertexShader: 'attribute float seed; varying vec2 u; varying float s; void main(){u=uv;s=seed;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float time,power; varying vec2 u; varying float s;
      void main(){ float f=fract(u.x*.9+time*1.7+s); float a=smoothstep(.45,.9,f)*smoothstep(1.,.93,f);
      a*=smoothstep(1.,.6,u.x)*smoothstep(0.,.1,u.x)*(1.-u.y*u.y*.6); gl_FragColor=vec4(1.,.97,.88,a*power*.85); }`,
  })
  const w = new THREE.Mesh(g, m); w.frustumCulled = false
  const target = new THREE.Vector3()
  return {
    mesh: w,
    update(mascot, time, power, scale) {
      w.visible = power > 0.01
      w.position.copy(mascot.mouthPos)
      w.lookAt(target.copy(mascot.mouthPos).add(mascot.forward))
      w.scale.setScalar(scale)
      m.uniforms.time.value = time; m.uniforms.power.value = clamp(power) * smooth(0, 0.6, power)
    },
  }
}
