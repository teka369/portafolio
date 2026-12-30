import * as T from 'three'
import { ease } from './journey'
import { type Environment, instances, light, metal, randomSequence, shader } from './materials'

const tau = 2 * Math.PI
export const thresholdZ = 12.8
const centerY = 2.74

// Each face has its own normal and edge coordinates. Facets and their fine
// highlights are drawn together, avoiding a separate wireframe pass.
function crystalGeometry() {
  const vertices: number[] = []
  const uv: number[] = []
  const tri = (a: T.Vector3, b: T.Vector3, c: T.Vector3) => {
    vertices.push(...a.toArray(), ...b.toArray(), ...c.toArray())
    uv.push(0, 0, 1, 0, 0, 1)
  }
  const ring = (i: number, h: number, radius: number, phase: number) =>
    new T.Vector3(
      radius * Math.sin((i * tau) / 6 + phase),
      h,
      radius * Math.cos((i * tau) / 6 + phase),
    )
  const top = new T.Vector3(0, 1.72, 0)
  const bottom = new T.Vector3(0, -1.66, 0)
  for (let i = 0; i < 6; i++) {
    const a = ring(i, 0.21, 0.74, 0),
      b = ring(i + 1, 0.21, 0.74, 0)
    const c = ring(i, -0.36, 0.63, 0.37),
      d = ring(i + 1, -0.36, 0.63, 0.37)
    tri(a, b, top)
    tri(c, b, a)
    tri(c, d, b)
    tri(bottom, d, c)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}

export function threshold(env: Environment) {
  const root = new T.Group()
  root.position.set(0, centerY, thresholdZ)
  const rand = randomSequence(897)
  const gem = shader(
    env,
    /* glsl */ `
    void main() {
      vec3 V = normalize(cameraPosition-vPosition);
      vec3 N = normalize(vNormal);
      vec3 R = reflect(-V,N);
      float edge = min(min(vUv.x,vUv.y),1.-vUv.x-vUv.y);
      float line = 1.-smoothstep(.0,max(fwidth(edge)*1.2,.002),edge);
      float rim = pow(1.-abs(dot(N,V)),2.6);
      float ray = dot(R,vec3(.58,.81,-.38));
      float caustic = abs(fract(ray*1.65+.18+uTime*.032)-.5);
      float lightBand = exp(-caustic*11.) + .38*exp(-caustic*2.);
      float spark = pow(max(0.,dot(R,normalize(vec3(-.6,.7,.3)))),10.);
      float volume = pow(max(0.,1.-edge*2.94),3.);
      vec3 tint = mix(vec3(.018,.14,.175),vec3(.04,.83,.62),.5+R.x*.5);
      vec3 col = tint*(.12+lightBand*.89+max(0.,R.y)*.19) + vec3(.19,.64,.84)*rim;
      col += vec3(.49,1.,.83)*(volume*(.09+.36*max(0.,-R.y)) + spark*.94);
      col += vec3(.74,1.,.94)*line*(.56+.42*lightBand);
      gl_FragColor = vec4(col*vColor,1.);
    }`,
  )
  const geometry = crystalGeometry()
  const jewel = new T.Mesh(geometry.clone(), gem)
  // Separate the 24 facets along their normals in a single draw call.
  // Always use the unmodified source so scrolling back closes the crystal.
  const original = geometry.getAttribute('position')
  const normals = geometry.getAttribute('normal')
  const pieces = jewel.geometry.getAttribute('position')
  let split = 0
  function scatter(amount: number) {
    if (amount === split) return
    split = amount
    for (let i = 0; i < pieces.count; i++) {
      const r = amount * (2.4 + 1.45 * Math.abs(Math.sin(Math.floor(i / 3))))
      pieces.setXYZ(
        i,
        original.getX(i) * (1 - amount) + normals.getX(i) * r,
        original.getY(i) * (1 - amount) + normals.getY(i) * r * 1.65,
        original.getZ(i) * (1 - amount) + normals.getZ(i) * r,
      )
    }
    pieces.needsUpdate = true
  }
  root.add(jewel)
  const silver = metal(env, 1.24)
  const jade = light(env, [0.42, 1, 0.82])
  const bright = light(env, [0.9, 1, 1])
  const orbits = new T.Group()
  root.add(orbits)
  function circle(radius: number, size: number, mat: T.Material, arc = tau, start = 0) {
    const band = new T.Mesh(new T.TorusGeometry(radius, size, 6, 192, arc), mat)
    band.rotation.z = start
    orbits.add(band)
    return band
  }
  circle(2.42, 0.042, silver)
  circle(2.39, 0.013, jade)
  circle(2.46, 0.007, bright)
  circle(2.61, 0.006, silver)
  for (const side of [0, Math.PI]) {
    circle(2.57, 0.016, jade, 1.64, side + 0.32)
    circle(2.66, 0.023, silver, 2.42, side - 0.2)
  }
  const ellipse = circle(2.95, 0.008, bright)
  const dial = instances(new T.BoxGeometry(), jade, 144, (i, o, c) => {
    const a = (i * tau) / 144
    o.position.set(2.52 * Math.cos(a), 2.52 * Math.sin(a), 0.017)
    o.rotation.z = a
    o.scale.set(i % 12 ? 0.036 : 0.135, i % 12 ? 0.009 : 0.025, 0.012)
    c.multiplyScalar(i % 12 ? 0.53 : 1)
  })
  orbits.add(dial)
  const dust = instances(geometry, gem, 98, (i, o, c) => {
    const a = rand() * tau,
      r = 2.75 + rand() ** 1.6 * 3.46
    o.position.set(Math.cos(a) * r, Math.sin(a) * r, rand() * 5.2 - 3.15)
    o.rotation.set(rand() * 3, rand() * 3, a - 1.45 + rand())
    const s = 0.013 + rand() ** 4 * 0.155
    o.scale.set(s, s * (0.61 + rand()), s)
    c.multiplyScalar(0.38 + rand() * 0.61)
  })
  root.add(dust)
  const glow = new T.Mesh(
    new T.PlaneGeometry(12, 12),
    shader(
      env,
      /* glsl */ `
    void main(){
      vec2 p = (vUv-.5)*12.;
      float d=length(p);
      float delta=abs(d-2.42);
      float shine=exp(-delta*22.)*.74+exp(-delta*4.6)*.28;
      float r=length(p*vec2(1.45,.65));
      float center=exp(-r*1.55)*.65+exp(-abs(p.x)*35.)*exp(-abs(p.y)*.51)*.44;
      vec3 c = vec3(.12,.82,.66)*shine;
      c+=vec3(.15,1.,.78)*center*(1.-smoothstep(.02,.14,uWelcome));
      gl_FragColor=vec4(c,1.);
    }`,
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  )
  glow.position.z = 0.07
  glow.renderOrder = 4
  root.add(glow)
  return {
    root,
    animate(t: number, time: number, entry: number, pointer: number) {
      const unfold = ease(0.01, 0.15, t)
      const pass = ease(0.71, 0.9, t)
      jewel.visible = unfold < 0.999
      scatter(unfold)
      jewel.position.y = Math.sin(time * 1.14) * 0.076
      jewel.rotation.set(
        0.08,
        0.44 + time * 0.26 + unfold * 1.45 - entry * 1.6,
        -0.11 + pointer * 0.24,
      )
      ellipse.rotation.set(1.3 - unfold * 1.11, 0.12, 0.36)
      ellipse.rotation.order = 'ZXY'
      orbits.rotation.z = -0.46 + time * 0.043 + t * 2.64
      orbits.rotation.y = 0.045 * Math.sin(time * 0.31) + pointer * 0.066
      orbits.scale.setScalar(1 + pass * 0.16)
      dust.rotation.z = time * 0.029 + t * 0.79
      dust.scale.setScalar(1 + pass * 0.66)
    },
  }
}
