import * as THREE from 'three'

const {sin, cos, PI, pow} = Math
const tau = PI * 2
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const radial = (a, r, y) => V(cos(a) * r, y, sin(a) * r)

// A plant is a set of parametric surfaces in the same vertex buffer.
// 'part' selects a pigment or pattern without splitting the draw call.
function geometry(build, rand, variant) {
  const p = [], uv = [], parts = [], indices = []
  function surface(cols, rows, part, point) {
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const u = j / cols, v = i / rows
        const a = point(u, v)
        const k = parts.length
        p.push(a.x, a.y, a.z)
        uv.push(u, v)
        parts.push(part)
        if (i && j) indices.push(k - cols - 2, k - 1, k, k, k - cols - 1, k - cols - 2)
      }
    }
  }
  // Parallel-transport the frame along a stem to keep the rings from twisting.
  function tube(cols, rows, part, path, radius) {
    let dir = V(0, 0, 1), side, center
    surface(cols, rows, part, (u, t) => {
      if (u === 0) {
        center = path(t)
        const tangent = path(Math.min(1, t + .001)).sub(path(Math.max(0, t - .001))).normalize()
        if (Math.abs(dir.dot(tangent)) > .99) dir = V(1, 0, 0)
        side = dir.clone().cross(tangent).normalize()
        dir = tangent.cross(side)
      }
      const r = radius(t, u)
      return center.clone().addScaledVector(dir, r * cos(tau * u)).addScaledVector(side, r * sin(tau * u))
    })
  }
  build(rand, variant, surface, tube)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setAttribute('part', new THREE.Float32BufferAttribute(parts, 1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function mushroom(rand, variant, surface, tube) {
  const spread = variant ? .49 : .4, lip = variant ? .81 : .72
  const offset = variant ? .105 : -.11
  tube(16, 11, 0, t => V(offset * (t - .58 * sin(t * tau)), lip * t - .02, .034 * sin(PI * t)),
    (t, u) => (.05 + .044 * pow(1 - t, 4) + .046 * pow(t, 7) + .024 * sin(PI * pow(t, .55))) *
              (1 + (.06 + .17 * pow(1 - t, 5)) * cos(5 * tau * u + t)))
  const profile = [[.13, lip - .09], [.31, lip - .045], [.66, lip - .04], [.91, lip - .031], [.99, lip - .015],
    [1, lip], [.98, lip + .032], [.91, lip + .058], [.81, lip + .44 * (1 - lip)], [.65, lip + .65 * (1 - lip)],
    [.48, lip + .84 * (1 - lip)], [.26, lip + .97 * (1 - lip)], [.001, 1]]
  function dome(u, i) {
    const [r, h] = profile[i]
    const a = tau * u
    const waviness = .021 * sin(a * 5 + 2) + .012 * sin(a * 9) + .035 * cos(3 * a)
    const v = radial(a, spread * r * (1 + waviness * r), h + r * (.075 * cos(a) + r * (.025 * sin(4 * a) + .01 * cos(7 * a))))
    v.x += offset
    v.z *= .95
    return v
  }
  surface(44, 5, 1, (u, t) => dome(u, Math.round(t * 5)))
  surface(44, 7, 2, (u, t) => dome(u, 5 + Math.round(t * 7)))
  // A shower of pendant filaments under the bell.
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, start = dome(a / tau, 3), len = .066 + rand() * .22
    surface(1, 4, 3, (u, t) => start.clone().add(radial(a + 1.57, (u - .5) * (.004 + .006 * pow(t, 8)), -len * t))
      .add(radial(a, .018 * sin(tau * t * .8) - .022 * t, 0)))
  }
}

function rosette(rand, variant, surface) {
  for (let i = 0; i < 14; i++) {
    const f = i / 14, a = 2.4 * i + .25 * rand()
    const reach = .15 + (.58 + .25 * rand()) * f
    const height = (1 - f * .86) * (.82 + .22 * rand())
    const size = (.085 + rand() * .068) * (variant ? .82 : 1)
    surface(2, 5, rand(), (u, t) => {
      const bend = a + t * (variant ? -.28 : .32)
      const side = u * 2 - 1
      const width = size * pow(sin(t * PI), .83)
      const y = height * t + sin(PI * t) * (.1 + f * .23) - .03
      return radial(bend, reach * pow(t, 1.38), y)
        .add(radial(bend + PI / 2, width * side, width * (.39 * Math.abs(side) + side * t * .54)))
    })
  }
}

function antlers(rand, variant, surface, tube) {
  for (let i = 0; i < 5; i++) {
    const a = 2.4 * i, h = (1 - i * .092) * (1 - rand() * .12)
    const radius = .095 + .086 * i, twist = rand() * 3
    const branch = t => radial(a, radius * sin(t * PI * .58), t * h - .03)
      .add(radial(a + PI / 2, .046 * sin(8 * t + twist) * t, 0))
    tube(5, 5, 0, branch, t => .045 * (1 - t) + .018 - .018 * pow(t, 15))
    for (let j = 0; j < 4; j++) {
      const origin = branch(.18 + j * .18), side = a + 1.55 * (j % 2 ? 1 : -1) + .75 * (rand() - .5)
      const length = (.24 + rand() * .12) * (1 - j * .11) * h
      tube(4, 3, 1, t => origin.clone().add(radial(side, length * .62 * sin(1.8 * t), length * pow(t, 1.45))),
        t => .032 * (1 - t) + .014 * sin(2.9 * t))
    }
  }
}

function palm(rand, variant, surface, tube) {
  const trunk = t => V(.28 * t + .10 * sin(t * PI), .86 * t - .025, .045 * sin(t * tau))
  tube(10, 16, 0, trunk, t => .033 + .03 * pow(1 - t, 5) + .013 * pow(t, 12))
  const top = trunk(1)
  for (let i = 0; i < 14; i++) {
    const a = 2.4 * i, f = i / 14, sweep = rand() * .44 - .22
    const fall = .33 - .85 * f, reach = .25 + .36 * sin(PI * f * .87)
    const stem = t => top.clone().add(radial(a + t * sweep, t * reach, fall * t + .19 * sin(PI * t)))
    surface(2, 7, 1, (u, t) => stem(t).add(radial(a + PI / 2, .043 * (u - .5) * (1 - t), u === .5 ? .008 : 0)))
    for (let j = 0; j < 12; j++) {
      const s = .06 + j * .077
      const length = (.065 + .13 * pow(sin(s * PI), .65)) * (.9 + rand() * .2)
      for (const side of [-1, 1]) {
        surface(1, 2, 2 + s, (u, t) => {
          const v = s + (u - .5) * .095 * (1 - t)
          return stem(v).add(radial(a + s * sweep + side * (1.26 - .8 * s), t * length, -t * t * length * .7))
        })
      }
    }
  }
}

const vertexShader = /* glsl */`
  #include <fog_pars_vertex>
  attribute float part;
  uniform float clock;
  varying vec2 st;
  varying vec3 n, eye;
  varying float section, pigment, pulse;
  void main() {
    st = uv;
    section = part;
    vec3 anchor = instanceMatrix[3].xyz;
    float seed = dot(anchor, vec3(4.3, 1.6, 3.1));
    pigment = fract(sin(seed)*163.22);
    pulse = sin(clock*1.7 + seed + position.y*4.);
    vec3 pos = position;
    float wave = sin(clock * 1.38 + seed + position.x * 3. + position.y * 2.);
    #if defined(SHROOM)
      if (part > 2.5) pos.x += wave*.035*uv.y;
    #elif defined(PALM)
      if (part > 0.) pos.y += wave * length(pos.xz - vec2(.28,0.))*.055;
    #else
      pos.x += wave * .044 * pos.y;
      pos.z += pulse * .027 * pos.y;
    #endif
    mat4 object = modelMatrix * instanceMatrix;
    vec4 world = object * vec4(pos, 1.);
    eye = cameraPosition - world.xyz;
    n = normalize(mat3(object)*normal);
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragmentShader = /* glsl */`
  #include <fog_pars_fragment>
  varying vec2 st;
  varying vec3 n, eye;
  varying float section, pigment, pulse;
  const float tau = 6.2831853;
  // Distance to the nearest irregularly spaced pearl on a mushroom cap.
  float pearl(vec2 p) {
    vec2 cell = floor(p);
    vec3 q = fract(vec3(cell.xyx) * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    vec3 seed = fract((q.xxy+q.yzz)*q.zyx);
    return length(fract(p)-.5+(seed.xy-.5)*.5) / (.046 + .18*seed.z*seed.z);
  }
  void main() {
    vec3 N = normalize(n);
    vec3 V = normalize(eye);
    N *= dot(N,V) < 0. ? -1. : 1.;
    float key = max(0., dot(N, normalize(vec3(-.55, .78, -.74))));
    float rim = pow(1. - clamp(dot(N, V), 0., 1.), 2.);
    vec3 light = vec3(.31, .28, .49) + vec3(.24, .3, .32)*(N.y*.5+.5) + vec3(.73, .55, .53)*key;
    float u = st.x, v = st.y;
    vec3 color;
    #if defined(SHROOM)
      if(section < .5) {
        float flute = .5+.5*sin(tau*(u*19.+.45*v+.18*sin(u*tau*7.)));
        color = mix(vec3(.067,.028,.14), vec3(1.,.54,.33), pow(v,.9)) * light * (.72+.28*flute);
        float speck = pearl(vec2(u*17., v*42.) + vec2(4.*v, 1.7*sin(tau*u*4.)));
        color += vec3(.68,.18,.05)*pow(v,3.) + vec3(.23,.24,.31)*rim;
        color += vec3(.83,.46,.24)*(1.-smoothstep(.28,1.2,speck))*v*v;
      } else if(section < 1.5) {
        float a = u * tau * 80. + .4*sin(v*7. + u*tau*9.);
        float gills = mix(pow(.5+.5*cos(a), 2.), .39, smoothstep(.9, 4., fwidth(u)*tau*80.));
        color = mix(vec3(.46,.031,.083), vec3(1.31,.52,.21), gills);
        color += vec3(1.21,.49,.24) * pow(v,5.) + vec3(.98,.29,.11) * pow(1. - v, 3.);
      } else if(section < 2.5) {
        vec2 p = (1.-v)*vec2(cos(tau*u),sin(tau*u));
        float d = pearl(p*5.5 + pigment*51.);
        float fleck = pearl(p*16. + 12.);
        float spots = 1.-smoothstep(.73,1.09,d);
        float dust = 1.-smoothstep(.35,.95,fleck);
        float striae = sin(u*tau*75. + 3.*sin(u*tau*8.) + 3.*v);
        float hue = clamp(pigment*1.4 - .2 + .3*sin(v*6.),0.,1.);
        vec3 flesh = mix(vec3(.67,.008,.19), vec3(1.,.078,.025), hue);
        flesh *= .58+.58*smoothstep(.06,.56,v)+.05*striae;
        color = flesh * light + flesh * .27;
        color += vec3(1.85,1.35,.61) * (spots + .36 * dust) * smoothstep(.05,.22,v);
        color += vec3(1.,.27,.08)*(.48*rim + .38*exp(-d*d*.44));
        color += vec3(2.3,.83,.31)*exp(-v*34.);
      } else {
        color = mix(vec3(1.,.29,.12),vec3(1.8,.56,.12),pow(v,4.));
      }
    #elif defined(FERN)
      float x = abs(u*2.-1.);
      float ribs = pow(.5+.5*sin(101.*(v-.14*x)), 6.);
      float vein = exp(-22.*x) + .2*ribs;
      float dots = pow(.5+.5*cos(69.*v),5.) * exp(-180.*(x-.73)*(x-.73));
      vec3 tip = mix(vec3(.16,.053,.59),vec3(.036,.84,.59),pigment*.64+.36*section);
      color = mix(vec3(.009,.005,.044),tip,v*v) * light;
      color += tip * (.08+vein*.52+rim*.33)*v;
      color += vec3(.36,1.46,1.15)*(.79*dots*pow(v,2.)+pow(v,12.))*(.94+.16*pulse);
    #elif defined(CORAL)
      vec3 flesh = mix(vec3(1.,.02,.22),vec3(.62,.014,.58),pigment);
      color = mix(vec3(.083,.004,.094),flesh, min(1.,v+.38*section)) * (light + .23);
      color += vec3(1.48,.55,.17)*pow(v,4.)*(1.+pulse*.13);
      color += flesh * rim * .48;
    #elif defined(PALM)
      if (section < .5) {
        float bark = fract(v*39.+.14*sin(u*tau*3.)+.032*sin(125.*u));
        color = mix(vec3(.055,.012,.086), vec3(.46,.18,.13), bark*.78+.22*v)*light;
        color += vec3(.25,.038,.14)*pow(bark,9.) + vec3(.05,.13,.26)*rim;
      } else {
        float height = section < 1.5 ? v : section - 2.;
        vec3 plume = mix(vec3(.012,.44,.37),vec3(.23,.063,.59),pigment);
        float rachis = section < 1.5 ? .45 : exp(-22.*abs(2.*u-1.));
        float filament = .5 + .5*sin(tau * (u*5. - v*.8));
        color = plume * (.26 + height*.67 + .37*v) * light;
        color *= .79 + .21*filament;
        color += plume * (.38*rim + .27*pow(v,3.));
        color += vec3(.14,.63,.57) * (.32*rachis + .12*pow(u,7.) + pow(v,6.));
        color += vec3(.12,.42,.27) * pow(height,4.);
      }
    #endif
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

const species = {shroom: mushroom, fern: rosette, coral: antlers, palm}
export function createFlora(scene, seed = 55) {
  const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296)
  const beds = {}
  const clock = {value: 0}
  function plant(x, y, z, size, kind) {
    const variants = beds[kind] ??= [[], []]
    const matrix = new THREE.Matrix4().makeRotationY(rand() * tau)
    const spread = size * (.86 + rand() * .29)
    matrix.scale(V(spread, size, spread))
    matrix.setPosition(x, y, z)
    variants[rand() < .5 ? 0 : 1].push(matrix)
  }
  function finish() {
    for (const [kind, variants] of Object.entries(beds)) {
      const material = new THREE.ShaderMaterial({
        uniforms: {...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), clock},
        defines: {[kind.toUpperCase()]: 1}, vertexShader, fragmentShader,
        side: THREE.DoubleSide, fog: true
      })
      variants.forEach((matrices, index) => {
        if (!matrices.length) return
        const geo = geometry(species[kind], rand, index)
        const mesh = new THREE.InstancedMesh(geo, material, matrices.length)
        mesh.name = kind + '-' + index
        matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
        mesh.computeBoundingSphere()
        scene.add(mesh)
      })
    }
  }
  return {plant, finish, update: t => { clock.value = t }}
}
