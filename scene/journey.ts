// Positions are measured in the document instead of assuming equal-height screens.
export const chapters = ['hero', 'projects', 'about', 'skills', 'contact'] as const
export type Chapter = (typeof chapters)[number]

export function progressAt(y: number, starts: number[]) {
  if (y < starts[0] && starts[0] > 0) return Math.max(0, y) / starts[0] - 1
  const last = starts.length - 1
  if (y >= starts[last]) return last
  const i = Math.max(0, starts.findIndex((s) => s > y) - 1)
  return i + Math.max(0, y - starts[i]) / Math.max(1, starts[i + 1] - starts[i])
}

export function ease(a: number, b: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function shot(progress: number, aspect: number, small: boolean) {
  const through = ease(0.02, 0.97, progress)
  const centered = ease(0.04, 0.61, progress)
  const x = small ? 0.5 : 0.723
  const y = small ? 0.735 : 0.464
  const radius = small ? Math.min(0.187, 0.415 * aspect) : Math.min(0.338, 0.21 * aspect)
  const initialHeight = 3.23 / radius
  const exit = ease(3, 4, progress)
  const depth = 10 - 21 * through - Math.max(0, progress - 1) * 10 - exit * 7
  const height = initialHeight + (9.2 - initialHeight) * through
  const elevation = 2.04 + Math.sin(through * Math.PI) * 1.33 + 0.45 * through
  return {
    z: depth,
    y: elevation,
    fov: (2 * Math.atan(height / 20) * 180) / Math.PI,
    offsetX: (0.5 - x) * (1 - centered),
    offsetY: (0.5 - y + (elevation - 2.8) / height) * (1 - centered),
    open: ease(0.18, 0.45, progress),
    inside: ease(0.47, 0.78, progress) * (1 - ease(3.36, 3.88, progress)),
  }
}

// The first stretch is measured from the very top to #hero, before chapter 0.
// It shares the same camera and joins the portrait shot with zero velocity.
export function arrival(aspect: number, small: boolean, t: number, entry: number) {
  const hero = shot(0, aspect, small)
  const move = ease(0, 1, t)
  const enter = ease(0.73, 1, t)
  const align = ease(0.865, 1, t)
  const height = 2.58 / Math.min(0.298, aspect * 0.38)
  const openingFov = (2 * Math.atan(height / 24) * 180) / Math.PI
  return {
    z: 24.8 - 6.9 * move - 7.9 * enter + entry * 1.65,
    y: 1.45 + move * 1.29 - enter * 0.7,
    fov: openingFov + (hero.fov - openingFov) * align,
    offsetX: hero.offsetX * align,
    offsetY: (0.058 - 1.29 / height) * (1 - move) + hero.offsetY * align,
    open: 0,
    inside: 0,
  }
}
