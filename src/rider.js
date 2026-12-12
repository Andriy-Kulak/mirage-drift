import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, pow } = Math
const ink = '#0e112a',
  plum = '#311c47',
  jade = '#17677d',
  gold = '#fcb150',
  brass = '#ac5223',
  cream = '#fff5ad',
  ice = '#5bfffa'

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.flipY = false
  return map
}

// Eyespot scales, veins, speckles and the wavy line just inside the scalloped margin
function wingPrint(hind) {
  return paint(1536, 1024, (c) => {
    c.scale(1.5, 1.6)
    let seed = 420
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const path = (str, color, width) => {
      const p = new Path2D(str)
      if (width) {
        c.strokeStyle = color
        c.lineWidth = width
        c.stroke(p)
      } else {
        c.fillStyle = color
        c.fill(p)
      }
    }
    const spot = (x, y, w, h, color, angle = 0) => {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, w, h, angle, 0, TAU)
      c.fill()
    }
    const gradient = (g, colors) => {
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
      return g
    }
    const base = gradient(c.createLinearGradient(120, 40, 800, 540), [
      ink,
      '#273588',
      '#3e51b0',
      '#1474a6',
      '#19d2cc',
      '#2075b2',
      '#222756',
      '#180e36',
    ])
    c.fillStyle = base
    c.fillRect(0, 0, 1024, 640)
    for (let k = 0; k < 9; k++) {
      const x = (k * 1024) / 9
      path(
        `M-80 60 Q${x - 34} 290 ${x} 640 L${x + 110} 640 Q${x + 95} 280 -80 60`,
        k % 2 ? '#03224540' : '#21f7ec20',
      )
    }
    // Streaks radiating out along the structural ribs
    c.globalCompositeOperation = 'lighter'
    for (let k = 0; k < 1150; k++) {
      const x = rand() * 1220,
        y = rand() * 600 + 28
      spot(
        x,
        y,
        rand() * 85,
        0.3 + rand() * 1.1,
        rand() > 0.45 ? '#5efac014' : '#ff98fe13',
        Math.atan2(y - 120, x + 80),
      )
    }
    c.globalCompositeOperation = 'source-over'
    for (let k = 0; k <= 9; k++) {
      const x = (k * 1024) / 9
      const line = `M-80 60 Q${x + 5} 290 ${x} 640`
      path(line, '#0c204168', 15)
      path(line, '#0614289b', 6)
      path(`M-80 60 Q${x + 11} 290 ${x + 5} 640`, '#71ffff92', 2)
    }
    for (let k = 0; k < 9; k++) {
      const x = (1024 * k) / 9,
        m = x + 57
      const edge = `M${x} 394 Q${m - 16} 566 ${x + 114} 394 V660 H${x}Z`
      path(edge, '#131236ee')
      path(edge, '#8c55d4', 6)
      path(`M${x + 4} 425 Q${m - 12} 600 ${x + 110} 425`, '#fec455', 7)
      spot(m, 559, 38, 27, '#00889d', -0.1)
      spot(m, 564, 28, 19, '#50eee8', -0.1)
      spot(m, 570, 15, 13, '#e5fff9')
      spot(m - 40, 520, 6, 10, cream)
      spot(m + 40, 520, 6, 10, cream)
      path(`M${x} 596 Q${m} 639 ${x + 114} 596`, '#ee8367', 5)
    }
    c.fillStyle = gold
    c.fillRect(0, 626, 1024, 14)
    c.fillStyle = cream
    c.fillRect(0, 636, 1024, 4)
    const leading = gradient(c.createLinearGradient(0, 0, 0, 201), [
      '#f9ffff',
      '#00e6f5',
      '#122244',
      '#2e1d60',
      '#03173000',
    ])
    c.fillStyle = leading
    c.fillRect(0, 0, 1024, 202)
    for (let i = 0; i < 20; i++) {
      const x = i * 56
      spot(x, 49, 21, 9, '#52fbff', -0.12)
      spot(x + 26, 67, 8, 5, cream)
    }
    path('M0 76 C375 305 651 58 1070 125 Q520 102 343 260 Q220 167 0 130Z', '#111330d1')
    path('M0 126 C341 353 585 63 1070 125', '#35fff5', 6)
    path('M0 132 C341 359 585 69 1070 131', '#acfff2', 2)
    for (let k = 0; k < 3500; k++) {
      const x = rand() * 1024,
        y = rand() * 640,
        r = pow(rand(), 4) * 3
      spot(x, y, r, r, rand() > 0.3 ? '#b2ffef6e' : '#00082d8a')
    }
    function eye(x, y, s) {
      c.save()
      c.translate(x, y)
      c.rotate(-0.23)
      c.scale(s, s)
      spot(
        0,
        0,
        217,
        199,
        gradient(c.createRadialGradient(0, 0, 70, 0, 0, 204), ['#ffc500', '#ff0047a8', '#ff127800']),
      )
      path(
        'M-245 -43 C-94 -67 -80 -149 10 -146 C105 -151 138 -75 221 -54 Q159 -22 126 47 C68 182 -87 157 -144 41 Q-163 0 -245 -43Z',
        '#10112a',
      )
      ;[
        [174, 145, '#211248'],
        [158, 137, '#ff8261'],
        [153, 132, ink],
        [142, 122, '#ff6b27'],
        [132, 109, '#ffb342'],
        [117, 93, cream],
        [101, 85, '#a53532'],
        [92, 78, ink],
        [70, 60, '#154280'],
        [63, 54, ice],
        [49, 45, ink],
      ].forEach(([a, b, k]) => spot(0, 0, a, b, k))
      for (let i = 0; i < 40; i++)
        spot(133 * cos((i * TAU) / 40), 111 * sin((i * TAU) / 40), 7, 2.6, cream, (i * TAU) / 40)
      path('M-3 -60 Q5 -8 36 0 Q4 4 -2 64 Q-11 4 -38 0 Q-9 -7 -3 -60Z', cream)
      spot(24, -33, 13, 11, '#fff')
      c.restore()
    }
    if (hind) eye(488, 262, 0.85)
    else {
      eye(537, 278, 1)
      eye(828, 244, 0.39)
      eye(267, 300, 0.31)
    }
  })
}

