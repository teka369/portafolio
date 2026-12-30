import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { instances, light, metal, shader, type Environment } from './materials'

// The stack is an exploded view of a board, with translucent etched plates,
// a processor and two rows of pins on each edge. The camera uses the same
// WebGL context as the rest of the journey, even in the mobile layout.
export function processor(env: Environment) {
  const model = new T.Group()
  const glass = shader(
    env,
    /* glsl */ `
    void main(){
      vec3 N=normalize(vNormal);
      vec3 V=normalize(cameraPosition-vPosition);
      float edge=1.-abs(dot(N,V));
      float corner=max(abs(vUv.x-.5),abs(vUv.y-.5));
      float trim=smoothstep(.475,.487,corner)-smoothstep(.488,.496,corner);
      vec3 c=mix(vec3(.035,.18,.18),vec3(.56,.97,.91),pow(edge,3.));
      c+=glow*(trim*.72+pow(max(0.,N.y),12.)*.18);
      gl_FragColor=vec4(c, .44+.44*edge+trim*.12);
    }
  `,
    { transparent: true, side: T.DoubleSide, depthWrite: false },
  )
  const substrate = metal(env, 0.9)
  const stripe = light(env, [0.17, 1, 0.62])
  const plate = new RoundedBoxGeometry(2.48, 0.115, 2.48, 2, 0.051)
  const core = new T.Mesh(new RoundedBoxGeometry(0.9, 0.23, 0.9, 2, 0.055), stripe)
  const cover = new T.Mesh(new RoundedBoxGeometry(0.79, 0.074, 0.79, 2, 0.036), substrate)
  core.add(cover)
  cover.position.y = 0.122
  model.add(core)
  const cube = new T.BoxGeometry()
  const levels = [-1, 0, 1].map((i) => {
    const group = new T.Group()
    group.add(new T.Mesh(plate, i ? glass : substrate))
    group.add(
      instances(cube, i ? stripe : substrate, 64, (j, o, col) => {
        const side = Math.floor(j / 16),
          slot = j % 16
        const sign = side % 2 ? -1 : 1
        const width = 1.22 * sign,
          depth = (slot - 7.5) * 0.124
        o.position.set(side < 2 ? width : depth, 0.025, side < 2 ? depth : width)
        o.rotation.y = side < 2 ? 0 : Math.PI / 2
        o.scale.set(i ? 0.067 : 0.21, i ? 0.028 : 0.066, i ? 0.014 : 0.063)
        col.multiplyScalar(slot % 4 === 1 ? 1 : 0.46)
      }),
    )
    model.add(group)
    return group
  })
  const traces = instances(cube, stripe, 40, (j, o, col) => {
    const side = Math.floor(j / 10),
      slot = j % 10
    const width = (0.68 + (slot % 3) * 0.07) * (side % 2 ? -1 : 1)
    const depth = (slot - 4.5) * 0.08
    o.rotation.y = side < 2 ? 0 : Math.PI / 2
    o.scale.set(0.42 + (slot % 3) * 0.14, 0.012, 0.012)
    o.position.set(side < 2 ? width : depth, 0.064, side < 2 ? depth : width)
    col.multiplyScalar(0.5 + slot * 0.05)
  })
  model.add(traces)
  return {
    model,
    pose(offset: number) {
      model.rotation.order = 'YXZ'
      model.rotation.set(0.42 + offset * 0.22, 0.045, -0.014)
      const rotation = 0.66 + offset * 1.35
      levels.forEach((level, i) => {
        level.position.y = (i - 1) * (0.62 + 0.29 * Math.cos(offset * 5))
        level.rotation.y = rotation + (i - 1) * offset * 0.45
      })
      core.rotation.y = rotation
      core.position.y = 0.2
      traces.rotation.y = rotation
    },
  }
}
