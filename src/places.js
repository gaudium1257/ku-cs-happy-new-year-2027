import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import geo from './geo.json'
import { EARTH_KM, S as AT } from './timeline.js'
import { canvasTexture, DISPLAY, mat, mesh, rng } from './util.js'

export const HOME = [127.0325, 37.5895] // 고려대학교 안암캠퍼스
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0)
const dummy = new THREE.Object3D()

function scatter(geometry, material, items) {
  const m = new THREE.InstancedMesh(geometry, material, items.length)
  const c = new THREE.Color()
  items.forEach((it, i) => {
    dummy.position.set(it.x, it.y ?? 0, it.z); dummy.rotation.set(0, it.r ?? 0, 0)
    dummy.scale.set(it.sx ?? it.s ?? 1, it.sy ?? it.s ?? 1, it.sz ?? it.s ?? 1); dummy.updateMatrix()
    m.setMatrixAt(i, dummy.matrix); if (it.c) m.setColorAt(i, c.set(it.c))
  })
  m.castShadow = m.receiveShadow = true
  m.computeBoundingSphere()
  return m
}
const disc = (r, color, y) => { const m = mesh(new THREE.CircleGeometry(r, 72), mat(color, { roughness: 1 }), 0, y, 0, { cast: false }); m.rotation.x = -Math.PI / 2; return m }
const place = () => { const g = new THREE.Group(), plate = new THREE.Group(), props = new THREE.Group(); g.add(plate, props); return { group: g, plate, props } }

