import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const PI = Math.PI, TAU=2*PI, {sin,cos,pow}=Math
const ink = '#0e112a', plum = '#311c47', jade = '#17677d', gold='#fcb150', brass='#ac5223', cream='#fff5ad', ice='#5bfffa'

function paint(w,h,draw) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  draw(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  map.flipY=false
  return map
}

// Eyespot scales, veins, speckles and the wavy line just inside the scalloped margin
function wingPrint(hind) {
  return paint(1536,1024,c=>{
    c.scale(1.5,1.6)
    let seed=420
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    const path=(str,color,width)=>{
      const p=new Path2D(str)
      if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
      else{c.fillStyle=color;c.fill(p)}
    }
    const spot=(x,y,w,h,color,angle=0)=>{
      c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,angle,0,TAU); c.fill()
    }
    const gradient=(g,colors)=>{colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
    const base=gradient(c.createLinearGradient(120,40,800,540),[ink, '#273588','#3e51b0','#1474a6','#19d2cc','#2075b2','#222756','#180e36'])
    c.fillStyle=base;c.fillRect(0,0,1024,640)
    for(let k=0;k<9;k++) {
      const x=k*1024/9
      path(`M-80 60 Q${x-34} 290 ${x} 640 L${x+110} 640 Q${x+95} 280 -80 60`,k%2?'#03224540':'#21f7ec20')
    }
    // Streaks radiating out along the structural ribs
    c.globalCompositeOperation='lighter'
    for(let k=0;k<1150;k++){
      const x=rand()*1220,y=rand()*600+28
      spot(x,y,rand()*85,.3+rand()*1.1,rand()>.45?'#5efac014':'#ff98fe13',Math.atan2(y-120,x+80))
    }
    c.globalCompositeOperation='source-over'
    for(let k=0;k<=9;k++){
      const x=k*1024/9
      const line=`M-80 60 Q${x+5} 290 ${x} 640`
      path(line,'#0c204168',15);path(line,'#0614289b',6)
      path(`M-80 60 Q${x+11} 290 ${x+5} 640`,'#71ffff92',2)
    }
    for(let k=0;k<9;k++){
      const x=1024*k/9, m=x+57
      const edge=`M${x} 394 Q${m-16} 566 ${x+114} 394 V660 H${x}Z`
      path(edge,'#131236ee')
      path(edge,'#8c55d4',6)
      path(`M${x+4} 425 Q${m-12} 600 ${x+110} 425`,'#fec455',7)
      spot(m,559,38,27,'#00889d',-.1)
      spot(m,564,28,19,'#50eee8',-.1)
      spot(m,570,15,13,'#e5fff9')
      spot(m-40,520,6,10,cream)
      spot(m+40,520,6,10,cream)
      path(`M${x} 596 Q${m} 639 ${x+114} 596`,'#ee8367',5)
    }
    c.fillStyle=gold; c.fillRect(0,626,1024,14)
    c.fillStyle=cream;c.fillRect(0,636,1024,4)
    const leading=gradient(c.createLinearGradient(0,0,0,201),['#f9ffff','#00e6f5','#122244','#2e1d60','#03173000'])
    c.fillStyle=leading;c.fillRect(0,0,1024,202)
    for(let i=0;i<20;i++) {
      const x=i*56
      spot(x,49,21,9,'#52fbff',-.12)
      spot(x+26,67,8,5,cream)
    }
    path('M0 76 C375 305 651 58 1070 125 Q520 102 343 260 Q220 167 0 130Z','#111330d1')
    path('M0 126 C341 353 585 63 1070 125','#35fff5',6)
    path('M0 132 C341 359 585 69 1070 131','#acfff2',2)
    for(let k=0;k<3500;k++){
      const x=rand()*1024,y=rand()*640,r=pow(rand(),4)*3
      spot(x,y,r,r,rand()>.3?'#b2ffef6e':'#00082d8a')
    }
    function eye(x,y,s){
      c.save();c.translate(x,y);c.rotate(-.23);c.scale(s,s)
      spot(0,0,217,199,gradient(c.createRadialGradient(0,0,70,0,0,204),['#ffc500','#ff0047a8','#ff127800']))
      path('M-245 -43 C-94 -67 -80 -149 10 -146 C105 -151 138 -75 221 -54 Q159 -22 126 47 C68 182 -87 157 -144 41 Q-163 0 -245 -43Z','#10112a')
      ;[[174,145,'#211248'],[158,137,'#ff8261'],[153,132,ink],[142,122,'#ff6b27'],[132,109,'#ffb342'],[117,93,cream],[101,85,'#a53532'],[92,78,ink],[70,60,'#154280'],[63,54,ice],[49,45,ink]].forEach(([a,b,k])=>spot(0,0,a,b,k))
      for(let i=0;i<40;i++)spot(133*cos(i*TAU/40),111*sin(i*TAU/40),7,2.6,cream,i*TAU/40)
      path('M-3 -60 Q5 -8 36 0 Q4 4 -2 64 Q-11 4 -38 0 Q-9 -7 -3 -60Z',cream)
      spot(24,-33,13,11,'#fff')
      c.restore()
    }
    if(hind) eye(488,262,.85)
    else {eye(537,278,1); eye(828,244,.39);eye(267,300,.31)}
  })
}