function silk() {
  return paint(512, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    ;['#ffaf27', '#f93514', '#bb0126', '#f21d0a', '#ff6740'].forEach((k, i) => g.addColorStop(i / 4, k))
    c.fillStyle = g
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = gold
    for (const y of [4, 12, 113, 121]) c.fillRect(0, y, 512, 3)
    for (let i = 0; i < 11; i++) {
      const x = 32 + i * 45
      c.beginPath()
      c.moveTo(x - 17, 64)
      c.lineTo(x, 41)
      c.lineTo(x + 17, 64)
      c.lineTo(x, 87)
      c.closePath()
      c.strokeStyle = '#ff9d3388'
      c.lineWidth = 4
      c.stroke()
    }
    c.fillRect(456, 0, 6, 128)
    c.fillRect(470, 0, 12, 128)
    c.fillStyle = cream
    c.fillRect(464, 0, 4, 128)
  })
}

// A parameterized sheet for the flexible surfaces
function sheet(parent, n, m, map, light = 0.4) {
  const geo = new T.BufferGeometry(),
    count = (n + 1) * (m + 1)
  const pos = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage)
  const uv = new T.BufferAttribute(new Float32Array(count * 2), 2)
  const index = []
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const a = i * (m + 1) + j,
        b = a + m + 1
      uv.setXY(a, i / n, j / m)
      if (i < n && j < m) index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  geo.setIndex(index)
  geo.setAttribute('position', pos)
  geo.setAttribute('uv', uv)
  const mat = new T.MeshStandardMaterial({
    map,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: light,
    side: T.DoubleSide,
    roughness: 0.74,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  parent.add(mesh)
  return (func) => {
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) func(i / n, j / m, pos, i * (m + 1) + j)
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
}

function sculpture(parent) {
  const pieces = [[], [], []]
  function add(geo, color, x, y, z, rx = 0, ry = 0, rz = 0, metal = 0) {
    geo.rotateX(rx)
    geo.rotateY(ry)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    const col = new T.Color(color),
      count = geo.attributes.position.count,
      colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) col.toArray(colors, i * 3)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces[metal].push(geo)
  }
  function gem(color, x, y, z, a, b = a, d = a, rx = 0, ry = 0, rz = 0, metal = 0) {
    const segments = a + b + d > 0.5 ? 28 : 12
    add(new T.SphereGeometry(1, segments, segments / 2).scale(a, b, d), color, x, y, z, rx, ry, rz, metal)
  }
  function cord(color, r, points, metal = 0) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    add(new T.TubeGeometry(curve, points.length * 4, r, 6), color, 0, 0, 0, 0, 0, 0, metal)
  }
  // A tapered curved solid around an implicit centering line
  function form(color, rings, metal = 0) {
    const geom = new T.BufferGeometry(),
      vs = [],
      uv = [],
      idx = []
    const sides = 20
    for (let i = 0; i < rings.length; i++) {
      const [x, y, z, w, d] = rings[i]
      for (let s = 0; s < sides; s++) {
        const a = (TAU * s) / sides,
          j = i * sides + s,
          k = i * sides + ((s + 1) % sides)
        vs.push(x + w * cos(a), y, z + d * sin(a))
        uv.push(s / sides, i / rings.length)
        if (i > 0) idx.push(j - sides, j, k, k, k - sides, j - sides)
      }
    }
    geom.setAttribute('position', new T.Float32BufferAttribute(vs, 3))
    geom.setIndex(idx)
    geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geom.computeVertexNormals()
    add(geom, color, 0, 0, 0, 0, 0, 0, metal)
  }
  function build() {
    for (let i = 0; i < 3; i++) {
      if (!pieces[i].length) continue
      const geo = mergeGeometries(pieces[i])
      const mat =
        i === 2
          ? new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(2.1, 2.1, 2.1) })
          : new T.MeshStandardMaterial({
              vertexColors: true,
              roughness: i ? 0.27 : 0.65,
              metalness: i ? 0.34 : 0,
              side: T.DoubleSide,
            })
      if (i !== 2)
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          float edge = pow(1. - clamp(dot(normalize(vViewPosition),normal),0.,1.),2.1);
          outgoingLight += edge * mix(vec3(.03,.51,.68),vec3(1.42,.55,.16),smoothstep(-.7,.68,normal.x));
          #include <opaque_fragment>
        `,
          )
        }
      parent.add(new T.Mesh(geo, mat))
    }
  }
  return { gem, cord, form, build }
}

function mount(group) {
  const { gem, cord, build } = sculpture(group)
  gem(ink, 0, -0.315, -0.21, 0.55, 0.34, 1.22)
  gem('#225b91', 0, -0.29, -0.98, 0.62, 0.28, 0.64)
  gem(jade, 0, -0.18, -1.12, 0.44, 0.2, 0.52)
  gem(brass, 0, -0.062, 0.025, 0.415, 0.094, 0.48)
  gem('#511a33', 0, -0.027, 0.025, 0.36, 0.074, 0.47)
  for (let i = 0; i < 8; i++) {
    const f = i / 8,
      z = 0.47 + f * 1.16
    gem(
      i % 2 ? '#165b7c' : '#333e74',
      0,
      -0.239 - 0.14 * f,
      z,
      0.385 - 0.31 * f,
      0.24 - 0.17 * f,
      0.34 - 0.19 * f,
    )
    gem(
      i === 0 ? gold : ice,
      0,
      -0.01 - 0.3 * f,
      z,
      0.178 - 0.148 * f,
      0.021,
      0.064,
      0.255,
      0,
      0,
      i === 0 ? 1 : 2,
    )
  }
  for (const s of [-1, 1]) {
    gem(ink, 0.515 * s, -0.28, -1.2, 0.151, 0.158, 0.27)
    gem(ice, 0.558 * s, -0.216, -1.27, 0.109, 0.122, 0.189, 0, 0, 0, 2)
    gem(ink, 0.583 * s, -0.201, -1.35, 0.094, 0.09, 0.117)
    cord(
      gold,
      0.018,
      [
        [0.38 * s, -0.05, 0.19],
        [0.518 * s, -0.12, -0.405],
        [0.468 * s, -0.08, -0.97],
        [0.232 * s, -0.029, -1.44],
      ],
      1,
    )
    cord(
      gold,
      0.012,
      [
        [0.235 * s, 0.24, -0.38],
        [0.318 * s, 0.041, -0.79],
        [0.413 * s, -0.07, -1.1],
      ],
      1,
    )
    cord(ink, 0.026, [
      [0.33 * s, -0.1, -1.29],
      [0.57 * s, 0.115, -1.57],
      [0.99 * s, 0.311, -1.62],
      [1.17 * s, 0.268, -1.38],
    ])
    cord(
      gold,
      0.008,
      [
        [0.571 * s, 0.131, -1.57],
        [0.99 * s, 0.333, -1.62],
        [1.17 * s, 0.294, -1.38],
      ],
      1,
    )
    gem(cream, 1.17 * s, 0.268, -1.38, 0.052, 0.042, 0.077, 0, 0, 0, 2)
    for (let i = 0; i < 5; i++) {
      const x = 0.21 + i * 0.071
      gem(
        i % 2 ? ice : cream,
        x * s,
        -0.009 - 0.017 * i,
        -1.29 + i * 0.106,
        0.027,
        0.026,
        0.057,
        0,
        0.37 * s,
        0,
        2,
      )
    }
    gem(ink, 0.298 * s, 0.01, -0.125, 0.128, 0.165, 0.34)
    gem(ink, 0.38 * s, -0.09, -0.065, 0.098, 0.23, 0.123, -0.46)
    gem(brass, 0.398 * s, -0.117, -0.05, 0.103, 0.042, 0.129, -0.46, 0, 0, 1)
  }
  build()
}

function courier(group) {
  const { form, gem, cord, build } = sculpture(group)
  // Bell-shaped coat and a raised gold crest
  form('#252046', [
    [0, -0.013, 0.04, 0.43, 0.39],
    [0, 0.078, 0.02, 0.377, 0.32],
    [0, 0.345, 0, 0.25, 0.226],
    [0, 0.53, -0.04, 0.265, 0.19],
    [0, 0.65, -0.08, 0.11, 0.1],
  ])
  form(
    gold,
    [
      [0, 0.035, 0.043, 0.414, 0.37],
      [0, 0.058, 0.034, 0.403, 0.365],
    ],
    1,
  )
  gem(brass, 0, 0.277, 0.243, 0.119, 0.151, 0.018, -0.32, 0, 0, 1)
  gem(ink, 0, 0.277, 0.26, 0.095, 0.122, 0.018, -0.32)
  gem(ice, 0, 0.276, 0.283, 0.044, 0.083, 0.016, -0.32, 0, 0, 2)
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15
    gem(gold, 0.29 * cos(a), 0.228, 0.25 * sin(a), 0.022, 0.026, 0.023, 0, 0, 0, 1)
  }
  for (const s of [-1, 1]) {
    gem(plum, 0.255 * s, 0.367, -0.151, 0.106, 0.228, 0.127, 0.616)
    gem(gold, 0.252 * s, 0.275, -0.241, 0.111, 0.061, 0.127, 0.64, 0, 0, 1)
    gem(ink, 0.241 * s, 0.219, -0.329, 0.089, 0.132, 0.105, 0.86)
    cord(
      gold,
      0.011,
      [
        [0.085 * s, 0.493, 0.166],
        [0.201 * s, 0.394, 0.169],
        [0.217 * s, 0.24, 0.22],
        [0.323 * s, 0.088, 0.22],
      ],
      1,
    )
    cord(
      gold,
      0.013,
      [
        [0.003 * s, 0.092, 0.321],
        [0.145 * s, 0.157, 0.28],
        [0.245 * s, 0.35, 0.101],
        [0.302 * s, 0.406, -0.148],
      ],
      1,
    )
  }
  gem('#130f22', 0, 0.89, -0.088, 0.388, 0.363, 0.34)
  gem('#251636', 0, 0.827, -0.18, 0.402, 0.28, 0.32)
  for (const s of [-1, 1]) {
    form('#150f25', [
      [0.223 * s, 0.962, -0.073, 0.149, 0.15],
      [0.244 * s, 1.1, -0.075, 0.165, 0.131],
      [0.302 * s, 1.31, -0.04, 0.142, 0.102],
      [0.409 * s, 1.55, 0.048, 0.093, 0.073],
      [0.493 * s, 1.73, 0.119, 0.038, 0.035],
      [0.506 * s, 1.838, 0.16, 0.001, 0.001],
    ])
    form('#66304c', [
      [0.236 * s, 1.12, 0.02, 0.025, 0.02],
      [0.325 * s, 1.278, 0.049, 0.085, 0.028],
      [0.408 * s, 1.534, 0.105, 0.055, 0.023],
      [0.471 * s, 1.705, 0.152, 0.001, 0.001],
    ])
    for (const y of [1.29, 1.362]) {
      const x = 0.304 + (y - 1.29) * 0.43
      form(
        gold,
        [
          [x * s, y, -0.031, 0.155, 0.107],
          [(x + 0.013) * s, y + 0.031, -0.025, 0.149, 0.104],
        ],
        1,
      )
    }
    cord(
      gold,
      0.009,
      [
        [0.4 * s, 1.35, 0.018],
        [0.461 * s, 1.26, 0.064],
        [0.455 * s, 1.137, 0.118],
        [0.401 * s, 1.095, 0.084],
      ],
      1,
    )
    gem(cream, 0.455 * s, 1.14, 0.12, 0.023, 0.044, 0.023, 0, 0, 0, 2)
    // Half-mask
    gem(gold, 0.149 * s, 0.888, -0.382, 0.173, 0.223, 0.094, 0, -0.27 * s, -0.22 * s, 1)
    gem(ink, 0.152 * s, 0.887, -0.402, 0.152, 0.196, 0.107, 0, -0.26 * s, -0.22 * s)
    gem(ice, 0.146 * s, 0.85, -0.494, 0.034, 0.085, 0.018, 0, -0.26 * s, -0.08 * s, 2)
    cord(
      '#ae682f',
      0.011,
      [
        [0.376 * s, 0.979, -0.05],
        [0.346 * s, 0.947, 0.062],
        [0.237 * s, 0.926, 0.187],
        [0, 0.871, 0.258],
      ],
      1,
    )
    cord(
      gold,
      0.008,
      [
        [0.275 * s, 1.17, 0.044],
        [0.21 * s, 1.11, 0.127],
        [0.122 * s, 1.073, 0.188],
        [0, 1.054, 0.226],
      ],
      1,
    )
    cord(
      gold,
      0.011,
      [
        [0.1 * s, 1.051, 0.199],
        [0.167 * s, 0.96, 0.218],
        [0, 0.839, 0.264],
      ],
      1,
    )
    gem(gold, 0.372 * s, 0.795, 0.005, 0.038, 0.086, 0.058, 0, 0, 0, 1)
    gem(ice, 0.369 * s, 0.702, 0.01, 0.022, 0.042, 0.022, 0, 0, 0, 2)
  }
  gem(gold, 0, 0.999, 0.237, 0.064, 0.107, 0.023, -0.3, 0, 0, 1)
  gem(cream, 0, 0.996, 0.257, 0.031, 0.062, 0.021, -0.3, 0, 0, 2)
  gem('#c90b17', 0, 0.568, -0.012, 0.353, 0.137, 0.337, 0.1, 0, 0.152)
  gem('#fb3315', 0, 0.632, -0.023, 0.348, 0.096, 0.33, -0.011, 0, -0.138)
  gem('#df1016', -0.17, 0.593, 0.238, 0.14, 0.111, 0.133)
  build()
}

export function createRider() {
  const group = new T.Group(),
    passenger = new T.Group()
  group.add(passenger)
  mount(group)
  courier(passenger)
  const fore = wingPrint(false),
    hind = wingPrint(true),
    cloth = silk()
  const filament = paint(512, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    ;['#ffdf9a', '#07fff8', '#0678a9', '#19193b', '#2e1262', '#26ede0', '#b6feff'].forEach((k, i) =>
      g.addColorStop(i / 6, k),
    )
    c.fillStyle = g
    c.fillRect(0, 0, 512, 128)
    for (let i = 0; i < 22; i++) {
      c.fillStyle = i % 2 ? cream : ice
      c.beginPath()
      c.ellipse(i * 24, 64, 7, 16, 0, 0, TAU)
      c.fill()
    }
  })
  const fins = [-1, 1].map((s) => {
    const wing = sheet(group, 90, 20, fore)
    const rear = sheet(group, 54, 14, hind)
    const ribbon = sheet(passenger, 50, 5, cloth, 0.42)
    const tail = sheet(group, 52, 10, filament, 0.81)
    const root = new T.Vector3(),
      anchor = {
        setXYZ(i, x, y, z) {
          root.set(s * x, y, z)
        },
      }
    return (t, phase, speed, bank) => {
      const angle = 0.14 + (0.24 - 0.085 * speed) * sin(phase) + s * 0.06 * bank
      wing((u, v, p, i) => {
        const r = u * PI,
          w = sin(r)
        const wave = phase - u * 1.36 - v * 0.53 * (1 - u ** 3)
        const scallop = sin(u * 9 * PI) ** 2
        const span = 3.29 * u * (1 - 0.06 * v * (1 - u ** 3))
        const lead = -1.025 - 0.43 * w - 0.54 * u * u
        const width = (1.83 + 0.61 * w + 0.105 * scallop * v ** 4) * pow(1 - u ** 4, 0.63)
        const flex = angle * 0.26 + (0.285 - 0.115 * speed) * sin(wave) + 0.26 * u * u
        const x = 0.199 + span * cos(flex)
        const y =
          -0.227 +
          span * sin(flex) +
          w * 0.166 +
          (0.5 - v) * (0.44 + 0.35 * w) * (1 - u ** 5) -
          0.049 * scallop * v ** 5 * w
        p.setXYZ(i, s * x, y, lead + width * v + 0.34 * speed * u)
      })
      function rearPoint(u, v, p, i) {
        const w = sin(PI * u)
        const flex =
          angle * 0.26 +
          (0.285 - 0.115 * speed) * sin(phase - 0.5 - u * 0.61 - v * 0.45 * (1 - u)) +
          0.096 * u * u
        const width = (1.37 + 0.24 * w + 0.128 * sin(u * 9 * PI) ** 2) * (1 - u ** 3)
        const x = 0.166 + 2.135 * u * cos(flex) - 0.235 * v * w
        const y = -0.535 + 2.16 * u * sin(flex) + w * 0.093 - v * 0.402 * (1 - u)
        p.setXYZ(i, s * x, y, -0.36 + 0.48 * w - 0.21 * u + width * v)
      }
      rear(rearPoint)
      // The two pennants grow directly out of the lower wings.
      rearPoint(0.45, 0.99, anchor, 0)
      tail((u, v, p, i) => {
        const spread = sin(PI * u)
        const width = (0.147 + 0.04 * cos(u * TAU) + 0.033 * sin(u * TAU * 1.5)) * (1 - u ** 7)
        const x = root.x + 0.56 * u + 0.153 * spread + (v - 0.5) * width + 0.102 * sin(4 * t - u * 7) * u
        const y =
          root.y + 0.072 * u - 0.083 * spread + 0.117 * u * sin(4 * t - u * 4) - 0.055 * u * sin(phase - 1.03)
        p.setXYZ(i, s * x, y + (v - 0.5) * width * 0.21 * cos(u * 4 + t * 2), root.z + 1.61 * u)
      })
      ribbon((u, v, p, i) => {
        const first = s < 0
        const f = u * (first ? 1 : 0.69),
          a = t * 4.6 - 7 * f
        const width = (first ? 0.269 : 0.161) * (1 - 0.32 * u)
        const x = -0.152 - (first ? 1.34 : 0.912) * u - 0.24 * u * cos(a * 0.65) - 0.36 * bank * u
        const y = 0.589 + (first ? 0.29 : -0.09) * sin(PI * u) + 0.116 * u * sin(a) + 0.029 * sin(a * 2) * u
        const z = 0.237 + 1.75 * f + u ** 7 * (Math.abs(v - 0.5) - 0.5) * 0.213
        const twist = 1.53 + 0.27 * sin(a)
        p.setXYZ(
          i,
          x + (v - 0.5) * width * cos(twist),
          y + (v - 0.5) * width * sin(twist),
          z + (v - 0.5) * width * 0.36,
        )
      })
    }
  })
  let phase = 1.7,
    last
  function update(t, speed = 0, bank = 0) {
    phase += (last === undefined ? 0 : Math.max(0, t - last)) * (2.91 + 1.73 * speed)
    last = t
    passenger.rotation.z = -0.078 * bank + 0.012 * sin(t * 1.9)
    passenger.rotation.x = -speed * 0.192 + 0.02 * sin(phase - 0.83)
    passenger.position.y = 0.017 * sin(phase - 0.3)
    for (const animate of fins) animate(t, phase, speed, bank)
  }
  update(0)
  return { group, update }
}
