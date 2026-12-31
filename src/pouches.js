import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import geo from './geo.json'
import { CITIES, HOME, SEOUL, dir, inside } from './places.js'
import { END, EARTH_KM, LAST, S, STAGES, rushAt, spinAt, unitAt } from './timeline.js'
import { DISPLAY, canvasTexture, clamp, lerp, mat, rng, smooth } from './util.js'

const WORDS = ['복', '福', 'LUCK', 'SUERTE', 'CHANCE', 'GLÜCK', 'FORTUNA', 'УДАЧА', 'حظ', 'भाग्य', 'โชค', 'BAHATI', 'MAY MẮN', 'ŞANS', 'SORTE', '運']
const SILK = ['#d81f45', '#e8467c', '#1f9a83', '#2f6fd0', '#f2b21c', '#7d48b8', '#f0622d']
const BURST = 64, STREAM = 560
const flyAt = (t) => lerp(1, 0.42, rushAt(t)) // 뒤로 갈수록 순식간에 빨려든다

function shapes() {
  const lathe = (pts, n = 14) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n)
  const body = lathe([[0.001, -0.5], [0.3, -0.47], [0.47, -0.3], [0.52, -0.08], [0.42, 0.14], [0.24, 0.27], [0.15, 0.33], [0.22, 0.4], [0.36, 0.56], [0.31, 0.56], [0.12, 0.4]])
  body.scale(1, 1, 0.72)
  const rope = [new THREE.TorusGeometry(0.17, 0.045, 5, 12).rotateX(Math.PI / 2).translate(0, 0.33, 0)]
  for (const s of [-1, 1]) rope.push(new THREE.CapsuleGeometry(0.03, 0.2, 1, 5).rotateZ(s * 0.5).translate(s * 0.13, 0.2, 0.24), new THREE.SphereGeometry(0.06, 6, 5).translate(s * 0.2, 0.08, 0.31))
  return { body, rope: mergeGeometries(rope.map((g) => g.toNonIndexed())), decal: new THREE.PlaneGeometry(0.62, 0.62).translate(0, -0.12, 0.4) }
}