function silk(){
  return paint(512,128,c=>{
    const g=c.createLinearGradient(0,0,0,128)
    ;['#ffaf27','#f93514','#bb0126','#f21d0a','#ff6740'].forEach((k,i)=>g.addColorStop(i/4,k))
    c.fillStyle=g;c.fillRect(0,0,512,128)
    c.fillStyle=gold
    for(const y of [4,12,113,121])c.fillRect(0,y,512,3)
    for(let i=0;i<11;i++){
      const x=32+i*45
      c.beginPath();c.moveTo(x-17,64);c.lineTo(x,41);c.lineTo(x+17,64);c.lineTo(x,87);c.closePath()
      c.strokeStyle='#ff9d3388';c.lineWidth=4;c.stroke()
    }
    c.fillRect(456,0,6,128); c.fillRect(470,0,12,128)
    c.fillStyle=cream;c.fillRect(464,0,4,128)
  })
}

// A parameterized sheet for the flexible surfaces
function sheet(parent,n,m,map,light=.4){
  const geo=new T.BufferGeometry(), count=(n+1)*(m+1)
  const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  const uv=new T.BufferAttribute(new Float32Array(count*2),2)
  const index=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const a=i*(m+1)+j,b=a+m+1
    uv.setXY(a,i/n,j/m)
    if(i<n&&j<m)index.push(a,a+1,b,b,a+1,b+1)
  }
  geo.setIndex(index);geo.setAttribute('position',pos);geo.setAttribute('uv',uv)
  const mat=new T.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:light,side:T.DoubleSide,roughness:.74})
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false
  parent.add(mesh)
  return func=>{
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)func(i/n,j/m,pos,i*(m+1)+j)
    pos.needsUpdate=true
    geo.computeVertexNormals()
  }
}

