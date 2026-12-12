import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const V = (x, y, z) => new T.Vector3(x, y, z),
  C = (c, k = 1) => new T.Color(c).multiplyScalar(k)
export const tau = Math.PI * 2,
  { sin, cos, pow, abs, sqrt } = Math
let seed = 52707
export function rand(lo = 0, hi = 1) {
  seed = (seed * 16807) % 2147483647
  return lo + ((hi - lo) * seed) / 2147483647
}
export const ink = (color, k = 1, opts = {}) => new T.MeshBasicMaterial({ color: C(color, k), ...opts })
export const satin = (color, opts = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.57, metalness: 0.25, ...opts })
export function add(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export function mesh(p, g, m, ...pos) {
  return add(p, new T.Mesh(g, m), ...pos)
}
export const group = (p, ...pos) => add(p, new T.Group(), ...pos)
export const rod = (p, m, r, h, ...pos) => mesh(p, new T.CylinderGeometry(r, r, h, 12), m, ...pos)
export const ring = (p, m, r, w, ...pos) => mesh(p, new T.TorusGeometry(r, w, 6, 96), m, ...pos)
const ballGeo = new T.SphereGeometry(1, 20, 12)
export const ball = (p, m, r, ...pos) => {
  let b = mesh(p, ballGeo, m, ...pos)
  b.scale.setScalar(r)
  return b
}
export function cable(p, m, points, w, steps = 32) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => V(...a))), steps, w, 5), m)
}
export function bake(root) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map()
  root.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return
    if (!sets.has(o.material)) sets.set(o.material, [])
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    sets.get(o.material).push(geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)))
  })
  root.clear()
  for (const [m, geos] of sets) mesh(root, mergeGeometries(geos), m)
  return root
}
export function paint(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const halo = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  ;[1, 0.65, 0.27, 0.1, 0.035, 0].forEach((a, i) =>
    g.addColorStop([0, 0.06, 0.18, 0.37, 0.64, 1][i], 'rgba(255,255,255,' + a + ')'),
  )
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export function glow(p, c, s, x, y, z, k = 0.55) {
  const a = add(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: c,
        opacity: k,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
      }),
    ),
    x,
    y,
    z,
  )
  a.scale.set(s, s, 1)
  return a
}
// Tiling fractal field shared by the ocean, eroded cliffs, waterfalls and gas giant.
export function field() {
  const N = 512,
    data = new Uint8Array(N * N * 4),
    f = new Float32Array(N * N)
  for (let n = 4; n <= 512; n *= 2) {
    const a = Float32Array.from({ length: n * n }, () => rand(-1, 1)),
      get = (x, y) => a[(y % n) * n + (x % n)]
    for (let i = 0; i < f.length; i++) {
      const u = ((i % N) * n) / N,
        v = (Math.floor(i / N) * n) / N,
        x = ~~u,
        y = ~~v
      let h = u - x,
        k = v - y
      h *= h * (3 - 2 * h)
      k *= k * (3 - 2 * k)
      f[i] +=
        ((1 - k) * ((1 - h) * get(x, y) + h * get(x + 1, y)) +
          k * ((1 - h) * get(x, y + 1) + h * get(x + 1, y + 1))) *
        pow(4 / n, 0.72)
    }
  }
  const at = (x, y) => f[((y + N) % N) * N + ((x + N) % N)]
  for (let i = 0; i < f.length; i++) {
    const x = i % N,
      y = ~~(i / N),
      n = V((at(x - 1, y) - at(x + 1, y)) * 12, (at(x, y - 1) - at(x, y + 1)) * 12, 1).normalize()
    data.set(
      [127 + 126 * n.x, 127 + 126 * n.y, 127 + 126 * n.z, Math.max(0, Math.min(255, 127 + 85 * f[i]))],
      i * 4,
    )
  }
  const tex = new T.DataTexture(data, N, N)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}
