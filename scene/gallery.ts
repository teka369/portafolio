import * as T from 'three'
import { type Environment, instances, light, metal, randomSequence, shader } from './materials'

// Repeated architectural bays continue behind the gate. Instance the fixtures
// instead of allocating a separate draw call for each rib and light.
export function gallery(env: Environment) {
  const group = new T.Group()
  const box = new T.BoxGeometry()
  const shell = metal(env, 0.47)
  const neon = light(env, [0.1, 0.94, 0.58])
  const bays = 17
  const glass = shader(
    env,
    /* glsl */ `
    void main() {
      vec2 p=abs(vUv-.5);
      float border=1.-smoothstep(.0,.01,.5-max(p.x,p.y));
      float lines=step(.96,fract(vUv.y*78.))*step(noise(floor(vUv*vec2(21.,78.))),.23);
      vec3 c=vec3(.018,.052,.061)+mist*(pow(p.x*2.,5.)*.16+lines*.46+border*.51);
      gl_FragColor=vec4(c,1.);
    }
  `,
  )
  function sides(mat: T.Material, size: number[], x: number, y: number, rz = 0) {
    group.add(
      instances(box, mat, bays * 2, (i, o, c) => {
        const side = i % 2 ? 1 : -1
        o.position.set(x * side, y, -3.1 - Math.floor(i / 2) * 2.18)
        o.scale.fromArray(size)
        o.rotation.z = rz * side
        if (mat === neon) c.multiplyScalar(i % 6 < 2 ? 0.76 : 0.26)
      }),
    )
  }
  sides(glass, [0.16, 4.8, 2.14], 5.12, 2.24)
  sides(glass, [0.16, 2.84, 2.14], 4.14, 5.53, 0.85)
  sides(shell, [0.33, 5.52, 0.33], 4.9, 2.55)
  sides(neon, [0.024, 4.9, 0.048], 4.71, 2.43)
  sides(shell, [0.28, 2.72, 0.33], 3.98, 5.29, 0.85)
  sides(neon, [0.042, 2.6, 0.044], 3.82, 5.22, 0.85)
  sides(neon, [0.047, 0.032, 2.18], 3.87, 0.055)
  sides(shell, [1.28, 0.099, 2.2], 4.55, 0.022)
  sides(shell, [3.3, 0.32, 0.32], 1.56, 6.19)
  const frame = new T.Mesh(new T.BoxGeometry(6.3, 0.24, 37.05), shell)
  frame.position.set(0, 6.43, -20.56)
  group.add(frame)
  // A continuous illuminated trim on the first arch defines its silhouette.
  const rim = instances(box, neon, 5, (i, o, c) => {
    const side = i % 2 ? 1 : -1
    if (i < 2) {
      o.position.set(4.9 * side, 2.24, -2.92)
      o.scale.set(0.039, 4.52, 0.042)
    } else if (i < 4) {
      o.position.set(3.93 * side, 5.34, -2.92)
      o.rotation.z = 0.85 * side
      o.scale.set(0.039, 2.63, 0.042)
    } else {
      o.position.set(0, 6.2, -2.92)
      o.scale.set(5.95, 0.039, 0.042)
    }
    c.multiplyScalar(0.84)
  })
  group.add(rim)
  // Rings lead the eye through the transition before the project viewer arrives.
  const hoops = instances(new T.TorusGeometry(3.06, 0.021, 6, 128), neon, 5, (i, o, c) => {
    o.position.set(0, 2.86, -1.5 - i * 1.8)
    o.scale.setScalar(1 + i * 0.07)
    c.multiplyScalar(0.8 - i * 0.14)
  })
  group.add(hoops)
  const end = new T.Mesh(new T.TorusGeometry(3.2, 0.069, 8, 128), neon)
  end.position.set(0, 2.83, -41)
  group.add(end)
  return group
}

export function sparks(env: Environment) {
  const random = randomSequence(5371)
  const count = 2450
  const coords = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    coords[i * 3] = (random() - 0.5) * 27
    coords[i * 3 + 1] = random() * 12
    coords[i * 3 + 2] = 9 - random() * (i < 1600 ? 23 : 65)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(coords, 3))
  return new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: env,
      vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uResolution;
      varying float vIntensity;
      void main(){
        vec3 p=position;
        float seed=fract(p.x*117.38);
        float time=uTime*(.21+.36*seed);
        p.y=mod(p.y+time*.26,12.);
        p.x+=.15*sin(time+p.y);
        vec4 mv=viewMatrix*vec4(p,1.);
        float d=-mv.z;
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((.012+.04*seed)*uResolution.y/max(d,1.),1.,8.);
        vIntensity=(.48+.42*sin(seed*120.+time*2.)) * smoothstep(.5,4.,d) * (1.-smoothstep(14.,30.,d));
      }
    `,
      fragmentShader: /* glsl */ `
      varying float vIntensity;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vec3(.4,.99,.74),vIntensity*(1.-smoothstep(0.,.97,r)));
      }
    `,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
}
