import { motel } from './motel.js'
import { portal } from './portal.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {
  V,
  C,
  rand,
  tau,
  sin,
  cos,
  mesh,
  group,
  rod,
  ball,
  ink,
  satin,
  glow,
  paint,
  bake,
  ring,
  cable,
} from './art.js'
const metal = satin(0xb05c32),
  black = satin(0x231533),
  gold = ink(0xffb94d, 1.42),
  light = ink(0xffdd85, 2.82),
  pink = ink(0xff2456, 3.5),
  aqua = ink(0x35fbfd, 2.4)
const bulb = new T.IcosahedronGeometry(0.085, 0)
function jewel(p, m, x, y, z, w, h = w) {
  const b = mesh(p, new T.OctahedronGeometry(1), m, x, y, z)
  b.scale.set(w, h, w)
  return b
}
function sign(scene) {
  const p = group(scene, -14.6, 10.55, 42)
  p.rotation.y = 0.38
  p.rotation.z = 0.08
  p.scale.setScalar(0.85)
  const board = group(p)
  for (let x of [-3.2, 3.2]) {
    rod(board, black, 0.22, 10, x, -5, 0)
    rod(board, aqua, 0.044, 8, x, -5, 0.219)
  }
  const pts = [
    [-6.3, -0.4],
    [-5.15, 2.08],
    [4.85, 2.66],
    [6.35, 0.19],
    [4.55, -2.18],
    [-4.8, -2.18],
  ]
  const sh = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))
  mesh(
    board,
    new T.ExtrudeGeometry(sh, { depth: 0.55, bevelSize: 0.17, bevelThickness: 0.14, bevelSegments: 3 }),
    black,
    0,
    0,
    -0.38,
  )
  for (let i = 0; i < pts.length; i++) {
    let [x, y] = pts[i],
      [a, b] = pts[(i + 1) % pts.length],
      n = Math.ceil(Math.hypot(a - x, b - y) / 0.39)
    for (let [m, s, w] of [
      [pink, 1.037, 0.045],
      [aqua, 0.91, 0.024],
      [metal, 1, 0.16],
    ]) {
      cable(
        board,
        m,
        [
          [x * s, y * s, 0.34],
          [a * s, b * s, 0.34],
        ],
        w,
        1,
      )
    }
    for (let j = 0; j < n; j++) mesh(board, bulb, light, x + ((a - x) * j) / n, y + ((b - y) * j) / n, 0.5)
  }
  // Backlit raised script
  const face = paint(1536, 768, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.rotate(-0.083)
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.font = '400 386px Yellowtail'
    c.shadowColor = '#ff003a'
    c.shadowBlur = 54
    c.lineWidth = 21
    c.strokeStyle = '#e9074a'
    for (let i = 0; i < 3; i++) c.strokeText('Mirage', -12, 63)
    c.lineWidth = 7
    c.strokeStyle = '#ff92ac'
    c.strokeText('Mirage', -12, 63)
    c.fillStyle = '#fffadf'
    c.fillText('Mirage', -12, 63)
  })
  mesh(
    board,
    new T.PlaneGeometry(12.1, 6.05),
    ink(0xffffff, 0.78, { transparent: true, map: face, depthWrite: false }),
    0,
    0.48,
    0.56,
  )
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.28
    mesh(board, new RoundedBoxGeometry(1.15, 1.47, 0.33, 2, 0.11), black, x, -2.23, 0.5)
    mesh(board, new RoundedBoxGeometry(1.24, 1.56, 0.16, 2, 0.08), gold, x, -2.23, 0.4)
    const t = paint(160, 192, (c) => {
      c.textAlign = 'center'
      c.font = '700 155px Manrope'
      c.shadowColor = '#13ffff'
      c.shadowBlur = 16
      c.fillStyle = '#a2ffff'
      c.fillText('MOTEL'[i], 80, 150)
    })
    mesh(
      board,
      new T.PlaneGeometry(1.04, 1.26),
      ink(0xafffff, 1.45, { map: t, transparent: true }),
      x,
      -2.23,
      0.68,
    )
  }
  const star = group(board, -4.12, 2.2, 0.69)
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 8,
      b = jewel(star, k % 2 ? pink : gold, 0, 0, 0, 0.14, k % 2 ? 1.37 : 1.95)
    b.rotation.z = a
    b.translateY(0.34)
  }
  ball(star, light, 0.39, 0, 0, 0.08)
  // Collapse only untextured geometry
  const batch = group(p)
  for (const o of [...board.children]) if (!o.material?.map) batch.add(o)
  bake(batch)
  glow(p, 0xff1364, 11, 0, 0.67, 0.72, 0.22)
  glow(p, 0xff5141, 4, -4, 2, 1)
}
const suits = ['✦', '☾', '♛', '♠', '☀']
export const stops = [
  ['The Velvet Strip', 'The Spark', 0, 11.05, 17, 0],
  ['House of Tides', 'The Tide', 62, 6.7, -39, -0.77],
  ['The Golden Hour', 'The Crown', -9, 31, -105, 0.91],
  ['Lost Minutes', 'The Spade', -84, 9, -54, 2.2],
  ['The Afterglow', 'The Sun', -72, 21, 47, 3.2],
]
function cardTexture(index, playing = false) {
  return paint(512, 768, (c, w, h) => {
    const bg = playing ? '#fff3d0' : '#23152c',
      fg = playing ? (index % 2 ? '#cc1648' : '#201835') : '#ffd777'
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.strokeStyle = c.fillStyle = fg
    for (let n of [15, 26]) {
      c.lineWidth = n === 15 ? 6 : 2
      c.strokeRect(n, n, w - 2 * n, h - 2 * n)
    }
    c.translate(w / 2, h / 2)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 0; i < 2; i++) {
      c.font = '600 77px Cinzel'
      c.fillText(playing ? 'A' : ['I', 'II', 'III', 'IV', 'V'][index], -189, -292)
      c.font = '48px serif'
      c.fillText(playing ? '♥♣♦♠'[index] : '✧', -189, -226)
      c.rotate(Math.PI)
    }
    if (!playing) {
      for (let j = 0; j < 56; j++) {
        c.rotate(tau / 56)
        c.lineWidth = j % 2 ? 2 : 5
        c.beginPath()
        c.moveTo(0, 151)
        c.lineTo(0, j % 2 ? 169 : 194)
        c.stroke()
      }
      for (let i = 0; i < 2; i++) {
        c.font = '88px serif'
        c.fillText('✧', 0, -264)
        c.rotate(Math.PI)
      }
      c.beginPath()
      c.arc(0, 0, 137, 0, tau)
      c.stroke()
    }
    c.font = (playing ? '310' : '185') + 'px serif'
    c.fillText(playing ? '♥♣♦♠'[index] : suits[index], 0, 0)
  })
}
function gate(scene, def, index) {
  const [, , x, y, z, ang] = def
  const p = group(scene, x, y, z)
  p.rotation.y = ang
  const veil = portal(p)
  const frame = group(p),
    dial = group(p)
  ring(frame, metal, 5.91, 0.2)
  ring(frame, gold, 5.73, 0.084)
  ring(frame, light, 5.62, 0.042)
  ring(frame, gold, 6.19, 0.03)
  for (let i = 0; i < 96; i++) {
    const a = (tau * i) / 96,
      s = sin(a),
      c = cos(a)
    if (i % 6 === 0) {
      let star = jewel(
        dial,
        i % 24 ? gold : light,
        6.22 * s,
        6.22 * c,
        0,
        i % 24 ? 0.115 : 0.29,
        i % 24 ? 0.42 : 0.89,
      )
      star.rotation.z = -a
    }
    mesh(frame, bulb, i % 3 === 0 ? light : gold, 5.89 * s, 5.89 * c, 0.24)
    mesh(frame, bulb, gold, 5.89 * s, 5.89 * c, -0.24)
    if (i % 2 === 0) jewel(dial, light, 5.22 * s, 5.22 * c, 0, 0.035, 0.15).rotation.z = -a
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    const band = []
    for (let j = 0; j <= 10; j++) {
      const k = a + ((j / 10) * tau) / 24,
        r = 6.22 + 0.32 * sin((j * Math.PI) / 10)
      band.push([r * sin(k), r * cos(k), 0])
    }
    cable(frame, gold, band, 0.023, 10)
  }
  bake(frame)
  bake(dial)
  const sparkPos = []
  for (let i = 0; i < 156; i++) {
    const a = rand(0, tau),
      r = rand(4.7, 6.9)
    sparkPos.push(r * sin(a), r * cos(a), rand(-0.48, 0.65))
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(sparkPos, 3))
  const dust = new T.Points(
    geo,
    new T.PointsMaterial({
      color: C(0xffdb6c, 2.21),
      size: 0.092,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  p.add(dust)
  const card = group(p)
  card.scale.setScalar(1.48)
  mesh(card, new RoundedBoxGeometry(1.86, 2.81, 0.14, 3, 0.079), light)
  const face = ink(0xffffff, 3.25, { map: cardTexture(index) })
  for (const s of [-1, 1])
    mesh(card, new T.PlaneGeometry(1.78, 2.72), face, 0, 0, 0.076 * s).rotation.y = s === 1 ? 0 : Math.PI
  glow(card, 0xff9e28, 7.2, 0, 0, -0.11, 1.08)
  for (let i = 0; i < 4; i++)
    glow(p, 0xff9922, 5, 5.8 * sin((i * Math.PI) / 2), 5.8 * cos((i * Math.PI) / 2), 0.4, 0.55)
  return {
    p,
    index,
    point: p.position,
    found: false,
    step(t, cam) {
      veil(t, cam.distanceTo(p.position))
      dial.rotation.z = t * 0.13
      dust.rotation.z = -t * 0.25
      card.position.y = 0.32 * sin(t * 1.55 + index)
      // Keep the entire tilted face on the camera side of the portal.
      const bearing = Math.atan2(cam.x - x, cam.z - z) - ang
      const clearance = 1.9
      card.position.x = clearance * sin(bearing)
      card.position.z = clearance * cos(bearing)
      card.rotation.y = bearing + 0.34 * sin(t * 1.87)
      card.rotation.z = 0.11 * sin(t * 1.3)
    },
  }
}
function dice(scene, x, y, z, size) {
  const p = group(scene, x, y, z)
  mesh(p, new RoundedBoxGeometry(2, 2, 2, 4, 0.24), satin(0xd51342, { roughness: 0.26 }))
  const pip = ink(0xffd389, 1.28)
  const socket = satin(0x400f29)
  for (let i = 0; i < 6; i++) {
    const side = group(p)
    if (i < 4) side.rotation.y = (i * tau) / 4
    else side.rotation.x = (i - 4.5) * Math.PI
    const count = [1, 5, 6, 2, 3, 4][i]
    const points = [
      [0, 0],
      [-1, 1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [-1, 0],
      [1, 0],
    ]
    for (let [u, v] of points.slice(count % 2 ? 0 : 1, count + (count % 2 ? 0 : 1))) {
      ball(side, socket, 0.193, u * 0.5, v * 0.5, 1).scale.z = 0.026
      ball(side, pip, 0.148, u * 0.5, v * 0.5, 1.011).scale.z = 0.022
    }
  }
  bake(p)
  p.scale.setScalar(size / 2)
  return (t) => {
    p.rotation.set(t * 0.15 + 0.53, t * 0.19 + size, 0.63)
    p.position.y = y + sin(t * 0.8 + size) * 0.64
  }
}
function deck(scene) {
  const p = group(scene),
    spill = group(scene)
  const faces = Array.from({ length: 4 }, (_, i) =>
    ink(0xffe8dc, 0.92, { map: cardTexture(i, true), side: T.DoubleSide }),
  )
  const trail = faces.map((m) => m.clone())
  faces.forEach((m) => {
    m.transparent = true
  })
  // A single cantilevered arc frames the descent into the lagoon.
  for (let i = 0; i <= 14; i++) {
    const a = 0.17 + (i * 2.81) / 14
    const radius = 23 + 2.4 * sin(a * 3)
    const c = mesh(
      p,
      new T.PlaneGeometry(2.5, 3.7),
      faces[i % 4],
      58 + radius * cos(a) * 0.68,
      1 + radius * sin(a),
      -35 + radius * cos(a) * 0.73,
    )
    c.rotation.set(-0.21 + 0.41 * sin(a * 4), -0.84 + 0.26 * cos(a * 3), a - 1.57 + 0.15 * sin(8 * a), 'YXZ')
  }
  for (let i = 0; i < 4; i++) {
    const u = i / 3
    const c = mesh(
      spill,
      new T.PlaneGeometry(1.38, 2.17),
      trail[i % 4],
      -9.22 + 2.55 * u,
      6.28 + 7.81 * sin(u * 1.31),
      40 - u * 16,
    )
    c.rotation.set(-0.42 + 0.46 * sin(u * 8), 0.5 * sin(u * 7), -0.82 + u * 1.49)
  }
  bake(p)
  bake(spill)
  return (cam) => {
    const opacity = T.MathUtils.smoothstep(61 - cam.z, 0, 23)
    p.visible = opacity > 0
    for (const o of p.children) o.material.opacity = opacity
    spill.visible = cam.z > -24
  }
}
// An open escapement surrounds the high pass. The center bore is the flight path.
function escapement(scene) {
  const bridge = group(scene, -11, 31, -107)
  bridge.rotation.y = 0.91
  const brass = satin(0x94401a, { metalness: 0.51, roughness: 0.29 }),
    trim = ink(0xffb656, 1.5)
  const wheels = []
  function wheel(x, y, z, r, teeth, rate, open = false) {
    const w = group(bridge, x, y, z)
    const path = new T.Shape()
    for (let i = 0; i < teeth * 4; i++) {
      const a = (tau * i) / (teeth * 4),
        rad = i % 4 < 2 ? r * 1.06 : r * 0.963
      if (!i) path.moveTo(rad, 0)
      else path.lineTo(rad * cos(a), rad * sin(a))
    }
    path.closePath()
    const hole = new T.Path()
    hole.absarc(0, 0, r * 0.79, 0, tau, true)
    path.holes.push(hole)
    const plate = new T.ExtrudeGeometry(path, {
      depth: 0.59,
      bevelSegments: 2,
      bevelThickness: 0.085,
      bevelSize: 0.068,
      curveSegments: 32,
    })
    mesh(w, plate, brass)
    ring(w, trim, r * 0.817, 0.055, 0, 0, 0.69)
    ring(w, metal, r * 0.922, 0.16, 0, 0, 0.61)
    for (let j = 0; j < teeth; j++) {
      const a = (j * tau) / teeth
      ball(w, trim, 0.114, r * 0.879 * cos(a), r * 0.879 * sin(a), 0.68)
    }
    if (!open) {
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 7
        const spoke = mesh(
          w,
          new T.BoxGeometry(r * 0.76, r * 0.073, 0.38),
          brass,
          r * 0.45 * cos(a),
          r * 0.45 * sin(a),
          0.23,
        )
        spoke.rotation.z = a
      }
      ring(w, brass, r * 0.175, 0.47, 0, 0, 0.32)
      ring(w, trim, r * 0.166, 0.083, 0, 0, 0.77)
    }
    bake(w)
    wheels.push([w, rate])
  }
  wheel(0, 0, 0, 11.3, 34, 0.095, true)
  wheel(-17.9, -4.4, -0.27, 7.1, 21, -0.154)
  wheel(-20.2, 6.95, -0.8, 4.45, 13, 0.25)
  wheel(20.6, 6, -1, 10.1, 30, -0.107)
  wheel(12.4, 15.95, -2.1, 3.4, 10, 0.323)
  return (t) => {
    bridge.scale.setScalar(T.MathUtils.smoothstep(12 - scene.userData.camZ, 0, 37))
    bridge.visible = bridge.scale.x > 0.01
    for (const [w, rate] of wheels) w.rotation.z = t * rate
  }
}
function timepiece(scene) {
  const p = group(scene, -96, 11, -79)
  p.scale.setScalar(0.87)
  p.rotation.set(-0.24, 0.83, -0.38)
  const casing = group(p)
  ring(casing, metal, 14, 1.24)
  ring(casing, gold, 13.3, 0.35, 0, 0, 1)
  ring(casing, light, 12.98, 0.07, 0, 0, 1.2)
  ring(casing, metal, 2.63, 0.54, 0, 17, 0)
  rod(casing, metal, 1.1, 2, 0, 15, 0)
  const clock = paint(1024, 1024, (c) => {
    c.fillStyle = '#18112e'
    c.fillRect(0, 0, 1024, 1024)
    c.translate(512, 512)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = c.strokeStyle = '#ffd88b'
    c.font = '600 83px Cinzel'
    for (let i = 0; i < 60; i++) {
      c.fillRect(-3, -494, 6, i % 5 ? 17 : 35)
      if (i % 5 === 0) c.fillText('XII I II III IV V VI VII VIII IX X XI'.split(' ')[i / 5], 0, -406)
      c.rotate(tau / 60)
    }
    for (let r of [120, 142, 327, 334, 451]) {
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.lineWidth = 4
      c.stroke()
    }
    for (let i = 0; i < 60; i++) {
      c.fillRect(-2, 150, 4, i % 2 ? 86 : 162)
      c.rotate(tau / 60)
    }
  })
  mesh(p, new T.CircleGeometry(14, 80), ink(0xffffff, 1.3, { map: clock }), 0, 0, 0.81)
  bake(casing)
  const hand = group(p),
    hour = group(p)
  jewel(hand, light, 0, 4.1, 1.4, 0.32, 7)
  jewel(hour, pink, 0, 3.1, 1.6, 0.62, 5)
  ball(p, gold, 1, 0, 0, 1.7)
  return (t) => {
    hand.rotation.z = t * 0.47
    hour.rotation.z = -0.09 * t - 2
  }
}
export function world(scene) {
  motel(scene)
  sign(scene)
  const cards = deck(scene)
  const steps = [
    dice(scene, 32, 15, -48, 5.8),
    dice(scene, 69, 7, -21, 6.5),
    dice(scene, 72, 17, -18, 4.5),
    dice(scene, 90, 11, -72, 7.5),
    timepiece(scene),
    escapement(scene),
  ]
  const gates = stops.map((d, i) => gate(scene, d, i))
  return {
    gates,
    update(t, cam) {
      cards(cam)
      steps.forEach((f) => f(t))
      gates.forEach((g) => g.step(t, cam))
    },
  }
}
