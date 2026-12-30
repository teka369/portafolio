import * as T from 'three'
import { instances, randomSequence, shader, type Environment } from './materials'

function skyDome(env: Environment) {
  const sky = new T.Mesh(
    new T.SphereGeometry(128, 32, 20),
    shader(
      env,
      /* glsl */ `
    void main(){
      vec3 ray = normalize(vPosition - cameraPosition);
      vec2 p = ray.xy / max(.05,-ray.z);
      vec2 uv = p * vec2(3., 5.);
      float haze = clouds(uv + clouds(uv*2.)*.48 + vec2(uTime*.013,0.));
      float dust = clouds(uv*4. + haze);
      float elevation = abs(p.y);
      float intensity = exp(-length(p * vec2(1.75, 4.8)));
      float skyLight = intensity*(.44+haze*.85+dust*.22);
      vec3 base = vec3(.012,.023,.027) + vec3(.018,.043,.053)*haze*haze;
      vec3 c = base + mist * skyLight;
      c += vec3(.21,.4,.35) * exp(-elevation*20.) * (.25 + haze) * exp(-abs(p.x)*2.);
      c += vec3(.04,.13,.14) * pow(max(0.,haze+.08),3.);
      if (uWelcome < .99) {
        float night = 1.-smoothstep(.76,.99,uWelcome);
        float curtain = noise(vec2(p.x*84.+p.y*18.+haze*9.+uTime*.4,7.));
        float band = exp(-abs(p.y-.38-haze*.43)*6.)*smoothstep(.08,.52,p.y);
        vec3 boreal = mix(vec3(.03,.24,.24),glow,curtain*.43)*band*(.23+curtain*.42);
        c = mix(c,c*vec3(.36,.45,.56) + boreal,night);
      }
      float moon = length(p-vec2(-.105,.18));
      float evening = smoothstep(34.,45.,-cameraPosition.z);
      c += (vec3(.4,1.,.68)*exp(-moon*6.)+vec3(.75,1.,.88)*(1.-smoothstep(.10,.103,moon)))*evening;
      c += (noise(gl_FragCoord.xy)-.5)*.016;
      gl_FragColor = vec4(mix(c,base,.92*uInside),1.);
    }
  `,
      { side: T.BackSide, depthWrite: false },
    ),
  )
  sky.renderOrder = 2
  return sky
}