export function createPouches(places) {
  const R = rng(2027), list = []
  const cities = CITIES.map((c) => ({ lon: c[0], lat: c[1] }))
  const flatHome = (s) => {
    for (;;) {
      if (s.id === 'anam') { const x = (R() - 0.5) * 7.4, z = -4.8 + R() * 12; if (Math.hypot(x, z) > 1.9 && !(z < -2.6 && Math.abs(x) < 2.6)) return new THREE.Vector3(x, 0.42 + (Math.abs(x) > 3.2 && z < 0.3 ? 1.6 : 0), z); continue }
      if (s.id === 'town' || s.id === 'metro') { const a = R() * 6.28, r = 1.5 + R() * 5; return new THREE.Vector3(Math.cos(a) * r * 0.75, 0.75, Math.sin(a) * r) }
      const seoul = s.id === 'seoul', lon = seoul ? 126.78 + R() * 0.4 : 125.9 + R() * 4, lat = seoul ? 37.43 + R() * 0.26 : 33.2 + R() * 5.2
      if (seoul ? !inside(SEOUL, lon, lat) : !geo.korea.some((r) => inside(r, lon, lat))) continue
      const [x, z] = places.project(s.unit)(lon, lat); if (Math.hypot(x, z) < 1.4) continue
      return new THREE.Vector3(x, 0.45, z)
    }
  }
  const pick = (o) => ({ phase: R() * 6.28, color: SILK[(R() * SILK.length) | 0], side: R() < 0.5 ? -1 : 1, ...o })
  STAGES.forEach((s, i) => {
    for (let n = 0; n < s.pouches; n++) {
      const u = (n + R() * 0.8) / s.pouches
      const go = lerp(s.a, i === LAST ? s.b - 0.4 : s.b, i === LAST ? u ** 0.7 : u) // 마지막엔 점점 촘촘하게
      const p = pick({ i, go, fly: flyAt(go), size: lerp(0.6, 0.52, i / LAST) * (0.8 + R() * 0.45), cell: i < 4 ? (R() * 2) | 0 : i === 4 ? 0 : (R() * 16) | 0, globe: i >= 5 })
      if (!p.globe) p.home = flatHome(s)
      else {
        let c; do c = cities[(R() * cities.length) | 0]; while (i === 5 && dir(c.lon, c.lat).dot(dir(...HOME)) < 0.62)
        p.home = dir(c.lon + (R() - 0.5) * 24, clamp(c.lat + (R() - 0.5) * 20, -60, 70))
      }
      list.push(p)
    }
  })
  // 화면 밖 사방에서 쉬지 않고 날아드는 복. 갈수록 많아진다
  for (let n = 0; n < STREAM; n++) {
    const u = ((n + R()) / STREAM) ** 0.5, go = lerp(1, END.start - 0.42, u), a = n * 2.39996
    list.push(pick({ i: 8, go, fly: flyAt(go) * 1.25, size: 0.45 + R() * 0.3, cell: go < S.korea.key ? (R() * 2) | 0 : (R() * 16) | 0, home: new THREE.Vector3(Math.cos(a) * 5.6, Math.sin(a) * 10, -2 + R() * 5) }))
  }
  // 엔딩에서 쏟아지는 복
  for (let n = 0; n < BURST; n++) {
    const a = n * 2.39996, r = 2.6 + 5.2 * Math.sqrt(R())
    list.push({ i: 9, home: new THREE.Vector3(Math.cos(a) * r * 0.72, 1.2 + Math.sin(a) * r * 0.62, -2.5 - R() * 5), go: R() * 0.35, size: 0.55 + R() * 0.45, phase: R() * 6.28, color: SILK[1 + ((R() * 6) | 0)], cell: n % 3 === 0 ? (R() * 16) | 0 : n % 2, side: 1 })
  }
  list.push({ i: 10, size: 1.5, phase: 0, color: SILK[4], cell: 0, side: 1, home: new THREE.Vector3() }) // 버튼으로 꺼내는 복

  const g = shapes(), n = list.length
  const body = new THREE.InstancedMesh(g.body, mat('#fff', { roughness: 0.5, side: THREE.DoubleSide }), n)
  const rope = new THREE.InstancedMesh(g.rope, mat('#ffd566', { roughness: 0.4 }), n)
  const atlas = canvasTexture(1024, 1024, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff1b8'; c.strokeStyle = 'rgba(90,5,25,.4)'; c.lineJoin = 'round'
    WORDS.forEach((w, k) => {
      c.font = `100px ${DISPLAY}`; const f = Math.min(184, (214 / c.measureText(w).width) * 100); c.font = `${f}px ${DISPLAY}`
      const x = (k % 4) * 256 + 128, y = ((k / 4) | 0) * 256 + 134; c.lineWidth = f / 14; c.strokeText(w, x, y); c.fillText(w, x, y)
    })
  })
  const dm = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.35, transparent: false, toneMapped: false })
  dm.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=(uv+cell)/4.;') }
  const cell = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.decal.setAttribute('cell', cell)
  const decal = new THREE.InstancedMesh(g.decal, dm, n)
  rope.instanceMatrix = decal.instanceMatrix = body.instanceMatrix
  const col = new THREE.Color()
  list.forEach((p) => { p.rgb = new THREE.Color(p.color) }); body.setColorAt(0, col)
  body.castShadow = true
  const group = new THREE.Group(); group.add(body, rope, decal)
  for (const m of [body, rope, decal]) m.frustumCulled = false

  const o = new THREE.Object3D(), P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), right = new THREE.Vector3(), upv = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), tilt = new THREE.Quaternion(), e = new THREE.Euler()
  const homeAt = (p, t, out) => {
    const bob = Math.sin(t * 2.6 + p.phase) * 0.07
    if (!p.globe) { const k = STAGES[p.i].unit / unitAt(t); return out.copy(p.home).multiplyScalar(k).setY(p.home.y + bob) }
    const rad = EARTH_KM / unitAt(t); places.globe.point(p.home, spinAt(t), rad, out)
    return out.add(P1.copy(out).setY(out.y + rad).normalize().multiplyScalar(0.34 + bob))
  }
  return {
    group,
    // 방금 삼킨 순간들: 배가 꿀렁
    gulpAt: (t) => { let v = 0; for (const p of list) if (p.i < 9) { const d = t - p.go - p.fly; if (d > 0 && d < 0.22) v = Math.max(v, 1 - d / 0.22) } return v },
    update(t, time, mascot, camera, popped) {
      const M = mascot.mouthPos, F = mascot.forward
      right.crossVectors(Y, F).normalize(); upv.crossVectors(F, right)
      let live = 0
      for (const p of list) {
        let s = 0, spin = 0
        if (p.i < 9) {
          const f = (t - p.go) / p.fly, st = STAGES[p.i]
          if (f < 1 && (p.i === 8 ? f > 0 : t > st.a - 0.6)) {
            s = p.size
            if (p.i < 8 && p.i) s *= smooth(st.a - 0.6, st.a - 0.2, t)
            if (f <= 0) { homeAt(p, t, o.position); const shake = smooth(-0.6, 0, f); o.position.x += Math.sin(t * 40 + p.phase) * 0.04 * shake; o.position.y += shake * 0.16 }
            else {
              if (p.i === 8) { P0.copy(M).addScaledVector(right, p.home.x).addScaledVector(upv, p.home.y).addScaledVector(F, p.home.z); P1.copy(P0).addScaledVector(F, 1.5) }
              else {
                homeAt(p, p.go, P0); P0.y += 0.16
                if (!p.globe) P1.copy(P0).setY(P0.y + 1.5)
                else P1.copy(P0).add(P2.set(P0.x, P0.y + EARTH_KM / unitAt(p.go), P0.z).normalize().multiplyScalar(3.2))
              }
              P2.copy(M).addScaledVector(F, 3.4)
              const q = f ** 1.7, i = 1 - q
              o.position.set(0, 0, 0).addScaledVector(P0, i * i * i).addScaledVector(P1, 3 * i * i * q).addScaledVector(P2, 3 * i * q * q).addScaledVector(M, q * q * q)
              const r = 1.2 * Math.sin(Math.PI * q) * p.side, a = p.phase + q * 7
              o.position.addScaledVector(right, Math.cos(a) * r).addScaledVector(upv, Math.sin(a) * r)
              s *= lerp(1, 0.32, smooth(0.6, 1, q)); spin = q * 9 * p.side
            }
          }
        } else if (p.i === 9) {
          const d = t - END.start - 1.15 - p.go
          if (d > 0) {
            const q = 1 - (1 - clamp(d / 1.1)) ** 3
            o.position.lerpVectors(M, p.home, q); o.position.y += Math.sin(Math.PI * q) * 1.6 + Math.sin(time * 1.1 + p.phase) * 0.16 * q
            s = p.size * Math.min(1, d * 4); spin = (1 - q) * 9
          }
        } else if (popped < 1.5) {
          const q = clamp(popped / 0.9)
          o.position.copy(M).addScaledVector(F, q * 3.2); o.position.y += Math.sin(q * Math.PI * 0.75) * 2.4
          s = p.size * Math.min(1, popped * 5) * (1 - smooth(1.15, 1.5, popped)); spin = (1 - q) * 7
        }
        if (s < 0.001) continue
        o.scale.setScalar(s)
        o.quaternion.copy(camera.quaternion).multiply(tilt.setFromEuler(e.set(0, Math.sin(time * 1.3 + p.phase) * 0.4, spin + Math.sin(time * 2 + p.phase) * 0.12)))
        o.updateMatrix(); body.setMatrixAt(live, o.matrix); body.setColorAt(live, p.rgb); cell.setXY(live, p.cell % 4, 3 - ((p.cell / 4) | 0)); live++
      }
      body.count = rope.count = decal.count = live
      body.instanceColor.needsUpdate = cell.needsUpdate = true
      body.instanceMatrix.needsUpdate = true
    },
  }
}
