import { compact } from './profile.js'
import * as T from 'three'
import { Water } from 'three/addons/objects/Water.js'
import { mesh, add, C, V, rand } from './art.js'
export function atmosphere(scene, noise, skyTex) {
  const sky = mesh(
    scene,
    new T.SphereGeometry(800, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { sky: { value: skyTex }, field: { value: noise }, skyMood: { value: new T.Vector3() } },
      vertexShader: `varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);}`,
      fragmentShader: `varying vec3 dir;
   uniform sampler2D sky,field;uniform vec3 skyMood;
   float n(vec2 q){return texture2D(field,q).a;}
   void main(){
    vec3 d=normalize(dir);
    vec2 uv=vec2(0.5+atan(d.x,-d.z)*.31830989,.16+asin(d.y)*1.24);
    uv.x=.03+.94*abs(fract(.5*uv.x+.5)*2.-1.);
    vec3 c=texture2D(sky,uv).rgb;
    c=mix(c,vec3(.012,.006,.06),smoothstep(.88,1.32,uv.y));
    c=mix(c,vec3(.55,.24,.49),1.-smoothstep(-.12,.16,uv.y));
    // A ringed giant seen through the high atmosphere
    vec3 center=normalize(vec3(.295,.158,-1.));
    vec3 x=normalize(cross(center,vec3(0.,1.,0.))),y=cross(x,center);
    vec2 a=vec2(dot(d,x),dot(d,y))/.146;
    a=mat2(.942,-.336,.336,.942)*a;
    float r=length(a);
    vec3 b=vec3(a,sqrt(max(0.,1.-r*r)));
    float bands=b.y+.14*b.z + .026*n(b.xy*.75)+.009*n(b.xy*2.1);
    float turbulence=n(vec2(.02*b.x,bands*1.4))*.55+n(vec2(.01*b.x,bands*5.1))*.24;
    vec3 gas=mix(vec3(.18,.055,.32),vec3(.98,.55,.44),clamp(turbulence+.1-b.y*.37,0.,1.));
    float day=smoothstep(-.34,.9,dot(b,vec3(-.72,-.6,.25)));
    gas=gas*day+vec3(.15,.045,.27)*(1.-day)+vec3(.85,.39,.24)*pow(1.-b.z,3.)*(day+.2);
    if(dot(d,center)>.75){
      c+=vec3(.32,.13,.085)*exp(-abs(1.-r)*5.);
      c=mix(c,gas+c*.21,.93*(1.-smoothstep(.99,1.003,r)));
      float o=length(a*vec2(1.,5.8));
      float rings=smoothstep(1.18,1.25,o)*(1.-smoothstep(2.03,2.08,o))*(.44+.27*sin(o*23.)+.24*n(vec2(o*4.,0.)));
      rings+=.8*(1.-smoothstep(.0,.015,abs(o-2.19)));
      if(a.y<0.||r>1.)c=mix(c,vec3(1.,.61,.46),max(0.,rings)*.77);
    }
    float haze=dot(c,vec3(.41,.48,.11));
    vec3 polar=vec3(.006,.016,.06)+haze*vec3(.012,.29,.49);
    float ribbon=.2+.052*sin(uv.x*27.+skyMood.z*.11)+.03*cos(32.*uv.x);
    float strands=n(vec2(uv.x*41.,skyMood.z*.007));
    polar+=vec3(.002,.36,.28)*exp(-abs(d.y-ribbon)*12.)*(.2+.8*strands);
    c=mix(c,polar,skyMood.x);
    vec3 dawn=mix(c*vec3(1.7,1.04,.43),haze*vec3(1.65,.85,.19),.54);
    dawn+=vec3(1.,.49,.14)*pow(max(.0,dot(d,normalize(vec3(-1.,.08,-.19)))),28.);
    c=mix(c,dawn,skyMood.y);
    gl_FragColor=vec4(c,1.);
   }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 900
  const water = add(
    scene,
    new Water(new T.PlaneGeometry(1700, 1700), {
      textureWidth: compact ? 384 : 768,
      textureHeight: compact ? 224 : 448,
      waterNormals: noise,
      distortionScale: 1.7,
      waterColor: 0x057f92,
      sunDirection: V(-0.2, 0.24, -1).normalize(),
      fog: true,
    }),
  )
  water.rotation.x = -Math.PI / 2

  const m = water.material
  m.uniforms.size.value = 3.5
  m.fragmentShader = m.fragmentShader.replace(
    'vec3 outgoingLight = albedo;',
    `
 float marble=texture2D(normalSampler,worldPosition.xz*.031+noise.xy*.013+time*.004).a;
 float foam=texture2D(normalSampler,worldPosition.xz*.005).a;
 vec3 blue=mix(vec3(.006,.018,.10),vec3(.003,.32,.36),smoothstep(.19,.94,foam));
 blue+=vec3(.03,.39,.46)*pow(marble,5.);
 vec3 outgoingLight=mix(blue,reflectionSample, .20+reflectance*.62)+specularLight*vec3(.53,.25,.15);
 outgoingLight+=vec3(.16,.8,1.)*smoothstep(.89,.98,marble)*foam*.64;
 `,
  )
  const moteGeo = new T.BufferGeometry(),
    a = []
  for (let i = 0; i < (compact ? 820 : 1600); i++) a.push(rand(-32, 32), rand(-24, 24), rand(-32, 32))
  moteGeo.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  const motes = add(
    scene,
    new T.Points(
      moteGeo,
      new T.ShaderMaterial({
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        uniforms: { time: { value: 0 } },
        vertexShader: `uniform float time; varying vec4 tint;
   void main(){
     vec3 p=position+vec3(sin(time*.7+position.z),time*.47,cos(time*.59+position.x));
     p=mod(p-cameraPosition+vec3(32.,24.,32.),vec3(64.,48.,64.))-vec3(32.,24.,32.);
     vec4 view=vec4(mat3(viewMatrix)*p,1.);
     gl_Position=projectionMatrix*view;
     gl_PointSize=clamp(115./-view.z,1.,18.);
     tint=vec4(mix(vec3(.18,2.,2.),vec3(3.,1.47,.42),step(.0,position.x)),(.65+.33*sin(time*1.75+position.y))*(1.-smoothstep(12.,26.,length(p))));
   }`,
        fragmentShader: `varying vec4 tint; void main(){vec2 q=gl_PointCoord-.5;float f=length(q);gl_FragColor=vec4(tint.rgb,tint.a*(exp(-f*f*60.)+.22*exp(-f*f*11.)));}`,
      }),
    ),
  )
  motes.frustumCulled = false
  const base = C(0x9664ae),
    blue = C(0x1b527b),
    amber = C(0xea9863)
  return (t, pos) => {
    const cool = 1 - T.MathUtils.smoothstep(Math.hypot(pos.x - 50, pos.z + 29), 25, 63)
    const warm = 1 - T.MathUtils.smoothstep(Math.hypot(pos.x + 26, pos.z + 94), 35, 73)
    sky.material.uniforms.skyMood.value.set(cool, warm, t)
    scene.fog.color.copy(base).lerp(blue, cool).lerp(amber, warm)
    scene.fog.density = 0.007 + 0.0025 * cool + 0.001 * warm
    m.uniforms.time.value = t * 0.57
    motes.material.uniforms.time.value = t
  }
}
