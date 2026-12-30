import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { instances, light, metal, randomSequence, shader, type Environment } from './materials'

const tau = Math.PI * 2
const radius = 2.8

// A bevelled annular section, revolved around Z. Small gaps between segments
// let the illuminated core show through the outer shell.
function shell(inner: number, outer: number, depth: number, count: number) {
  const z = depth / 2,
    bevel = Math.min(0.022, (outer - inner) / 4)
  const outline = [
    [inner, -z + bevel],
    [inner + bevel, -z],
    [outer - bevel, -z],
    [outer, -z + bevel],
    [outer, z - bevel],
    [outer - bevel, z],
    [inner + bevel, z],
    [inner, z - bevel],
    [inner, -z + bevel],
  ]
  const geometry = new T.LatheGeometry(
    outline.map(([x, y]) => new T.Vector2(x, y)),
    Math.ceil(256 / count),
    0,
    tau / count - 0.005,
  )
  return geometry.rotateX(Math.PI / 2)
}

export function portal(env: Environment) {
  const root = new T.Group()
  const inner = new T.Group(),
    outer = new T.Group()
  root.add(inner, outer)
  const alloy = metal(env, 1.08)
  const carbon = metal(env, 0.47)
  const luminous = light(env, [0.43, 1, 0.74])
  const bright = light(env, [0.84, 1, 0.9])
  const green = light(env, [0.09, 0.96, 0.52])
  const random = randomSequence(4178)
  function band(r: number, thickness: number, z: number, material: T.Material, host = root) {
    const ring = new T.Mesh(new T.TorusGeometry(r, thickness, 10, 224), material)
    ring.position.z = z
    host.add(ring)
  }
  function segments(
    r: number,
    width: number,
    depth: number,
    count: number,
    z: number,
    host: T.Group,
    mat: T.Material,
  ) {
    const geometry = shell(r, r + width, depth, count)
    const mesh = instances(geometry, mat, count, (i, obj, c) => {
      obj.rotation.z = (i * tau) / count
      c.multiplyScalar(0.68 + random() * 0.58)
    })
    mesh.position.z = z
    host.add(mesh)
  }
  segments(2.78, 0.22, 0.54, 24, 0, inner, carbon)
  segments(3.04, 0.112, 0.38, 16, 0, outer, alloy)
  segments(2.678, 0.093, 0.27, 12, -0.05, inner, alloy)
  band(2.81, 0.043, 0.269, luminous)
  band(2.813, 0.022, 0.306, bright)
  band(2.673, 0.012, 0.091, green)
  band(2.773, 0.022, -0.25, green)
  band(2.993, 0.01, 0.261, green)
  band(3.03, 0.025, 0, green)
  band(3.157, 0.012, 0.17, alloy)
  band(3.222, 0.009, -0.08, alloy, outer)
  const box = new T.BoxGeometry()
  function ticks(n: number, r: number, z: number, mat: T.Material, host: T.Group, large: boolean) {
    host.add(
      instances(box, mat, n, (i, o, c) => {
        const a = (tau * i) / n
        o.position.set(r * Math.cos(a), r * Math.sin(a), z)
        o.rotation.z = a
        if (large) {
          o.scale.set(i % 3 === 0 ? 0.214 : 0.135, i % 3 === 0 ? 0.095 : 0.046, 0.55)
        } else {
          o.scale.set(i % 10 === 0 ? 0.085 : 0.032, i % 10 === 0 ? 0.018 : 0.009, 0.006)
          c.multiplyScalar(i % 10 === 0 ? 1 : 0.21 + random() * 0.41)
        }
      }),
    )
  }
  ticks(360, 2.923, 0.276, luminous, inner, false)
  ticks(36, 3.11, 0, alloy, outer, true)
  ticks(180, 3.237, 0.185, green, outer, false)
  outer.add(
    instances(box, green, 12, (i, o) => {
      const a = (i * tau) / 12
      o.position.set(3.12 * Math.cos(a), 3.12 * Math.sin(a), 0.279)
      o.rotation.z = a
      o.scale.set(0.082, 0.039, 0.007)
    }),
  )

  // Light spill is evaluated in ring space, without a full-screen bloom pass.
  const aura = new T.Mesh(
    new T.PlaneGeometry(12, 12),
    shader(
      env,
      /* glsl */ `
    void main() {
      vec2 p = (vUv-.5)*12.;
      float d = length(p);
      float f = abs(d-2.806);
      float rings = exp(-f*23.)*.96+exp(-f*4.2)*.56+exp(-f*1.35)*.18;
      rings += .25*exp(-abs(d-2.665)*46.)+.085*exp(-abs(d-3.03)*18.);
      float sparkle = pow(abs(dot(normalize(p), normalize(vec2(.49,.87)))),44.);
      float angle = atan(p.y,p.x);
      float grain = noise(vec2(angle*54.+uTime*.16,d*6.-uTime*.35));
      float veil = 1. - smoothstep(2.58,2.78,d);
      float fog = clouds(p*vec2(1.6,2.86) + vec2(0.,-uTime*.081));
      float diffusion = smoothstep(-.4,2.4,-p.y);
      vec3 col = vec3(.062,.94,.45)*rings*(.8+sparkle*.48+grain*.14);
      col += vec3(.33,1.,.76)*((.29+fog*.44)*diffusion+.037*fog)*veil*(1.-uOpen);
      col += vec3(.048,.24,.2)*(2.-d*.56)*veil*fog*(1.-uOpen);
      col += vec3(.52,1.,.78)*sparkle*exp(-f*3.)*.26;
      col += vec3(.3,.8,.66)*veil*uOpen*(1.-uOpen)*.55;
      gl_FragColor=vec4(col,1.);
    }
  `,
      { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
    ),
  )
  aura.position.z = 0.37
  aura.renderOrder = 4
  root.add(aura)
  root.position.set(0, radius, 0)
  return {
    root,
    animate(time: number, open: number, entry: number, pointer: number) {
      root.rotation.y = -0.39 + open * 0.39 + pointer * 0.042 - entry * 0.56
      root.rotation.x = 0.048 * (1 - open)
      outer.rotation.z = time * 0.033 + open * 0.6 + entry * 1.1
      inner.rotation.z = -time * 0.019 - open * 0.38 - entry * 0.6
      outer.rotation.y = Math.sin(time * 0.39) * 0.037 + entry * 0.72
    },
  }
}

// A small, articulated silhouette gives the gate a human scale.
export function explorer(env: Environment) {
  const person = new T.Group()
  const suit = shader(
    env,
    /* glsl */ `
    void main(){
      vec3 V=normalize(cameraPosition-vPosition);
      vec3 n=normalize(vNormal);
      float edge=pow(1.-max(dot(n,V),0.),2.6);
      vec3 col=vec3(.011,.021,.027)+max(n.y,0.)*vec3(.052,.071,.069);
      col+=vec3(.31,1.,.74)*edge*(.54+n.y*.32);
      gl_FragColor=vec4(col,1.);
    }
  `,
  )
  const lamp = light(env, [0.2, 1, 0.62])
  const parts: T.Mesh[] = []
  function part(geo: T.BufferGeometry, x: number, y: number, z: number, angle = 0, mat = suit) {
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.rotation.z = angle
    mesh.updateMatrix()
    parts.push(mesh)
    return mesh
  }
  const head = part(new T.SphereGeometry(0.108, 16, 12), 0, 1.065, 0)
  head.scale.y = 1.07
  part(new T.CylinderGeometry(0.066, 0.059, 0.116, 12), 0, 0.95, 0)
  part(new T.CylinderGeometry(0.162, 0.116, 0.312, 10), 0, 0.801, 0)
  part(new RoundedBoxGeometry(0.23, 0.16, 0.17, 1, 0.046), 0, 0.63, 0)
  part(new RoundedBoxGeometry(0.165, 0.238, 0.095, 1, 0.037), 0, 0.82, 0.106)
  part(new T.BoxGeometry(0.018, 0.104, 0.011), 0, 0.843, 0.161, 0, lamp)
  part(new T.BoxGeometry(0.128, 0.011, 0.014), 0, 1.054, 0.101, 0, lamp)
  for (const side of [-1, 1]) {
    part(new T.CapsuleGeometry(0.064, 0.137, 3, 7), side * 0.176, 0.831, 0, side * 0.24)
    part(new T.CapsuleGeometry(0.048, 0.149, 3, 7), side * 0.215, 0.634, 0.008, side * 0.13)
    part(new T.CapsuleGeometry(0.033, 0.04, 3, 7), side * 0.232, 0.497, -0.006)
    part(new T.CapsuleGeometry(0.075, 0.215, 3, 8), side * 0.092, 0.446, 0, side * 0.105)
    part(new T.CapsuleGeometry(0.056, 0.204, 3, 8), side * 0.124, 0.177, 0.008, side * 0.127)
    part(new RoundedBoxGeometry(0.099, 0.092, 0.166, 1, 0.031), side * 0.147, 0.042, -0.027)
    part(new T.SphereGeometry(0.027, 8, 6), side * 0.094, 1.055, 0)
  }
  part(new T.CylinderGeometry(0.134, 0.16, 0.09, 12), 0, 0.615, 0)
  part(new T.CylinderGeometry(0.149, 0.138, 0.057, 12), 0, 0.932, 0)
  for (const side of [-1, 1]) {
    part(new RoundedBoxGeometry(0.081, 0.115, 0.124, 2, 0.027), side * 0.176, 0.879, 0.037, side * 0.38)
    part(new RoundedBoxGeometry(0.053, 0.13, 0.099, 1, 0.018), side * 0.139, 0.18, 0.027, side * 0.088)
  }
  person.add(...parts)
  person.position.set(0, 0.016, 1.52)
  person.scale.set(0.76, 0.82, 0.82)
  return person
}
