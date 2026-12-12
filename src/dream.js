import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  V,
  C,
  add,
  mesh,
  group,
  paint,
  tau,
  rand,
  sin,
  cos,
  glow,
  ink,
  ball,
  ring,
  bake,
  cable,
} from './art.js'

// The night porters. Ruffled glass bells with pulsing ribs and luminous nerve strands.
function medusa(scene, x, y, z, size, tint, phase) {
  const p = group(scene, x, y, z)
  const veins = [],
    bell = new T.SphereGeometry(1, 80, 40, 0, tau, 0, 1.89)
  const a = bell.attributes.position
  for (let i = 0; i < a.count; i++) {
    const angle = Math.atan2(a.getX(i), a.getZ(i))
    const v = a.getY(i),
      r = 1 + 0.05 * cos(10 * angle) + 0.037 * cos(20 * angle) * (1 - v)
    a.setXYZ(i, a.getX(i) * r, v * 0.83 + 0.067 * cos(10 * angle) * (1 - v), a.getZ(i) * r)
  }
  bell.computeVertexNormals()
  const dye = C(tint)
  const clock = { value: 0 }
  const mat = new T.ShaderMaterial({
    uniforms: { time: clock, dye: { value: dye } },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 v; varying float rim;
   void main(){v=uv; vec4 p=modelViewMatrix*vec4(position,1.);
     rim=1.-abs(dot(normalMatrix*normal,normalize(p.xyz)));
     gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 v; varying float rim;uniform vec3 dye;uniform float time;
   void main(){
    float ribs=pow(.5+.5*cos(v.x*125.6637),12.);
    float waves=sin(v.y*41.+time*2.+cos(v.x*62.83)*1.2);
    float l=pow(max(0.,rim),2.)+.38*ribs+.28*pow(.5+.5*waves,6.)+.95*exp(-v.y*37.);
    gl_FragColor=vec4(dye*(.34+1.32*l)+vec3(.5,.37,.39)*l*l,min(.78,.22+l*.47)*clamp(1.-gl_FragCoord.z/gl_FragCoord.w*.004,.16,1.));
   }`,
  })
  mesh(p, bell, mat)
  const ribs = ink(tint, 1.65, {
    transparent: true,
    opacity: 0.73,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  ribs.onBeforeCompile = (s) => {
    s.uniforms.time = clock
    s.vertexShader =
      'uniform float time;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    transformed.x+=.22*sin(position.y*3.+time*1.6)*min(2.,abs(position.y+.26));
    transformed.z+=.16*cos(position.y*3.+time*1.2)*abs(position.y+.26);`,
      )
  }
  for (let i = 0; i < 26; i++) {
    const angle = (tau * i) / 26,
      length = rand(1.3, 3.7),
      r = i % 2 ? 0.83 : 0.39,
      points = []
    for (let j = 0; j < 18; j++) {
      const f = j / 17,
        b = angle + f * 1.6,
        radius = r * (1 - 0.58 * f) + 0.056 * sin(f * 18 + angle)
      points.push(V(cos(b) * radius, -0.22 - f * length, sin(b) * radius))
    }
    veins.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, i % 2 ? 0.006 : 0.017, 4))
  }
  mesh(p, mergeGeometries(veins), ribs)
  glow(p, tint, 3.6, 0, -0.1, 0, 0.37)
  ball(p, ink(0xffedb3, 1.6, { fog: false }), 0.22, 0, -0.08, 0)
  return (t) => {
    clock.value = t + phase
    const v = sin(t * 1.51 + phase)
    p.scale.set(size * (1 + 0.065 * v), size * (1 - 0.07 * v), size * (1 + 0.065 * v))
    p.position.y = y + size * 0.38 * sin(t * 0.53 + phase)
    p.position.x = x + size * 0.65 * cos(t * 0.29 + phase)
    p.scale.multiplyScalar(T.MathUtils.smoothstep(169 - Math.abs(scene.userData.camZ - z), 0, 48))
    if (x > 20 && z < 0) p.scale.multiplyScalar(T.MathUtils.smoothstep(50 - scene.userData.camZ, 0, 39))
    p.visible = p.scale.x > 0.06
    p.rotation.z = 0.18 * sin(t * 0.47 + phase)
  }
}
// A hovering, blinking sun presides over the last island.
function sun(scene) {
  const p = group(scene, -71.5, 21.1, 51)
  p.rotation.y = Math.PI + 0.116
  p.scale.setScalar(1.04)
  const copper = ink(0xf08034, 1.04),
    gold = ink(0xffc065, 2.1),
    gear = group(p)
  for (const r of [9.6, 10.35, 13.5]) ring(gear, copper, r, 0.12)
  for (let i = 0; i < 72; i++) {
    const a = (tau * i) / 72
    const r = i % 2 ? 12 : 15
    const s = mesh(gear, new T.OctahedronGeometry(1), i % 2 ? copper : gold, cos(a) * r, sin(a) * r, 0)
    s.scale.set(i % 2 ? 1.3 : 3.6, 0.25, 0.25)
    s.rotation.z = a
  }
  bake(gear)
  const eye = group(p),
    veins = group(eye)
  const iris = paint(1024, 1024, (c) => {
    c.translate(512, 512)
    const g = c.createRadialGradient(0, 0, 115, 0, 0, 508)
    ;['#0c041d', '#ffbe32', '#ff852e', '#ad194b', '#441045', '#fb7758'].forEach((col, i) =>
      g.addColorStop(i / 5, col),
    )
    c.fillStyle = g
    c.fillRect(-512, -512, 1024, 1024)
    for (let i = 0; i < 1400; i++) {
      c.rotate(tau / 1400)
      c.fillStyle = i % 2 ? '#fffcbc33' : '#28044352'
      c.fillRect(rand(144, 383), 0, rand(16, 137), rand(1, 4))
    }
    c.fillStyle = '#190923'
    c.beginPath()
    c.ellipse(0, 0, 97, 381, 0, 0, tau)
    c.fill()
    c.fillStyle = '#fffdda'
    c.beginPath()
    c.arc(-120, -205, 56, 0, tau)
    c.fill()
  })
  mesh(eye, new T.CircleGeometry(5.8, 80), ink(0xffffff, 1.4, { map: iris }), 0, 0, 0.1)
  for (const d of [-1, 1]) {
    cable(
      veins,
      gold,
      [
        [-12, 0, 0],
        [-7, 4 * d, 0],
        [0, 6.6 * d, 0],
        [7, 4 * d, 0],
        [12, 0, 0],
      ],
      0.22,
    )
  }
  bake(veins)
  glow(p, 0xff6112, 43, 0, 0, -1, 0.86)
  return (t) => {
    gear.rotation.z = t * 0.055
    eye.scale.y = 1 - 0.96 * Math.pow(Math.max(0, cos(t * 0.93)), 80)
  }
}
export function dream(scene) {
  const spins = [sun(scene)]
  const shoal = [
    [-12, 48, -136, 6.1],
    [-21, 42, -134, 1.75],
    [109, 38, -98, 5.4],
    [126, 31, -101, 2.2],
    [-64, 23, -94, 4.2],
    [-100, 28, 27, 6.2],
    [-97, 19, 18, 2.1],
    [-49, 22, 8, 3],
    [63, 32, 46, 7],
    [52, 18, 53, 3],
    [86, 26, 38, 4],
    [30, 17, -23, 4.2],
    [49, 22, -13, 3.6],
    [58, 20, -8, 2.3],
    [33, 12, -28, 1.8],
    [44, 25, -31, 4.5],
    [77, 23, -42, 4.9],
    [69, 13, -54, 2.0],
    [42, 18, -6, 2.6],
  ]
  shoal.forEach(([x, y, z, r], i) =>
    spins.push(medusa(scene, x, y, z, r, [0x35e6ff, 0xff5797, 0xad76ff][i % 3], i * 2)),
  )
  return (t) => spins.forEach((f) => f(t))
}