/* ---------- 안암 ---------- */
function anam() {
  const p = place(), R = rng(7), S = p.props
  p.plate.add(disc(17, '#7f9a5a', 0))
  const plaza = disc(3.1, '#e6cfae', 0.012); plaza.scale.y = 0.72; p.plate.add(plaza)
  const path = mesh(new THREE.PlaneGeometry(2, 5), mat('#e6cfae', { roughness: 1 }), 0, 0.01, -3.6, { cast: false }); path.rotation.x = -Math.PI / 2; p.plate.add(path)
  const road = mesh(new THREE.PlaneGeometry(60, 2.4), mat('#6d6a78', { roughness: 1 }), 0, 0.014, 4.6, { cast: false }); road.rotation.x = -Math.PI / 2; p.plate.add(road)
  for (let i = -12; i < 13; i++) { const d = mesh(new THREE.PlaneGeometry(0.7, 0.1), mat('#ffe9b8'), i * 1.4, 0.02, 4.6, { cast: false }); d.rotation.x = -Math.PI / 2; p.plate.add(d) }

  // 본관: 화강암 고딕, 가운데 탑
  const hall = new THREE.Group(); hall.position.z = -6.6; S.add(hall)
  const stone = mat('#cbbfb0'), trim = mat('#e4dacb'), slate = mat('#59607a')
  const gable = (w, h, d) => { const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2) }
  hall.add(mesh(box(1.7, 4.7, 1.7), stone), mesh(box(1.9, 0.18, 1.9), trim, 0, 4.7, 0), mesh(box(1.9, 0.14, 1.9), trim, 0, 2.7, 0))
  for (const x of [-0.8, -0.27, 0.27, 0.8]) for (const z of [-0.8, 0.8]) hall.add(mesh(box(0.3, 0.32, 0.25), trim, x, 4.88, z))
  for (const x of [-0.92, 0.92]) hall.add(mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.2, 8), stone, x, 2.6, 0.8), mesh(new THREE.ConeGeometry(0.3, 0.6, 8), slate, x, 5.5, 0.8))
  const lit = []
  for (const s of [-1, 1]) {
    hall.add(mesh(box(2.7, 2.2, 1.4), stone, s * 2.1, 0, 0), mesh(gable(2.7, 0.75, 1.6), slate, s * 2.1, 2.2, 0))
    hall.add(mesh(box(1.1, 2.6, 1.8), stone, s * 3.7, 0, 0.1)); const g = mesh(gable(1.9, 0.9, 1.3), slate, s * 3.7, 2.6, 0.1); g.rotation.y = Math.PI / 2; hall.add(g)
    for (let i = 0; i < 5; i++) for (const y of [0.4, 1.3]) lit.push({ x: s * (1.15 + i * 0.47), y, z: 0.71 })
    for (const y of [0.5, 1.5]) lit.push({ x: s * 3.7, y, z: 1.01, s: 1.2 })
  }
  for (const y of [1.6, 3.2]) for (const x of [-0.35, 0.35]) lit.push({ x, y, z: 0.86, s: 1.3 })
  hall.add(scatter(box(0.2, 0.5, 0.03), new THREE.MeshBasicMaterial({ color: '#ffe08a' }), lit))
  const door = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24, 1, false, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), '#5b2b2a', 0, 0.85, 0.86); hall.add(door, mesh(box(0.84, 0.86, 0.1), '#5b2b2a', 0, 0, 0.86))

  // 대학가의 기본 옵션, 현수막
  const banner = mesh(new THREE.PlaneGeometry(4.6, 0.74), new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide, toneMapped: false,
    map: canvasTexture(920, 148, (g) => {
      g.fillStyle = '#a3112f'; g.fillRect(0, 0, 920, 148); g.fillStyle = '#fff'
      g.font = `74px ${DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('컴퓨터학과가 복 다 먹음', 460, 78)
    }),
  }), 0, 3.35, -3.4, { cast: false }); S.add(banner)
  for (const x of [-2.36, 2.36]) S.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.9, 8), '#8a6a55', x, 1.95, -3.4))

  // 나무
  const leaf = [], trunk = [], leafC = ['#4f8a4c', '#6aa352', '#3f7850', '#e7b13d']
  for (let i = 0; i < 70; i++) {
    const s = R() < 0.5 ? -1 : 1, x = s * (2.9 + R() * 9), z = 2.4 - R() * 17
    if (Math.abs(x) < 4.9 && z < -5 && z > -8.6) continue
    if (Math.abs(x) > 3.4 && Math.abs(x) < 7.4 && z > -4.6 && z < 0.4) continue
    const k = 0.7 + R() * 0.6; trunk.push({ x, z, s: k }); leaf.push({ x, z, y: 0.95 * k, s: k, r: R() * 6, c: leafC[(R() * 4) | 0] })
  }
  for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 0.95 + R() * 0.4, z = 6.5 + R() * 2.6, k = 0.5 + R() * 0.35; trunk.push({ x, z, s: k }); leaf.push({ x, z, y: 0.95 * k, s: k, r: R() * 6, c: leafC[(R() * 4) | 0] }) }
  S.add(scatter(new THREE.IcosahedronGeometry(0.62, 1), mat('#fff', { flatShading: true }), leaf), scatter(new THREE.CylinderGeometry(0.09, 0.12, 0.8, 6).translate(0, 0.4, 0), mat('#7a5238'), trunk))

  // 참살이길 가게들
  const walls = [], roofs = [], wins = [], wc = ['#f6d6b8', '#f3b8a0', '#cfe0d5', '#f7e6a6', '#d9c4e3'], rc = ['#a3112f', '#38607f', '#d9782d', '#4d7a59']
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const x = s * (4 + (i % 2) * 1.75), z = -0.3 - i * 0.95, h = 1.1 + R() * 0.9
    walls.push({ x, z, sx: 1.4, sy: h, sz: 0.85, c: wc[(R() * 5) | 0] }); roofs.push({ x, z, y: h, sx: 1.55, sy: 0.16, sz: 1, c: rc[(R() * 4) | 0] })
    for (const dx of [-0.35, 0.35]) wins.push({ x: x + dx, y: 0.45, z: z + 0.43, s: 1.4 })
  }
  S.add(scatter(box(1, 1, 1), mat('#fff'), walls), scatter(box(1, 1, 1), mat('#fff'), roofs), scatter(box(0.24, 0.26, 0.03), new THREE.MeshBasicMaterial({ color: '#ffe08a' }), wins))
  for (const [x, z, r, c] of [[-9, -20, 8, '#51795a'], [8, -22, 9, '#476f5b'], [0, -27, 10, '#5b8562']]) { const m = mesh(new THREE.SphereGeometry(r, 24, 12), c, x, -r * 0.35, z, { cast: false }); m.scale.y = 0.75; S.add(m) }
  return p
}

/* ---------- 평면 지도 공통 ---------- */
const project = (km) => { const kx = (111.32 * Math.cos((HOME[1] * Math.PI) / 180)) / km, ky = 110.9 / km; return (lon, lat) => [(lon - HOME[0]) * kx, -(lat - HOME[1]) * ky] }
function land(rings, P, depth, color, side) {
  const gs = rings.map((r) => {
    const pts = []; for (let i = 0; i < r.length; i += 2) { const [x, z] = P(r[i], r[i + 1]); pts.push(new THREE.Vector2(x, -z)) }
    return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -depth, 0)
  })
  const g = mergeGeometries(gs.map((x) => { const n = x.toNonIndexed ? (x.index ? x.toNonIndexed() : x) : x; return n }), false)
  // 윗면 / 옆면 색 구분
  const c = new Float32Array(g.attributes.position.count * 3), top = new THREE.Color(color), sd = new THREE.Color(side), n = g.attributes.normal
  for (let i = 0; i < n.count; i++) (n.getY(i) > 0.5 ? top : sd).toArray(c, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return mesh(g, mat('#fff', { vertexColors: true, roughness: 0.95 }), 0, 0, 0, { cast: false })
}
export function inside(ring, x, y) {
  let k = false
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) if (ring[i + 1] > y !== ring[j + 1] > y && x < ((ring[j] - ring[i]) * (y - ring[i + 1])) / (ring[j + 1] - ring[i + 1]) + ring[i]) k = !k
  return k
}
const peak = new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0)

/* ---------- 서울 ---------- */
export const SEOUL = [127.018, 37.701, 127.055, 37.688, 127.083, 37.694, 127.096, 37.686, 127.094, 37.646, 127.112, 37.62, 127.104, 37.594, 127.116, 37.557, 127.135, 37.565, 127.177, 37.581, 127.183, 37.546, 127.153, 37.53, 127.145, 37.503, 127.16, 37.497, 127.14, 37.474, 127.124, 37.465, 127.098, 37.457, 127.086, 37.444, 127.066, 37.43, 127.035, 37.44, 127.036, 37.464, 127.01, 37.455, 126.988, 37.46, 126.965, 37.438, 126.93, 37.447, 126.903, 37.434, 126.88, 37.47, 126.872, 37.488, 126.82, 37.475, 126.815, 37.495, 126.83, 37.51, 126.824, 37.54, 126.795, 37.538, 126.767, 37.555, 126.8, 37.6, 126.855, 37.573, 126.885, 37.59, 126.903, 37.62, 126.905, 37.648, 126.95, 37.652, 126.98, 37.658, 126.994, 37.68]
const HAN = [[126.5, 37.76], [126.68, 37.67], [126.795, 37.607], [126.83, 37.588], [126.87, 37.568], [126.905, 37.548], [126.93, 37.533], [126.95, 37.517], [126.975, 37.51], [127, 37.515], [127.015, 37.533], [127.045, 37.533], [127.07, 37.523], [127.1, 37.522], [127.112, 37.54], [127.13, 37.555], [127.18, 37.577], [127.23, 37.545], [127.35, 37.51]]

function river(P, w) {
  const curve = new THREE.CatmullRomCurve3(HAN.map(([a, b]) => { const [x, z] = P(a, b); return new THREE.Vector3(x, 0, z) }))
  const pts = curve.getSpacedPoints(160), v = [], ix = []
  pts.forEach((q, i) => { const n = pts[Math.min(i + 1, 160)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(); for (const s of [-1, 1]) v.push(q.x - n.z * s * w, 0, q.z + n.x * s * w); if (i < 160) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals()
  const water = mat('#3f9be0', { roughness: 0.35, side: THREE.DoubleSide })
  return { pts, flat: (y) => mesh(g, water, 0, y, 0, { cast: false }) }
}

/* ---------- 안암과 서울 사이: 동네 ---------- */
function town() {
  const p = place(), R = rng(33), S = p.props, C = 1.2
  p.plate.add(disc(22, '#c9beb0', 0))
  const lots = [], walls = [], roofs = [], leaf = [], wc = ['#fff0dc', '#ffd9b5', '#f4c3b4', '#dbe6ee', '#f7e6a6'], rc = ['#a3112f', '#38607f', '#d9782d', '#4d7a59', '#7a5a86']
  for (let i = -17; i <= 17; i++) for (let j = -17; j <= 17; j++) {
    const x = i * C, z = j * C, r = Math.hypot(x, z); if (r < 1.7 || r > 20.5) continue
    const park = R() < 0.14
    lots.push({ x, z, c: park ? '#7fae5e' : ['#b9c391', '#d9cdb4', '#a9bd84'][(R() * 3) | 0] })
    for (const [dx, dz] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) {
      if (park || R() < 0.2) { leaf.push({ x: x + dx, z: z + dz, y: 0.2, s: 0.17 + R() * 0.08, c: ['#4f8a4c', '#6aa352', '#e7b13d'][(R() * 3) | 0] }); continue }
      const h = 0.22 + R() * R() * 0.75; walls.push({ x: x + dx, z: z + dz, sx: 0.36, sz: 0.36, sy: h, c: wc[(R() * 5) | 0] })
      if (h < 0.5) roofs.push({ x: x + dx, z: z + dz, y: h, c: rc[(R() * 5) | 0] })
    }
  }
  p.plate.add(scatter(box(0.98, 0.03, 0.98), mat('#fff', { roughness: 1 }), lots))
  S.add(scatter(box(1, 1, 1), mat('#fff'), walls), scatter(new THREE.ConeGeometry(0.3, 0.2, 4).rotateY(Math.PI / 4).translate(0, 0.1, 0), mat('#fff', { flatShading: true }), roofs), scatter(new THREE.IcosahedronGeometry(1, 0), mat('#fff', { flatShading: true }), leaf))
  return p
}

/* ---------- 서울과 대한민국 사이: 수도권 ---------- */
function metro() {
  const p = place(), P = project(AT.metro.unit), R = rng(44), S = p.props, rings = [...geo.korea, ...geo.near]
  p.plate.add(disc(60, '#3f9fe0', -0.24), land(geo.near, P, 0.2, '#9fca78', '#7d9b7c'), land(geo.korea, P, 0.22, '#8ac167', '#c98f5c'), river(P, 0.07).flat(0.015))
  const hills = [], blocks = [], trees = []
  const ground = () => { for (;;) { const lon = 126 + R() * 3.4, lat = 36.2 + R() * 3.1, [x, z] = P(lon, lat); if (Math.hypot(x, z) > 1.5 && rings.some((r) => inside(r, lon, lat))) return [x, z] } }
  for (let i = 0; i < 90; i++) { const [x, z] = ground(), k = 0.45 + R() * 0.6; hills.push({ x, z, sx: k, sz: k, sy: k * (0.7 + R() * 0.6), r: R() * 6, c: ['#5f9361', '#4f8a55', '#6fa565'][(R() * 3) | 0] }) }
  for (let i = 0; i < 46; i++) { const [x, z] = ground(); for (let n = 0; n < 13; n++) blocks.push({ x: x + (R() - 0.5) * 1.1, z: z + (R() - 0.5) * 1.1, sx: 0.13, sz: 0.13, sy: 0.12 + R() * 0.38, c: ['#fff4e2', '#ffd9b5', '#f4c3b4', '#cfdcea', '#fbe7a9'][(R() * 5) | 0] }) }
  for (let i = 0; i < 420; i++) { const [x, z] = ground(); trees.push({ x, z, sx: 0.1, sz: 0.1, sy: 0.28, c: R() < 0.5 ? '#3f7f4b' : '#5c9a50' }) }
  S.add(scatter(peak, mat('#fff', { flatShading: true }), [...hills, ...trees]), scatter(box(1, 1, 1), mat('#fff'), blocks))
  return p
}

const puff = () => mergeGeometries([[0, 0, 0, 0.5], [0.5, -0.06, 0.05, 0.36], [-0.5, -0.08, 0, 0.34], [0.15, 0.22, -0.05, 0.36]].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 10, 7).translate(x, y, z)))

function seoul() {
  const p = place(), P = project(AT.seoul.unit), R = rng(21), S = p.props
  p.plate.add(disc(8.2, '#8ac167', -0.22), land([SEOUL], P, 0.22, '#d8d3b8', '#b98d6c'))
  const { pts, flat } = river(P, 0.19)
  p.plate.add(flat(0.012), flat(-0.2))

  const mts = [[126.985, 37.652, 1.1, 1.5], [127.01, 37.675, 0.9, 1.25], [126.955, 37.635, 0.8, 0.95], [127.08, 37.665, 0.8, 0.95], [126.963, 37.447, 0.85, 1.05], [127.05, 37.444, 0.75, 0.8], [126.988, 37.551, 0.42, 0.42]]
    .map(([a, b, s, h]) => { const [x, z] = P(a, b); return { x, z, sx: s, sz: s, sy: h, r: a * 50, c: '#5f9361' } })
  S.add(scatter(peak, mat('#fff', { flatShading: true }), mts))
  const cols = ['#fff4e2', '#ffd9b5', '#f4c3b4', '#cfdcea', '#e8e0f0', '#fbe7a9'], blocks = [], q = new THREE.Vector3()
  for (let i = 0; i < 2600 && blocks.length < 520; i++) {
    const lon = 126.76 + R() * 0.43, lat = 37.43 + R() * 0.27; if (!inside(SEOUL, lon, lat)) continue
    const [x, z] = P(lon, lat); q.set(x, 0, z)
    if (Math.hypot(x, z) < 1.15 || pts.some((r) => r.distanceToSquared(q) < 0.12) || mts.some((m) => Math.hypot(m.x - x, m.z - z) < m.sx * 0.95)) continue
    const south = lat < 37.53 && lon > 126.99 ? 1.7 : 1
    blocks.push({ x, z, sx: 0.12 + R() * 0.12, sz: 0.12 + R() * 0.12, sy: (0.12 + R() * R() * 0.5) * south, r: 0.3, c: cols[(R() * 6) | 0] })
  }
  S.add(scatter(box(1, 1, 1), mat('#fff'), blocks))
  // 남산타워 · 롯데타워 · 63빌딩 · 경복궁
  const at = (lon, lat) => { const g = new THREE.Group(), [x, z] = P(lon, lat); g.position.set(x, 0, z); S.add(g); return g }
  const n = at(126.988, 37.551); n.add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 10), '#fff', 0, 0.7, 0), mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.18, 14), '#e8edf5', 0, 1.08, 0), mesh(new THREE.ConeGeometry(0.035, 0.6, 8), '#d2203f', 0, 1.45, 0))
  const l = at(127.1025, 37.5126); l.add(mesh(new THREE.CylinderGeometry(0.06, 0.24, 2.3, 18), mat('#bfe0f5', { roughness: 0.3 }), 0, 1.15, 0))
  const s = at(126.94, 37.5165); s.add(mesh(box(0.26, 1, 0.16), mat('#e8b04a', { roughness: 0.3 })))
  const k = at(126.977, 37.5796); k.add(mesh(box(0.62, 0.14, 0.36), '#e9ddc8'), mesh(box(0.5, 0.16, 0.26), '#a63a34', 0, 0.14, 0)); const roof = mesh(new THREE.ConeGeometry(0.46, 0.24, 4).rotateY(Math.PI / 4), '#4a5a66', 0, 0.42, 0); roof.scale.z = 0.62; k.add(roof)
  return p
}

/* ---------- 대한민국 ---------- */
function korea() {
  const p = place(), P = project(AT.korea.unit), R = rng(5), S = p.props
  const dokdo = [131.84, 37.21, 131.9, 37.21, 131.9, 37.27, 131.84, 37.27]
  // 지구본이 드러나기 시작하면 바다와 이웃 땅은 지구본에 넘겨준다
  p.around = new THREE.Group(); p.around.add(disc(80, '#3f9fe0', -0.24), land(geo.near, P, 0.2, '#9fca78', '#7d9b7c'))
  p.plate.add(p.around, land([...geo.korea, dokdo], P, 0.24, '#8ed069', '#c98f5c'))
  const m = []
  for (const [a, b, s] of [[128.45, 38.1, 1], [128.65, 37.75, 0.8], [128.95, 37.1, 0.95], [128.45, 36.95, 0.7], [127.85, 36.55, 0.65], [129, 36.4, 0.6], [127.7, 35.33, 1], [128.1, 35.75, 0.7], [127.2, 35.5, 0.5], [126.53, 33.37, 0.95], [128.85, 35.75, 0.5]]) { const [x, z] = P(a, b); m.push({ x, z, sx: 0.3 * s, sz: 0.3 * s, sy: 0.55 * s, r: a * 9, c: R() < 0.5 ? '#4f9a57' : '#5fae5c' }) }
  for (const [a, b] of [[126.3, 39.8], [127.3, 40.6], [128.5, 41.2], [128.08, 41.99], [126.6, 40.9], [127, 39.2]]) { const [x, z] = P(a, b); m.push({ x, z, sx: 0.4, sz: 0.4, sy: 0.6, r: a, c: '#8fae83' }) }
  const [dx, dz] = P(131.87, 37.24); m.push({ x: dx - 0.03, z: dz, sx: 0.05, sz: 0.05, sy: 0.16, c: '#8a7a68' }, { x: dx + 0.04, z: dz, sx: 0.045, sz: 0.045, sy: 0.12, c: '#8a7a68' })
  S.add(scatter(peak, mat('#fff', { flatShading: true }), m))
  const b = []
  for (const [a, c, n] of [[129.05, 35.18, 14], [128.6, 35.87, 11], [127.38, 36.35, 10], [126.85, 35.16, 10], [129.3, 35.54, 7], [127.15, 35.82, 6], [128.88, 37.75, 4], [126.53, 33.5, 5], [127.73, 37.88, 4]]) { const [x, z] = P(a, c); for (let i = 0; i < n; i++) b.push({ x: x + (R() - 0.5) * 0.36, z: z + (R() - 0.5) * 0.3, sx: 0.07, sz: 0.07, sy: 0.1 + R() * 0.24, c: ['#fff4e2', '#ffd9b5', '#f4c3b4', '#dfe9f3'][(R() * 4) | 0] }) }
  S.add(scatter(box(1, 1, 1), mat('#fff'), b))
  const boats = [], clouds = [], rings = [...geo.korea, ...geo.near]
  while (boats.length < 34) { const lon = 121 + R() * 12, lat = 30.5 + R() * 8; if (rings.some((r) => inside(r, lon, lat))) continue; const [x, z] = P(lon, lat); boats.push({ x, z, y: -0.24, r: R() * 6, c: ['#fff', '#ffd566', '#ff8f8f'][(R() * 3) | 0] }) }
  S.add(scatter(mergeGeometries([box(0.34, 0.08, 0.13), new THREE.ConeGeometry(0.1, 0.32, 3).translate(0, 0.24, 0).deleteAttribute('uv')].map((g) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); return n })), mat('#fff'), boats))
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 4.2 + R() * 9; clouds.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.9 + R() * 0.5, s: 0.6 + R() * 0.5, sy: 0.4 }) }
  S.add(scatter(puff(), mat('#fff', { roughness: 1 }), clouds))
  return p
}

/* ---------- 지구 ---------- */
export const dir = (lon, lat) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; return new THREE.Vector3(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)) }
export const CITIES = [[139.7, 35.7], [135.5, 34.7], [116.4, 39.9], [121.5, 31.2], [114.2, 22.3], [121.5, 25], [121, 14.6], [105.8, 21], [100.5, 13.7], [103.8, 1.35], [106.8, -6.2], [77.2, 28.6], [72.9, 19], [106.9, 47.9], [151.2, -33.9], [55.3, 25.2], [29, 41], [31.2, 30], [36.8, -1.3], [18.4, -33.9], [3.4, 6.5], [2.35, 48.9], [-0.1, 51.5], [-3.7, 40.4], [13.4, 52.5], [-74, 40.7], [-79.4, 43.7], [-122.4, 37.8], [-99.1, 19.4], [-77, -12], [-46.6, -23.5], [-58.4, -34.6], [-157.9, 21.3], [174.8, -36.8]]

function globe(maxTex) {
  const W = Math.min(4096, maxTex), H = W / 2
  const tex = canvasTexture(W, H, (g) => {
    const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#8fd0ee'); sea.addColorStop(0.25, '#3f9fe0'); sea.addColorStop(0.5, '#2f8ad6'); sea.addColorStop(0.8, '#3f9fe0'); sea.addColorStop(1, '#a5d9f0')
    g.fillStyle = sea; g.fillRect(0, 0, W, H)
    const ground = g.createLinearGradient(0, 0, 0, H)
    for (const [k, c] of [[0, '#fff'], [0.1, '#f4fbff'], [0.17, '#a9cf9c'], [0.27, '#7cc065'], [0.36, '#d8c878'], [0.43, '#b5cc68'], [0.5, '#58ae5b'], [0.6, '#86c265'], [0.66, '#dbbd74'], [0.75, '#8cc56c'], [0.85, '#f4fbff'], [1, '#fff']]) ground.addColorStop(k, c)
    g.lineJoin = 'round'
    for (const [kr, r] of geo.world) {
      // 날짜변경선을 넘는 나라(러시아 등)는 이어 붙여 양쪽 끝에 한 번씩 그린다
      const xs = [r[0]]; for (let i = 2; i < r.length; i += 2) { const p = xs[xs.length - 1]; let x = r[i]; while (x - p > 180) x -= 360; while (x - p < -180) x += 360; xs.push(x) }
      const polar = Math.abs(xs[xs.length - 1] - xs[0]) > 180
      for (const off of [-360, 0, 360]) {
        g.beginPath(); xs.forEach((x, i) => g.lineTo(((x + off + 180) / 360) * W, ((90 - r[i * 2 + 1]) / 180) * H))
        if (polar) { g.lineTo(((xs[xs.length - 1] + off + 180) / 360) * W, H); g.lineTo(((xs[0] + off + 180) / 360) * W, H) }
        g.closePath(); g.fillStyle = kr ? '#e0304f' : ground; g.fill()
        if (!polar) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = W / 3000; g.stroke() }
      }
    }
  })
  const group = new THREE.Group(), ball = new THREE.Group(); group.add(ball)
  ball.add(mesh(new THREE.SphereGeometry(1, 128, 80), mat('#fff', { map: tex, roughness: 0.85 }), 0, 0, 0, { cast: false }))
  const R = rng(9), sky = new THREE.InstancedMesh(puff(), mat('#fff', { roughness: 1 }), 90), yUp = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i < 90; i++) { const d = dir(R() * 360, (Math.asin(R() * 1.8 - 0.9) * 180) / Math.PI); dummy.position.copy(d).multiplyScalar(1.045); dummy.quaternion.setFromUnitVectors(yUp, d); const k = 0.05 + R() * 0.05; dummy.scale.set(k, k * 0.5, k * 0.8); dummy.updateMatrix(); sky.setMatrixAt(i, dummy.matrix) }
  sky.frustumCulled = false; ball.add(sky)
  const air = new THREE.Mesh(new THREE.SphereGeometry(1.09, 64, 40), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 n,v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 n,v; void main(){float f=clamp(-dot(normalize(n),normalize(v)),0.,1.);gl_FragColor=vec4(.55,.8,1.,smoothstep(0.,.42,f)*.55);}',
  })); group.add(air)
  const up = dir(...HOME), a = (HOME[0] * Math.PI) / 180, east = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a)), south = new THREE.Vector3().crossVectors(east, up)
  const base = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, up, south)).invert()
  const axis = new THREE.Vector3(1, 0, 0.28).normalize(), q = new THREE.Quaternion(), v = new THREE.Vector3()
  const turn = (spin, out) => out.setFromAxisAngle(axis, spin).multiply(base)
  return {
    group,
    point: (d, spin, R, out) => out.copy(d).applyQuaternion(turn(spin, q)).multiplyScalar(R).add(v.set(0, -R, 0)),
    update(R, spin, drop) {
      turn(spin, ball.quaternion); ball.scale.setScalar(R); sky.scale.setScalar(0.92 + 0.08 * (1 - THREE.MathUtils.smoothstep(R, 8, 15))); air.scale.setScalar(R); group.position.y = -R - drop
    },
  }
}

export function createPlaces(maxTex) {
  const flat = [anam(), town(), seoul(), metro(), korea()], g = globe(maxTex)
  flat.forEach((p, i) => { p.group.position.y = -0.03 * i })
  return { flat, globe: g, radiusAt: (unit) => EARTH_KM / unit, project }
}
