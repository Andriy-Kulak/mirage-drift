import { details } from './details.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { V, C, mesh, rand, tau, cos, sin, pow, glow } from './art.js'
import { createFlora } from './flora.js'

export function reef(scene, field) {
  const flora = createFlora(scene),
    rocks = [],
    cols = [],
    curtains = [],
    pools = [],
    fringes = [],
    shadows = []
  // Top-down light and occlusion atlas for the rock faces under emissive flora.
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = 2048
  const ctx = atlas.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 2048, 2048)
  function plant(x, y, z, size, kind) {
    flora.plant(x, y, z, size, kind)
    const px = 1024 + x * 7,
      pz = 1024 + z * 7,
      r = size * 7
    const brush = (s, h) => {
      const grad = ctx.createRadialGradient(px, pz, 0, px, pz, r * s)
      grad.addColorStop(0, h)
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.fillRect(px - r * s, pz - r * s, r * 2 * s, r * 2 * s)
    }
    if (kind === 'shroom') brush(0.69, '#ff6348b8')
    brush(kind === 'shroom' ? 0.23 : 0.67, '#030519ed')
  }
  const shadeMap = new T.CanvasTexture(atlas)
  shadeMap.flipY = false
  const mat = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.09, roughness: 0.84 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.field = { value: field }
    s.uniforms.shadeMap = { value: shadeMap }
    s.vertexShader =
      'varying vec3 rockPos;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrockPos=position;')
    s.fragmentShader =
      'uniform sampler2D field,shadeMap;varying vec3 rockPos;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    float stria=texture2D(field,vMapUv*vec2(.9,.19)).a;
    float speck=texture2D(field,vMapUv*2.7).a;
    vec3 cliffTint;vec2 st=rockPos.xz*.12+rockPos.y*vec2(.035,.012);
    vec3 occ=texture2D(shadeMap,rockPos.xz*(7./2048.)+.5).rgb;
    float grit=texture2D(field,st*4.).a;
    float crag=texture2D(field,st).a;
    cliffTint=vec3(.56,.12,.016)*max(0.,occ.r-occ.g);
    diffuseColor.rgb*=pow(occ*2.,vec3(1.58))*(.12+stria*.4+speck*.38+grit*.53+crag*.4);
    diffuseColor.rgb*=.33+.72*smoothstep(.08,.68,crag);
    diffuseColor.rgb+=vec3(.0,.04,.041)*smoothstep(.82,.94,grit)*crag;
   `,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    totalEmissiveRadiance+=cliffTint;
   `,
        )
    s.fragmentShader = s.fragmentShader.replaceAll('vMapUv', 'vUv')
    s.vertexShader = '#define USE_UV\n' + s.vertexShader
    s.fragmentShader = '#define USE_UV\n' + s.fragmentShader
  }
  function formation(x, z, top, r, h, style = 'reef', fall = false) {
    const far = style === 'far',
      floating = top - h > 0
    if (!far) cols.push({ x, z, r, top, bottom: top - h })
    const u = far ? 24 : 52,
      v = far ? 9 : 18,
      pos = [],
      colors = [],
      uv = [],
      idx = [],
      p = rand(0, 9),
      q = rand(0, 8)
    const offset = floating ? 0.24 : rand(-0.22, 0.22)
    const rock = C(far ? 0x473363 : 0x332450),
      ridge = C(0x7a477e),
      moss = C(0x095862)
    for (let j = 0; j <= v; j++) {
      let f = j / v,
        profile = 1 - pow(1 - f, 0.7) * (floating ? 0.78 : 0.28) + 0.11 * sin(f * 3.14)
      if (j === v) profile = 0
      else if (j === v - 1) profile = 0.8
      for (let i = 0; i <= u; i++) {
        const a = (i / u) * tau,
          b = a + 0.2 * sin(f * 4 + q),
          edge =
            0.12 * sin(3 * b + p) +
            0.07 * cos(7 * b - p) +
            0.05 * sin(13 * a + q) +
            0.046 * sin(19 * a + f * 4)
        const e =
          profile *
          (1 + edge * (far ? 1.52 : 1) + 0.034 * sin(31 * a + f * 7) + 0.045 * sin(f * 27 + p + sin(a * 5)))
        const y =
          (far ? r * (0.27 * cos(3 * a + p) + 0.16 * sin(a * 6)) * f * (j === v ? 0 : 1) : 0) +
          (j === v
            ? top + 0.022 * r
            : top -
              h * pow(1 - f, 1.22) +
              Math.min(h, r) * (0.03 * sin(3 * a + p) + 0.025 * cos(7 * a + q) + 0.024 * sin(f * 19 + a * 4)))
        pos.push(x + r * (e * cos(a) + offset * (1 - f)), y, z + r * e * sin(a))
        uv.push(((i / u) * 6 * r) / 9, (f * h) / 9)
        const color = rock
          .clone()
          .lerp(ridge, Math.max(0, edge * 2 + 0.19))
          .multiplyScalar(0.5 + 0.48 * f)
        if (y < 1.3) color.lerp(C(0x116778), 0.45)
        if (j >= v - 1) color.lerp(moss, far ? 0.25 : 0.86)
        colors.push(...color.toArray())
        if (i < u && j < v) {
          let l = j * (u + 1) + i
          idx.push(l, l + u + 1, l + 1, l + 1, l + u + 1, l + u + 2)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    rocks.push(g)
    if (far) {
      if (floating)
        for (let k = 0; k < 22; k++) {
          const a = k * 2.4 + q,
            l = r * (0.16 + 0.9 * Math.abs(sin(k * 12 + p)))
          const strip = new T.PlaneGeometry(0.12 + 0.18 * Math.abs(cos(k)), l, 1, 5)
          const pts = strip.attributes.position
          for (let j = 0; j < pts.count; j++) pts.setX(j, pts.getX(j) + 0.28 * cos(pts.getY(j) * 0.63 + a))
          strip
            .rotateY(Math.PI / 2 - a)
            .translate(x + r * 0.79 * cos(a), top - l * 0.5 - 0.14 * h, z + r * 0.79 * sin(a))
          fringes.push(strip)
        }
      return
    }
    const shade = new T.PlaneGeometry(3.7 * r, 3.7 * r).rotateX(-Math.PI / 2).translate(x, 0.07, z)
    shadows.push(shade)
    const dense = style === 'grove',
      mini = style === 'low'
    for (let k = 0; k < Math.ceil(Math.min(r * 2.75, 28)); k++) {
      const a = rand(0, tau),
        d = rand(0.19, 0.92) * r,
        px = x + cos(a) * d,
        pz = z + sin(a) * d
      const size = Math.min(3.7, r * 0.48) * rand(0.38, 1.18)
      plant(px, top - 0.075 * r, pz, size, k % 4 ? 'fern' : 'coral')
    }
    if (!mini) {
      for (let k = 0; k < (dense ? 6 : 2); k++) {
        const a = rand(0, tau),
          d = rand(0.12, 0.74) * r
        plant(
          x + cos(a) * d,
          top - 0.09 * r,
          z + sin(a) * d,
          rand(0.44, 1.25) * Math.min(15, r * 1.18),
          style === 'palm' ? 'palm' : 'shroom',
        )
      }
    }
    for (let k = 0; k < r * 2; k++) {
      const a = rand(0, tau),
        h1 = rand(0.14, 1.13) * Math.min(h, 12),
        w = rand(0.04, 0.22)
      const vine = new T.PlaneGeometry(w, h1, 1, 7),
        a1 = vine.attributes.position
      for (let i = 0; i < a1.count; i++) a1.setX(i, a1.getX(i) + 0.16 * sin((6 * a1.getY(i)) / h1 + p))
      vine
        .rotateY(-a + 1.571)
        .translate(x + r * 0.99 * cos(a), top - h1 / 2 - 0.11 * r, z + r * 0.99 * sin(a))
      fringes.push(vine)
    }
    if (fall) {
      const a = Math.atan2(-z, -x) + rand(-0.48, 0.48)
      for (let k = 0; k < 4; k++) {
        const dir = a + 0.126 * (k - 1.5),
          w = r * rand(0.105, 0.232)
        const geo = new T.PlaneGeometry(w, top, 1, 28),
          att = geo.attributes.position
        for (let i = 0; i < att.count; i++) {
          let f = i / att.count
          att.setX(i, att.getX(i) * (1 + 0.23 * sin(7 * f + k) + 0.6 * f * f) + sin(13 * f + k) * 0.11)
          att.setZ(i, r * (-0.28 + 0.65 * (1 - Math.exp(-f * 12))) + sin(35 * f) * 0.1)
        }
        geo.rotateY(Math.PI / 2 - dir).translate(x + r * cos(dir), top / 2, z + r * sin(dir))
        curtains.push(geo)
      }
      const fx = x + 1.37 * r * cos(a),
        fz = z + 1.37 * r * sin(a)
      glow(scene, 0x87fff8, 1.1 * r, fx, 0.6, fz, 0.48)
      pools.push(
        new T.PlaneGeometry(r * 1.32, r * 0.77)
          .rotateX(-Math.PI / 2)
          .rotateY(-a + Math.PI / 2)
          .translate(fx, 0.17, fz),
      )
    }
  }
  // The approach, casino lagoon, orrery, drowned clock and hanging gardens
  const map = [
    [-15, 45, 3, 8, 12, 'low'],
    [18, 41, 3.6, 9, 14, 'low'],
    [-12, 63, 2.7, 6.2, 10, 'low'],
    [13, 64, 3, 7, 10, 'low'],
    [-32, 31, 17, 11, 23, 'palm', true],
    [44, 16, 13, 10, 10, 'grove', true],
    [-19, 5, 6, 8, 15, 'palm'],
    [14, -4, 3, 7, 10, 'low'],
    [-44, 58, 8, 9, 16, 'palm'],
    [-47, 30, 20, 12, 16, 'grove', true],
    [-30, -22, 13, 11, 18, 'grove', true],
    [56, 43, 23, 14, 30, 'palm', true],
    [77, 5, 10, 19, 19, 'palm'],
    [97, -32, 20, 12, 29, 'grove', true],
    [44, -66, 6, 11, 12, 'low'],
    [23, -35, 10, 8, 16, 'palm'],
    [9, -55, 7, 15, 30, 'low', true],
    [25, -97, 23, 10, 17, 'grove', true],
    [-38, -106, 15, 13, 23, 'palm', true],
    [-21, -136, 8, 18, 18, 'grove'],
    [-48, -59, 5, 9, 13, 'low'],
    [-114, -56, 12, 11, 18, 'grove', true],
    [-61, -22, 5, 12, 21, 'palm'],
    [-106, -9, 25, 11, 17, 'grove', true],
    [-109, 32, 9, 14, 18, 'palm'],
    [-42, 92, 14, 13, 13, 'grove', true],
    [-19, 96, 12, 11, 18, 'grove', true],
    [19, 89, 4, 9, 10, 'palm'],
    [53, 86, 9, 11, 18, 'grove'],
    [87, -88, 22, 15, 20, 'palm', true],
    [-110, -113, 17, 15, 14, 'grove', true],
  ]
  for (const entry of map) formation(...entry)
  for (const [x, z, , r] of map) {
    const a = rand(0, tau)
    formation(x + cos(a) * r * 1.17, z + sin(a) * r * 1.17, rand(0.5, 2.8), rand(1.7, 4.3), 6, 'low')
  }
  for (let i = 0; i < 105; i++) {
    const a = i * 2.39996,
      d = rand(182, 280),
      r = rand(7, 32),
      h = rand(20, 60)
    if (sin(a) < -0.83 || i % 3 === 1) continue
    formation(d * cos(a), d * sin(a), i % 4 ? h - 16 : rand(34, 67), r, i % 4 ? h : rand(14, 42), 'far')
  }
  for (let i = 0; i < 36; i++) {
    const a = i * 2.39996,
      d = rand(130, 175)
    if (sin(a) < -0.84) continue
    formation(d * cos(a), d * sin(a), rand(20, 52), rand(3, 12), rand(8, 20), 'far')
  }
  plant(12, 3.1, 42, 9.3, 'shroom')
  plant(20.4, 2.7, 45, 16.9, 'shroom')
  plant(10, 2.3, 59, 6, 'shroom')
  plant(-21, 2.3, 39, 16, 'palm')
  plant(-25, 2.9, 41, 12, 'palm')
  for (const [x, z, h] of [
    [12, 45, 3.4],
    [13, 46, 3.4],
    [16, 46, 3.6],
    [-11.8, 45, 3],
    [-10, 48, 3],
  ]) {
    for (let i = 0; i < 3; i++)
      plant(x + rand(-0.68, 0.68), h - 0.36, z + rand(-0.65, 0.65), rand(0.95, 2.4), 'shroom')
  }
  flora.finish()
  details(scene, cols)
  mesh(scene, mergeGeometries(rocks), mat)
  mesh(scene, mergeGeometries(fringes), new T.MeshBasicMaterial({ color: 0x0d5458, side: T.DoubleSide }))
  const time = { value: 0 }
  function special(geos, frag, blend) {
    mesh(
      scene,
      mergeGeometries(geos),
      new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: blend,
        uniforms: T.UniformsUtils.merge([T.UniformsLib.fog]),
        fog: true,
        vertexShader: `varying vec2 v;
     #include <fog_pars_vertex>
     void main(){v=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
     }`,
        fragmentShader: `varying vec2 v; uniform float time; uniform sampler2D field;
     #include <fog_pars_fragment>
     void main(){${frag}
     #include <fog_fragment>
     }`,
      }),
    ).material.uniforms = { ...T.UniformsUtils.clone(T.UniformsLib.fog), time, field: { value: field } }
  }
  special(
    curtains,
    `float n=texture2D(field,vec2(v.x*.8,v.y*.9+time*.37)).a;
 float spray=texture2D(field,vec2(v.x*1.9,v.y*5.+time*.83)).a;
 float a=pow(n,.7)*smoothstep(0.,.16,v.x)*smoothstep(0.,.1,1.-v.x);
 a*=.8+.32*spray; a+=.27*spray*(1.-smoothstep(.0,.24,v.y));
 gl_FragColor=vec4(mix(vec3(.02,.45,.64),vec3(.71,1.,1.),n*n),a*.79);`,
    T.AdditiveBlending,
  )
  special(
    pools,
    `float n=texture2D(field,v*1.8+time*.03).a;
 float d=length(v-.5)+.081*n;
 float ripples=.17+.48*pow(.5+.5*cos(d*95.-time*4.),4.);
 gl_FragColor=vec4(.43,.93,1.,(1.-smoothstep(.15,.46,d))*(ripples+n*.4));`,
    T.AdditiveBlending,
  )
  special(
    shadows,
    `float n=texture2D(field,vec2(v*3.+time*.013)).a;
 float d=length(v-.5)+n*.102;
 gl_FragColor=vec4(mix(vec3(.005,.013,.03),vec3(.01,.87,.78),smoothstep(.22,.37,d)*n),.7*(1.-smoothstep(.20,.46,d)));`,
    T.NormalBlending,
  )
  return {
    cols,
    update(t) {
      time.value = t
      flora.update(t)
    },
  }
}
