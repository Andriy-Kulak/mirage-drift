import { keepRiderVisible } from './visibility.js'
import { compact, pixelLimit } from './profile.js'
import { dream } from './dream.js'
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js'
import * as T from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { add, field } from './art.js'
import { createRider } from './rider.js'
import { atmosphere } from './air.js'
import { reef } from './reef.js'
import { world } from './world.js'
import './style.css'
import { flight } from './flight.js'
const canvas = document.querySelector('#game'),
  loading = document.querySelector('#load')
const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: false })
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(55, 1, 0.12, 1100)
scene.fog = new T.FogExp2(0x9664ae, 0.007)
add(scene, new T.HemisphereLight(0xffedff, 0xd375b1, 1.8))
add(scene, new T.DirectionalLight(0xffdec0, 2.45), -30, 60, -50)
add(scene, new T.DirectionalLight(0x89deff, 1.25), 40, 24, 35)
const composer = new EffectComposer(
  renderer,
  new T.WebGLRenderTarget(1, 1, {
    type:
      renderer.extensions.has('EXT_color_buffer_float') ||
      renderer.extensions.has('EXT_color_buffer_half_float')
        ? T.HalfFloatType
        : T.UnsignedByteType,
  }),
)
composer.addPass(new RenderPass(scene, camera))
const bloom = new UnrealBloomPass(new T.Vector2(800, 500), 0.32, 0.48, 0.91)
composer.addPass(bloom)
const finish = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    surge: { value: 0 },
    flash: { value: 0 },
    tint: { value: new T.Vector3(1, 1, 1) },
  },
  vertexShader: `varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float surge,flash;uniform vec3 tint;
void main(){
 vec2 d=v-.5;
 float r=dot(d,d);
 vec2 a=d*r*(.0024+.018*surge);
 vec3 c=vec3(texture2D(tDiffuse,v+a).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-a).b);
 float edge=smoothstep(.118,.44,abs(d.x))*(.59+.41*smoothstep(-.19,.01,d.y));
 c*=tint;
 c*=1.-r*(1.18+surge*.38);
 c*=1.-.58*edge;
 c/=(1.+c*.58*edge);
 c*=1.-.085*smoothstep(.22,.46,d.y);
 c=mix(c,c*vec3(.84,.89,1.12),edge);
 c+=vec3(.022,.008,.005)*max(0.,1.-length((d-vec2(0.,.13))*4.));
 c=mix(vec3(dot(c,vec3(.23,.66,.11))),c,1.045);
 c=pow(max(vec3(0.),c),vec3(1.23));
 c=c/(vec3(1.)+.26*c)*1.1;
 c+=vec3(1.,.68,.29)*flash;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(v,vec2(15.789,78.233)))*43758.54)-.5)*.013;
}`,
})
if (!compact) composer.addPass(new SMAAPass())
composer.addPass(finish)
let resolution = 1
function resize() {
  let w = innerWidth,
    h = innerHeight,
    scale = Math.min(devicePixelRatio, Math.sqrt(pixelLimit / (w * h))) * resolution
  renderer.setSize(w, h, false)
  renderer.setPixelRatio(scale)
  composer.setSize(Math.round(w * scale), Math.round(h * scale))
  const factor = compact ? 0.38 : 0.58
  bloom.setSize(Math.round(w * scale * factor), Math.round(h * scale * factor))
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
const [skyTex] = await Promise.all([
  new T.TextureLoader().loadAsync('/dusk.webp'),
  ...['400 36px Yellowtail', '600 24px Cinzel', '700 14px Manrope', '600 25px "Bodoni Moda"'].map((a) =>
    document.fonts.load(a),
  ),
])
skyTex.colorSpace = T.SRGBColorSpace
const noise = field(),
  air = atmosphere(scene, noise, skyTex),
  land = reef(scene, noise)
const rider = createRider()
const objects = world(scene),
  wild = dream(scene)
const clearView = keepRiderVisible(scene, camera, rider.group)
scene.add(rider.group)
const player = flight(canvas, camera, rider, objects, land, finish.uniforms)
let t = 0,
  last = 0,
  frames = 0,
  sampleStart = 0
function frame(now) {
  const dt = Math.min(0.06, (now - last) / 1000)
  last = now
  requestAnimationFrame(frame)
  if (player.paused) {
    sampleStart = frames = 0
    return
  }
  // Reduce pixel work if the device struggles to sustain interactive rates.
  if (!sampleStart) sampleStart = now
  if (now - sampleStart > 2400) {
    const fps = (frames * 1000) / (now - sampleStart)
    if (frames > 10 && fps < 31 && resolution > 0.68) {
      resolution *= 0.82
      resize()
    }
    sampleStart = now
    frames = 0
  }
  frames++
  t += dt
  player.update(dt, t)
  clearView()
  scene.userData.camZ = camera.position.z
  air(t, rider.group.position)
  wild(t)
  land.update(t)
  objects.update(t, camera.position)
  composer.render()
  if (loading.style.opacity !== '0') {
    loading.style.opacity = 0
    window.ready = true
  }
}
requestAnimationFrame(frame)
