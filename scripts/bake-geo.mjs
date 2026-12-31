// Natural Earth(퍼블릭 도메인) 지도를 사이트에서 쓸 만큼만 줄여 src/geo.json 으로 굽는다.
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const load = (f) => {
  const t = JSON.parse(readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url)))
  return feature(t, t.objects.countries).features
}
const polys = (g) => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0) / 2)

function simplify(ring, eps) {
  // Douglas-Peucker
  const keep = new Uint8Array(ring.length); keep[0] = keep[ring.length - 1] = 1
  const mid = ring.length >> 1; keep[mid] = 1
  const stack = [[0, mid], [mid, ring.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop(); let best = 0, bi = -1
    const [x1, y1] = ring[a], [x2, y2] = ring[b], L = Math.hypot(x2 - x1, y2 - y1) || 1e-9
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((x2 - x1) * (y1 - ring[i][1]) - (x1 - ring[i][0]) * (y2 - y1)) / L
      if (d > best) { best = d; bi = i }
    }
    if (best > eps) { keep[bi] = 1; stack.push([a, bi], [bi, b]) }
  }
  return ring.filter((_, i) => keep[i])
}
function clip(ring, [x0, y0, x1, y1]) {
  const edges = [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]
  let out = ring
  for (const [ax, v, s] of edges) {
    const inp = out; out = []
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length]
      const ia = (a[ax] - v) * s >= 0, ib = (b[ax] - v) * s >= 0
      if (ia) out.push(a)
      if (ia !== ib) { const t = (v - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) }
    }
  }
  return out
}
const flat = (r, d) => r.flatMap(([x, y]) => [+x.toFixed(d), +y.toFixed(d)])

const world = []
for (const f of load('countries-50m.json')) for (const p of polys(f.geometry)) {
  if (area(p[0]) < 0.12) continue
  const r = simplify(p[0], 0.09)
  if (r.length > 3) world.push([f.id === '410' ? 1 : 0, flat(r, 2)])
}
const korea = [], near = []
const box = [98, 28, 158, 64]
for (const f of load('countries-10m.json')) {
  if (!['410', '408', '156', '392', '643'].includes(f.id)) continue
  for (const p of polys(f.geometry)) {
    const c = clip(p[0], box); if (c.length < 4) continue
    const kr = f.id === '410'
    if (area(c) < (kr ? 0.004 : 0.03)) continue
    const r = simplify(c, kr ? 0.025 : 0.04); if (r.length < 4) continue
    ;(kr ? korea : near).push(flat(r, 3))
  }
}
writeFileSync(new URL('../src/geo.json', import.meta.url), JSON.stringify({ world, korea, near }))
console.log(world.length, korea.length, near.length)
for (const r of korea) if (r[0] > 130) console.log('east isle', r.slice(0, 2))
