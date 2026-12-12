import * as T from 'three'
import { mesh, rod, group, ink, satin, cable, glow, paint, bake, ball, sin, tau } from './art.js'

export function motel(scene) {
  const p = group(scene, -21.7, 3.4, 39)
  p.rotation.y = 0.74
  const trim = ink(0x3995a0, 0.56),
    wood = satin(0x582038),
    edge = ink(0x69f9f6, 1.35)
  const orange = ink(0xff9946, 1.2),
    roof = ink(0xb0344d, 0.51),
    cream = ink(0xffedc3, 1.8)
  const box = (m, w, h, d, x, y, z) => mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z)
  const pane = paint(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#b02b39')
    g.addColorStop(0.38, '#ffc372')
    g.addColorStop(1, '#ff672a')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 64; i++) {
      c.fillStyle = 'rgba(97,17,45,' + (0.15 + 0.14 * sin(i * 1.1)) + ')'
      c.fillRect(i * 8, 0, 8, 256)
    }
    c.fillStyle = '#802034'
    c.fillRect(0, 201, 189, 55)
    c.fillRect(127, 133, 7, 93)
    c.beginPath()
    c.moveTo(83, 147)
    c.lineTo(99, 97)
    c.lineTo(158, 97)
    c.lineTo(181, 147)
    c.fill()
    c.fillStyle = '#742139'
    c.fillRect(260, 0, 8, 256)
    c.fillRect(0, 51, 512, 7)
  })
  const glass = ink(0xffffff, 1.35, { map: pane })
  for (let i = 0; i < 2; i++) {
    const h = 3.65 * i
    box(wood, 19, 3.65, 4.3, 0, h + 1.8, 0)
    box(trim, 20, 0.31, 7, 0, h, 1)
    box(edge, 19.94, 0.064, 0.06, 0, h, 4.52)
    for (let j = -1; j <= 1; j++) {
      const x = j * 6.25
      box(glass, 3.3, 2.39, 0.24, x - 0.89, h + 1.85, 2.15)
      box(orange, 0.93, 2.84, 0.22, x + 1.93, h + 1.42, 2.17)
      box(trim, 0.87, 2.65, 0.25, x + 1.93, h + 1.33, 2.2)
      ball(p, cream, 0.071, x + 2.23, h + 1.19, 2.37)
      box(wood, 0.14, 3.7, 0.17, x - 3.01, h + 1.85, 4.26)
      box(cream, 0.55, 0.08, 0.22, x + 1.94, h + 3.16, 2.32)
    }
    for (let j = 0; j < 44; j++) rod(p, trim, 0.029, 1.02, -9.49 + 0.44 * j, h + 0.53, 4.32)
    box(orange, 19.27, 0.06, 0.09, 0, h + 1.05, 4.32)
  }
  for (let i = -1; i <= 1; i += 2) {
    box(roof, 11, 0.37, 8, i * 5, 8.03, 1).rotation.z = i * 0.139
    box(orange, 11, 0.124, 0.074, i * 5, 8.03, 5.02).rotation.z = i * 0.139
  }
  for (let i = 0; i < 9; i++) rod(p, wood, 0.18, 6, -9.4 + i * 2.35, -3, 3.9)
  for (let i = 0; i < 3; i++) {
    const line = []
    for (let j = 0; j <= 10; j++) {
      const x = -9.28 + 6.25 * i + j * 0.625,
        y = 7.15 - 0.94 * sin((j * Math.PI) / 10)
      line.push([x, y, 4.6])
      ball(p, j % 3 ? cream : orange, 0.083, x, y - 0.09, 4.6)
    }
    cable(p, wood, line, 0.022, 14)
  }
  bake(p)
  for (const y of [1.8, 5.45]) glow(p, 0xff5226, 9, -5.97, y, 3.15, 0.41)
}
