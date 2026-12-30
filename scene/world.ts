import * as T from 'three'
import { gallery, sparks } from './gallery'
import { processor } from './processor'
import { arrival, ease, shot } from './journey'
import { threshold, thresholdZ } from './threshold'
import { landscape } from './landscape'
import { makeUniforms } from './materials'
import { explorer, portal } from './portal'

export type Frame = {
  progress: number
  time: number
  intro: number
  pointerX: number
  pointerY: number
  slot?: DOMRect
}

export function createWorld(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: false, antialias: true })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(50, 1, 0.065, 200)
  const reflected = new T.PerspectiveCamera()
  // Composite the background before rendering the chip so the gallery stays
  // subdued behind text, without masking a rectangular hole in the canvas.
  const tint = new T.ShaderMaterial({
    vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v; uniform float opacity;
      void main(){
        float shade = smoothstep(.12,.75,length(v-vec2(.64,.43)));
        gl_FragColor=vec4(.016,.035,.043,opacity*(.69+.22*shade));
      }`,
    uniforms: { opacity: { value: 0 } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
  })
  const veil = new T.Mesh(new T.PlaneGeometry(2, 2), tint)
  veil.frustumCulled = false
  veil.renderOrder = 100
  scene.add(veil)
  const reflection = new T.WebGLRenderTarget(1, 1)
  const env = makeUniforms()
  const overlay = new T.Scene()
  const detail = new T.PerspectiveCamera(35, 1, 0.1, 12)
  detail.position.z = 6.37
  const chip = processor(env)
  overlay.add(chip.model)
  const { sky, banks, lake } = landscape(env, reflection.texture)
  const gate = portal(env),
    person = explorer(env),
    interior = gallery(env)
  const arch = threshold(env)
  const particles = sparks(env)
  scene.add(sky, banks, lake, gate.root, person, interior, particles, arch.root)
  let width = 1,
    height = 1,
    small = false,
    scale = 1

  function resize(quality: number) {
    width = canvas.clientWidth
    height = canvas.clientHeight
    small = width <= 760 && height > width
    const maxPixels = small ? 850000 : 1900000
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(maxPixels / (width * height))) * quality
    const w = Math.max(1, Math.round(width * ratio)),
      h = Math.max(1, Math.round(height * ratio))
    scale = w / width
    renderer.setSize(w, h, false)
    reflection.setSize(Math.ceil(w * 0.46), Math.ceil(h * 0.46))
    env.uResolution.value.set(w, h)
  }

  function draw({ progress, time, pointerX, pointerY, intro, slot }: Frame) {
    const t = Math.min(1, progress + 1)
    const pose =
      progress < 0
        ? arrival(width / height, small, t, intro)
        : shot(progress, width / height, small)
    const approach = 1 - ease(0.72, 0.99, t)
    env.uWelcome.value = t
    arch.root.visible = pose.z >= thresholdZ - 3 && t < 1
    if (arch.root.visible) arch.animate(t, time, intro, pointerX)
    particles.position.z = approach * thresholdZ
    camera.position.set(
      pointerX * 0.14 + Math.sin(progress * Math.PI) * pose.inside * 0.6,
      pose.y + pointerY * 0.09,
      pose.z,
    )
    camera.fov = pose.fov
    camera.setViewOffset(width, height, width * pose.offsetX, height * pose.offsetY, width, height)
    env.uOpen.value = pose.open
    env.uTime.value = time
    env.uInside.value = pose.inside
    gate.root.visible = pose.z > -1.7 && approach < 0.999
    gate.root.scale.setScalar(1 - approach)
    person.visible = pose.z > 1.48 && approach < 0.65
    person.scale.set(0.76, 0.82, 0.82).multiplyScalar(1 - ease(0.34, 0.65, approach))
    banks.visible = pose.z > -3 || pose.z < -36
    banks.position.z = pose.z < -36 ? -58 : approach * thresholdZ
    banks.position.y = -21 * ease(0.46, 0.76, progress) * (1 - ease(3.25, 3.93, progress))
    // Unfold the arches from the water in front of the distant ridge. Moving
    // through the mountain itself would reveal the roof before its supports.
    const rise = ease(0.214, 0.39, progress)
    interior.visible = rise > 0 && pose.z > -42
    interior.scale.y = Math.max(0.001, rise)
    interior.position.z = -28 * (1 - ease(0.214, 0.52, progress)) ** 2
    gate.animate(time, pose.open, approach, pointerX)
    sky.position.copy(camera.position)

    // Mirror both the eye and the film offset. The surface samples below the
    // horizon with a small animated displacement, then the main pass draws once.
    reflected.copy(camera)
    reflected.position.y *= -1
    reflected.projectionMatrix.elements[9] *= -1
    reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
    veil.visible = false
    lake.visible = false
    renderer.setRenderTarget(reflection)
    renderer.render(scene, reflected)
    tint.uniforms.opacity.value = ease(0.46, 0.96, progress) * (small ? 1.14 : 1)
    veil.visible = progress > 0.46
    lake.visible = true
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)

    // A second viewport keeps the processor aligned with the text at any
    // aspect ratio. It shares GPU resources and the animation scheduler.
    if (slot && slot.width && slot.bottom > 0 && slot.top < height) {
      detail.aspect = slot.width / slot.height
      detail.updateProjectionMatrix()
      chip.pose((slot.top + slot.height / 2) / height - 0.5)
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.setViewport(
        slot.left * scale,
        (height - slot.bottom) * scale,
        slot.width * scale,
        slot.height * scale,
      )
      renderer.render(overlay, detail)
      renderer.setViewport(0, 0, env.uResolution.value.x, env.uResolution.value.y)
      renderer.autoClear = true
    }
  }

  function dispose() {
    const buffers = new Set<T.BufferGeometry>()
    const materials = new Set<T.Material>()
    for (const view of [scene, overlay])
      view.traverse((object) => {
        if (object instanceof T.Mesh || object instanceof T.Points) {
          buffers.add(object.geometry)
          for (const m of [object.material].flat()) materials.add(m)
        }
        if (object instanceof T.InstancedMesh) object.dispose()
      })
    buffers.forEach((b) => b.dispose())
    materials.forEach((m) => m.dispose())
    reflection.dispose()
    env.uNoise.value.dispose()
    renderer.dispose()
  }
  return { draw, resize, dispose }
}
