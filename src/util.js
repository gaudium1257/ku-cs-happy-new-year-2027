import * as THREE from 'three'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a, b, k) => a + (b - a) * k
export const prog = (a, b, x) => clamp((x - a) / (b - a))
export const smooth = (a, b, x) => { const k = prog(a, b, x); return k * k * (3 - 2 * k) }
export const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2)
export const backOut = (k) => 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

// 폰에서 컴파일도 그리기도 가벼운 무광 재질. roughness가 낮은 것만 광택을 준다
export const mat = (color, { roughness = 1, ...o } = {}) => (roughness < 0.45 ? new THREE.MeshPhongMaterial({ color, shininess: 60, specular: '#555', ...o }) : new THREE.MeshLambertMaterial({ color, ...o }))

export function mesh(geo, material, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, typeof material === 'object' ? material : mat(material))
  m.position.set(x, y, z)
  m.castShadow = o.cast ?? true
  m.receiveShadow = o.receive ?? true
  return m
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export const DISPLAY = '"Bagel Fat One", "Apple SD Gothic Neo", sans-serif'
