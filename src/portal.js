import * as T from 'three'
import { mesh, rand, tau, sin, cos } from './art.js'
export function portal(p) {
  const clock = { value: 0 },
    fade = { value: 1 }
  const mat = new T.ShaderMaterial({
    uniforms: { clock, fade },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform float clock,fade;
   void main(){
    float r=length(st),a=atan(st.y,st.x),t=clock*.44;
    float q=sin(12.*r-3.*t+2.*sin(a*3.-r*4.+t)+sin(a*2.-2.*r+t));
    float f=(.5+.5*q)*smoothstep(.13,.94,r);
    vec3 c=mix(vec3(.011,.002,.054),vec3(.13,.016,.24),f)*(.62+r);
    float l=pow(.5+.5*sin(36.*r+3.*a-4.*t+q*2.),6.);
    c+=vec3(.08,.34,.81)*pow(f,2.)*(.23+.73*l);
    c+=vec3(1.17,.43,.09)*pow(r,13.)*(.8+.4*sin(37.*a+t+q));
    gl_FragColor=vec4(c,fade*(1.-.088*pow(sin(r*3.14),2.)));
   }`,
  })
  mesh(p, new T.CircleGeometry(5.58, 96), mat)
  const coords = []
  for (let i = 0; i < 135; i++) {
    const r = rand(1.45, 5.5),
      a = rand(0, tau)
    coords.push(r * sin(a), r * cos(a), rand(0.04, 0.73))
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const stars = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 0.064,
      color: 0xfff5d8,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  p.add(stars)
  return (t, d) => {
    clock.value = t
    fade.value = T.MathUtils.smoothstep(d, 5, 16)
    stars.rotation.z = 0.17 * t
  }
}