// Ridged, asymmetric banks built once in world space. All ranges share one draw call.
function mountains(env: Environment) {
  const rand = randomSequence(543)
  const grid = Float32Array.from({ length: 128 * 128 }, () => rand())
  const sample = (x: number, z: number) => grid[((z & 127) << 7) + (x & 127)]
  const noise = (x: number, z: number) => {
    const a = Math.floor(x),
      b = Math.floor(z)
    const dx = x - a,
      dz = z - b
    return T.MathUtils.lerp(
      T.MathUtils.lerp(sample(a, b), sample(a + 1, b), dx),
      T.MathUtils.lerp(sample(a, b + 1), sample(a + 1, b + 1), dx),
      dz,
    )
  }
  const positions: number[] = []
  const indices: number[] = []
  function range(nx: number, nz: number, side: number, layer: number, back: boolean) {
    const first = positions.length / 3
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        const u = (i + rand() * 0.53) / nx
        const v = (j + rand() * 0.53) / nz
        const z = back ? -58 - 17 * v : 10 - v * (47 + 6 * layer)
        const bank = 4.3 - Math.max(z, 0) * 0.32 + 0.21 * Math.max(-z, 0) + layer * 4
        const x = back
          ? u * 105 - 52
          : side * (bank + u * (10 + layer * 6) + 1.65 * (noise(z * 0.5, side) - 0.56))
        const a = (x + layer * 12) * 0.25,
          b = z * 0.18
        let h = 0
        for (let octave = 1; octave <= 64; octave *= 2) {
          h += (1 - Math.abs(noise(a * octave, b * octave) * 2 - 1)) / octave ** 0.86
        }
        let y = (h - 0.44) * 1.6 * (back ? 2.9 : 1) + (rand() - 0.5) * 0.13
        if (back) {
          y = j === 0 ? -0.25 : y * (1 - Math.abs(v - 0.5) * 1.65) * (0.83 + Math.abs(x) * 0.107)
        } else {
          const slope = (u ** 0.67 * 3.1 - 0.12) * (1 + Math.max(0, -z) * 0.04) * (1 + layer * 0.72)
          y = (y * 0.78 + 0.28) * slope * T.MathUtils.lerp(0.28, 0.78, T.MathUtils.smoothstep(-z, -5, 6))
        }
        positions.push(x, Math.max(-0.25, y), z)
        if (i && j) {
          const d = first + j * (nx + 1) + i
          const c = d - 1,
            b1 = d - nx - 1,
            a1 = b1 - 1
          indices.push(a1, b1, c, c, b1, d)
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    range(60, 154, side, 0, false)
    range(34, 78, side, 1, false)
  }
  range(98, 18, 1, 0, true)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  const rock = shader(
    env,
    /* glsl */ `
    void main() {
      vec3 n = normalize(cross(dFdx(vPosition), dFdy(vPosition)));
      vec3 l = normalize(vec3(0.,4.,-.5) - vPosition);
      float facing = max(dot(l,n),0.);
      float dist = length(cameraPosition-vPosition);
      float fog = smoothstep(7.,55.,dist);
      float height = exp(-max(vPosition.y,0.) * .31);
      float ridge = max(n.y + n.x * .35, 0.);
      float shine = pow(max(dot(normalize(l+normalize(cameraPosition-vPosition)),n),0.), 7.);
      float textureLight = noise(vPosition.xz*32. + vPosition.y*16.);
      vec3 base = vec3(.009,.014,.019)+vec3(.016,.046,.049)*(facing*.6+ridge*.3);
      base += vec3(.22,.56,.48) * shine * (.12+.79*textureLight) * .22;
      vec3 haze = (.41+.56*height+.1*noise(vPosition.xz*.35)) * mist;
      gl_FragColor = vec4(mix(base,haze,fog*.86)+mist*height*.083*min(dist*.061,1.),1.);
    }
  `,
    { side: T.DoubleSide },
  )
  const group = new T.Group()
  group.add(new T.Mesh(geo, rock))
  const debris = instances(new T.DodecahedronGeometry(1, 0), rock, 670, (_, o) => {
    const z = rand() * 12 - 4
    const size = 0.016 + rand() ** 4 * 0.43
    o.scale.set(size * 1.53, size * (rand() + 0.21), size)
    o.position.set((rand() > 0.5 ? 1 : -1) * (1.45 + (1 - z * 0.075) * rand() * 7), -0.035, z)
    o.rotation.set(rand() * 0.5, rand() * 6, rand() * 0.4)
  })
  group.add(debris)
  return group
}

function water(env: Environment, reflection: T.Texture) {
  const surface = shader(
    env,
    /* glsl */ `
    uniform sampler2D uReflection;
    void main() {
      vec2 coord = gl_FragCoord.xy / uResolution;
      vec2 p = vPosition.xz;
      float t = uTime*.17;
      float d = max(0.,cameraPosition.z - vPosition.z);
      float calm = 1.-smoothstep(10.,42.,d);
      vec2 uv = p*vec2(1.6,14.);
      float wave = noise(uv+vec2(0.,t))-.5;
      float ripple = noise(uv*3.6-wave*1.1-t)-.5;
      float detail = noise(uv*10.+vec2(0.,t))-.5;
      float bump = (wave*.62+ripple*.55+detail*.23);
      vec2 disp = vec2(bump*.034, ripple*.07+wave*.025+detail*.04)*calm;
      vec2 reflected = vec2(coord.x,1.-coord.y) + disp;
      vec3 mirror = texture2D(uReflection,reflected).rgb;
      float rough = clamp(.6 - bump*.47, .25, .98);
      float wake = exp(-abs(p.x)*.52) * exp(-abs(p.y)*.09);
      vec3 c = vec3(.009,.023,.027) + mirror*rough;
      c += glow * (pow(abs(bump)*1.17, 5.)+.015)*wake*calm;
      c *= .68+.22*calm;
      float beam = exp(-abs(p.x)*1.8) * exp(-abs(p.y-12.8)*.27);
      c += glow * (.05 + abs(bump)) * beam * (1.-smoothstep(.04,.25,uWelcome));
      c = mix(c,mist*.73,smoothstep(21.,67.,d)*(1.-uInside));
      gl_FragColor = vec4(c,1.);
    }
  `,
    { uniforms: { ...env, uReflection: { value: reflection } } },
  )
  const mesh = new T.Mesh(new T.PlaneGeometry(180, 200), surface)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.z = -25
  mesh.renderOrder = 1
  return mesh
}

export function landscape(env: Environment, reflection: T.Texture) {
  const banks = mountains(env)
  const lake = water(env, reflection)
  return { sky: skyDome(env), banks, lake }
}
