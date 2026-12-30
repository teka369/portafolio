import * as T from 'three'

// Stable noise across reloads and device sizes, also used to place individual details.
export function randomSequence(seed: number) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function makeUniforms() {
  const random = randomSequence(1001)
  const bytes = Uint8Array.from({ length: 256 * 256 }, () => random() * 256)
  const noise = new T.DataTexture(bytes, 256, 256, T.RedFormat)
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.needsUpdate = true
  return {
    uNoise: { value: noise },
    uTime: { value: 0 },
    uOpen: { value: 0 },
    uInside: { value: 0 },
    uWelcome: { value: 1 },
    uResolution: { value: new T.Vector2() },
  }
}

export type Environment = ReturnType<typeof makeUniforms>

export const varyings = /* glsl */ `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vColor;
`

export const vertex = /* glsl */ `
  ${varyings}
  void main() {
    vec4 point = vec4(position, 1.);
    vec3 n = normal;
    vColor = vec3(1.);
    #ifdef USE_INSTANCING
      point = instanceMatrix * point;
      n = mat3(instanceMatrix) * n;
    #endif
    #ifdef USE_INSTANCING_COLOR
      vColor = instanceColor;
    #endif
    vPosition = (modelMatrix * point).xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPosition, 1.);
  }
`

const common = /* glsl */ `
  ${varyings}
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform float uOpen;
  uniform float uInside;
  uniform float uWelcome;
  uniform vec2 uResolution;

  float noise(vec2 uv) { return texture2D(uNoise, (uv + .5) / 256.).r; }
  float clouds(vec2 p) {
    mat2 r = mat2(1.64,1.19,-1.19,1.64);
    float n = noise(p) * .52;
    p = r*p; n += noise(p) * .26;
    p = r*p; n += noise(p) * .13;
    p = r*p; n += noise(p) * .065;
    p = r*p; n += noise(p) * .032;
    return n;
  }
  const vec3 glow = vec3(.19, 1., .66);
  const vec3 mist = vec3(.18, .53, .47);
`

// Authored in display space, including the low-resolution reflection pass.
export function shader(env: Environment, fragment: string, options: T.ShaderMaterialParameters = {}) {
  return new T.ShaderMaterial({
    uniforms: env,
    vertexShader: vertex,
    fragmentShader: common + fragment,
    ...options,
  })
}

export function metal(env: Environment, brightness = 1) {
  return shader(
    env,
    /* glsl */ `
    uniform float brightness;
    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(cameraPosition - vPosition);
      vec3 R = reflect(-V,N);
      float fresnel = pow(1. - abs(dot(V,N)), 3.);
      float streak = pow(abs(R.x),16.) + pow(abs(R.y), 28.);
      float edge = smoothstep(.968,1.,abs(dot(R,normalize(vec3(.4,.82,.4)))));
      float bounce = .5+.5*R.y;
      vec3 light = vec3(.055,.068,.069) * (.5+bounce);
      light += vec3(.52,.66,.65) * (edge*.83 + streak*.24);
      light += glow * fresnel * (.22+.17*R.y);
      light += glow * pow(max(0.,-R.z), 14.) * .85;
      light += vec3(.18,.27,.26) * smoothstep(.93,.97,abs(R.y));
      gl_FragColor = vec4(light * vColor * brightness, 1.);
    }
  `,
    { uniforms: { ...env, brightness: { value: brightness } } },
  )
}

export function light(env: Environment, color: number[]) {
  return shader(
    env,
    /* glsl */ `
    uniform vec3 tint;
    void main() { gl_FragColor = vec4(tint * vColor, 1.); }
  `,
    { uniforms: { ...env, tint: { value: new T.Vector3(...color) } }, side: T.DoubleSide },
  )
}

export function instances(
  geometry: T.BufferGeometry,
  material: T.Material,
  count: number,
  place: (index: number, element: T.Object3D, color: T.Color) => void,
) {
  const mesh = new T.InstancedMesh(geometry, material, count)
  const element = new T.Object3D()
  const color = new T.Color()
  for (let i = 0; i < count; i++) {
    color.setRGB(1, 1, 1)
    element.position.set(0, 0, 0)
    element.scale.set(1, 1, 1)
    element.rotation.set(0, 0, 0)
    place(i, element, color)
    element.updateMatrix()
    mesh.setMatrixAt(i, element.matrix)
    mesh.setColorAt(i, color)
  }
  return mesh
}
