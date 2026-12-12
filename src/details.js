import { compact } from './profile.js'
import * as T from 'three'
import { C, V, rand, cos, sin, tau, mesh, glow } from './art.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Irregular shelves of basalt, seed lanterns, hanging strands and tufts of luminous grass.
export function details(scene, cols) {
  const shards = [],
    blades = [],
    strings = [],
    sparks = []
  const colorize = (g, c) => {
    const a = g.attributes.position,
      b = []
    for (let j = 0; j < a.count; j++) b.push(...c.toArray())
    g.setAttribute('color', new T.Float32BufferAttribute(b, 3))
    return g
  }
  const palette = [0x123641, 0x28213f, 0x453353, 0x273957, 0x262041]
  for (let { x, z, r, top, bottom } of cols) {
    let near = Math.hypot(x, z - 55) < 34
    const n = compact ? (near ? 29 : 10) : near ? 48 : 25
    for (let i = 0; i < n; i++) {
      let a = (tau * i) / n,
        d = rand(0.88, 1.025) * r
      const s = rand(0.11, 0.24) * r,
        h = s * rand(0.6, 1.65)
      const px = x + cos(a) * d,
        pz = z + sin(a) * d,
        py = top - r * 0.15 - h * rand(0.22, 1.21)
      const g = compact ? new T.IcosahedronGeometry(1) : new T.DodecahedronGeometry(1, 0)
      const col = C(palette[~~rand(0, 5)])
      g.scale(s * 0.68, h, s * rand(0.65, 1.28))
      g.rotateZ(rand(-0.35, 0.35))
      g.rotateY(-a)
      g.translate(px, py, pz)
      if (py + h > 0.05) shards.push(colorize(g, col))
      if (top < 3.3 || i % 3 === 0) continue
      let len = rand(0.19, 0.98) * Math.min(top, r * 1.44)
      let prev
      const sx = px + cos(a) * s * 0.64,
        sz = pz + sin(a) * s * 0.64
      for (let k = 0; k <= 9; k++) {
        const v = k / 9
        const p = [sx + 0.19 * sin(v * 5 + a * 12), py + 0.28 * h - v * len, sz + 0.13 * cos(v * 4 + a * 9)]
        if (prev) {
          const c = C(i % 4 ? 0x13505b : 0x79285f, 1 - 0.41 * v)
          const w = rand(0.025, 0.09) * (1 - v * 0.72)
          strings.push(...prev, ...c.toArray(), ...p, ...c.toArray())
          if (k % 2 === 0) {
            const leaf = new T.OctahedronGeometry(1)
              .scale(w * 1.65, w * 3, w * 1.37)
              .rotateZ(0.76 * sin(k))
              .translate(...p)
            shards.push(colorize(leaf, c.multiplyScalar(rand(0.85, 2.1))))
          }
        }
        if (k === 9 && i % 2 === 1) sparks.push(...p)
        prev = p
      }
    }
    for (let i = 0; i < (compact ? (near ? 75 : 9) : near ? 140 : 29); i++) {
      const a = rand(0, tau),
        d = r * rand(0.38, 0.87),
        px = x + cos(a) * d,
        pz = z + sin(a) * d
      const h = rand(0.34, 1.05) * Math.min(1, r * 0.33),
        py = top - r * 0.047
      const color = C([0x128880, 0x1fc4a6, 0x7363d0, 0xdc578c][~~rand(0, 4)], rand(0.6, 1.6))
      for (let j = 0; j < 12; j++) {
        const u = rand(0, tau),
          dx = sin(u) * h,
          dz = cos(u) * h,
          b = rand(0.34, 0.79),
          w = rand(0.035, 0.088)
        const root = C(0x0d0c24)
        blades.push(
          px - dz * w,
          py,
          pz + dx * w,
          ...root.toArray(),
          px + dz * w,
          py,
          pz - dx * w,
          ...root.toArray(),
          px + dx * b,
          py + rand(0.46, 1) * h,
          pz + dz * b,
          ...color.toArray(),
        )
      }
    }
  }
  const batch = (arr) => {
    const attr = new T.InterleavedBuffer(new Float32Array(arr), 6),
      geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.InterleavedBufferAttribute(attr, 3, 0))
    geo.setAttribute('color', new T.InterleavedBufferAttribute(attr, 3, 3))
    return geo
  }
  scene.add(new T.LineSegments(batch(strings), new T.LineBasicMaterial({ vertexColors: true })))
  mesh(scene, batch(blades), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh(scene, mergeGeometries(shards), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }))
  const pts = new T.BufferGeometry()
  pts.setAttribute('position', new T.Float32BufferAttribute(sparks, 3))
  scene.add(new T.Points(pts, new T.PointsMaterial({ size: 0.123, color: C(0x47f9d6, 1.7) })))
  for (const [x, y, z, size] of [
    [12, 4, 44, 9],
    [18, 3.75, 46, 12],
    [10, 3, 60, 6],
    [-12, 4, 46, 11],
  ]) {
    const source = new T.PointLight(x < 0 ? 0x16e5ff : 0xff4822, size * 3, size, 1.62)
    source.position.set(x, y + 1.12, z)
    scene.add(source)
    glow(scene, source.color, size, x, y, z, 0.28)
  }
}
