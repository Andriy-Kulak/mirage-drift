import { Vector3 } from 'three'

// Fade foreground scenery inside a short capsule between the camera and the rider.
// Calculate it in view space so it also follows the camera on pitched turns.
export function keepRiderVisible(scene, camera, rider) {
  const focal = { value: new Vector3() },
    handled = new Set()
  scene.traverse((o) => {
    const m = o.material
    if (!o.isMesh || o.isWater || m.depthWrite === false || handled.has(m)) return
    handled.add(m)
    const compile = m.onBeforeCompile,
      key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + '|clearance'
    m.onBeforeCompile = function (s, renderer) {
      compile.call(this, s, renderer)
      s.uniforms.focal = focal
      const hook = /void\s+main\s*\(\s*\)\s*\{/
      s.vertexShader =
        'varying vec3 viewPos;\n' +
        s.vertexShader.replace(
          /}\s*$/,
          `
        viewPos=vec3((gl_Position.xy+projectionMatrix[2].xy*gl_Position.w)/vec2(projectionMatrix[0].x,projectionMatrix[1].y),-gl_Position.w);
     }`,
        )
      s.fragmentShader =
        'varying vec3 viewPos;uniform vec3 focal;\n' +
        s.fragmentShader.replace(
          hook,
          `void main(){
       if(viewPos.z>focal.z-1.2 && cameraPosition.y>0.){
          float depth=dot(focal,viewPos)/dot(focal,focal);
          float radius=length(viewPos-focal*depth);
          float keep=max(smoothstep(1.8,3.9,radius),smoothstep(.97,1.075,depth));
          keep*=smoothstep(.35,2.7,-viewPos.z);
          if(keep<fract(dot(gl_FragCoord.xy,vec2(.75487766,.5698403)))) discard;
       }`,
        )
    }
  })
  return () => {
    camera.updateMatrixWorld()
    focal.value.copy(rider.position).applyMatrix4(camera.matrixWorldInverse)
  }
}