function sculpture(parent) {
  const pieces=[[],[],[]]
  function add(geo,color,x,y,z,rx=0,ry=0,rz=0,metal=0){
    geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z)
    const col=new T.Color(color),count=geo.attributes.position.count, colors=new Float32Array(count*3)
    for(let i=0;i<count;i++)col.toArray(colors,i*3)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    pieces[metal].push(geo)
  }
  function gem(color,x,y,z,a,b=a,d=a,rx=0,ry=0,rz=0,metal=0){
    const segments=a+b+d>.5?28:12
    add(new T.SphereGeometry(1,segments,segments/2).scale(a,b,d),color,x,y,z,rx,ry,rz,metal)
  }
  function cord(color,r,points,metal=0){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    add(new T.TubeGeometry(curve,points.length*4,r,6),color,0,0,0,0,0,0,metal)
  }
  // A tapered curved solid around an implicit centering line
  function form(color,rings,metal=0){
    const geom=new T.BufferGeometry(), vs=[],uv=[],idx=[]
    const sides=20
    for(let i=0;i<rings.length;i++){
      const [x,y,z,w,d]=rings[i]
      for(let s=0;s<sides;s++) {
        const a=TAU*s/sides, j=i*sides+s,k=i*sides+(s+1)%sides
        vs.push(x+w*cos(a),y,z+d*sin(a));uv.push(s/sides,i/rings.length)
        if(i>0)idx.push(j-sides,j,k,k,k-sides,j-sides)
      }
    }
    geom.setAttribute('position',new T.Float32BufferAttribute(vs,3)); geom.setIndex(idx)
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals()
    add(geom,color,0,0,0,0,0,0,metal)
  }
  function build(){
    for(let i=0;i<3;i++){
      if(!pieces[i].length)continue
      const geo=mergeGeometries(pieces[i])
      const mat=i===2
        ? new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.1,2.1,2.1)})
        : new T.MeshStandardMaterial({vertexColors:true,roughness:i ? .27 : .65,metalness:i ? .34 : 0,side:T.DoubleSide})
      if(i!==2)mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float edge = pow(1. - clamp(dot(normalize(vViewPosition),normal),0.,1.),2.1);
          outgoingLight += edge * mix(vec3(.03,.51,.68),vec3(1.42,.55,.16),smoothstep(-.7,.68,normal.x));
          #include <opaque_fragment>
        `)
      }
      parent.add(new T.Mesh(geo,mat))
    }
  }
  return {gem,cord,form,build}
}

function mount(group){
  const {gem,cord,build}=sculpture(group)
  gem(ink,0,-.315,-.21,.55,.34,1.22)
  gem('#225b91',0,-.29,-.98,.62,.28,.64)
  gem(jade,0,-.18,-1.12,.44,.2,.52)
  gem(brass,0,-.062,.025,.415,.094,.48)
  gem('#511a33',0,-.027,.025,.36,.074,.47)
  for(let i=0;i<8;i++){
    const f=i/8, z=.47+f*1.16
    gem(i%2?'#165b7c':'#333e74',0,-.239-.14*f,z,.385-.31*f,.24-.17*f,.34-.19*f)
    gem(i===0?gold:ice,0,-.01-.30*f,z,.178-.148*f,.021,.064, .255,0,0,i===0?1:2)
  }
  for(const s of [-1,1]){
    gem(ink,.515*s,-.28,-1.2,.151,.158,.27)
    gem(ice,.558*s,-.216,-1.27,.109,.122,.189,0,0,0,2)
    gem(ink,.583*s,-.201,-1.35,.094,.09,.117)
    cord(gold,.018,[[.38*s,-.05,.19],[.518*s,-.12,-.405],[.468*s,-.08,-.97],[.232*s,-.029,-1.44]],1)
    cord(gold,.012,[[.235*s,.24,-.38],[.318*s,.041,-.79],[.413*s,-.07,-1.1]],1)
    cord(ink,.026,[[.33*s,-.1,-1.29],[.57*s,.115,-1.57],[.99*s,.311,-1.62],[1.17*s,.268,-1.38]])
    cord(gold,.008,[[.571*s,.131,-1.57],[.99*s,.333,-1.62],[1.17*s,.294,-1.38]],1)
    gem(cream,1.17*s,.268,-1.38,.052,.042,.077,0,0,0,2)
    for(let i=0;i<5;i++){
      const x=.21+i*.071
      gem(i%2?ice:cream,x*s,-.009-.017*i,-1.29+i*.106,.027,.026,.057,0,.37*s,0,2)
    }
    gem(ink,.298*s,.01,-.125,.128,.165,.34)
    gem(ink,.38*s,-.09,-.065,.098,.23,.123,-.46)
    gem(brass,.398*s,-.117,-.05,.103,.042,.129,-.46,0,0,1)
  }
  build()
}

function courier(group){
  const {form,gem,cord,build}=sculpture(group)
  // Bell-shaped coat and a raised gold crest
  form('#252046',[[0,-.013,.04,.43,.39],[0,.078,.02,.377,.32],[0,.345,0,.25,.226],[0,.53,-.04,.265,.19],[0,.65,-.08,.11,.1]])
  form(gold,[[0,.035,.043,.414,.37],[0,.058,.034,.403,.365]],1)
  gem(brass,0,.277,.243,.119,.151,.018,-.32,0,0,1)
  gem(ink,0,.277,.26,.095,.122,.018,-.32)
  gem(ice,0,.276,.283,.044,.083,.016,-.32,0,0,2)
  for(let i=0;i<15;i++){
    const a=i*TAU/15
    gem(gold,.29*cos(a),.228,.25*sin(a),.022,.026,.023,0,0,0,1)
  }
  for(const s of [-1,1]){
    gem(plum,.255*s,.367,-.151,.106,.228,.127,.616)
    gem(gold,.252*s,.275,-.241,.111,.061,.127,.64,0,0,1)
    gem(ink,.241*s,.219,-.329,.089,.132,.105,.86)
    cord(gold,.011,[[.085*s,.493,.166],[.201*s,.394,.169],[.217*s,.24,.22],[.323*s,.088,.22]],1)
    cord(gold,.013,[[.003*s,.092,.321],[.145*s,.157,.28],[.245*s,.35,.101],[.302*s,.406,-.148]],1)
  }
  gem('#130f22',0,.89,-.088,.388,.363,.34)
  gem('#251636',0,.827,-.18,.402,.28,.32)
  for(const s of [-1,1]){
    form('#150f25',[
      [.223*s,.962,-.073,.149,.15],[.244*s,1.1,-.075,.165,.131],[.302*s,1.31,-.04,.142,.102],
      [.409*s,1.55,.048,.093,.073],[.493*s,1.73,.119,.038,.035],[.506*s,1.838,.16,.001,.001]
    ])
    form('#66304c',[
      [.236*s,1.12,.02,.025,.02],[.325*s,1.278,.049,.085,.028],[.408*s,1.534,.105,.055,.023],[.471*s,1.705,.152,.001,.001]
    ])
    for(const y of [1.29,1.362]){
      const x=.304+(y-1.29)*.43
      form(gold,[[x*s,y,-.031,.155,.107],[(x+.013)*s,y+.031,-.025,.149,.104]],1)
    }
    cord(gold,.009,[[.4*s,1.35,.018],[.461*s,1.26,.064],[.455*s,1.137,.118],[.401*s,1.095,.084]],1)
    gem(cream,.455*s,1.14,.12,.023,.044,.023,0,0,0,2)
    // Half-mask
    gem(gold,.149*s,.888,-.382,.173,.223,.094,0,-.27*s,-.22*s,1)
    gem(ink,.152*s,.887,-.402,.152,.196,.107,0,-.26*s,-.22*s)
    gem(ice,.146*s,.85,-.494,.034,.085,.018,0,-.26*s,-.08*s,2)
    cord('#ae682f',.011,[[.376*s,.979,-.05],[.346*s,.947,.062],[.237*s,.926,.187],[0,.871,.258]],1)
    cord(gold,.008,[[.275*s,1.17,.044],[.21*s,1.11,.127],[.122*s,1.073,.188],[0,1.054,.226]],1)
    cord(gold,.011,[[.1*s,1.051,.199],[.167*s,.96,.218],[0,.839,.264]],1)
    gem(gold,.372*s,.795,.005,.038,.086,.058,0,0,0,1)
    gem(ice,.369*s,.702,.01,.022,.042,.022,0,0,0,2)
  }
  gem(gold,0,.999,.237,.064,.107,.023,-.3,0,0,1)
  gem(cream,0,.996,.257,.031,.062,.021,-.3,0,0,2)
  gem('#c90b17',0,.568,-.012,.353,.137,.337,.1,0,.152)
  gem('#fb3315',0,.632,-.023,.348,.096,.33,-.011,0,-.138)
  gem('#df1016',-.17,.593,.238,.14,.111,.133)
  build()
}

export function createRider(){
  const group=new T.Group(), passenger=new T.Group()
  group.add(passenger);mount(group);courier(passenger)
  const fore=wingPrint(false), hind=wingPrint(true), cloth=silk()
  const filament=paint(512,128,c=>{
    const g=c.createLinearGradient(0,0,0,128)
    ;['#ffdf9a','#07fff8','#0678a9','#19193b','#2e1262','#26ede0','#b6feff'].forEach((k,i)=>g.addColorStop(i/6,k))
    c.fillStyle=g;c.fillRect(0,0,512,128)
    for(let i=0;i<22;i++){
      c.fillStyle=i%2?cream:ice
      c.beginPath();c.ellipse(i*24,64,7,16,0,0,TAU);c.fill()
    }
  })
  const fins=[-1,1].map(s=>{
    const wing=sheet(group,90,20,fore)
    const rear=sheet(group,54,14,hind)
    const ribbon=sheet(passenger,50,5,cloth,.42)
    const tail=sheet(group,52,10,filament,.81)
    const root=new T.Vector3(), anchor={setXYZ(i,x,y,z){root.set(s*x,y,z)}}
    return (t,phase,speed,bank)=>{
      const angle=.14+(.24-.085*speed)*sin(phase)+s*.06*bank
      wing((u,v,p,i)=>{
        const r=u*PI, w=sin(r)
        const wave=phase-u*1.36-v*.53*(1-u**3)
        const scallop=sin(u*9*PI)**2
        const span=3.29*u*(1-.06*v*(1-u**3))
        const lead=-1.025-.43*w-.54*u*u
        const width=(1.83+.61*w+.105*scallop*v**4)*pow(1-u**4,.63)
        const flex=angle*.26+(.285-.115*speed)*sin(wave)+.26*u*u
        const x=.199+span*cos(flex)
        const y=-.227+span*sin(flex)+w*.166+(.5-v)*(.44+.35*w)*(1-u**5)-.049*scallop*v**5*w
        p.setXYZ(i,s*x,y,lead+width*v+.34*speed*u)
      })
      function rearPoint(u,v,p,i){
        const w=sin(PI*u)
        const flex=angle*.26+(.285-.115*speed)*sin(phase-.5-u*.61-v*.45*(1-u))+.096*u*u
        const width=(1.37+.24*w+.128*sin(u*9*PI)**2)*(1-u**3)
        const x=.166+2.135*u*cos(flex)-.235*v*w
        const y=-.535+2.16*u*sin(flex)+w*.093-v*.402*(1-u)
        p.setXYZ(i,s*x,y,-.36+.48*w-.21*u+width*v)
      }
      rear(rearPoint)
      // The two pennants grow directly out of the lower wings.
      rearPoint(.45,.99,anchor,0)
      tail((u,v,p,i)=>{
        const spread=sin(PI*u)
        const width=(.147+.04*cos(u*TAU)+.033*sin(u*TAU*1.5))*(1-u**7)
        const x=root.x+.56*u+.153*spread+(v-.5)*width+.102*sin(4*t-u*7)*u
        const y=root.y+.072*u-.083*spread+.117*u*sin(4*t-u*4)-.055*u*sin(phase-1.03)
        p.setXYZ(i,s*x,y+(v-.5)*width*.21*cos(u*4+t*2),root.z+1.61*u)
      })
      ribbon((u,v,p,i)=>{
        const first=s<0
        const f=u*(first?1:.69), a=t*4.6-7*f
        const width=(first ? .269 : .161)*(1-.32*u)
        const x=-.152-(first?1.34:.912)*u-.24*u*cos(a*.65)-.36*bank*u
        const y=.589+(first ? .29 : -.09)*sin(PI*u)+.116*u*sin(a)+.029*sin(a*2)*u
        const z=.237+1.75*f+u**7*(Math.abs(v-.5)-.5)*.213
        const twist=1.53+.27*sin(a)
        p.setXYZ(i,x+(v-.5)*width*cos(twist),y+(v-.5)*width*sin(twist),z+(v-.5)*width*.36)
      })
    }
  })
  let phase=1.7,last
  function update(t,speed=0,bank=0){
    phase+=(last===undefined?0:Math.max(0,t-last))*(2.91+1.73*speed)
    last=t
    passenger.rotation.z=-.078*bank+.012*sin(t*1.9)
    passenger.rotation.x=-speed*.192+.02*sin(phase-.83)
    passenger.position.y=.017*sin(phase-.3)
    for(const animate of fins)animate(t,phase,speed,bank)
  }
  update(0)
  return {group,update}
}
